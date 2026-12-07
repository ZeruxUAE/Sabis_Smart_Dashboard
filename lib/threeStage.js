// lib/threeStage.js
// Optional WebGL enhancement layer. Falls back silently when WebGL is unavailable.
(function (window, document) {
  'use strict';

  class SabisThreeStage {
    constructor(viewport) {
      this.viewport = viewport;
      this.THREE = window.THREE;
      this.gsap = window.gsap;
      this.canvas = null;
      this.renderer = null;
      this.scene = null;
      this.camera = null;
      this.group = null;
      this.core = null;
      this.ring = null;
      this.points = null;
      this.uniforms = null;
      this.width = 1;
      this.height = 1;
      this.active = false;
      this.pointer = { x: 0, y: 0 };
      this.handleResize = () => this.resize();
      this.handlePointer = (event) => {
        const rect = this.viewport.getBoundingClientRect();
        this.pointer.x = ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
        this.pointer.y = -(((event.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
      };
      this.handleClick = () => this.pulse();
      this.init();
    }

    init() {
      if (!this.THREE || !this.THREE.WebGLRenderer) return;
      try {
        this.canvas = document.createElement('canvas');
        this.canvas.className = 'sabis-three-layer';
        this.canvas.setAttribute('aria-hidden', 'true');
        this.viewport.appendChild(this.canvas);
        this.renderer = new this.THREE.WebGLRenderer({
          canvas: this.canvas,
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance'
        });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        this.renderer.setClearColor(0x000000, 0);
        this.scene = new this.THREE.Scene();
        this.camera = new this.THREE.PerspectiveCamera(36, 1, 0.1, 100);
        this.camera.position.set(0, 0, 7.5);
        this.group = new this.THREE.Group();
        this.scene.add(this.group);

        this.uniforms = {
          uTime: { value: 0 },
          uScroll: { value: 0 },
          uPointer: { value: new this.THREE.Vector2() },
          uPulse: { value: 0 },
          uColor: { value: new this.THREE.Color('#38bdf8') }
        };
        const material = new this.THREE.ShaderMaterial({
          uniforms: this.uniforms,
          transparent: true,
          depthWrite: false,
          blending: this.THREE.AdditiveBlending,
          vertexShader: `
            uniform float uTime;
            uniform float uScroll;
            uniform vec2 uPointer;
            uniform float uPulse;
            varying float vEnergy;
            void main() {
              vec3 p = position;
              float wave = sin(p.y * 4.0 + uTime * 1.1 + uScroll * 0.035) * 0.055;
              float bend = cos(p.x * 3.0 + uTime * 0.8) * 0.045;
              p += normal * (wave + bend + uPulse * 0.12);
              p.x += uPointer.x * 0.18 * (1.0 - abs(p.z) * 0.08);
              p.y += uPointer.y * 0.14;
              vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
              gl_Position = projectionMatrix * mvPosition;
              gl_PointSize = 2.0 + (1.0 + sin(uTime + p.y * 5.0)) * 1.6;
              vEnergy = 0.45 + 0.55 * sin(uTime * 1.4 + p.x * 3.0);
            }
          `,
          fragmentShader: `
            uniform vec3 uColor;
            uniform float uPulse;
            varying float vEnergy;
            void main() {
              vec2 uv = gl_PointCoord - 0.5;
              float circle = smoothstep(0.5, 0.08, length(uv));
              gl_FragColor = vec4(uColor, circle * (0.24 + vEnergy * 0.28 + uPulse * 0.24));
            }
          `
        });
        this.core = new this.THREE.Points(new this.THREE.IcosahedronGeometry(1.55, 4), material);
        this.group.add(this.core);

        const ringMaterial = new this.THREE.MeshBasicMaterial({
          color: '#38bdf8', transparent: true, opacity: 0.22, wireframe: true
        });
        this.ring = new this.THREE.Mesh(new this.THREE.TorusGeometry(2.05, 0.012, 8, 96), ringMaterial);
        this.ring.rotation.x = Math.PI * 0.48;
        this.group.add(this.ring);

        const starGeometry = new this.THREE.BufferGeometry();
        const starPositions = new Float32Array(360 * 3);
        for (let i = 0; i < 360; i += 1) {
          const radius = 2.4 + (i % 9) * 0.22;
          const angle = i * 2.39996;
          starPositions[i * 3] = Math.cos(angle) * radius;
          starPositions[i * 3 + 1] = Math.sin(angle * 1.37) * radius * 0.62;
          starPositions[i * 3 + 2] = Math.sin(angle) * radius * 0.36;
        }
        starGeometry.setAttribute('position', new this.THREE.BufferAttribute(starPositions, 3));
        this.points = new this.THREE.Points(starGeometry, new this.THREE.PointsMaterial({
          color: '#38bdf8', size: 0.025, transparent: true, opacity: 0.5
        }));
        this.group.add(this.points);
        this.viewport.addEventListener('pointermove', this.handlePointer, { passive: true });
        this.viewport.addEventListener('pointerdown', this.handleClick, { passive: true });
        window.addEventListener('resize', this.handleResize, { passive: true });
        this.resize();
        this.active = true;
      } catch (error) {
        this.destroy();
      }
    }

    resize() {
      if (!this.renderer || !this.camera) return;
      const rect = this.viewport.getBoundingClientRect();
      this.width = Math.max(1, rect.width);
      this.height = Math.max(1, rect.height);
      this.renderer.setSize(this.width, this.height, false);
      this.camera.aspect = this.width / this.height;
      this.camera.updateProjectionMatrix();
    }

    setAccent(accent) {
      if (!this.THREE || !this.uniforms || !accent) return;
      this.uniforms.uColor.value.set(accent);
      if (this.ring) this.ring.material.color.set(accent);
      if (this.points) this.points.material.color.set(accent);
    }

    pulse() {
      if (!this.uniforms) return;
      if (this.gsap) {
        this.gsap.killTweensOf(this.uniforms.uPulse);
        this.gsap.fromTo(this.uniforms.uPulse, { value: 1 }, { value: 0, duration: 0.9, ease: 'power3.out' });
      } else {
        this.uniforms.uPulse.value = 0.8;
      }
    }

    render(deltaSeconds, progress, velocity, pointer, accent) {
      if (!this.active || !this.renderer) return;
      this.setAccent(accent);
      this.uniforms.uTime.value += deltaSeconds;
      this.uniforms.uScroll.value = progress * 1000 + velocity * 6;
      this.uniforms.uPointer.value.set(this.pointer.x + pointer.x * 0.35, this.pointer.y - pointer.y * 0.35);
      this.group.rotation.y += deltaSeconds * (0.08 + Math.abs(velocity) * 0.002);
      this.group.rotation.x = pointer.y * 0.12 + progress * 0.14;
      this.group.position.x = pointer.x * 0.28;
      this.group.position.y = pointer.y * 0.2;
      const scale = 1 + progress * 0.08 + Math.min(0.12, Math.abs(velocity) * 0.006);
      this.group.scale.setScalar(scale);
      this.ring.rotation.z += deltaSeconds * 0.16 + velocity * 0.001;
      this.points.rotation.z -= deltaSeconds * 0.05;
      this.renderer.render(this.scene, this.camera);
    }

    destroy() {
      this.active = false;
      this.viewport.removeEventListener('pointermove', this.handlePointer);
      this.viewport.removeEventListener('pointerdown', this.handleClick);
      window.removeEventListener('resize', this.handleResize);
      if (this.renderer) this.renderer.dispose();
      if (this.canvas && this.canvas.parentNode) this.canvas.parentNode.removeChild(this.canvas);
      this.renderer = null;
    }
  }

  window.SabisThreeStage = SabisThreeStage;
})(window, document);

// lib/cinematicEngine.js
// Cinematic engine for the SABIS extension.
// Uses bundled Lenis when available, a Three.js shader layer when WebGL is available,
// and the procedural Canvas2D renderer as a resilient fallback.
(function (window, document) {
  'use strict';

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (edge0, edge1, x) => {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  function hexToRgb(hex) {
    const clean = String(hex || '#38bdf8').replace('#', '');
    const value = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
    return {
      r: parseInt(value.slice(0, 2), 16) || 56,
      g: parseInt(value.slice(2, 4), 16) || 189,
      b: parseInt(value.slice(4, 6), 16) || 248
    };
  }

  class SmoothScrollState {
    constructor() {
      this.target = window.scrollY || window.pageYOffset || 0;
      this.current = this.target;
      this.previous = this.target;
      this.velocity = 0;
      this.pointer = { x: 0, y: 0 };
      this.active = true;
      this.lenis = null;
      if (window.Lenis && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.lenis = new window.Lenis({ duration: 1.05, smoothWheel: true, syncTouch: false });
        this.lenis.on('scroll', (event) => { this.target = event.scroll; });
      }
      this.onScroll = () => {
        this.target = window.scrollY || window.pageYOffset || 0;
      };
      this.onPointer = (event) => {
        this.pointer.x = event.clientX / Math.max(window.innerWidth, 1) - 0.5;
        this.pointer.y = event.clientY / Math.max(window.innerHeight, 1) - 0.5;
      };
      window.addEventListener('scroll', this.onScroll, { passive: true });
      window.addEventListener('pointermove', this.onPointer, { passive: true });
    }

    tick(deltaSeconds, timestamp) {
      if (this.lenis) this.lenis.raf(timestamp);
      const timeScale = clamp(deltaSeconds * 60, 0.5, 2.5);
      const ease = 1 - Math.pow(1 - 0.095, timeScale);
      this.current = lerp(this.current, this.target, ease);
      this.velocity = this.current - this.previous;
      this.previous = this.current;
      return this;
    }

    destroy() {
      this.active = false;
      window.removeEventListener('scroll', this.onScroll);
      window.removeEventListener('pointermove', this.onPointer);
      if (this.lenis) this.lenis.destroy();
    }
  }

  class ProceduralStageRenderer {
    constructor(canvas, viewport, state) {
      this.canvas = canvas;
      this.viewport = viewport;
      this.state = state;
      this.ctx = canvas.getContext('2d', { alpha: true, desynchronized: true });
      this.width = 1;
      this.height = 1;
      this.dpr = 1;
      this.time = 0;
      this.chapter = 0;
      this.chapterLocal = 0;
      this.frameId = null;
      this.pointerLocal = { x: 0, y: 0, active: false };
      this.physicsNodes = [];
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(viewport);
      this.onPointerMove = (event) => {
        const rect = this.viewport.getBoundingClientRect();
        this.pointerLocal.x = clamp(event.clientX - rect.left, 0, rect.width);
        this.pointerLocal.y = clamp(event.clientY - rect.top, 0, rect.height);
        this.pointerLocal.active = true;
      };
      this.onPointerLeave = () => { this.pointerLocal.active = false; };
      this.onPointerDown = (event) => {
        if (event.target && event.target.closest && event.target.closest('.sabis-chapter')) return;
        const rect = this.viewport.getBoundingClientRect();
        const x = clamp(event.clientX - rect.left, 0, rect.width);
        const y = clamp(event.clientY - rect.top, 0, rect.height);
        this.physicsNodes.forEach((node) => {
          const dx = node.x - x;
          const dy = node.y - y;
          const distance = Math.max(12, Math.hypot(dx, dy));
          if (distance < 260) {
            const impulse = (1 - distance / 260) * 18;
            node.vx += (dx / distance) * impulse;
            node.vy += (dy / distance) * impulse;
          }
        });
        this.pointerLocal.active = true;
      };
      viewport.addEventListener('pointermove', this.onPointerMove, { passive: true });
      viewport.addEventListener('pointerleave', this.onPointerLeave, { passive: true });
      viewport.addEventListener('pointerdown', this.onPointerDown, { passive: true });
      this.resize();
      this.initPhysics();
    }

    resize() {
      const rect = this.viewport.getBoundingClientRect();
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(1, rect.width);
      this.height = Math.max(1, rect.height);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      if (this.physicsNodes.length) {
        this.physicsNodes.forEach((node) => {
          node.baseX = clamp(node.baseX, 20, this.width - 20);
          node.baseY = clamp(node.baseY, 20, this.height - 20);
          node.x = clamp(node.x, 10, this.width - 10);
          node.y = clamp(node.y, 10, this.height - 10);
        });
      }
    }

    initPhysics() {
      const count = 42;
      this.physicsNodes = Array.from({ length: count }, (_, index) => {
        const angle = index * 2.39996;
        const radius = 70 + (index % 6) * 28;
        const baseX = this.width * 0.58 + Math.cos(angle) * radius;
        const baseY = this.height * 0.5 + Math.sin(angle) * radius * 0.58;
        return { x: baseX, y: baseY, baseX, baseY, vx: 0, vy: 0, radius: 1.5 + (index % 3) * 0.7 };
      });
      this.pointerLocal.x = this.width * 0.58;
      this.pointerLocal.y = this.height * 0.5;
    }

    stepPhysics(deltaSeconds, velocity) {
      const pointer = this.pointerLocal;
      const dt = Math.min(0.032, Math.max(0.008, deltaSeconds));
      const forceScale = pointer.active ? 1 : 0.22;
      this.physicsNodes.forEach((node, index) => {
        const driftX = Math.sin(this.time * 0.8 + index * 0.7) * 8;
        const driftY = Math.cos(this.time * 0.65 + index * 0.5) * 8;
        let fx = (node.baseX + driftX - node.x) * 0.9;
        let fy = (node.baseY + driftY - node.y) * 0.9;
        if (pointer.active) {
          const dx = node.x - pointer.x;
          const dy = node.y - pointer.y;
          const distance = Math.max(16, Math.hypot(dx, dy));
          if (distance < 250) {
            const field = (1 - distance / 250) * 280 * forceScale;
            fx += (dx / distance) * field;
            fy += (dy / distance) * field;
          }
        }
        node.vx += fx * dt;
        node.vy += fy * dt;
        node.vx *= 0.88;
        node.vy *= 0.88;
        node.vx += velocity * 0.012;
        node.x += node.vx * dt * 60;
        node.y += node.vy * dt * 60;
        if (node.x < 8 || node.x > this.width - 8) { node.x = clamp(node.x, 8, this.width - 8); node.vx *= -0.7; }
        if (node.y < 8 || node.y > this.height - 8) { node.y = clamp(node.y, 8, this.height - 8); node.vy *= -0.7; }
      });
    }

    drawPhysicsSandbox(rgb) {
      const ctx = this.ctx;
      const nodes = this.physicsNodes;
      ctx.lineWidth = 0.8;
      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const other = nodes[j];
          const distance = Math.hypot(node.x - other.x, node.y - other.y);
          if (distance < 112) {
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(other.x, other.y);
            ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${0.18 * (1 - distance / 112)})`;
            ctx.stroke();
          }
        }
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius + (this.pointerLocal.active ? 0.8 : 0), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.78)`;
        ctx.fill();
      }
      if (this.pointerLocal.active) {
        ctx.beginPath();
        ctx.arc(this.pointerLocal.x, this.pointerLocal.y, 26 + Math.sin(this.time * 4) * 3, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.32)`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }

    setProfile(profile) {
      this.profile = {
        accent: profile && profile.accent ? profile.accent : '#38bdf8',
        type: profile && profile.type ? profile.type : 'harmony_ripples',
        name: profile && profile.name ? profile.name : 'Term Telemetry'
      };
    }

    drawProfileMotif(progress, velocity, pointer, rgb) {
      const ctx = this.ctx;
      const type = this.profile.type;
      const cx = this.width * (0.55 + pointer.x * 0.12);
      const cy = this.height * (0.5 + pointer.y * 0.1);
      const energy = Math.min(1, Math.abs(velocity) / 24);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(pointer.x * 0.12 + progress * 0.18);
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.24)`;
      if (type === 'geometric_orbit' || type === 'chronos_rings' || type === 'globe_meridians' || type === 'arabesque_star') {
        for (let i = 0; i < 4; i += 1) {
          ctx.beginPath();
          ctx.arc(0, 0, 42 + i * 28 + this.chapterLocal * 16, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (type === 'dna_helix' || type === 'calligraphy_waves' || type === 'floating_letters') {
        for (let i = -2; i <= 2; i += 1) {
          ctx.beginPath();
          for (let x = -150; x <= 150; x += 8) {
            const y = i * 22 + Math.sin(x * 0.035 + this.time * 1.3 + i) * (16 + energy * 12);
            if (x === -150) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else if (type === 'market_pulse' || type === 'kinetic_pulse' || type === 'soundwave_bars') {
        for (let i = 0; i < 18; i += 1) {
          const x = -150 + i * 18;
          const h = 12 + Math.abs(Math.sin(this.time * 2 + i * 0.42)) * (55 + energy * 35);
          ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.22)`;
          ctx.fillRect(x, -h / 2, 8, h);
        }
      } else if (type === 'molecular_lattice' || type === 'constellation_network' || type === 'matrix_nodes') {
        for (let i = 0; i < 16; i += 1) {
          const a = i * 2.39996 + this.time * 0.12;
          const radius = 30 + (i % 4) * 24;
          const x = Math.cos(a) * radius;
          const y = Math.sin(a) * radius;
          ctx.beginPath();
          ctx.arc(x, y, 2.5 + energy * 2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.7)`;
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(x, y);
          ctx.stroke();
        }
      } else if (type === 'pendulum_waves') {
        for (let i = -4; i <= 4; i += 1) {
          const x = i * 28;
          const y = Math.sin(this.time * 1.5 + i * 0.22) * (42 + energy * 22);
          ctx.beginPath();
          ctx.moveTo(x, -70);
          ctx.lineTo(x + Math.sin(y * 0.02) * 24, y);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(x + Math.sin(y * 0.02) * 24, y, 5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.7)`;
          ctx.fill();
        }
      }
      ctx.restore();
    }

    drawRibbons(progress, velocity, pointer, rgb) {
      const ctx = this.ctx;
      const chapterOffset = [0, 38, -26, 56][this.chapter] || 0;
      const cx = this.width * (0.69 - progress * 0.22) + pointer.x * 80 + chapterOffset;
      const cy = this.height * 0.48 + pointer.y * 70;
      const energy = clamp(Math.abs(velocity) * 0.18, 0, 1);
      for (let band = 0; band < 5; band += 1) {
        ctx.beginPath();
        const radius = 150 + band * 48 + progress * 115 + energy * 42 + this.chapterLocal * 24;
        for (let i = 0; i <= 56; i += 1) {
          const a = -Math.PI * 0.85 + (i / 56) * Math.PI * 1.55;
          const wave = Math.sin(a * 4.0 + this.time * (0.55 + band * 0.08)) * (8 + energy * 20);
          const x = cx + Math.cos(a) * (radius + wave);
          const y = cy + Math.sin(a) * (radius + wave) * 0.48;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${0.08 + band * 0.014})`;
        ctx.lineWidth = 12 - band * 1.5;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    }

    drawDistortionField(progress, velocity, pointer, rgb) {
      const ctx = this.ctx;
      const cell = Math.max(28, Math.min(52, this.width / 22));
      const rows = Math.ceil(this.height / cell) + 2;
      const cols = Math.ceil(this.width / cell) + 2;
      const strength = 10 + Math.min(42, Math.abs(velocity) * 0.85);
      ctx.lineWidth = 0.7;
      for (let row = -1; row < rows; row += 1) {
        ctx.beginPath();
        for (let col = -1; col < cols; col += 1) {
          const baseX = col * cell;
          const baseY = row * cell;
          const distance = Math.hypot(baseX - this.width * (0.5 + pointer.x * 0.3), baseY - this.height * (0.5 + pointer.y * 0.3));
          const falloff = Math.exp(-distance / Math.max(this.width, this.height));
          const dx = Math.sin(baseY * 0.017 + this.time * 0.65) * strength * falloff;
          const dy = Math.cos(baseX * 0.013 - this.time * 0.5) * strength * falloff;
          const x = baseX + dx + progress * 18;
          const y = baseY + dy;
          if (col === -1) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${0.025 + Math.min(0.055, Math.abs(velocity) * 0.002)})`;
        ctx.stroke();
      }
    }

    drawParticles(progress, velocity, pointer, rgb) {
      const ctx = this.ctx;
      const count = Math.min(110, Math.max(48, Math.floor(this.width * this.height / 12000)));
      const energy = Math.min(1, Math.abs(velocity) / 28);
      for (let i = 0; i < count; i += 1) {
        const seed = i * 12.9898;
        const x0 = (Math.sin(seed) * 43758.5453 % 1 + 1) % 1;
        const y0 = (Math.sin(seed * 1.73) * 24634.6345 % 1 + 1) % 1;
        const phase = (Math.sin(seed * 0.37) + 1) * Math.PI;
        const x = (x0 * this.width + pointer.x * (16 + i % 9) + this.time * (4 + i % 3) + this.width) % this.width;
        const y = (y0 * this.height + pointer.y * (14 + i % 7) - progress * (90 + i % 50) + this.height * 2) % this.height;
        const radius = 0.7 + ((Math.sin(phase + this.time) + 1) * 0.8) + energy * 1.2;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${0.18 + energy * 0.28})`;
        ctx.fill();
      }
    }

    render(progress, velocity, pointer, deltaSeconds, accent) {
      this.time += deltaSeconds;
      this.stepPhysics(deltaSeconds, velocity);
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      const rgb = hexToRgb(this.profile && this.profile.accent ? this.profile.accent : accent);
      const gradient = ctx.createRadialGradient(this.width * 0.72, this.height * 0.42, 0, this.width * 0.72, this.height * 0.42, this.width * 0.85);
      gradient.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.12)`);
      gradient.addColorStop(0.48, 'rgba(15, 23, 42, 0.08)');
      gradient.addColorStop(1, 'rgba(3, 7, 18, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, this.width, this.height);
      this.drawDistortionField(progress, velocity, pointer, rgb);
      this.drawRibbons(progress, velocity, pointer, rgb);
      if (this.chapter === 1 || this.chapter === 3) {
        const cx = this.width * (0.5 + pointer.x * 0.12);
        const cy = this.height * (0.5 + pointer.y * 0.12);
        ctx.beginPath();
        ctx.arc(cx, cy, 90 + this.chapterLocal * 180, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.12)`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      this.drawParticles(progress, velocity, pointer, rgb);
    }

    destroy() {
      if (this.frameId) cancelAnimationFrame(this.frameId);
      this.resizeObserver.disconnect();
      this.viewport.removeEventListener('pointermove', this.onPointerMove);
      this.viewport.removeEventListener('pointerleave', this.onPointerLeave);
      this.viewport.removeEventListener('pointerdown', this.onPointerDown);
    }
  }

  class CinematicDashboardEngine {
    constructor(options) {
      this.root = options.root;
      this.pinTrack = options.pinTrack;
      this.viewport = options.viewport;
      this.canvas = options.canvas;
      this.hero = options.hero;
      this.editorial = options.editorial;
      this.badge = options.badge;
      this.chapters = Array.from(this.root.querySelectorAll('.sabis-chapter'));
      this.chapterProgress = this.root.querySelector('.sabis-chapter-progress span');
      this.chapterHandlers = [];
      this.accent = options.accent || '#38bdf8';
      this.subjectProfiles = Array.isArray(options.subjects) ? options.subjects : [];
      this.profileHandlers = [];
      this.state = new SmoothScrollState();
      this.renderer = new ProceduralStageRenderer(this.canvas, this.viewport, this.state);
      this.threeStage = window.SabisThreeStage ? new window.SabisThreeStage(this.viewport) : null;
      this.renderer.setProfile({ accent: this.accent, type: 'harmony_ripples', name: 'Term Telemetry' });
      this.frameId = null;
      this.lastTime = performance.now();
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.cards = Array.from(this.root.querySelectorAll('.sabis-subject-card'));
      this.handleVisibility = this.handleVisibility.bind(this);
      this.visible = true;
      this.observer = new IntersectionObserver(this.handleVisibility, { root: null, threshold: 0.01 });
      this.observer.observe(this.root);
      this.chapters.forEach((chapter, index) => {
        const handler = () => {
          const rect = this.pinTrack.getBoundingClientRect();
          const distance = Math.max(0, rect.height - this.viewport.offsetHeight);
          const target = window.scrollY + rect.top + distance * (index / this.chapters.length);
          window.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
        };
        chapter.addEventListener('click', handler);
        this.chapterHandlers.push({ chapter, handler });
      });
      this.cards.forEach((card, index) => {
        const profile = this.subjectProfiles[index];
        if (!profile) return;
        const enter = () => {
          this.renderer.setProfile({ accent: profile.meta && profile.meta.accent, type: profile.meta && profile.meta.animation_type, name: profile.name });
          card.classList.add('is-focus');
        };
        const leave = () => {
          this.renderer.setProfile({ accent: this.accent, type: 'harmony_ripples', name: 'Term Telemetry' });
          card.classList.remove('is-focus');
        };
        card.addEventListener('pointerenter', enter, { passive: true });
        card.addEventListener('pointerleave', leave, { passive: true });
        this.profileHandlers.push({ card, enter, leave });
      });
      this.start();
    }

    handleVisibility(entries) {
      entries.forEach((entry) => { this.visible = entry.isIntersecting; });
    }

    stageProgress() {
      const rect = this.pinTrack.getBoundingClientRect();
      const distance = Math.max(1, rect.height - this.viewport.offsetHeight);
      return clamp(-rect.top / distance, 0, 1);
    }

    applyDomMotion(progress, velocity) {
      const pointer = this.state.pointer;
      const chapterFloat = progress * 4;
      const chapterIndex = Math.min(3, Math.floor(chapterFloat));
      const chapterLocal = chapterFloat - chapterIndex;
      if (this.badge) this.badge.textContent = `CHAPTER ${String(chapterIndex + 1).padStart(2, '0')} • ${Math.round(progress * 100)}% • ${Math.round(Math.abs(velocity))} PX/FRAME`;
      this.chapters.forEach((chapter, index) => {
        const distance = Math.abs(index - chapterFloat);
        chapter.classList.toggle('is-active', index === chapterIndex);
        if (!this.reducedMotion) {
          chapter.style.opacity = `${clamp(1 - distance * 0.68, 0.16, 1).toFixed(3)}`;
          chapter.style.transform = `translate3d(${(distance * 12).toFixed(2)}px, 0, 0) scale(${(1 - Math.min(0.08, distance * 0.025)).toFixed(3)})`;
        }
      });
      if (this.chapterProgress) this.chapterProgress.style.transform = `scaleX(${Math.max(0.001, progress).toFixed(3)})`;
      this.renderer.chapter = chapterIndex;
      this.renderer.chapterLocal = chapterLocal;
      if (!this.reducedMotion && this.hero) {
        const x = progress * 150 + pointer.x * 10;
        const scale = 1 + progress * 0.1;
        const rotateX = progress * 3 - pointer.y * 4;
        const rotateY = progress * -7 + pointer.x * 5;
        this.hero.style.transform = `perspective(1100px) translate3d(${x.toFixed(2)}px, 0, 0) scale(${scale.toFixed(4)}) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
      }
      if (this.editorial) {
        const fade = this.reducedMotion ? 1 : 1 - smoothstep(0.12, 0.78, progress);
        this.editorial.style.opacity = fade.toFixed(3);
        this.editorial.style.transform = this.reducedMotion ? '' : `translate3d(0, ${(-progress * 46).toFixed(2)}px, 0)`;
      }
      if (!this.reducedMotion) {
        this.cards.forEach((card, index) => {
          const rect = card.getBoundingClientRect();
          const viewportCenter = window.innerHeight * 0.5;
          const distance = clamp((rect.top + rect.height * 0.5 - viewportCenter) / Math.max(window.innerHeight, 1), -1, 1);
          const depth = (index % 3 - 1) * 7 + distance * -10;
          const tilt = pointer.x * (index % 2 ? 1.5 : -1.5) + velocity * 0.04;
          card.style.setProperty('--sabis-depth', `${depth.toFixed(2)}px`);
          card.style.setProperty('--sabis-tilt', `${tilt.toFixed(2)}deg`);
        });
      }
    }

    frame(timestamp) {
      if (!this.state.active) return;
      const deltaSeconds = Math.min(0.05, Math.max(0.001, (timestamp - this.lastTime) / 1000));
      this.lastTime = timestamp;
      this.state.tick(deltaSeconds, timestamp);
      if (this.visible) {
        const progress = this.stageProgress();
        const velocity = this.state.velocity;
        this.applyDomMotion(progress, velocity);
        this.renderer.render(progress, velocity, this.state.pointer, deltaSeconds, this.accent);
        if (this.threeStage) this.threeStage.render(deltaSeconds, progress, velocity, this.state.pointer, this.renderer.profile && this.renderer.profile.accent || this.accent);
      }
      this.frameId = requestAnimationFrame((nextTimestamp) => this.frame(nextTimestamp));
    }

    start() {
      this.frameId = requestAnimationFrame((timestamp) => this.frame(timestamp));
    }

    destroy() {
      this.state.destroy();
      this.renderer.destroy();
      if (this.threeStage) this.threeStage.destroy();
      this.observer.disconnect();
      this.chapterHandlers.forEach(({ chapter, handler }) => chapter.removeEventListener('click', handler));
      this.chapterHandlers = [];
      this.profileHandlers.forEach(({ card, enter, leave }) => {
        card.removeEventListener('pointerenter', enter);
        card.removeEventListener('pointerleave', leave);
      });
      this.profileHandlers = [];
      if (this.frameId) cancelAnimationFrame(this.frameId);
    }
  }

  window.SabisCinematicEngine = {
    create(options) { return new CinematicDashboardEngine(options); }
  };
})(window, document);

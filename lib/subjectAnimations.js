// lib/subjectAnimations.js - Unique Canvas Renderer per Subject Discipline
window.SabisSubjectAnimations = {
  activeFrameId: null,

  stop() {
    if (this.activeFrameId) {
      cancelAnimationFrame(this.activeFrameId);
      this.activeFrameId = null;
    }
  },

  start(canvas, type, accentColor) {
    this.stop();
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width = canvas.offsetWidth || 600;
    const h = canvas.height = canvas.offsetHeight || 220;
    let t = 0;

    const glyphs = ['A', 'Ω', 'Σ', 'π', '∫', 'Δ', 'λ', '∞', 'β', 'θ'];
    const arabicGlyphs = ['ض', 'ص', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ج', 'ش', 'س', 'ي', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ك'];
    const particles = Array.from({ length: 28 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 1.2,
      vy: (Math.random() - 0.5) * 1.2,
      r: Math.random() * 3 + 1.5,
      char: type === 'calligraphy_waves' ? arabicGlyphs[i % arabicGlyphs.length] : glyphs[i % glyphs.length]
    }));

    const render = () => {
      t += 0.025;
      ctx.clearRect(0, 0, w, h);

      if (type === 'floating_letters' || type === 'calligraphy_waves') {
        ctx.font = type === 'calligraphy_waves' ? 'bold 22px serif' : 'bold 18px Georgia, serif';
        particles.forEach((p, idx) => {
          p.y -= 0.45;
          p.x += Math.sin(t + idx) * 0.4;
          if (p.y < -20) { p.y = h + 20; p.x = Math.random() * w; }
          ctx.fillStyle = accentColor + '66';
          ctx.fillText(p.char, p.x, p.y);
        });
      } else if (type === 'geometric_orbit') {
        const cx = w / 2, cy = h / 2;
        for (let i = 1; i <= 4; i++) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * (i % 2 === 0 ? 0.5 : -0.4) * i * 0.3);
          ctx.strokeStyle = accentColor + '55';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(-i * 22, -i * 22, i * 44, i * 44);
          ctx.beginPath();
          ctx.arc(0, 0, i * 28, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      } else if (type === 'pendulum_waves') {
        const count = 14;
        for (let i = 0; i < count; i++) {
          const x = (w / (count + 1)) * (i + 1);
          const angle = Math.sin(t * (1 + i * 0.08)) * 0.65;
          const len = 75 + i * 4;
          const bx = x + Math.sin(angle) * len;
          const by = 20 + Math.cos(angle) * len;
          ctx.beginPath();
          ctx.moveTo(x, 15);
          ctx.lineTo(bx, by);
          ctx.strokeStyle = accentColor + '44';
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(bx, by, 6, 0, Math.PI * 2);
          ctx.fillStyle = accentColor;
          ctx.fill();
        }
      } else if (type === 'molecular_lattice' || type === 'constellation_network' || type === 'matrix_nodes') {
        particles.forEach((p, i) => {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r + 1, 0, Math.PI * 2);
          ctx.fillStyle = accentColor;
          ctx.fill();
          for (let j = i + 1; j < particles.length; j++) {
            const dx = p.x - particles[j].x;
            const dy = p.y - particles[j].y;
            const d = Math.hypot(dx, dy);
            if (d < 95) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(particles[j].x, particles[j].y);
              ctx.strokeStyle = accentColor + '44';
              ctx.lineWidth = type === 'molecular_lattice' ? 2 : 1;
              ctx.stroke();
            }
          }
        });
      } else if (type === 'dna_helix') {
        const strands = 24;
        for (let i = 0; i < strands; i++) {
          const x = (w / (strands + 1)) * (i + 1);
          const y1 = h / 2 + Math.sin(t * 1.5 + i * 0.45) * 48;
          const y2 = h / 2 + Math.sin(t * 1.5 + i * 0.45 + Math.PI) * 48;
          ctx.beginPath();
          ctx.moveTo(x, y1);
          ctx.lineTo(x, y2);
          ctx.strokeStyle = accentColor + '44';
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(x, y1, 4, 0, Math.PI * 2);
          ctx.fillStyle = accentColor;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(x, y2, 4, 0, Math.PI * 2);
          ctx.fillStyle = '#38bdf8';
          ctx.fill();
        }
      } else if (type === 'market_pulse' || type === 'soundwave_bars' || type === 'kinetic_pulse') {
        const bars = 26;
        const barW = (w - 60) / bars;
        for (let i = 0; i < bars; i++) {
          const val = Math.abs(Math.sin(t * 1.8 + i * 0.35)) * (h * 0.55) + 14;
          ctx.fillStyle = accentColor + '88';
          ctx.fillRect(30 + i * barW, h - val - 20, barW - 4, val);
        }
      } else if (type === 'arabesque_star' || type === 'chronos_rings' || type === 'globe_meridians') {
        const cx = w / 2, cy = h / 2;
        for (let r = 25; r <= 90; r += 22) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * (r % 44 === 0 ? 0.4 : -0.4));
          ctx.beginPath();
          const sides = type === 'arabesque_star' ? 8 : 16;
          for (let s = 0; s <= sides; s++) {
            const ang = (s / sides) * Math.PI * 2;
            const rad = type === 'arabesque_star' && s % 2 === 0 ? r * 0.72 : r;
            const px = Math.cos(ang) * rad;
            const py = Math.sin(ang) * rad;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = accentColor + '77';
          ctx.lineWidth = 1.8;
          ctx.stroke();
          ctx.restore();
        }
      } else {
        // Default / Harmony Ripples / Aurora Brush
        const cx = w / 2, cy = h / 2;
        for (let i = 0; i < 5; i++) {
          const rad = ((t * 35 + i * 35) % 140) + 10;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.strokeStyle = accentColor + '55';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }

      this.activeFrameId = requestAnimationFrame(render);
    };

    render();
  }
};

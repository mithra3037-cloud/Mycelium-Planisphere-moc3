/**
 * graphics.js — Canvas 2D rendering engine for Mycelium Planisphere.
 * Draws the celestial astrolabe rings, starfield, bioluminescent hyphae,
 * glowing mushroom/star nodes, blight motes, drag preview, and particles.
 */
(function (global) {
  'use strict';

  class MyceliumGraphics {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.width = 0;
      this.height = 0;
      this.cx = 0;
      this.cy = 0;
      this.radius = 260;
      this.bgStars = [];
      this._initStars();
    }

    _initStars() {
      this.bgStars = [];
      for (let i = 0; i < 110; i++) {
        this.bgStars.push({
          nx: Math.random(),
          ny: Math.random(),
          r: 0.5 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2,
          speed: 0.5 + Math.random() * 1.2,
          alpha: 0.15 + Math.random() * 0.55
        });
      }
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(1, rect.width);
      this.height = Math.max(1, rect.height);
      this.canvas.width = Math.round(this.width * dpr);
      this.canvas.height = Math.round(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      this.cx = this.width * 0.5;
      this.cy = this.height * 0.52;
      this.radius = Math.min(this.width, this.height) * 0.39;
    }

    render(state, time) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      this._drawBackdrop(ctx, time);
      this._drawPlanisphereRings(ctx, state.chartAngle, time);
      this._drawTargetConstellationHints(ctx, state);
      this._drawEdges(ctx, state, time);
      this._drawDragPreview(ctx, state);
      this._drawNodes(ctx, state, time);
      this._drawBlightMotes(ctx, state, time);
      this._drawParticles(ctx, state.particles);
    }

    _drawBackdrop(ctx, time) {
      // Soft nebula-soil glow
      const grad = ctx.createRadialGradient(this.cx, this.cy, this.radius * 0.08, this.cx, this.cy, Math.max(this.width, this.height) * 0.72);
      grad.addColorStop(0, 'rgba(30, 68, 74, 0.28)');
      grad.addColorStop(0.42, 'rgba(13, 24, 42, 0.16)');
      grad.addColorStop(1, 'rgba(4, 7, 14, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);

      // Twinkling background stars
      for (let i = 0; i < this.bgStars.length; i++) {
        const s = this.bgStars[i];
        const twinkle = 0.65 + 0.35 * Math.sin(time * s.speed + s.phase);
        ctx.fillStyle = `rgba(232, 224, 198, ${s.alpha * twinkle})`;
        ctx.beginPath();
        ctx.arc(s.nx * this.width, s.ny * this.height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _drawPlanisphereRings(ctx, angle, time) {
      ctx.save();
      ctx.translate(this.cx, this.cy);

      const outerR = this.radius * 1.04;
      const midR = this.radius * 0.72;
      const innerR = this.radius * 0.38;

      // Outer static brass bezel
      ctx.strokeStyle = 'rgba(217, 178, 111, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, outerR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(217, 178, 111, 0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, outerR + 10, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating inner planisphere reticle
      ctx.rotate(angle);

      // Concentric rings
      ctx.setLineDash([4, 7]);
      ctx.strokeStyle = 'rgba(217, 178, 111, 0.18)';
      ctx.beginPath();
      ctx.arc(0, 0, midR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(94, 242, 214, 0.13)';
      ctx.beginPath();
      ctx.arc(0, 0, innerR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Meridian spokes
      ctx.strokeStyle = 'rgba(217, 178, 111, 0.1)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * -outerR, Math.sin(a) * -outerR);
        ctx.lineTo(Math.cos(a) * outerR, Math.sin(a) * outerR);
        ctx.stroke();
      }

      // Degree ticks around outer ring
      ctx.strokeStyle = 'rgba(217, 178, 111, 0.36)';
      for (let i = 0; i < 72; i++) {
        const a = (i * Math.PI * 2) / 72;
        const isMajor = i % 6 === 0;
        const len = isMajor ? 10 : 4;
        ctx.lineWidth = isMajor ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (outerR - len), Math.sin(a) * (outerR - len));
        ctx.lineTo(Math.cos(a) * outerR, Math.sin(a) * outerR);
        ctx.stroke();
      }

      // Cardinal glyphs
      const glyphs = ['N', 'E', 'S', 'W'];
      ctx.fillStyle = `rgba(217, 178, 111, ${0.55 + 0.1 * Math.sin(time)})`;
      ctx.font = '600 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < 4; i++) {
        const a = -Math.PI / 2 + i * (Math.PI / 2);
        const gx = Math.cos(a) * (outerR + 22);
        const gy = Math.sin(a) * (outerR + 22);
        ctx.fillText(glyphs[i], gx, gy);
      }

      ctx.restore();
    }

    _drawTargetConstellationHints(ctx, state) {
      // Faint dotted ring around anchor nodes still awaiting connection
      for (const node of state.nodes) {
        if (node.type === 'anchor' && !node.connected) {
          ctx.save();
          ctx.strokeStyle = 'rgba(217, 178, 111, 0.25)';
          ctx.setLineDash([3, 5]);
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(node.x, node.y, node.r + 11, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    _getCurveControl(a, b, seed) {
      const mx = (a.x + b.x) * 0.5;
      const my = (a.y + b.y) * 0.5;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const offset = Math.sin(seed * 7.3) * Math.min(26, len * 0.16);
      return {
        x: mx - (dy / len) * offset,
        y: my + (dx / len) * offset
      };
    }

    _drawEdges(ctx, state, time) {
      for (const edge of state.edges) {
        const a = state.nodes[edge.a];
        const b = state.nodes[edge.b];
        if (!a || !b) continue;

        const ctrl = this._getCurveControl(a, b, edge.seed);
        const isFort = edge.fortified;

        // Outer bioluminescent halo
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = isFort ? 'rgba(217, 178, 111, 0.26)' : 'rgba(94, 242, 214, 0.22)';
        ctx.lineWidth = isFort ? 9 : 7;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(ctrl.x, ctrl.y, b.x, b.y);
        ctx.stroke();

        // Core filament strand
        ctx.strokeStyle = isFort ? '#f2cc7e' : '#5ef2d6';
        ctx.lineWidth = isFort ? 2.8 : 2.1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(ctrl.x, ctrl.y, b.x, b.y);
        ctx.stroke();

        // Traveling nutrient pulse
        const t = ((time * (isFort ? 0.55 : 0.4) + edge.seed) % 1 + 1) % 1;
        const px = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * ctrl.x + t * t * b.x;
        const py = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * ctrl.y + t * t * b.y;
        ctx.fillStyle = isFort ? '#fff3d1' : '#c8fff3';
        ctx.beginPath();
        ctx.arc(px, py, isFort ? 3.2 : 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _drawDragPreview(ctx, state) {
      if (state.dragFromIndex === null || !state.pointer) return;
      const from = state.nodes[state.dragFromIndex];
      if (!from) return;

      const targetIdx = state.hoverIndex;
      const target = targetIdx !== null && targetIdx !== state.dragFromIndex ? state.nodes[targetIdx] : null;
      const tx = target ? target.x : state.pointer.x;
      const ty = target ? target.y : state.pointer.y;
      const dist = Math.hypot(tx - from.x, ty - from.y);
      const inRange = dist <= state.maxLinkRange;

      // Range circle around origin node
      ctx.save();
      ctx.strokeStyle = inRange ? 'rgba(94, 242, 214, 0.22)' : 'rgba(226, 109, 149, 0.2)';
      ctx.setLineDash([5, 6]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(from.x, from.y, state.maxLinkRange, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Preview strand
      ctx.strokeStyle = target && inRange ? 'rgba(94, 242, 214, 0.9)' : inRange ? 'rgba(217, 178, 111, 0.55)' : 'rgba(226, 109, 149, 0.55)';
      ctx.lineWidth = target && inRange ? 2.6 : 1.8;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.restore();
    }

    _drawNodes(ctx, state, time) {
      for (let i = 0; i < state.nodes.length; i++) {
        const node = state.nodes[i];
        const isHovered = i === state.hoverIndex;
        const isDragFrom = i === state.dragFromIndex;
        const pulse = 1 + 0.08 * Math.sin(time * 2.8 + i * 1.1);
        const r = node.r * (isHovered || isDragFrom ? 1.18 : 1);

        ctx.save();

        // Glow aura
        let glowColor = 'rgba(244, 238, 220, 0.16)';
        let coreColor = '#e9e2ce';
        let rimColor = 'rgba(244, 238, 220, 0.65)';

        if (node.type === 'core') {
          glowColor = 'rgba(94, 242, 214, 0.45)';
          coreColor = '#fff6dc';
          rimColor = '#5ef2d6';
        } else if (node.type === 'well') {
          glowColor = node.connected ? 'rgba(68, 209, 159, 0.42)' : 'rgba(68, 209, 159, 0.22)';
          coreColor = node.connected ? '#7ff7cd' : '#4fa387';
          rimColor = '#44d19f';
        } else if (node.type === 'anchor') {
          glowColor = node.connected ? 'rgba(217, 178, 111, 0.48)' : 'rgba(217, 178, 111, 0.22)';
          coreColor = node.connected ? '#ffe8b0' : '#c9b68e';
          rimColor = '#d9b26f';
        } else if (node.connected) {
          glowColor = 'rgba(94, 242, 214, 0.36)';
          coreColor = '#b4fff0';
          rimColor = '#5ef2d6';
        }

        const auraR = r * 2.5 * pulse;
        const aura = ctx.createRadialGradient(node.x, node.y, r * 0.2, node.x, node.y, auraR);
        aura.addColorStop(0, glowColor);
        aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(node.x, node.y, auraR, 0, Math.PI * 2);
        ctx.fill();

        // Outer ring
        ctx.strokeStyle = rimColor;
        ctx.lineWidth = node.type === 'core' ? 2.4 : 1.7;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r + 3, 0, Math.PI * 2);
        ctx.stroke();

        // Core body
        ctx.fillStyle = coreColor;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
        ctx.fill();

        // Tiny inner spore cap motif for bloomed nodes
        if (node.connected || node.type === 'core') {
          ctx.fillStyle = node.type === 'anchor' ? '#b88435' : '#166e64';
          ctx.beginPath();
          ctx.arc(node.x, node.y, r * 0.34, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
    }

    _drawBlightMotes(ctx, state, time) {
      for (const mote of state.blights) {
        const pulse = 1 + 0.14 * Math.sin(time * 5 + mote.phase);
        ctx.save();
        const aura = ctx.createRadialGradient(mote.x, mote.y, 2, mote.x, mote.y, mote.r * 2.6 * pulse);
        aura.addColorStop(0, 'rgba(226, 109, 149, 0.5)');
        aura.addColorStop(1, 'rgba(110, 26, 70, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(mote.x, mote.y, mote.r * 2.6 * pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#36132b';
        ctx.strokeStyle = '#e26d95';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    _drawParticles(ctx, particles) {
      for (const p of particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  global.MyceliumGraphics = MyceliumGraphics;
})(window);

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
      this.floatingSpores = [];
      this.mushrooms = [];
      this.crystals = [];
      this.roots = [];
      this._initStars();
      this._initGroveProps();
    }

    _initStars() {
      this.bgStars = [];
      for (let i = 0; i < 95; i++) {
        this.bgStars.push({
          nx: Math.random(),
          ny: Math.random() * 0.85,
          r: 0.6 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2,
          speed: 0.5 + Math.random() * 1.2,
          alpha: 0.14 + Math.random() * 0.45
        });
      }
    }

    _initGroveProps() {
      // Drifting bioluminescent spores across depth layers
      this.floatingSpores = [];
      for (let i = 0; i < 65; i++) {
        const layer = Math.random();
        this.floatingSpores.push({
          nx: Math.random(),
          ny: Math.random(),
          r: 0.9 + layer * 2.4,
          speedY: 0.008 + layer * 0.018,
          driftX: 0.006 + Math.random() * 0.014,
          phase: Math.random() * Math.PI * 2,
          color: layer > 0.65 ? '#c48bff' : layer > 0.3 ? '#6bf0e8' : '#8da7ff',
          alpha: 0.25 + layer * 0.55
        });
      }

      // Glowing mushrooms framing the bottom cavern floor (left & right clusters)
      const mushSpecs = [
        { nx: 0.04, h: 0.14, w: 32, hue: 'violet', tilt: 0.18 },
        { nx: 0.09, h: 0.09, w: 22, hue: 'teal', tilt: -0.1 },
        { nx: 0.14, h: 0.18, w: 40, hue: 'magenta', tilt: 0.12 },
        { nx: 0.19, h: 0.08, w: 18, hue: 'violet', tilt: -0.08 },
        { nx: 0.24, h: 0.11, w: 24, hue: 'teal', tilt: 0.15 },
        { nx: 0.76, h: 0.1, w: 24, hue: 'violet', tilt: -0.14 },
        { nx: 0.81, h: 0.17, w: 38, hue: 'teal', tilt: -0.1 },
        { nx: 0.87, h: 0.09, w: 20, hue: 'magenta', tilt: 0.12 },
        { nx: 0.92, h: 0.15, w: 34, hue: 'violet', tilt: -0.18 },
        { nx: 0.96, h: 0.08, w: 19, hue: 'teal', tilt: 0.08 }
      ];
      this.mushrooms = mushSpecs.map((m, i) => ({ ...m, phase: i * 0.9 }));

      // Faceted purple crystal clusters erupting from cavern edges
      this.crystals = [
        { nx: 0.03, ny: 0.86, s: 1.1, shards: [-0.45, -0.1, 0.28, 0.58] },
        { nx: 0.17, ny: 0.94, s: 0.78, shards: [-0.35, 0.05, 0.42] },
        { nx: 0.84, ny: 0.94, s: 0.82, shards: [-0.4, 0.0, 0.35] },
        { nx: 0.96, ny: 0.84, s: 1.15, shards: [-0.55, -0.2, 0.18, 0.5] }
      ];

      // Gnarled magical roots hanging from the upper cavern arch
      this.roots = [
        { x0: 0.0, y0: -0.02, cx1: 0.08, cy1: 0.18, cx2: 0.03, cy2: 0.34, x1: 0.12, y1: 0.48, w: 14 },
        { x0: 0.11, y0: -0.02, cx1: 0.16, cy1: 0.14, cx2: 0.24, cy2: 0.18, x1: 0.29, y1: 0.28, w: 8 },
        { x0: 0.05, y0: -0.02, cx1: 0.19, cy1: 0.08, cx2: 0.29, cy2: 0.06, x1: 0.37, y1: 0.15, w: 6 },
        { x0: 1.0, y0: -0.02, cx1: 0.92, cy1: 0.2, cx2: 0.97, cy2: 0.35, x1: 0.88, y1: 0.5, w: 14 },
        { x0: 0.89, y0: -0.02, cx1: 0.84, cy1: 0.15, cx2: 0.76, cy2: 0.2, x1: 0.71, y1: 0.29, w: 8 },
        { x0: 0.95, y0: -0.02, cx1: 0.81, cy1: 0.08, cx2: 0.71, cy2: 0.06, x1: 0.63, y1: 0.14, w: 6 }
      ];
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

      this._drawBackdrop(ctx, time, state.chartIndex || 0);
      this._drawCavernLayers(ctx, time);
      this._drawMagicalRoots(ctx, time);
      this._drawPlanisphereRings(ctx, state.chartAngle, time, state.wheelGlow || 0);
      this._drawTargetConstellationHints(ctx, state);
      this._drawEdges(ctx, state, time, state.wheelGlow || 0);
      this._drawDragPreview(ctx, state);
      this._drawNodes(ctx, state, time);
      this._drawBlightMotes(ctx, state, time);
      this._drawParticles(ctx, state.particles);
      this._drawMatchFeedback(ctx, state, time);
      this._drawSkyPortal(ctx, state, time);
      this._drawCrystalClusters(ctx, time);
      this._drawGlowingMushrooms(ctx, time);
      this._drawFloatingSpores(ctx, time);
    }

    _drawBackdrop(ctx, time, chartIndex = 0) {
      // Unique ambient palette for Level 1 (beginner-friendly twilight teal-indigo chamber)
      const base = ctx.createLinearGradient(0, 0, 0, this.height);
      if (chartIndex === 0) {
        base.addColorStop(0, '#071422');
        base.addColorStop(0.48, '#0f2338');
        base.addColorStop(0.84, '#162848');
        base.addColorStop(1, '#091124');
      } else if (chartIndex === 1) {
        // Level 2: Deeper subterranean amethyst-cobalt crystal grove
        base.addColorStop(0, '#0b061d');
        base.addColorStop(0.46, '#1a0e3d');
        base.addColorStop(0.82, '#28124e');
        base.addColorStop(1, '#100724');
      } else {
        base.addColorStop(0, '#09091a');
        base.addColorStop(0.45, '#13102e');
        base.addColorStop(0.82, '#1b1238');
        base.addColorStop(1, '#0d091f');
      }
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, this.width, this.height);

      // Soft central sanctuary radiance behind the planisphere
      const glow = ctx.createRadialGradient(
        this.cx,
        this.cy,
        this.radius * 0.08,
        this.cx,
        this.cy,
        Math.max(this.width, this.height) * 0.68
      );
      glow.addColorStop(0, 'rgba(116, 72, 198, 0.32)');
      glow.addColorStop(0.4, 'rgba(42, 62, 128, 0.2)');
      glow.addColorStop(1, 'rgba(8, 7, 22, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, this.width, this.height);

      // Subtle glowing specks high in the cavern vault
      for (let i = 0; i < this.bgStars.length; i++) {
        const s = this.bgStars[i];
        const twinkle = 0.62 + 0.38 * Math.sin(time * s.speed + s.phase);
        ctx.fillStyle = i % 3 === 0
          ? `rgba(196, 152, 255, ${s.alpha * twinkle})`
          : `rgba(168, 222, 255, ${s.alpha * twinkle})`;
        ctx.beginPath();
        ctx.arc(s.nx * this.width, s.ny * this.height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _drawCavernLayers(ctx, time) {
      const w = this.width;
      const h = this.height;

      // Distant misty ridge layer
      ctx.fillStyle = 'rgba(24, 16, 52, 0.65)';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.66);
      ctx.quadraticCurveTo(w * 0.18, h * 0.56, w * 0.34, h * 0.74);
      ctx.quadraticCurveTo(w * 0.5, h * 0.86, w * 0.68, h * 0.72);
      ctx.quadraticCurveTo(w * 0.84, h * 0.58, w, h * 0.64);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Soft bioluminescent ground mist
      const mistShift = Math.sin(time * 0.35) * 18;
      const mist = ctx.createLinearGradient(0, h * 0.68, 0, h);
      mist.addColorStop(0, 'rgba(130, 82, 220, 0)');
      mist.addColorStop(0.55, 'rgba(104, 62, 196, 0.18)');
      mist.addColorStop(1, 'rgba(28, 18, 62, 0.72)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, h * 0.68 + mistShift * 0.15, w, h * 0.35);

      // Foreground cavern floor banks framing left & right
      ctx.fillStyle = '#0d0920';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.76);
      ctx.quadraticCurveTo(w * 0.16, h * 0.82, w * 0.3, h * 0.94);
      ctx.lineTo(w * 0.7, h * 0.94);
      ctx.quadraticCurveTo(w * 0.84, h * 0.82, w, h * 0.76);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    }

    _drawMagicalRoots(ctx, time) {
      const w = this.width;
      const h = this.height;
      const pulse = 0.55 + 0.3 * Math.sin(time * 1.4);

      for (const r of this.roots) {
        const x0 = r.x0 * w;
        const y0 = r.y0 * h;
        const cx1 = r.cx1 * w;
        const cy1 = r.cy1 * h;
        const cx2 = r.cx2 * w;
        const cy2 = r.cy2 * h;
        const x1 = r.x1 * w;
        const y1 = r.y1 * h;

        ctx.save();
        ctx.lineCap = 'round';
        // Outer dark bark silhouette
        ctx.strokeStyle = '#120b24';
        ctx.lineWidth = r.w;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x1, y1);
        ctx.stroke();

        // Magical violet-cyan inner vein
        ctx.strokeStyle = `rgba(168, 114, 255, ${0.28 * pulse})`;
        ctx.lineWidth = Math.max(1.5, r.w * 0.24);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x1, y1);
        ctx.stroke();
        ctx.restore();
      }
    }

    _drawCrystalClusters(ctx, time) {
      const w = this.width;
      const h = this.height;
      const shimmer = 0.8 + 0.2 * Math.sin(time * 2.1);

      for (const cluster of this.crystals) {
        const bx = cluster.nx * w;
        const by = cluster.ny * h;
        ctx.save();
        ctx.translate(bx, by);
        ctx.scale(cluster.s, cluster.s);

        // Soft purple crystal halo
        const halo = ctx.createRadialGradient(0, -28, 4, 0, -28, 72);
        halo.addColorStop(0, `rgba(182, 108, 255, ${0.34 * shimmer})`);
        halo.addColorStop(1, 'rgba(90, 40, 160, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, -28, 72, 0, Math.PI * 2);
        ctx.fill();

        for (let i = 0; i < cluster.shards.length; i++) {
          const angle = cluster.shards[i];
          const len = 42 + (i % 2) * 26;
          const halfW = 8 + (i % 2) * 4;

          ctx.save();
          ctx.rotate(angle);

          // Left shaded facet
          ctx.fillStyle = '#5f2fa3';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-halfW, -len * 0.28);
          ctx.lineTo(0, -len);
          ctx.closePath();
          ctx.fill();

          // Right glowing facet
          const facetGrad = ctx.createLinearGradient(0, -len, halfW, 0);
          facetGrad.addColorStop(0, '#e3b8ff');
          facetGrad.addColorStop(0.55, '#a45cf2');
          facetGrad.addColorStop(1, '#582c96');
          ctx.fillStyle = facetGrad;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(halfW, -len * 0.28);
          ctx.lineTo(0, -len);
          ctx.closePath();
          ctx.fill();

          // Crisp highlight edge
          ctx.strokeStyle = 'rgba(240, 212, 255, 0.55)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, -len);
          ctx.lineTo(0, 0);
          ctx.stroke();

          ctx.restore();
        }
        ctx.restore();
      }
    }

    _drawGlowingMushrooms(ctx, time) {
      const w = this.width;
      const h = this.height;

      for (const m of this.mushrooms) {
        const bx = m.nx * w;
        const by = h * 0.99;
        const stemH = m.h * h;
        const capW = m.w;
        const capH = capW * 0.52;
        const pulse = 0.85 + 0.15 * Math.sin(time * 2.0 + m.phase);

        const palette =
          m.hue === 'teal'
            ? { cap: '#4be8d8', glow: 'rgba(75, 232, 216, 0.34)', rim: '#b8fff6' }
            : m.hue === 'magenta'
            ? { cap: '#d96cf0', glow: 'rgba(217, 108, 240, 0.34)', rim: '#f8ccff' }
            : { cap: '#9a6cff', glow: 'rgba(154, 108, 255, 0.36)', rim: '#e0caff' };

        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(m.tilt);

        // Bioluminescent cap glow
        const aura = ctx.createRadialGradient(0, -stemH, 4, 0, -stemH, capW * 1.9);
        aura.addColorStop(0, palette.glow);
        aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, -stemH, capW * 1.9 * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Gently curved stem
        ctx.strokeStyle = '#251a46';
        ctx.lineWidth = Math.max(4, capW * 0.18);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(capW * 0.08, -stemH * 0.5, 0, -stemH);
        ctx.stroke();

        // Glowing cap dome
        const capGrad = ctx.createRadialGradient(0, -stemH - capH * 0.35, 2, 0, -stemH, capW * 0.9);
        capGrad.addColorStop(0, palette.rim);
        capGrad.addColorStop(0.55, palette.cap);
        capGrad.addColorStop(1, '#261447');
        ctx.fillStyle = capGrad;
        ctx.beginPath();
        ctx.ellipse(0, -stemH, capW * 0.85, capH * 0.72, 0, Math.PI, 0, false);
        ctx.quadraticCurveTo(0, -stemH + capH * 0.25, -capW * 0.85, -stemH);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      }
    }

    _drawFloatingSpores(ctx, time) {
      const w = this.width;
      const h = this.height;
      for (const s of this.floatingSpores) {
        const y = ((s.ny - time * s.speedY) % 1 + 1) % 1;
        const x = s.nx + Math.sin(time * 0.8 + s.phase) * s.driftX;
        const alpha = s.alpha * (0.6 + 0.4 * Math.sin(time * 2.2 + s.phase));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(x * w, y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _drawPlanisphereRings(ctx, angle, time, wheelGlow = 0) {
      ctx.save();
      ctx.translate(this.cx, this.cy);

      const outerR = this.radius * 1.05;
      const midR = this.radius * 0.72;
      const innerR = this.radius * 0.38;

      // Recessed translucent glass disc for crisp board visibility
      const discGrad = ctx.createRadialGradient(0, 0, innerR * 0.2, 0, 0, outerR);
      discGrad.addColorStop(0, 'rgba(32, 26, 68, 0.56)');
      discGrad.addColorStop(0.65, 'rgba(18, 16, 46, 0.52)');
      discGrad.addColorStop(1, 'rgba(10, 10, 30, 0.74)');
      ctx.fillStyle = discGrad;
      ctx.beginPath();
      ctx.arc(0, 0, outerR, 0, Math.PI * 2);
      ctx.fill();

      // Soft outer violet-gold rim glow (intensifies smoothly during rotation)
      ctx.save();
      ctx.shadowColor = wheelGlow > 0.05
        ? `rgba(94, 242, 214, ${0.45 + wheelGlow * 0.45})`
        : 'rgba(180, 128, 255, 0.45)';
      ctx.shadowBlur = 22 + wheelGlow * 18;
      ctx.strokeStyle = wheelGlow > 0.05
        ? `rgba(148, 250, 232, ${0.65 + wheelGlow * 0.3})`
        : 'rgba(226, 188, 122, 0.62)';
      ctx.lineWidth = 2.2 + wheelGlow * 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, outerR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Double outer brass bezel
      ctx.strokeStyle = 'rgba(217, 178, 111, 0.28)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, outerR + 12, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(148, 112, 255, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, outerR - 8, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating inner planisphere reticle
      ctx.rotate(angle);

      // Ring 1 (Outer): Counter-rotating constellation mask ring
      ctx.save();
      ctx.rotate(-angle * 0.55);
      const maskOuter = outerR + 34;
      const maskInner = outerR + 12;

      ctx.strokeStyle = 'rgba(186, 134, 255, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, maskOuter, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(217, 178, 111, 0.32)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, maskInner, 0, Math.PI * 2);
      ctx.stroke();

      // Subtle dark glass band for the star wheel mask
      ctx.strokeStyle = 'rgba(24, 18, 52, 0.58)';
      ctx.lineWidth = maskOuter - maskInner - 1;
      ctx.beginPath();
      ctx.arc(0, 0, (maskOuter + maskInner) * 0.5, 0, Math.PI * 2);
      ctx.stroke();

      // 12 constellation divider spokes & glyphs on outer wheel mask
      const wheelGlyphs = ['✦', '☽', '✧', '✶', '⋆', '⟡', '◈', '❈', '⊹', '☼', '⬡', '⟐'];
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI * 2) / 12;
        ctx.strokeStyle = 'rgba(217, 178, 111, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * maskInner, Math.sin(a) * maskInner);
        ctx.lineTo(Math.cos(a) * maskOuter, Math.sin(a) * maskOuter);
        ctx.stroke();

        const ga = a + Math.PI / 12;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(232, 206, 255, ${0.72 + 0.14 * Math.sin(time * 1.5 + i)})`
          : `rgba(170, 245, 236, ${0.68 + 0.14 * Math.sin(time * 1.5 + i)})`;
        ctx.fillText(wheelGlyphs[i], Math.cos(ga) * ((maskOuter + maskInner) * 0.5), Math.sin(ga) * ((maskOuter + maskInner) * 0.5));
      }
      ctx.restore();

      // Ring 2 (Middle): Counter-rotating miniature constellation star patterns
      ctx.save();
      ctx.rotate(-angle * 1.35);
      for (let i = 0; i < 4; i++) {
        const baseA = (i * Math.PI) / 2 + 0.4;
        const p1 = { x: Math.cos(baseA) * (midR - 14), y: Math.sin(baseA) * (midR - 14) };
        const p2 = { x: Math.cos(baseA + 0.18) * (midR + 10), y: Math.sin(baseA + 0.18) * (midR + 10) };
        const p3 = { x: Math.cos(baseA + 0.34) * (midR - 4), y: Math.sin(baseA + 0.34) * (midR - 4) };
        const p4 = { x: Math.cos(baseA + 0.48) * (midR + 12), y: Math.sin(baseA + 0.48) * (midR + 12) };

        ctx.strokeStyle = 'rgba(182, 134, 255, 0.34)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.lineTo(p3.x, p3.y);
        ctx.lineTo(p4.x, p4.y);
        ctx.stroke();

        [p1, p2, p3, p4].forEach((pt, idx) => {
          ctx.fillStyle = idx % 2 === 0 ? 'rgba(218, 255, 248, 0.85)' : 'rgba(222, 186, 255, 0.85)';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, idx === 1 ? 2.6 : 2, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      ctx.restore();

      // Ring 3 (Inner): Faster rotating aperture reticle around Mother Core
      ctx.save();
      ctx.rotate(angle * 0.65);
      ctx.strokeStyle = 'rgba(94, 242, 214, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, innerR * 0.62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Subtle interconnected ambient hyphae lattice on the board surface
      ctx.strokeStyle = 'rgba(94, 242, 214, 0.08)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        const a1 = (i * Math.PI) / 3;
        const a2 = ((i + 1) * Math.PI) / 3;
        const x1 = Math.cos(a1) * midR;
        const y1 = Math.sin(a1) * midR;
        const x2 = Math.cos(a2) * midR;
        const y2 = Math.sin(a2) * midR;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(Math.cos(a1 + 0.25) * innerR * 0.9, Math.sin(a1 + 0.25) * innerR * 0.9, x1, y1);
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo((x1 + x2) * 0.42, (y1 + y2) * 0.42, x2, y2);
        ctx.stroke();
      }

      // Concentric dashed rings
      ctx.setLineDash([4, 7]);
      ctx.strokeStyle = 'rgba(217, 178, 111, 0.26)';
      ctx.beginPath();
      ctx.arc(0, 0, midR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(94, 242, 214, 0.22)';
      ctx.beginPath();
      ctx.arc(0, 0, innerR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Meridian spokes
      ctx.strokeStyle = 'rgba(217, 178, 111, 0.14)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * -outerR, Math.sin(a) * -outerR);
        ctx.lineTo(Math.cos(a) * outerR, Math.sin(a) * outerR);
        ctx.stroke();
      }

      // Glowing embedded star points on the planisphere disc
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6 + 0.26;
        const rDist = i % 2 === 0 ? midR : innerR;
        const sx = Math.cos(a) * rDist;
        const sy = Math.sin(a) * rDist;
        const sp = 0.7 + 0.3 * Math.sin(time * 2.4 + i);
        const starR = (i % 2 === 0 ? 4.5 : 3.2) * sp;

        ctx.fillStyle = i % 2 === 0 ? 'rgba(182, 255, 244, 0.72)' : 'rgba(214, 176, 255, 0.65)';
        ctx.beginPath();
        ctx.moveTo(sx, sy - starR * 1.7);
        ctx.lineTo(sx + starR * 0.45, sy - starR * 0.45);
        ctx.lineTo(sx + starR * 1.7, sy);
        ctx.lineTo(sx + starR * 0.45, sy + starR * 0.45);
        ctx.lineTo(sx, sy + starR * 1.7);
        ctx.lineTo(sx - starR * 0.45, sy + starR * 0.45);
        ctx.lineTo(sx - starR * 1.7, sy);
        ctx.lineTo(sx - starR * 0.45, sy - starR * 0.45);
        ctx.closePath();
        ctx.fill();
      }

      // Degree ticks around outer ring
      ctx.strokeStyle = 'rgba(217, 178, 111, 0.45)';
      for (let i = 0; i < 72; i++) {
        const a = (i * Math.PI * 2) / 72;
        const isMajor = i % 6 === 0;
        const len = isMajor ? 11 : 4.5;
        ctx.lineWidth = isMajor ? 1.6 : 1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (outerR - len), Math.sin(a) * (outerR - len));
        ctx.lineTo(Math.cos(a) * outerR, Math.sin(a) * outerR);
        ctx.stroke();
      }

      // Constellation symbol ring around the bezel
      const symbols = ['✦', '☽', '✧', '✶', '⋆', '⟡', '◈', '❈'];
      ctx.fillStyle = `rgba(232, 206, 255, ${0.58 + 0.14 * Math.sin(time * 1.6)})`;
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < symbols.length; i++) {
        const a = (i * Math.PI * 2) / symbols.length + Math.PI / 8;
        ctx.fillText(symbols[i], Math.cos(a) * (outerR + 25), Math.sin(a) * (outerR + 25));
      }

      // Cardinal glyphs
      const glyphs = ['N', 'E', 'S', 'W'];
      ctx.fillStyle = `rgba(242, 204, 126, ${0.8 + 0.15 * Math.sin(time)})`;
      ctx.font = '600 12px Georgia, serif';
      for (let i = 0; i < 4; i++) {
        const a = -Math.PI / 2 + i * (Math.PI / 2);
        const gx = Math.cos(a) * (outerR + 25);
        const gy = Math.sin(a) * (outerR + 25);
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

    _drawEdges(ctx, state, time, wheelGlow = 0) {
      for (const edge of state.edges) {
        const a = state.nodes[edge.a];
        const b = state.nodes[edge.b];
        if (!a || !b) continue;

        const ctrl = this._getCurveControl(a, b, edge.seed);
        const isFort = edge.fortified;
        const boost = 1 + wheelGlow * 0.9;

        // Outer wide bioluminescent halo (brightens clearly on wheel rotation)
        ctx.save();
        ctx.lineCap = 'round';
        ctx.shadowColor = isFort
          ? `rgba(242, 204, 126, ${0.55 + wheelGlow * 0.4})`
          : `rgba(94, 242, 214, ${0.55 + wheelGlow * 0.4})`;
        ctx.shadowBlur = (isFort ? 16 : 14) * boost;

        ctx.strokeStyle = isFort
          ? `rgba(242, 204, 126, ${0.32 + wheelGlow * 0.34})`
          : `rgba(94, 242, 214, ${0.28 + wheelGlow * 0.38})`;
        ctx.lineWidth = (isFort ? 10 : 8) + wheelGlow * 4.5;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(ctrl.x, ctrl.y, b.x, b.y);
        ctx.stroke();

        // Crisp glowing core filament strand
        ctx.strokeStyle = isFort
          ? wheelGlow > 0.15 ? '#fff0c2' : '#f2cc7e'
          : wheelGlow > 0.15 ? '#d0fff6' : '#5ef2d6';
        ctx.lineWidth = (isFort ? 3.2 : 2.5) + wheelGlow * 1.1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(ctrl.x, ctrl.y, b.x, b.y);
        ctx.stroke();

        // Traveling nutrient pulse (accelerates slightly while wheel rotates)
        const pulseSpeed = (isFort ? 0.58 : 0.44) + wheelGlow * 0.42;
        const t = ((time * pulseSpeed + edge.seed) % 1 + 1) % 1;
        const px = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * ctrl.x + t * t * b.x;
        const py = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * ctrl.y + t * t * b.y;
        ctx.fillStyle = isFort ? '#fff8de' : '#e0fff9';
        ctx.beginPath();
        ctx.arc(px, py, (isFort ? 3.6 : 2.9) + wheelGlow * 1.4, 0, Math.PI * 2);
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
        } else if (node.type === 'spore') {
          glowColor = node.triggered ? 'rgba(255, 77, 136, 0.55)' : 'rgba(226, 72, 128, 0.36)';
          coreColor = node.triggered ? '#ff4d88' : '#4a1530';
          rimColor = '#ff5e96';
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
        if (node.type === 'spore') {
          // Glowing warning ring & cross-warning spikes for dormant spore obstacle
          ctx.strokeStyle = `rgba(255, 94, 150, ${0.45 + 0.35 * Math.sin(time * 5.2 + i)})`;
          ctx.lineWidth = 1.4;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.arc(node.x, node.y, r + 9, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        } else if (node.connected || node.type === 'core') {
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

    _drawMatchFeedback(ctx, state, time) {
      // Target alignment notch(es) on the bezel (supports single & dual targets)
      const outerR = this.radius * 1.05;
      const targets = state.targets && state.targets.length
        ? state.targets
        : [{ angle: state.targetAngle || 0, matched: Boolean(state.aligned) }];

      for (const target of targets) {
        const nx = this.cx + Math.cos(target.angle) * (outerR + 4);
        const ny = this.cy + Math.sin(target.angle) * (outerR + 4);

        ctx.save();
        ctx.fillStyle = target.matched ? '#fff2b2' : 'rgba(217, 178, 111, 0.72)';
        ctx.shadowColor = target.matched ? 'rgba(94, 242, 214, 0.9)' : 'rgba(217, 178, 111, 0.45)';
        ctx.shadowBlur = target.matched ? 18 : 10;
        ctx.beginPath();
        ctx.arc(nx, ny, target.matched ? 7 : 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Expanding glowing shockwave rings on exact constellation match
      if (state.matchRings && state.matchRings.length) {
        for (const ring of state.matchRings) {
          const alpha = Math.max(0, ring.life / ring.maxLife);
          ctx.save();
          ctx.strokeStyle = `rgba(94, 242, 214, ${alpha * 0.85})`;
          ctx.shadowColor = 'rgba(242, 204, 126, 0.7)';
          ctx.shadowBlur = 18;
          ctx.lineWidth = 3.5 * alpha;
          ctx.beginPath();
          ctx.arc(this.cx, this.cy, ring.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Highlight matching anchor stars when aligned
      if (state.aligned) {
        const pulse = 1 + 0.14 * Math.sin(time * 7);
        for (const node of state.nodes) {
          if (node.type === 'anchor') {
            ctx.save();
            ctx.strokeStyle = 'rgba(255, 236, 168, 0.88)';
            ctx.shadowColor = 'rgba(94, 242, 214, 0.8)';
            ctx.shadowBlur = 14;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(node.x, node.y, (node.r + 8) * pulse, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }
      }
    }

    _drawSkyPortal(ctx, state, time) {
      if (state.mode !== 'levelComplete') return;
      const cx = this.cx;
      const cy = this.cy;
      const portalR = this.radius * 0.56;
      const pulse = 1 + 0.06 * Math.sin(time * 3.5);

      ctx.save();
      ctx.translate(cx, cy);

      // Luminous sky-portal core gradient
      const sky = ctx.createRadialGradient(0, 0, 6, 0, 0, portalR * pulse);
      sky.addColorStop(0, 'rgba(235, 255, 252, 0.92)');
      sky.addColorStop(0.32, 'rgba(94, 242, 214, 0.72)');
      sky.addColorStop(0.68, 'rgba(148, 108, 255, 0.52)');
      sky.addColorStop(1, 'rgba(40, 22, 92, 0)');
      ctx.fillStyle = sky;
      ctx.beginPath();
      ctx.arc(0, 0, portalR * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Swirling concentric portal rings
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate(time * (i % 2 === 0 ? 1.1 : -1.4) + i * 1.2);
        ctx.strokeStyle = i === 1 ? 'rgba(242, 204, 126, 0.8)' : 'rgba(160, 255, 244, 0.75)';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([14, 10]);
        ctx.beginPath();
        ctx.arc(0, 0, portalR * (0.38 + i * 0.2), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.setLineDash([]);
      ctx.restore();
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

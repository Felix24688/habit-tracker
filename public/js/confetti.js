const CONFETTI_COLORS = [
  '#DC6444', // terracotta
  '#F5A623', // warm gold
  '#2F855A', // sage green
  '#E85D75', // rose coral
  '#38A3C7', // sky ocean
  '#F6C95E', // sunlit yellow
  '#8C62B5'  // soft berry
];

export class ConfettiEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.rafId = null;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  /**
   * Launches a rich celebratory confetti rain + subtle origin burst.
   */
  launch(originX = this.width / 2, originY = this.height * 0.45) {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    // Wave 1: Burst from the tapped check button
    for (let i = 0; i < 42; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.1;
      const speed = 5.5 + Math.random() * 9.5;
      this.particles.push(this.createParticle({
        x: originX + (Math.random() - 0.5) * 18,
        y: originY + (Math.random() - 0.5) * 18,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        gravity: 0.24 + Math.random() * 0.08,
        life: 115 + Math.random() * 45
      }));
    }

    // Wave 2: Gentle confetti rain falling across the top of the screen
    for (let i = 0; i < 72; i++) {
      this.particles.push(this.createParticle({
        x: Math.random() * this.width,
        y: -15 - Math.random() * 160,
        vx: (Math.random() - 0.5) * 2.6,
        vy: 2.2 + Math.random() * 4.4,
        gravity: 0.09 + Math.random() * 0.05,
        life: 155 + Math.random() * 65
      }));
    }

    if (!this.rafId) {
      this.animate();
    }
  }

  /**
   * Extra-festive double-cannon + golden rain burst for reaching a Streak-Ziel!
   */
  launchGrandCelebration() {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    // Left & right celebratory side cannons
    const origins = [
      { x: this.width * 0.12, y: this.height * 0.65, baseAngle: -Math.PI * 0.34 },
      { x: this.width * 0.88, y: this.height * 0.65, baseAngle: -Math.PI * 0.66 }
    ];

    for (const o of origins) {
      for (let i = 0; i < 48; i++) {
        const angle = o.baseAngle + (Math.random() - 0.5) * 0.7;
        const speed = 7 + Math.random() * 11;
        this.particles.push(this.createParticle({
          x: o.x,
          y: o.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 0.22 + Math.random() * 0.08,
          life: 145 + Math.random() * 55
        }));
      }
    }

    // Lush overhead rain
    for (let i = 0; i < 95; i++) {
      this.particles.push(this.createParticle({
        x: Math.random() * this.width,
        y: -20 - Math.random() * 240,
        vx: (Math.random() - 0.5) * 3.0,
        vy: 2.0 + Math.random() * 4.5,
        gravity: 0.085 + Math.random() * 0.05,
        life: 175 + Math.random() * 75
      }));
    }

    if (!this.rafId) {
      this.animate();
    }
  }

  createParticle({ x, y, vx, vy, gravity, life }) {
    const shapes = ['rect', 'ribbon', 'circle'];
    return {
      x,
      y,
      vx,
      vy,
      gravity,
      drag: 0.988,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 9,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      shape: shapes[Math.floor(Math.random() * shapes.length)],
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.24,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.08 + Math.random() * 0.1,
      age: 0,
      life
    };
  }

  animate() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += 1;
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.wobble += p.wobbleSpeed;
      p.x += p.vx + Math.sin(p.wobble) * 0.75;
      p.y += p.vy;
      p.rotation += p.rotationSpeed;

      const progress = p.age / p.life;
      if (progress >= 1 || p.y > this.height + 40) {
        this.particles.splice(i, 1);
        continue;
      }

      const alpha = progress > 0.72 ? 1 - (progress - 0.72) / 0.28 : 1;
      const tilt = Math.cos(p.wobble * 1.3);

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.w * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'ribbon') {
        ctx.scale(1, Math.max(0.25, Math.abs(tilt)));
        ctx.fillRect(-p.w * 0.5, -p.h * 0.65, p.w * 0.7, p.h * 1.4);
      } else {
        ctx.scale(Math.max(0.25, Math.abs(tilt)), 1);
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    }

    if (this.particles.length > 0) {
      this.rafId = requestAnimationFrame(() => this.animate());
    } else {
      ctx.clearRect(0, 0, this.width, this.height);
      this.rafId = null;
    }
  }
}

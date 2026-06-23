/* ============================
   Effects Manager — Particles & Visual FX
   ============================ */
class EffectsManager {
  constructor() {
    this.container = null;
    this.flashOverlay = null;
  }

  init() {
    this.container = document.getElementById('particles-container');
    this.flashOverlay = document.getElementById('flash-overlay');
  }

  // --- Flash Effects ---
  flash(type) {
    this.flashOverlay.className = '';
    void this.flashOverlay.offsetWidth; // force reflow
    this.flashOverlay.classList.add(`flash-${type}`);
    setTimeout(() => {
      this.flashOverlay.className = '';
    }, 600);
  }

  flashCorrect() { this.flash('correct'); }
  flashWrong() { this.flash('wrong'); }
  flashBuzz() { this.flash('buzz'); }

  // --- Particle Systems ---
  createParticle(x, y, color, size, duration) {
    const el = document.createElement('div');
    el.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      border-radius: 50%;
      left: ${x}px;
      top: ${y}px;
      pointer-events: none;
      z-index: 101;
    `;
    this.container.appendChild(el);

    const angle = Math.random() * Math.PI * 2;
    const velocity = 100 + Math.random() * 200;
    const vx = Math.cos(angle) * velocity;
    const vy = Math.sin(angle) * velocity - 150;

    const startTime = performance.now();

    const animate = (now) => {
      const elapsed = (now - startTime) / 1000;
      const progress = elapsed / (duration / 1000);

      if (progress >= 1) {
        el.remove();
        return;
      }

      const px = x + vx * elapsed;
      const py = y + vy * elapsed + 0.5 * 400 * elapsed * elapsed;

      el.style.left = px + 'px';
      el.style.top = py + 'px';
      el.style.opacity = 1 - progress;
      el.style.transform = `scale(${1 - progress * 0.5}) rotate(${elapsed * 360}deg)`;

      requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }

  // Confetti burst (正解時)
  confetti(centerX, centerY, count = 30) {
    const colors = ['#FFD93D', '#FF6B6B', '#4ADE80', '#60A5FA', '#F472B6', '#A78BFA', '#FB923C'];

    for (let i = 0; i < count; i++) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      const size = 4 + Math.random() * 8;
      const x = centerX + (Math.random() - 0.5) * 60;
      const y = centerY + (Math.random() - 0.5) * 40;

      setTimeout(() => {
        this.createConfetti(x, y, color, size);
      }, Math.random() * 200);
    }
  }

  createConfetti(x, y, color, size) {
    const el = document.createElement('div');
    const isSquare = Math.random() > 0.5;
    el.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${isSquare ? size : size * 0.5}px;
      background: ${color};
      border-radius: ${isSquare ? '2px' : '50%'};
      left: ${x}px;
      top: ${y}px;
      pointer-events: none;
      z-index: 101;
    `;
    this.container.appendChild(el);

    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI;
    const velocity = 200 + Math.random() * 300;
    const vx = Math.cos(angle) * velocity;
    const vy = Math.sin(angle) * velocity;
    const rotSpeed = (Math.random() - 0.5) * 720;
    const duration = 1500 + Math.random() * 1000;
    const startTime = performance.now();

    const animate = (now) => {
      const elapsed = (now - startTime) / 1000;
      const progress = (now - startTime) / duration;

      if (progress >= 1) {
        el.remove();
        return;
      }

      const px = x + vx * elapsed;
      const py = y + vy * elapsed + 0.5 * 600 * elapsed * elapsed;

      el.style.left = px + 'px';
      el.style.top = py + 'px';
      el.style.opacity = Math.max(0, 1 - progress);
      el.style.transform = `rotate(${rotSpeed * elapsed}deg) scaleX(${Math.cos(elapsed * 10)})`;

      requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }

  // Star burst (コンボ時)
  starBurst(centerX, centerY) {
    const colors = ['#FFD93D', '#FBBF24', '#FFE66D'];
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const color = colors[i % colors.length];
      this.createStar(centerX, centerY, angle, color);
    }
  }

  createStar(x, y, angle, color) {
    const el = document.createElement('div');
    el.innerHTML = '⭐';
    el.style.cssText = `
      position: absolute;
      left: ${x}px;
      top: ${y}px;
      font-size: 16px;
      pointer-events: none;
      z-index: 101;
    `;
    this.container.appendChild(el);

    const velocity = 150 + Math.random() * 100;
    const vx = Math.cos(angle) * velocity;
    const vy = Math.sin(angle) * velocity;
    const startTime = performance.now();
    const duration = 800;

    const animate = (now) => {
      const elapsed = (now - startTime) / 1000;
      const progress = (now - startTime) / duration;

      if (progress >= 1) {
        el.remove();
        return;
      }

      el.style.left = (x + vx * elapsed) + 'px';
      el.style.top = (y + vy * elapsed) + 'px';
      el.style.opacity = 1 - progress;
      el.style.transform = `scale(${1 + progress}) rotate(${elapsed * 360}deg)`;

      requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }

  // Screen shake
  screenShake(intensity = 5, duration = 300) {
    const body = document.body;
    const startTime = performance.now();

    const shake = (now) => {
      const elapsed = now - startTime;
      if (elapsed >= duration) {
        body.style.transform = '';
        return;
      }

      const progress = elapsed / duration;
      const dampening = 1 - progress;
      const x = (Math.random() - 0.5) * 2 * intensity * dampening;
      const y = (Math.random() - 0.5) * 2 * intensity * dampening;

      body.style.transform = `translate(${x}px, ${y}px)`;
      requestAnimationFrame(shake);
    };

    requestAnimationFrame(shake);
  }

  // Ripple effect (早押し)
  ripple(x, y) {
    const el = document.createElement('div');
    el.style.cssText = `
      position: absolute;
      left: ${x}px;
      top: ${y}px;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      border: 3px solid rgba(255, 217, 61, 0.8);
      pointer-events: none;
      z-index: 101;
      transform: translate(-50%, -50%);
    `;
    this.container.appendChild(el);

    const startTime = performance.now();
    const duration = 600;

    const animate = (now) => {
      const progress = (now - startTime) / duration;
      if (progress >= 1) {
        el.remove();
        return;
      }

      const scale = 1 + progress * 20;
      el.style.transform = `translate(-50%, -50%) scale(${scale})`;
      el.style.opacity = 1 - progress;

      requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }

  // Full screen celebration
  celebrate() {
    const w = window.innerWidth;
    const h = window.innerHeight;

    // Multiple confetti bursts
    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        this.confetti(
          Math.random() * w,
          Math.random() * (h * 0.5),
          20
        );
      }, i * 300);
    }
  }

  // Clear all particles
  clear() {
    if (this.container) {
      this.container.innerHTML = '';
    }
  }
}

// Global instance
const effectsManager = new EffectsManager();

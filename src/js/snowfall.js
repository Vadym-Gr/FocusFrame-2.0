export function initSnowfall() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const colors = ['#d6dde4', '#d6dde4', '#d8bd7c'];
  let canvas = null;
  let context = null;
  let flakes = [];
  let width = 0;
  let height = 0;
  let frame = 0;
  let previousTime = 0;

  const random = (min, max) => min + Math.random() * (max - min);

  // One reusable crystal outline; scale and rotate it for each snowflake.
  const crystal = new Path2D();
  for (let arm = 0; arm < 6; arm += 1) {
    const angle = (arm * Math.PI) / 3;
    const point = (x, y) => [
      x * Math.cos(angle) - y * Math.sin(angle),
      x * Math.sin(angle) + y * Math.cos(angle),
    ];
    crystal.moveTo(0, 0);
    crystal.lineTo(...point(0, -1));
    crystal.moveTo(...point(-0.22, -0.72));
    crystal.lineTo(...point(0, -0.5));
    crystal.lineTo(...point(0.22, -0.72));
  }

  function createFlake(fromTop = false) {
    return {
      x: random(0, width),
      y: fromTop ? random(-30, -10) : random(0, height),
      radius: random(1.6, 4.4),
      speed: random(12, 27),
      drift: random(3, 10),
      phase: random(0, Math.PI * 2),
      rotation: random(0, Math.PI * 2),
      spin: random(-0.12, 0.12),
      opacity: random(0.28, 0.65),
      color: colors[Math.floor(Math.random() * colors.length)],
    };
  }

  function resize() {
    if (!canvas) return;
    const oldWidth = width;
    const oldHeight = height;
    width = document.documentElement.clientWidth;
    height = window.innerHeight;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    context.setTransform(density, 0, 0, density, 0, 0);

    flakes.forEach(flake => {
      flake.x *= width / oldWidth;
      flake.y *= height / oldHeight;
    });
    const count = Math.max(12, Math.min(56, Math.round(width / 30)));
    flakes = flakes.slice(0, count);
    while (flakes.length < count) flakes.push(createFlake());
  }

  function draw(time) {
    frame = requestAnimationFrame(draw);
    // Thirty frames per second are enough for this slow decorative movement.
    if (previousTime && time - previousTime < 1000 / 30) return;
    const elapsed = previousTime
      ? Math.min((time - previousTime) / 1000, 0.1)
      : 0;
    previousTime = time;
    context.clearRect(0, 0, width, height);

    flakes.forEach((flake, index) => {
      flake.y += flake.speed * elapsed;
      flake.phase += elapsed * 0.35;
      flake.rotation += flake.spin * elapsed;
      if (flake.y > height + 12) {
        flakes[index] = createFlake(true);
        return;
      }

      context.save();
      context.translate(flake.x + Math.sin(flake.phase) * flake.drift, flake.y);
      context.rotate(flake.rotation);
      context.scale(flake.radius, flake.radius);
      context.globalAlpha = flake.opacity;
      context.strokeStyle = flake.color;
      context.lineWidth = 0.7 / flake.radius;
      context.lineCap = 'round';
      context.stroke(crystal);
      context.restore();
    });
  }

  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
  }

  function sync() {
    pause();
    if (reducedMotion.matches) {
      canvas?.remove();
      canvas = null;
      context = null;
      flakes = [];
      return;
    }

    if (!canvas) {
      canvas = document.createElement('canvas');
      context = canvas.getContext('2d');
      if (!context) {
        canvas = null;
        return;
      }
      canvas.className = 'snowfall';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.append(canvas);
      resize();
    }

    if (!document.hidden) frame = requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
  sync();
}

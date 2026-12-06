export function initSantaRide() {
  const scene = document.querySelector('.santa-ride');
  const actor = scene?.querySelector('.santa-ride-actor');
  if (!scene || !actor) return;

  const initialDelay = 20 * 1000;
  const repeatDelay = 5 * 60 * 1000;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let loaded = false;
  let nextAppearance = 0;
  let timer = 0;
  let animation = null;
  let direction = 'right';

  function schedule() {
    clearTimeout(timer);
    if (!loaded || reducedMotion.matches || document.hidden || animation)
      return;
    timer = setTimeout(ride, Math.max(0, nextAppearance - performance.now()));
  }

  function ride() {
    if (reducedMotion.matches || document.hidden) return;
    scene.dataset.direction = direction;
    scene.hidden = false;
    const positions = [
      'translateX(calc(-100% - 24px))',
      'translateX(calc(100vw + 24px))',
    ];
    if (direction === 'left') positions.reverse();

    animation = actor.animate(
      positions.map(transform => ({ transform })),
      { duration: 18000, easing: 'linear', fill: 'both' }
    );
    direction = direction === 'right' ? 'left' : 'right';
    // Measure the five-minute interval between the starts of successive rides.
    nextAppearance = performance.now() + repeatDelay;
    animation.onfinish = () => {
      animation.cancel();
      animation = null;
      scene.hidden = true;
      schedule();
    };
  }

  function start() {
    loaded = true;
    nextAppearance = performance.now() + initialDelay;
    schedule();
  }

  document.addEventListener('visibilitychange', () => {
    clearTimeout(timer);
    if (document.hidden) {
      animation?.pause();
    } else {
      // Avoid consecutive catch-up rides after returning to a background tab.
      if (animation) {
        nextAppearance = Math.max(
          nextAppearance,
          performance.now() + repeatDelay
        );
        animation.play();
      }
      schedule();
    }
  });

  reducedMotion.addEventListener('change', () => {
    clearTimeout(timer);
    animation?.cancel();
    animation = null;
    scene.hidden = true;
    direction = 'right';
    nextAppearance = performance.now() + initialDelay;
    schedule();
  });

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
}

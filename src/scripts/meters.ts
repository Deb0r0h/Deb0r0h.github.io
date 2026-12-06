// Le tacche dei livelli si accendono quando entrano nello schermo.

export function initMeters(): void {
  const meters = document.querySelectorAll<HTMLElement>('.meter');
  if (!meters.length) return;

  const root = document.documentElement;
  if (!('IntersectionObserver' in window)) {
    meters.forEach((m) => m.classList.add('is-in'));
    return;
  }

  // senza JS le tacche sono già piene: le "spegniamo" solo se possiamo riaccenderle
  root.classList.add('meters-js');

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  meters.forEach((m) => io.observe(m));
}

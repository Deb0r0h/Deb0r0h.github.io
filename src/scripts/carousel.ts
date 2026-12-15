// Caroselli dei progetti: una slide alla volta. Lo scorrimento è CSS (scroll-snap),
// qui si aggiungono frecce con ritorno all'inizio, contatore e tasti freccia.
// Senza JS restano comunque scorrevoli a swipe/trackpad; i controlli compaiono solo con JS.

export function initCarousels(): void {
  document.querySelectorAll<HTMLElement>('[data-carousel]').forEach((root) => {
    const track = root.querySelector<HTMLElement>('.carousel-track');
    const buttons = root.querySelectorAll<HTMLButtonElement>('.carousel-btn');
    const count = root.querySelector<HTMLElement>('.carousel-count');
    const current = root.querySelector<HTMLElement>('[data-current]');
    if (!track || !buttons.length) return;

    const total = track.children.length;
    const index = () => Math.round(track.scrollLeft / track.clientWidth);
    const go = (i: number) => {
      const next = (i + total) % total;
      track.scrollTo({ left: next * track.clientWidth });
    };

    buttons.forEach((b) => {
      b.hidden = false;
      b.addEventListener('click', () => go(index() + Number(b.dataset.dir)));
    });
    if (count) count.hidden = false;

    let raf = 0;
    track.addEventListener(
      'scroll',
      () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          if (current) current.textContent = String(index() + 1);
        });
      },
      { passive: true },
    );

    track.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      go(index() + (e.key === 'ArrowRight' ? 1 : -1));
    });
  });
}

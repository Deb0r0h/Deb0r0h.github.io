// Header: bordo dopo lo scroll, menu mobile, voce attiva in base alla sezione visibile.

export function initNav(): void {
  const header = document.querySelector<HTMLElement>('.site-header');
  const toggle = document.querySelector<HTMLButtonElement>('.menu-toggle');
  if (!header || !toggle) return;

  const links = Array.from(header.querySelectorAll<HTMLAnchorElement>('.site-nav ol a'));
  const sections = links
    .map((a) => document.getElementById(a.hash.slice(1)))
    .filter((s): s is HTMLElement => s !== null);

  // ---------------------------------------------------------------- menu mobile

  function setOpen(open: boolean): void {
    header!.classList.toggle('is-open', open);
    toggle!.setAttribute('aria-expanded', String(open));
  }

  toggle.addEventListener('click', () => setOpen(!header.classList.contains('is-open')));
  header.querySelectorAll('.site-nav a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  // ---------------------------------------------------------------- scroll

  let ticking = false;

  function update(): void {
    ticking = false;
    const y = window.scrollY;
    header!.classList.toggle('is-scrolled', y > 8);

    // la sezione attiva è l'ultima il cui inizio ha superato un terzo della finestra;
    // a fondo pagina vince l'ultima (Contact può non arrivare mai così in alto)
    const line = window.innerHeight / 3;
    let active: string | null = null;
    for (const s of sections) if (s.getBoundingClientRect().top <= line) active = s.id;
    if (y + window.innerHeight >= document.documentElement.scrollHeight - 4 && sections.length) {
      active = sections[sections.length - 1].id;
    }

    links.forEach((a) => {
      const on = a.hash === `#${active}`;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  const onScroll = (): void => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

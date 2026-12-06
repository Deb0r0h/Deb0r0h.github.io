// Navbar fissa dopo un po' di scroll + voce di menu attiva in base alla sezione visibile.

export function initNavbar(): void {
  const header = document.querySelector<HTMLElement>('.header_area');
  if (!header) return;

  const navOffsetTop = header.getBoundingClientRect().height + 50;
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav-item a[href^="#"]'));
  // solo le sezioni che hanno una voce nel menu
  const sections = Array.from(document.querySelectorAll<HTMLElement>('section[id]')).filter((s) =>
    links.some((a) => a.getAttribute('href') === `#${s.id}`),
  );
  let ticking = false;

  function setActive(id: string): void {
    links.forEach((a) => {
      a.closest('.nav-item')?.classList.toggle('active', a.getAttribute('href') === `#${id}`);
    });
  }

  function update(): void {
    ticking = false;
    const scroll = window.scrollY;
    header!.classList.toggle('navbar_fixed', scroll >= navOffsetTop);

    // A fondo pagina l'ultima sezione (Contact) può non raggiungere mai
    // la cima della finestra: in quel caso la attiviamo esplicitamente.
    if (scroll + window.innerHeight >= document.documentElement.scrollHeight - 5) {
      setActive('contatto');
      return;
    }

    for (const section of sections) {
      const top = section.getBoundingClientRect().top + scroll - navOffsetTop;
      if (scroll >= top && scroll < top + section.offsetHeight) setActive(section.id);
    }
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
}

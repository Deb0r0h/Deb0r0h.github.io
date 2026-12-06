// Sostituisce il plugin "collapse" di Bootstrap 4 (e quindi jQuery) per il menu mobile.
// Usa le stesse classi (.collapse / .collapsing / .show), così l'animazione di
// apertura e chiusura resta quella definita dal CSS di Bootstrap.

const DURATION = 350; // .collapsing { transition: height .35s ease }

export function initCollapse(): void {
  const toggler = document.querySelector<HTMLButtonElement>('.navbar-toggler');
  const targetId = toggler?.getAttribute('aria-controls');
  const target = targetId ? document.getElementById(targetId) : null;
  if (!toggler || !target) return;

  let busy = false;

  // come emulateTransitionEnd di Bootstrap: chiude comunque se transitionend non arriva
  // (es. prefers-reduced-motion, dove la transizione è disattivata)
  function afterTransition(done: () => void): void {
    let called = false;
    const finish = () => {
      if (called) return;
      called = true;
      target!.removeEventListener('transitionend', finish);
      done();
    };
    target!.addEventListener('transitionend', finish);
    setTimeout(finish, DURATION + 5);
  }

  function show(): void {
    busy = true;
    target!.classList.remove('collapse');
    target!.classList.add('collapsing');
    target!.style.height = '0';
    toggler!.classList.remove('collapsed');
    toggler!.setAttribute('aria-expanded', 'true');
    target!.style.height = `${target!.scrollHeight}px`;
    afterTransition(() => {
      target!.classList.remove('collapsing');
      target!.classList.add('collapse', 'show');
      target!.style.height = '';
      busy = false;
    });
  }

  function hide(): void {
    busy = true;
    target!.style.height = `${target!.getBoundingClientRect().height}px`;
    void target!.offsetHeight; // forza il reflow prima di animare
    target!.classList.add('collapsing');
    target!.classList.remove('collapse', 'show');
    toggler!.classList.add('collapsed');
    toggler!.setAttribute('aria-expanded', 'false');
    target!.style.height = '';
    afterTransition(() => {
      target!.classList.remove('collapsing');
      target!.classList.add('collapse');
      busy = false;
    });
  }

  toggler.addEventListener('click', () => {
    if (busy) return;
    if (target.classList.contains('show')) hide();
    else show();
  });
}

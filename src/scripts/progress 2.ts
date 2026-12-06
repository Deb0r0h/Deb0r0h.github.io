// Riempie le barre delle skill quando la sezione entra nello schermo.
// La durata dell'animazione è nel CSS (.custom-color-bar).

export function initProgressBars(): void {
  const skills = document.getElementById('skills');
  if (!skills) return;

  const fill = () => {
    skills.querySelectorAll<HTMLElement>('.progress-bar').forEach((bar) => {
      bar.style.width = `${bar.getAttribute('aria-valuenow')}%`;
    });
  };

  if (!('IntersectionObserver' in window)) {
    fill();
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      fill();
      observer.disconnect();
    }
  });
  observer.observe(skills);
}

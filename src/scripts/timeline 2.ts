// Animazione della timeline del Resume quando le voci entrano nello schermo.

type TimelineItem = HTMLElement & { _timelineTimer?: number | null };

export function initTimeline(): void {
  const resume = document.querySelector<HTMLElement>('.resume');
  if (!resume || !('IntersectionObserver' in window)) return;

  resume.classList.add('timeline-anim');

  // Si anima entrando nello schermo in entrambe le direzioni di scroll:
  // la voce compare quando ne è visibile almeno il 20% e si resetta solo
  // quando esce del tutto (così non sfarfalla sul bordo).
  const observer = new IntersectionObserver(
    (entries) => {
      let delay = 0;
      for (const entry of entries) {
        const item = entry.target as TimelineItem;
        if (entry.intersectionRatio >= 0.2) {
          if (item.classList.contains('in-view') || item._timelineTimer) continue;
          // ritardo progressivo se più voci entrano insieme
          item._timelineTimer = window.setTimeout(() => {
            item._timelineTimer = null;
            item.classList.add('in-view');
          }, delay);
          delay += 150;
        } else if (!entry.isIntersecting) {
          if (item._timelineTimer) clearTimeout(item._timelineTimer);
          item._timelineTimer = null;
          item.classList.remove('in-view');
        }
      }
    },
    { threshold: [0, 0.2] },
  );

  resume.querySelectorAll<HTMLElement>('.resume-item').forEach((item) => observer.observe(item));
}

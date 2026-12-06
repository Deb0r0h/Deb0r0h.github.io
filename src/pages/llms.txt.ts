// /llms.txt: riassunto in markdown del sito per LLM e agenti AI (https://llmstxt.org).
// Generato dagli stessi dati della pagina, così resta allineato.
import type { APIRoute } from 'astro';
import { site } from '../data/site';
import { contacts } from '../data/contacts';
import { education, experience } from '../data/resume';
import { projects } from '../data/projects';
import { programming, other, languages } from '../data/skills';
import { tr, ui } from '../i18n';

const stripHtml = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
const t = ui.en;

export const GET: APIRoute = ({ site: base }) => {
  const url = (path: string) => new URL(path, base).href;
  const published = projects.filter((p) => !p.draft);

  const lines = [
    `# ${site.name}`,
    '',
    `> ${t.metaDescription}`,
    '',
    `${site.name} is a ${site.role.toLowerCase()} based in ${site.location.en.replace(', IT', ', Italy')}. Areas: ${site.roles.join(', ')}.`,
    '',
    stripHtml(t.heroLead),
    '',
    stripHtml(t.aboutLead),
    '',
    stripHtml(t.resumeIntro),
    '',
    '## Experience',
    '',
    ...experience.map((e) => {
      const company = e.company ? ` at [${e.company.name}](${e.company.url})` : '';
      const place = e.place ? `, ${e.place.en}` : '';
      return `- **${e.title.en}${company}** (${e.period.replace('ongoing', 'present')}${place}): ${e.points.en.join('; ')}`;
    }),
    '',
    '## Education',
    '',
    ...education.map(
      (e) => `- **${e.title.en}**${e.subtitle ? `, ${e.subtitle.en}` : ''} (${e.period}), ${e.place.en}`,
    ),
    '',
    ...(published.length
      ? [
          '## Projects',
          '',
          ...published.map(
            (p) =>
              `- **${p.title}** (${p.period}, ${p.context.en}): ${p.description.en}${p.tags.length ? ` Tags: ${p.tags.join(', ')}.` : ''}`,
          ),
          '',
        ]
      : []),
    '## Skills',
    '',
    `- Programming: ${programming.skills.map((s) => tr(s.name, 'en')).join(', ')}`,
    `- Tools & frameworks: ${other.columns.flat().map((s) => tr(s.name, 'en')).join(', ')}`,
    `- Spoken languages: ${languages.skills.map((s) => tr(s.name, 'en') + (s.note ? ` (${tr(s.note, 'en')})` : '')).join(', ')}`,
    '',
    '## Contact',
    '',
    ...contacts.map((c) => `- [${c.name}](${c.href}): ${c.handle}`),
    '',
    '## Links',
    '',
    `- [Website (English)](${url('/')})`,
    `- [Website (Italian)](${url('/it/')})`,
    `- [CV (PDF, English)](${url(site.cvPath.en)})`,
    `- [CV (PDF, Italian)](${url(site.cvPath.it)})`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};

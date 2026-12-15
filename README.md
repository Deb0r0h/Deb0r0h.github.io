# Personal web page

Sito personale costruito con [Astro](https://astro.build) e pubblicato su GitHub Pages
(www.gabrieltaormina.com).

## Sviluppo

```sh
npm install
npm run dev       # server locale su http://localhost:4321
npm run build     # build statica in dist/
npm run preview   # anteprima della build
npm run check     # controllo dei tipi
```

## Struttura

- `src/pages/index.astro`: la pagina, composta dalle sezioni in `src/components/`
- `src/data/`: contenuti (formazione, esperienze, skill, contatti): per aggiornare il CV si modifica qui
- `src/scripts/`: comportamento lato client (navbar, timeline, barre, terminale…)
- `src/styles/style.css`: stile del sito (Bootstrap 4.6 è importato da npm)
- `public/`: file serviti così come sono (immagini, CV in PDF, CNAME)

## Deploy

Ogni push su `main` avvia `.github/workflows/deploy.yml`, che fa la build e la pubblica su GitHub Pages.
In *Settings → Pages* del repository la sorgente deve essere **GitHub Actions**.

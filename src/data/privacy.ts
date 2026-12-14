// Testo della privacy e cookie policy, una versione per lingua.
// I paragrafi sono HTML fidato (scritto qui); `{email}` viene sostituito col contatto reale.
// Se cambia qualcosa nel sito (analytics, form, embed, cookie…) aggiorna il testo e `updated`.
import type { Localized } from '../i18n';

export type Block = string | { list: string[] };

export interface PrivacySection {
  id: string;
  title: Localized;
  body: Localized<Block[]>;
}

export const updated: Localized = { en: '14 December 2026', it: '14 dicembre 2026' };

export const lead: Localized = {
  en: '<strong>No cookies, no analytics, no tracking.</strong> This site does not ask for your consent because it has nothing to ask consent for. Below is what happens to your data anyway.',
  it: '<strong>Nessun cookie, nessuna analisi, nessun tracciamento.</strong> Questo sito non chiede il tuo consenso perché non c’è nulla per cui chiederlo. Qui sotto trovi comunque cosa succede ai tuoi dati.',
};

export const sections: PrivacySection[] = [
  {
    id: 'controller',
    title: { en: 'Data controller', it: 'Titolare del trattamento' },
    body: {
      en: [
        'The data controller is <strong>Gabriel Taormina</strong>, based in Venice (Italy). You can reach me at <a href="mailto:{email}">{email}</a>.',
        'This policy applies to <strong>gabrieltaormina.com</strong> and explains how personal data is processed when you visit it, pursuant to Regulation (EU) 2016/679 (GDPR) and the Italian Personal Data Protection Code (Legislative Decree 196/2003).',
      ],
      it: [
        'Il titolare del trattamento è <strong>Gabriel Taormina</strong>, con sede a Venezia (Italia). Puoi contattarmi a <a href="mailto:{email}">{email}</a>.',
        'Questa informativa riguarda il sito <strong>gabrieltaormina.com</strong> e descrive come vengono trattati i dati personali di chi lo visita, ai sensi del Regolamento (UE) 2016/679 (GDPR) e del Codice in materia di protezione dei dati personali (D.Lgs. 196/2003).',
      ],
    },
  },
  {
    id: 'data',
    title: { en: 'Data processed and why', it: 'Dati trattati e finalità' },
    body: {
      en: [
        {
          list: [
            '<strong>Browsing data.</strong> To deliver a web page, technical data is necessarily processed: IP address, date and time of the request, requested URL, browser and device information, referring page. The site is hosted on GitHub Pages (GitHub, Inc.) and served through Cloudflare, Inc. (DNS, CDN and security). Purpose: delivering the site and keeping it secure. Legal basis: legitimate interest (art. 6(1)(f) GDPR). I do not keep my own copy of these logs and I do not use them to identify or profile visitors; at most I see aggregated statistics (for example number of requests or countries) that do not identify anyone.',
            '<strong>Emails.</strong> If you write to me, I process your email address, your name if you give it, and the content of your message, in order to reply. Legal basis: steps taken at your request before entering into a contract, such as a job or collaboration proposal (art. 6(1)(b)), or my legitimate interest in answering you (art. 6(1)(f)). Providing this data is optional, but without it I cannot reply. I keep the messages for as long as needed to handle your request, then delete them, unless a collaboration follows or the law requires otherwise.',
          ],
        },
        'The interactive terminal on the home page runs entirely in your browser: what you type is not sent to me or to anyone else. No forms on this site send data to a server.',
      ],
      it: [
        {
          list: [
            '<strong>Dati di navigazione.</strong> Per mostrarti una pagina web vengono necessariamente trattati dati tecnici: indirizzo IP, data e ora della richiesta, URL richiesto, informazioni su browser e dispositivo, pagina di provenienza. Il sito è ospitato su GitHub Pages (GitHub, Inc.) ed è servito tramite Cloudflare, Inc. (DNS, CDN e sicurezza). Finalità: erogare il sito e mantenerlo sicuro. Base giuridica: legittimo interesse (art. 6(1)(f) GDPR). Non conservo una copia di questi log e non li uso per identificare o profilare i visitatori; al massimo vedo statistiche aggregate (ad esempio numero di richieste o paesi di provenienza) che non identificano nessuno.',
            '<strong>Email.</strong> Se mi scrivi, tratto il tuo indirizzo email, il tuo nome se lo indichi e il contenuto del messaggio, per risponderti. Base giuridica: misure precontrattuali adottate su tua richiesta, come una proposta di lavoro o collaborazione (art. 6(1)(b)), oppure il mio legittimo interesse a risponderti (art. 6(1)(f)). Fornire questi dati è facoltativo, ma senza non posso risponderti. Conservo i messaggi per il tempo necessario a gestire la richiesta, poi li cancello, salvo che segua una collaborazione o la legge imponga diversamente.',
          ],
        },
        'Il terminale interattivo nella home funziona interamente nel tuo browser: ciò che scrivi non viene inviato a me né ad altri. Nessun modulo di questo sito invia dati a un server.',
      ],
    },
  },
  {
    id: 'cookies',
    title: { en: 'Cookies and similar technologies', it: 'Cookie e tecnologie simili' },
    body: {
      en: [
        'This site does <strong>not</strong> use cookies or similar technologies (such as local storage) for analytics, profiling or advertising, nor to remember your preferences. The language, for example, is determined by the address of the page. Since there is nothing that requires consent, no cookie banner is shown.',
        'Fonts and icons are served by this same site, so your browser does not contact Google Fonts or other third-party networks to display it.',
        'Cloudflare may occasionally set strictly necessary technical cookies for security purposes (for example bot protection). These are not used for tracking and, under art. 122 of the Italian Privacy Code, do not require consent.',
        'If this ever changes, for example by adding analytics, this policy will be updated and your consent asked <em>before</em> anything is stored on your device.',
      ],
      it: [
        'Questo sito <strong>non</strong> usa cookie né tecnologie simili (come il local storage) per analisi, profilazione o pubblicità, né per ricordare le tue preferenze. La lingua, ad esempio, è stabilita dall’indirizzo della pagina. Non essendoci nulla che richieda il consenso, non viene mostrato alcun banner sui cookie.',
        'Font e icone sono serviti dallo stesso sito, quindi il tuo browser non contatta Google Fonts né altre reti di terze parti per visualizzarlo.',
        'Cloudflare può occasionalmente impostare cookie tecnici strettamente necessari per la sicurezza (ad esempio la protezione dai bot). Non servono a tracciarti e, ai sensi dell’art. 122 del Codice Privacy, non richiedono consenso.',
        'Se in futuro qualcosa cambiasse, ad esempio con l’aggiunta di strumenti di analisi, questa informativa verrà aggiornata e ti chiederò il consenso <em>prima</em> di salvare qualsiasi cosa sul tuo dispositivo.',
      ],
    },
  },
  {
    id: 'recipients',
    title: { en: 'Recipients and transfers abroad', it: 'Destinatari e trasferimenti all’estero' },
    body: {
      en: [
        'Your data is not sold or used for advertising. It is handled by the providers that make the site and the contact channel work: GitHub, Inc. (hosting), Cloudflare, Inc. (network and security) and my email provider (Proton AG, Switzerland).',
        'GitHub and Cloudflare are based in the United States. Transfers rely on the EU–US Data Privacy Framework and/or the Standard Contractual Clauses adopted by the European Commission.',
      ],
      it: [
        'I tuoi dati non vengono venduti né usati per pubblicità. Sono gestiti dai fornitori che fanno funzionare il sito e il canale di contatto: GitHub, Inc. (hosting), Cloudflare, Inc. (rete e sicurezza) e il mio fornitore di posta (Proton AG, Svizzera).',
        'GitHub e Cloudflare hanno sede negli Stati Uniti. I trasferimenti si basano sul EU–US Data Privacy Framework e/o sulle Clausole Contrattuali Standard adottate dalla Commissione europea.',
      ],
    },
  },
  {
    id: 'links',
    title: { en: 'External links', it: 'Link esterni' },
    body: {
      en: [
        'The site links to third-party websites such as GitHub, LinkedIn and PLANK. Nothing is loaded from them until you click a link; from that moment their own privacy policies apply, and I am not responsible for them.',
      ],
      it: [
        'Il sito rimanda a siti di terzi come GitHub, LinkedIn e PLANK. Nulla viene caricato da loro finché non clicchi su un link; da quel momento valgono le rispettive informative e io non ne sono responsabile.',
      ],
    },
  },
  {
    id: 'rights',
    title: { en: 'Your rights', it: 'I tuoi diritti' },
    body: {
      en: [
        'You may at any time ask me, at <a href="mailto:{email}">{email}</a>, to:',
        {
          list: [
            'access your personal data and receive a copy (art. 15);',
            'rectify inaccurate data (art. 16);',
            'erase your data (art. 17);',
            'restrict the processing (art. 18);',
            'receive your data in a portable format (art. 20);',
            'object to the processing based on legitimate interest (art. 21).',
          ],
        },
        'I will reply within one month. If you believe your rights have not been respected, you can lodge a complaint with the <a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer">Garante per la protezione dei dati personali</a> or with the supervisory authority of your country.',
      ],
      it: [
        'In qualsiasi momento puoi chiedermi, scrivendo a <a href="mailto:{email}">{email}</a>, di:',
        {
          list: [
            'accedere ai tuoi dati personali e riceverne copia (art. 15);',
            'rettificare dati inesatti (art. 16);',
            'cancellare i tuoi dati (art. 17);',
            'limitare il trattamento (art. 18);',
            'ricevere i tuoi dati in formato portabile (art. 20);',
            'opporti al trattamento fondato sul legittimo interesse (art. 21).',
          ],
        },
        'Ti risponderò entro un mese. Se ritieni che i tuoi diritti non siano stati rispettati, puoi proporre reclamo al <a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer">Garante per la protezione dei dati personali</a> o all’autorità di controllo del tuo paese.',
      ],
    },
  },
  {
    id: 'changes',
    title: { en: 'Changes to this policy', it: 'Modifiche all’informativa' },
    body: {
      en: ['I may update this policy, for example if the site changes. The date at the top of the page shows the latest revision.'],
      it: ['Posso aggiornare questa informativa, ad esempio se il sito cambia. La data in cima alla pagina indica l’ultima revisione.'],
    },
  },
];

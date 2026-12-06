// Finto terminale interattivo della sezione Skills.

import { contacts } from '../data/contacts';
import { site } from '../data/site';

/** token del comando (o della demo) in esecuzione: serve a interromperlo con Ctrl+C */
interface Token {
  cancelled: boolean;
  demo?: boolean;
  wake?: (() => void) | null;
}

interface Command {
  desc: string;
  hidden?: boolean;
  run: (args: string[], tk: Token) => void | Promise<void>;
}

const PROMPT = '<span class="t-user">gabriel@portfolio</span>:<span class="t-path">~</span>$ ';
const SPIN = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
const CANCEL = Symbol('cancel');

export function initTerminal(): void {
  const term = document.getElementById('terminal');
  const body = document.getElementById('terminal-body');
  const out = document.getElementById('terminal-output');
  const form = document.getElementById('terminal-form') as HTMLFormElement | null;
  const input = document.getElementById('terminal-input') as HTMLInputElement | null;
  if (!term || !body || !out || !form || !input) return;

  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  let current: Token | null = null;
  const history: string[] = [];
  let histIdx = 0;

  // ---------------------------------------------------------------- helpers

  function esc(s: unknown): string {
    const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(s).replace(/[&<>"']/g, (c) => map[c]);
  }

  function scroll(): void {
    body!.scrollTop = body!.scrollHeight;
  }

  function print(html: string, cls?: string): HTMLDivElement {
    const el = document.createElement('div');
    el.className = 't-line' + (cls ? ' ' + cls : '');
    el.innerHTML = html === '' ? '&nbsp;' : html;
    out!.appendChild(el);
    scroll();
    return el;
  }

  function pre(cls?: string): HTMLPreElement {
    const el = document.createElement('pre');
    el.className = 't-pre' + (cls ? ' ' + cls : '');
    out!.appendChild(el);
    scroll();
    return el;
  }

  function sleep(ms: number, tk: Token): Promise<void> {
    return new Promise((resolve, reject) => {
      if (tk.cancelled) return reject(CANCEL);
      const t = setTimeout(() => {
        tk.wake = null;
        resolve();
      }, reduced ? 0 : ms);
      tk.wake = () => {
        clearTimeout(t);
        reject(CANCEL);
      };
    });
  }

  function cancel(tk: Token | null): void {
    if (!tk || tk.cancelled) return;
    tk.cancelled = true;
    tk.wake?.();
  }

  // esegue draw(i) per count fotogrammi; con reduced-motion solo l'ultimo
  async function frames(tk: Token, count: number, delay: number, draw: (i: number) => void): Promise<void> {
    if (reduced) {
      draw(count - 1);
      scroll();
      return;
    }
    for (let i = 0; i < count; i++) {
      draw(i);
      scroll();
      await sleep(delay, tk);
    }
  }

  function bar(pct: number, width: number): string {
    const full = Math.round((pct / 100) * width);
    return '█'.repeat(full) + '░'.repeat(width - full);
  }

  function cols(): number {
    const probe = document.createElement('span');
    probe.textContent = 'MMMMMMMMMM';
    probe.style.visibility = 'hidden';
    probe.style.position = 'absolute';
    out!.appendChild(probe);
    const cw = probe.getBoundingClientRect().width / 10 || 8;
    out!.removeChild(probe);
    const style = getComputedStyle(body!);
    const inner = body!.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    return Math.max(20, Math.floor(inner / cw));
  }

  function pick<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function link(href: string, text: string, external: boolean): string {
    const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${esc(href)}"${attrs}>${esc(text)}</a>`;
  }

  // ---------------------------------------------------------------- commands

  const COMMANDS: Record<string, Command> = {
    help: {
      desc: 'list available commands',
      run() {
        print('Available commands:', 't-bold');
        for (const [name, c] of Object.entries(COMMANDS)) {
          if (c.hidden) continue;
          print('  <span class="t-accent">' + name.padEnd(10) + '</span>' + '<span class="t-dim">' + c.desc + '</span>');
        }
        print('<span class="t-dim">…and a few secret ones. Tab completes, ↑/↓ history, Ctrl+C stops.</span>');
      },
    },

    whoami: {
      desc: 'who is this guy?',
      run() {
        print('<span class="t-bold">Gabriel Taormina</span> · Software Engineer @ <span class="t-accent">PLANK</span>');
        print('<span class="t-dim">Robots, computer vision, AI and a fair amount of coffee.</span>');
      },
    },

    neofetch: {
      desc: 'system info, human edition',
      run() {
        const birth = new Date(1999, 11, 27);
        const now = new Date();
        let years = now.getFullYear() - birth.getFullYear();
        const anniv = new Date(now.getFullYear(), 11, 27);
        if (now < anniv) years--;
        const lastBday = new Date(birth.getFullYear() + years, 11, 27);
        const days = Math.floor((now.getTime() - lastBday.getTime()) / 86400000);

        const logo = [
          '   ______ ______',
          '  / ____//_  __/',
          ' / / __   / /   ',
          '/ /_/ /  / /    ',
          '\\____/  /_/     ',
          '                ',
          '                ',
          '                ',
          '                ',
        ];
        const k = (label: string, value: string) => '<span class="t-accent t-bold">' + label + '</span>: ' + value;
        const info = [
          '<span class="t-user t-bold">gabriel</span>@<span class="t-user t-bold">portfolio</span>',
          '<span class="t-dim">─────────────────</span>',
          k('OS', 'Human v' + years + ' (Verona build)'),
          k('Uptime', years + ' years, ' + days + ' days'),
          k('Host', 'Venice, IT'),
          k('Kernel', 'Computer Eng. · AI &amp; Robotics'),
          k('Shell', 'zsh + way too many aliases'),
          k('Stack', 'C++ · Python · TS · ROS · PyTorch'),
          k('Coffee', '<span class="t-yellow">' + bar(80, 10) + '</span> 80%'),
        ];
        const wide = cols() >= 56;
        if (wide) {
          logo.forEach((l, i) => print('<span class="t-accent">' + esc(l) + '</span>   ' + (info[i] || '')));
        } else {
          // schermo stretto: logo sopra, info sotto
          logo.slice(0, 5).forEach((l) => print('<span class="t-accent">' + esc(l) + '</span>'));
          print('');
          info.forEach((l) => print(l));
        }
        print('');
        print(
          (wide ? '                   ' : '') +
            ['#ff5f57', '#febc2e', '#28c840', '#8db4dc', '#89dceb', '#f5c2e7']
              .map((c) => '<span style="color:' + c + '">███</span>')
              .join(''),
        );
      },
    },

    skills: {
      desc: 'the skill cards above, in ASCII',
      async run(_args, tk) {
        const cards = document.querySelectorAll('#skills .card');
        for (const card of cards) {
          const title = card.querySelector('.card-header h4');
          print('');
          print('<span class="t-bold t-accent"># ' + esc(title ? title.textContent!.trim() : '') + '</span>');
          const bars = card.querySelectorAll('.progress-bar');
          if (!bars.length) {
            const names = Array.from(card.querySelectorAll('h5')).map((h) => h.textContent!.trim());
            print(esc(names.join(' · ')));
            continue;
          }
          for (const b of bars) {
            const h5 = b.closest('.progress')?.previousElementSibling;
            let name = '';
            if (h5) {
              const clone = h5.cloneNode(true) as HTMLElement;
              clone.querySelectorAll('.txn').forEach((n) => n.remove());
              name = clone.textContent!.replace(/\s+/g, ' ').trim();
            }
            const value = Number(b.getAttribute('aria-valuenow'));
            const line = print('');
            await frames(tk, 11, 18, (i) => {
              const p = Math.round((value * i) / 10);
              line.innerHTML =
                esc(name.slice(0, 20).padEnd(21)) + '<span class="t-accent">' + bar(p, 20) + '</span> ' + p + '%';
            });
          }
        }
      },
    },

    npm: {
      desc: 'npm install, the usual',
      async run(args, tk) {
        if (args[0] !== 'install' && args[0] !== 'i') {
          print('Usage: npm install', 't-dim');
          return;
        }
        const pkgs = [
          'left-pad', 'is-even', 'is-odd', 'coffee-machine', 'procrastinate', 'stackoverflow-copy-paste',
          'works-on-my-machine', 'semicolon-detector', 'node_modules-black-hole', 'it-compiles',
        ];
        const line = print('');
        await frames(tk, 40, 60, (i) => {
          line.innerHTML =
            '<span class="t-accent">' + SPIN[i % SPIN.length] + '</span> reify: <span class="t-dim">' +
            pkgs[Math.floor(i / 4) % pkgs.length] + '</span>';
        });
        line.innerHTML = '';
        print('added <span class="t-bold">1337</span> packages in 4.2s');
        print('<span class="t-yellow">42</span> packages are looking for funding (so am I, for coffee)');
        print('found <span class="t-green">0</span> vulnerabilities');
      },
    },

    train: {
      desc: 'train a neural network (sort of)',
      async run(_args, tk) {
        print('<span class="t-dim">Loading dataset: 60.000 pictures of coffee cups…</span>');
        await sleep(500, tk);
        const epochs = 5;
        for (let e = 1; e <= epochs; e++) {
          const loss = 0.92 * Math.pow(0.55, e - 1) + Math.random() * 0.02;
          const acc = (100 - Number(loss.toFixed(3)) * 38).toFixed(1);
          const line = print('');
          const label = 'Epoch ' + e + '/' + epochs + ' ';
          await frames(tk, 21, 30, (i) => {
            line.innerHTML = label + '<span class="t-accent">' + bar(i * 5, 20) + '</span> ' + SPIN[i % SPIN.length];
          });
          line.innerHTML =
            label + '<span class="t-accent">' + bar(100, 20) + '</span> loss: <span class="t-yellow">' +
            loss.toFixed(3) + '</span>  acc: <span class="t-green">' + acc + '%</span>';
        }
        print(
          '<span class="t-green">✓</span> Model saved to <span class="t-accent">brain.pt</span> <span class="t-dim">(warning: slight overfitting on espresso)</span>',
        );
      },
    },

    coffee: {
      desc: 'brew some fuel',
      async run(_args, tk) {
        const steps = ['grinding beans', 'heating water to 92°C', 'extracting espresso', 'adding a pinch of love'];
        for (const step of steps) {
          const line = print('');
          await frames(tk, 11, 45, (i) => {
            line.innerHTML =
              '<span class="t-yellow">' + bar(i * 10, 16) + '</span> ' + step +
              (i === 10 ? ' <span class="t-green">✓</span>' : '…');
          });
        }
        const cup = pre('t-yellow');
        const steam = ['  ( (     ', '   ) )    ', '  ( (     '];
        const steam2 = ['   ) )    ', '  ( (     ', '   ) )    '];
        const base = [' ........  ', ' |      |]', ' \\      / ', "  `----'  "];
        await frames(tk, 12, 180, (i) => {
          cup.textContent = (i % 2 ? steam2 : steam).concat(base).join('\n');
        });
        print('Your coffee is ready. Productivity +42%', 't-green');
      },
    },

    matrix: {
      desc: 'follow the white rabbit',
      async run(_args, tk) {
        const w = Math.min(cols(), 80);
        const h = 12;
        const chars = '0101010123456789<>/{}[]$#*+=-:;|ZXYabcdef';
        const drops = Array.from({ length: w }, () => Math.floor(Math.random() * -h * 2));
        const grid = Array.from({ length: h }, () => Array<string>(w).fill(' '));
        const screen = pre('t-green');
        await frames(tk, 70, 55, () => {
          for (let x = 0; x < w; x++) {
            // la colonna sfuma e la goccia scende
            for (let y = 0; y < h; y++) if (Math.random() < 0.08) grid[y][x] = ' ';
            const y = drops[x];
            if (y >= 0 && y < h) grid[y][x] = chars[Math.floor(Math.random() * chars.length)];
            drops[x] = y >= h + Math.random() * 10 ? 0 : y + 1;
          }
          screen.textContent = grid.map((r) => r.join('')).join('\n');
        });
        screen.remove();
        print('<span class="t-green">Wake up, Neo…</span> <span class="t-dim">(the bugs have you)</span>');
      },
    },

    splat: {
      desc: 'render some Gaussian splats',
      async run(_args, tk) {
        const w = Math.min(cols(), 64);
        const h = 13;
        const ramp = ' .·:-=+*#%@';
        const blobs = [
          [0.3, 0.4, 1.1],
          [0.7, 0.6, 0.8],
          [0.5, 0.3, 1.4],
          [0.45, 0.75, 0.9],
        ];
        print('<span class="t-dim">Optimizing 3D Gaussians…</span>');
        const screen = pre('t-accent');
        const status = print('');
        await frames(tk, 80, 50, (f) => {
          const t = f / 12;
          let s = '';
          for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
              const u = x / w;
              const v = y / h;
              let d = 0;
              blobs.forEach((b, i) => {
                const cx = b[0] + 0.18 * Math.sin(t * b[2] + i);
                const cy = b[1] + 0.18 * Math.cos(t * b[2] * 0.8 + i * 2);
                const dx = (u - cx) * 2.2;
                const dy = v - cy;
                d += Math.exp(-(dx * dx + dy * dy) * 18);
              });
              s += ramp[Math.min(ramp.length - 1, Math.floor(d * (ramp.length - 1)))];
            }
            s += '\n';
          }
          screen.textContent = s;
          status.innerHTML =
            '<span class="t-dim">iter ' + String((f + 1) * 375).padStart(5) + '/30000  PSNR ' +
            (18 + (13.4 * (f + 1)) / 80).toFixed(1) + ' dB</span>';
        });
        print('<span class="t-green">✓</span> Rendered. <span class="t-dim">Looks great from this angle. Do not rotate.</span>');
      },
    },

    robot: {
      desc: 'plan and execute a (friendly) trajectory',
      async run(_args, tk) {
        print('<span class="t-dim">[MoveIt] planning trajectory for gesture "wave"…</span>');
        await sleep(500, tk);
        const up = ['   \\[^_^]   ', '     |_|\\   ', '     d b    '];
        const down = ['    [^_^]/  ', '    /|_|    ', '     d b    '];
        const bot = pre('t-accent');
        await frames(tk, 10, 220, (i) => {
          bot.textContent = (i % 2 ? down : up).join('\n');
        });
        print('<span class="t-green">✓</span> Trajectory executed. Hi there! 👋');
      },
    },

    sl: {
      desc: 'typo? choo choo',
      hidden: true,
      async run(_args, tk) {
        const w = cols();
        const car = [
          '      ____                         ',
          ' ____|[] |____  ______  ______     ',
          '|  _   _   _  ||[]  []||[]  []|    ',
          "'-(o)-(o)-(o)-''-o--o-''-o--o-'    ",
        ];
        const smoke = [
          ['  o  O  ', ' O  o   '],
          [' O  o   ', '  o  O  '],
        ];
        const len = car[0].length;
        const train = pre();
        await frames(tk, w + len, 28, (i) => {
          const off = w - i;
          const s = smoke[Math.floor(i / 4) % 2];
          const rows = s.concat(car).map((row) => {
            const padded = off >= 0 ? ' '.repeat(off) + row : row.slice(-off);
            return padded.slice(0, w);
          });
          train.textContent = rows.join('\n');
        });
        train.remove();
        print("<span class=\"t-dim\">You meant 'ls', didn't you?</span>");
      },
    },

    cowsay: {
      desc: 'make the robot say something',
      run(args) {
        const text = args.join(' ') || 'Hire Gabriel, he builds robots!';
        const lines: string[] = [];
        let curr = '';
        for (const wd of text.split(/\s+/)) {
          if ((curr + ' ' + wd).trim().length > 34) {
            lines.push(curr);
            curr = wd;
          } else curr = (curr + ' ' + wd).trim();
        }
        if (curr) lines.push(curr);
        const width = Math.max(...lines.map((l) => l.length));
        const bubble = [' ' + '_'.repeat(width + 2)]
          .concat(lines.map((l) => '< ' + l.padEnd(width) + ' >'))
          .concat([' ' + '-'.repeat(width + 2)]);
        const robot = ['     \\', '      \\   [°_°]', '         /|___|\\', '          d   b'];
        pre().textContent = bubble.concat(robot).join('\n');
        print('<span class="t-dim">(the cow is on vacation, the robot is covering)</span>');
      },
    },

    fortune: {
      desc: 'a random dev wisdom',
      run() {
        print(
          '<span class="t-yellow">' +
            esc(
              pick([
                "There are 10 types of people: those who understand binary and those who don't.",
                "It works on my machine. Then we'll ship your machine.",
                'A robot may not injure a human being… unless the URDF is wrong.',
                '99 little bugs in the code, take one down, patch it around… 127 little bugs in the code.',
                'Weeks of coding can save you hours of planning.',
                'The best thing about a boolean is that even if you are wrong, you are only off by a bit.',
                "Machine learning: when you can't explain it, but it has 98% accuracy.",
                'git commit -m "final" && git commit -m "final2" && git commit -m "final_FINAL"',
              ]),
            ) +
            '</span>',
        );
      },
    },

    git: {
      desc: 'git log, honestly',
      run(args) {
        if (args[0] !== 'log') {
          print('Try <span class="t-accent">git log</span>', 't-dim');
          return;
        }
        [
          ['a1c0ffe', 'feat: add coffee as a hard dependency'],
          ['b16b00b', 'fix: bug introduced by the previous fix'],
          ['0ddba11', 'revert: revert "revert: fix"'],
          ['f00dbad', 'chore: rename x to x2 for clarity'],
          ['deadbee', 'docs: it works, do not touch'],
          ['c0debee', 'init: hello world (1999-12-27)'],
        ].forEach((c) => print('<span class="t-yellow">' + c[0] + '</span> ' + esc(c[1])));
      },
    },

    hire: {
      desc: 'the most important command',
      async run(_args, tk) {
        print('<span class="t-green">✓</span> Excellent choice. Opening a channel…');
        // stessi contatti della sezione Contact (src/data/contacts.ts)
        for (const c of contacts) {
          print('  ' + c.key.padEnd(8) + (c.key.length >= 8 ? ' ' : '') + link(c.href, c.handle, c.external));
        }
        await sleep(1200, tk);
        document.getElementById('contatto')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      },
    },

    ls: {
      desc: 'list files',
      run() {
        print(
          '<span class="t-path t-bold">projects/</span>  <span class="t-path t-bold">skills/</span>  about.txt  <span class="t-green">cv.pdf</span>',
        );
      },
    },

    cat: {
      desc: 'read a file',
      hidden: true,
      run(args) {
        const f = (args[0] || '').toLowerCase();
        if (f === 'about.txt') {
          print('Born in Verona, living in Venice. Passionate about technology, research and software.');
          print('Particularly into AI and how it can make life better.');
        } else if (f === 'cv.pdf') {
          print('<span class="t-dim">%PDF-1.7 ����ÿØ ⍰⍰⍰ ¿binary? ⌁⌁⌁</span>');
          print('Humans prefer <span class="t-accent">open cv</span>.');
        } else if (f === '.secrets') {
          print('🍕 Pineapple on pizza is… no. Some secrets must stay secret.');
        } else if (f) {
          print('cat: ' + esc(args[0]) + ': No such file or directory', 't-err');
        } else {
          print('Usage: cat &lt;file&gt;', 't-dim');
        }
      },
    },

    open: {
      desc: 'open cv',
      hidden: true,
      run(args) {
        const f = (args[0] || '').toLowerCase();
        if (f === 'cv' || f === 'cv.pdf') {
          print('Opening CV…');
          window.open(site.cvPath, '_blank', 'noopener');
        } else {
          print('Usage: open cv', 't-dim');
        }
      },
    },

    cd: {
      desc: '',
      hidden: true,
      run() {
        print("cd: you're already exactly where you need to be.");
      },
    },

    rm: {
      desc: '',
      hidden: true,
      run() {
        print("rm: permission denied. Please don't delete my portfolio 🥺", 't-err');
      },
    },

    vim: {
      desc: '',
      hidden: true,
      async run(_args, tk) {
        print('<span class="t-dim">Entering vim… you are now trapped forever.</span>');
        await sleep(1500, tk);
        print(':q!  <span class="t-dim">— just kidding, you escaped. Rare skill.</span>');
      },
    },

    sudo: {
      desc: '',
      hidden: true,
      async run(args, tk) {
        const rest = args.join(' ');
        if (/make me a sandwich/i.test(rest)) {
          print('Okay. 🥪');
          return;
        }
        if (/rm\s+-rf/.test(rest)) {
          print('🚨 Nice try. This incident will be reported.', 't-err');
          return;
        }
        const line = print('[sudo] password for gabriel: ');
        for (let i = 0; i < 8; i++) {
          await sleep(120, tk);
          line.innerHTML += '*';
        }
        await sleep(400, tk);
        print('gabriel is not in the sudoers file. This incident will be reported.', 't-err');
      },
    },

    date: {
      desc: 'what time is it?',
      run() {
        print(esc(new Date().toString()) + ' <span class="t-dim">(coffee time, probably)</span>');
      },
    },

    echo: {
      desc: 'echo echo echo',
      run(args) {
        print(esc(args.join(' ')));
      },
    },

    history: {
      desc: 'your past mistakes',
      run() {
        if (!history.length) print('No history yet.', 't-dim');
        history.forEach((h, i) => print(String(i + 1).padStart(4) + '  ' + esc(h)));
      },
    },

    clear: {
      desc: 'clean slate',
      run() {
        out!.innerHTML = '';
      },
    },

    exit: {
      desc: 'try to leave',
      async run(_args, tk) {
        print('logout');
        await sleep(600, tk);
        print('Connection to portfolio closed.', 't-dim');
        await sleep(900, tk);
        print('…just kidding, there is no escape. Welcome back! 🙂');
      },
    },
  };

  const ALIASES: Record<string, string> = {
    python: 'train',
    python3: 'train',
    brew: 'coffee',
    robotsay: 'cowsay',
    neo: 'matrix',
    gaussian: 'splat',
    ll: 'ls',
  };

  async function exec(raw: string, tk: Token): Promise<void> {
    const parts = raw.trim().split(/\s+/);
    if (!parts[0]) return;
    const lower = parts[0].toLowerCase();
    const cmd = Object.hasOwn(COMMANDS, ALIASES[lower] ?? lower) ? COMMANDS[ALIASES[lower] ?? lower] : undefined;
    if (!cmd) {
      print('zsh: command not found: ' + esc(parts[0]), 't-err');
      print('Try <span class="t-accent">help</span> to see what I can do.', 't-dim');
      return;
    }
    await cmd.run(parts.slice(1), tk);
  }

  // ---------------------------------------------------------------- runner

  function setBusy(busy: boolean): void {
    form!.classList.toggle('is-busy', busy);
    if (!busy) scroll();
  }

  async function run(raw: string): Promise<void> {
    const tk: Token = { cancelled: false };
    current = tk;
    setBusy(true);
    print(PROMPT + esc(raw), 't-cmd');
    try {
      await exec(raw, tk);
    } catch (e) {
      if (e !== CANCEL) throw e;
      print('^C', 't-dim');
    } finally {
      if (current === tk) current = null;
      setBusy(false);
    }
  }

  // digita un comando a mano, carattere per carattere (per la demo)
  async function typeAndExec(cmd: string, tk: Token): Promise<void> {
    const line = print(PROMPT + '<span class="t-typed"></span><span class="t-cursor"></span>');
    const typed = line.querySelector('.t-typed')!;
    await sleep(500, tk);
    for (const ch of cmd) {
      typed.textContent += ch;
      await sleep(55 + Math.random() * 70, tk);
    }
    await sleep(250, tk);
    line.querySelector('.t-cursor')?.remove();
    await exec(cmd, tk);
  }

  async function demo(): Promise<void> {
    const tk: Token = { cancelled: false, demo: true };
    current = tk;
    setBusy(true);
    try {
      for (const cmd of ['whoami', 'neofetch', 'npm install', 'python train.py']) {
        await typeAndExec(cmd, tk);
        await sleep(900, tk);
      }
      print('');
      print('Your turn! Type <span class="t-accent">help</span> to see what else I can do 👀');
    } catch (e) {
      if (e !== CANCEL) throw e;
      out!.querySelector('.t-cursor')?.remove();
      print('<span class="t-dim">demo interrupted — your turn! Try</span> <span class="t-accent">help</span>');
    } finally {
      if (current === tk) current = null;
      setBusy(false);
    }
  }

  // ---------------------------------------------------------------- events

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (current) return;
    const raw = input.value;
    input.value = '';
    if (raw.trim()) history.push(raw.trim());
    histIdx = history.length;
    void run(raw);
  });

  input.addEventListener('keydown', (e) => {
    // un tasto qualsiasi durante la demo la interrompe
    if (current?.demo) {
      cancel(current);
      return;
    }
    if (e.ctrlKey && (e.key === 'c' || e.key === 'C')) {
      if (current) {
        e.preventDefault();
        cancel(current);
      } else if (input.value) {
        print(PROMPT + esc(input.value) + '^C');
        input.value = '';
      }
      return;
    }
    if (e.ctrlKey && (e.key === 'l' || e.key === 'L')) {
      e.preventDefault();
      if (!current) out.innerHTML = '';
      return;
    }
    // mentre un comando gira la tastiera è ignorata (tranne Ctrl+C sopra)
    if (current) {
      e.preventDefault();
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (histIdx > 0) input.value = history[--histIdx];
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      histIdx = Math.min(history.length, histIdx + 1);
      input.value = history[histIdx] || '';
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const v = input.value.trim().toLowerCase();
      if (!v || v.includes(' ')) return;
      const matches = Object.keys(COMMANDS).filter((n) => !COMMANDS[n].hidden && n.startsWith(v));
      if (matches.length === 1) input.value = matches[0] + ' ';
      else if (matches.length > 1) {
        print(PROMPT + esc(input.value));
        print(matches.map((m) => '<span class="t-accent">' + m + '</span>').join('  '));
      }
    }
  });

  body.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a')) return;
    if (String(window.getSelection() ?? '')) return; // lascia selezionare il testo
    if (current?.demo) cancel(current);
    input.focus({ preventScroll: true });
  });

  // ---------------------------------------------------------------- start

  print('<span class="t-dim">gabriel-sh 1.0 — last login: ' + esc(new Date().toDateString()) + '</span>');

  if (!('IntersectionObserver' in window)) {
    print('Type <span class="t-accent">help</span> to get started.');
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((en) => en.isIntersecting)) {
        observer.disconnect();
        void demo();
      }
    },
    { threshold: 0.4 },
  );
  observer.observe(term);
}

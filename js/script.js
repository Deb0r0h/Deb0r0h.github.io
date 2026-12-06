////////////////////////////////////////// bar ////////////////////////////////////////

$(function () {
    var skills = document.getElementById('skills');
    if (!skills) return;

    function animateProgressBars() {
        $('.progress-bar').each(function () {
            $(this).animate({ width: $(this).attr('aria-valuenow') + '%' }, 1000);
        });
    }

    if (!('IntersectionObserver' in window)) {
        animateProgressBars();
        return;
    }

    var observer = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) {
            animateProgressBars();
            observer.disconnect();
        }
    });
    observer.observe(skills);
});

//////////////////////////////////////////// navbar //////////////////////////////////////

(function ($) {
    'use strict';

    var $header = $('.header_area');
    if (!$header.length) return;

    var nav_offset_top = $('header').height() + 50;
    // solo le sezioni che hanno una voce nel menu
    var $sections = $('section[id]').filter(function () {
        return $('.nav-item a[href="#' + this.id + '"]').length > 0;
    });
    var ticking = false;

    function setActive(id) {
        $('.nav-item').removeClass('active');
        $('.nav-item a[href="#' + id + '"]').closest('.nav-item').addClass('active');
    }

    function update() {
        ticking = false;
        var scroll = $(window).scrollTop();
        $header.toggleClass('navbar_fixed', scroll >= nav_offset_top);

        // A fondo pagina l'ultima sezione (Contact) può non raggiungere mai
        // la cima della finestra: in quel caso la attiviamo esplicitamente.
        if (scroll + window.innerHeight >= document.documentElement.scrollHeight - 5) {
            setActive('contatto');
            return;
        }

        $sections.each(function () {
            var top = $(this).offset().top - nav_offset_top;
            if (scroll >= top && scroll < top + $(this).outerHeight()) {
                setActive(this.id);
            }
        });
    }

    $(window).on('scroll', function () {
        if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(update);
        }
    });
})(jQuery);

////////////////////////////////////////// timeline ////////////////////////////////////////

document.addEventListener("DOMContentLoaded", function () {
    var resume = document.querySelector('.resume');
    if (!resume || !('IntersectionObserver' in window)) return;

    resume.classList.add('timeline-anim');

    // Si anima entrando nello schermo in entrambe le direzioni di scroll:
    // la voce compare quando ne è visibile almeno il 20% e si resetta solo
    // quando esce del tutto (così non sfarfalla sul bordo).
    var observer = new IntersectionObserver(function (entries) {
        var delay = 0;
        entries.forEach(function (entry) {
            var item = entry.target;
            if (entry.intersectionRatio >= 0.2) {
                if (item.classList.contains('in-view') || item._timelineTimer) return;
                // ritardo progressivo se più voci entrano insieme
                item._timelineTimer = setTimeout(function () {
                    item._timelineTimer = null;
                    item.classList.add('in-view');
                }, delay);
                delay += 150;
            } else if (!entry.isIntersecting) {
                clearTimeout(item._timelineTimer);
                item._timelineTimer = null;
                item.classList.remove('in-view');
            }
        });
    }, { threshold: [0, 0.2] });

    resume.querySelectorAll('.resume-item').forEach(function (item) {
        observer.observe(item);
    });
});

////////////////////////////////////////// typing ////////////////////////////////////////

document.addEventListener("DOMContentLoaded", function () {
    if (typeof Typed === 'undefined') return;
    new Typed('#typed-engineering', {
        strings: ['Engineer'],
        typeSpeed: 80,
        backSpeed: 60,
        loop: true
    });
});



////////////////////////////////////////// copyright ////////////////////////////////////////

document.addEventListener("DOMContentLoaded", function () {
    var year = document.getElementById('copyright-year');
    if (year) year.textContent = new Date().getFullYear();
});

////////////////////////////////////////// terminal ////////////////////////////////////////

(function () {
    'use strict';

    const term = document.getElementById('terminal');
    if (!term) return;

    const body = document.getElementById('terminal-body');
    const out = document.getElementById('terminal-output');
    const form = document.getElementById('terminal-form');
    const input = document.getElementById('terminal-input');
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const PROMPT = '<span class="t-user">gabriel@portfolio</span>:<span class="t-path">~</span>$ ';
    const SPIN = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
    const CANCEL = {};

    let current = null;      // token del comando (o della demo) in esecuzione
    const history = [];
    let histIdx = 0;

    // ---------------------------------------------------------------- helpers

    function esc(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function scroll() { body.scrollTop = body.scrollHeight; }

    function print(html, cls) {
        const el = document.createElement('div');
        el.className = 't-line' + (cls ? ' ' + cls : '');
        el.innerHTML = html === '' ? '&nbsp;' : html;
        out.appendChild(el);
        scroll();
        return el;
    }

    function pre(cls) {
        const el = document.createElement('pre');
        el.className = 't-pre' + (cls ? ' ' + cls : '');
        out.appendChild(el);
        scroll();
        return el;
    }

    function sleep(ms, tk) {
        return new Promise(function (resolve, reject) {
            if (tk.cancelled) return reject(CANCEL);
            const t = setTimeout(function () { tk.wake = null; resolve(); }, reduced ? 0 : ms);
            tk.wake = function () { clearTimeout(t); reject(CANCEL); };
        });
    }

    function cancel(tk) {
        if (!tk || tk.cancelled) return;
        tk.cancelled = true;
        if (tk.wake) tk.wake();
    }

    // esegue draw(i) per count fotogrammi; con reduced-motion solo l'ultimo
    async function frames(tk, count, delay, draw) {
        if (reduced) { draw(count - 1); scroll(); return; }
        for (let i = 0; i < count; i++) {
            draw(i);
            scroll();
            await sleep(delay, tk);
        }
    }

    function bar(pct, width) {
        const full = Math.round(pct / 100 * width);
        return '█'.repeat(full) + '░'.repeat(width - full);
    }

    function cols() {
        const probe = document.createElement('span');
        probe.textContent = 'MMMMMMMMMM';
        probe.style.visibility = 'hidden';
        probe.style.position = 'absolute';
        out.appendChild(probe);
        const cw = probe.getBoundingClientRect().width / 10 || 8;
        out.removeChild(probe);
        const style = getComputedStyle(body);
        const inner = body.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        return Math.max(20, Math.floor(inner / cw));
    }

    function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

    // ---------------------------------------------------------------- commands

    const COMMANDS = {
        help: {
            desc: 'list available commands',
            run: function () {
                print('Available commands:', 't-bold');
                Object.keys(COMMANDS).forEach(function (name) {
                    const c = COMMANDS[name];
                    if (c.hidden) return;
                    print('  <span class="t-accent">' + name.padEnd(10) + '</span>' + '<span class="t-dim">' + c.desc + '</span>');
                });
                print('<span class="t-dim">…and a few secret ones. Tab completes, ↑/↓ history, Ctrl+C stops.</span>');
            }
        },

        whoami: {
            desc: 'who is this guy?',
            run: function () {
                print('<span class="t-bold">Gabriel Taormina</span> · Software Engineer @ <span class="t-accent">PLANK</span>');
                print('<span class="t-dim">Robots, computer vision, AI and a fair amount of coffee.</span>');
            }
        },

        neofetch: {
            desc: 'system info, human edition',
            run: function () {
                const birth = new Date(1999, 11, 27);
                const now = new Date();
                let years = now.getFullYear() - birth.getFullYear();
                const anniv = new Date(now.getFullYear(), 11, 27);
                if (now < anniv) years--;
                const lastBday = new Date(birth.getFullYear() + years, 11, 27);
                const days = Math.floor((now - lastBday) / 86400000);

                const logo = [
                    '   ______ ______',
                    '  / ____//_  __/',
                    ' / / __   / /   ',
                    '/ /_/ /  / /    ',
                    '\\____/  /_/     ',
                    '                ',
                    '                ',
                    '                ',
                    '                '
                ];
                const k = function (label, value) { return '<span class="t-accent t-bold">' + label + '</span>: ' + value; };
                const info = [
                    '<span class="t-user t-bold">gabriel</span>@<span class="t-user t-bold">portfolio</span>',
                    '<span class="t-dim">─────────────────</span>',
                    k('OS', 'Human v' + years + ' (Verona build)'),
                    k('Uptime', years + ' years, ' + days + ' days'),
                    k('Host', 'Venice, IT'),
                    k('Kernel', 'Computer Eng. · AI &amp; Robotics'),
                    k('Shell', 'zsh + way too many aliases'),
                    k('Stack', 'C++ · Python · TS · ROS · PyTorch'),
                    k('Coffee', '<span class="t-yellow">' + bar(80, 10) + '</span> 80%')
                ];
                if (cols() >= 56) {
                    logo.forEach(function (l, i) {
                        print('<span class="t-accent">' + esc(l) + '</span>   ' + (info[i] || ''));
                    });
                } else {
                    // schermo stretto: logo sopra, info sotto
                    logo.slice(0, 5).forEach(function (l) { print('<span class="t-accent">' + esc(l) + '</span>'); });
                    print('');
                    info.forEach(function (l) { print(l); });
                }
                print('');
                print((cols() >= 56 ? '                   ' : '') + ['#ff5f57', '#febc2e', '#28c840', '#7b8cff', '#89dceb', '#f5c2e7']
                    .map(function (c) { return '<span style="color:' + c + '">███</span>'; }).join(''));
            }
        },

        skills: {
            desc: 'the skill cards above, in ASCII',
            run: async function (args, tk) {
                const cards = document.querySelectorAll('#skills .card');
                for (const card of cards) {
                    const title = card.querySelector('.card-header h4');
                    print('');
                    print('<span class="t-bold t-accent"># ' + esc(title ? title.textContent.trim() : '') + '</span>');
                    const bars = card.querySelectorAll('.progress-bar');
                    if (!bars.length) {
                        const names = Array.from(card.querySelectorAll('h5')).map(function (h) { return h.textContent.trim(); });
                        print(esc(names.join(' · ')));
                        continue;
                    }
                    for (const b of bars) {
                        const h5 = b.closest('.progress').previousElementSibling;
                        let name = '';
                        if (h5) {
                            const clone = h5.cloneNode(true);
                            clone.querySelectorAll('.txn').forEach(function (n) { n.remove(); });
                            name = clone.textContent.replace(/\s+/g, ' ').trim();
                        }
                        const value = +b.getAttribute('aria-valuenow');
                        const line = print('');
                        await frames(tk, 11, 18, function (i) {
                            const p = Math.round(value * i / 10);
                            line.innerHTML = esc(name.slice(0, 20).padEnd(21)) + '<span class="t-accent">' + bar(p, 20) + '</span> ' + p + '%';
                        });
                    }
                }
            }
        },

        npm: {
            desc: 'npm install, the usual',
            run: async function (args, tk) {
                if (args[0] !== 'install' && args[0] !== 'i') {
                    print('Usage: npm install', 't-dim');
                    return;
                }
                const pkgs = ['left-pad', 'is-even', 'is-odd', 'coffee-machine', 'procrastinate', 'stackoverflow-copy-paste',
                    'works-on-my-machine', 'semicolon-detector', 'node_modules-black-hole', 'it-compiles'];
                const line = print('');
                await frames(tk, 40, 60, function (i) {
                    line.innerHTML = '<span class="t-accent">' + SPIN[i % SPIN.length] + '</span> reify: <span class="t-dim">' + pkgs[Math.floor(i / 4) % pkgs.length] + '</span>';
                });
                line.innerHTML = '';
                print('added <span class="t-bold">1337</span> packages in 4.2s');
                print('<span class="t-yellow">42</span> packages are looking for funding (so am I, for coffee)');
                print('found <span class="t-green">0</span> vulnerabilities');
            }
        },

        train: {
            desc: 'train a neural network (sort of)',
            run: async function (args, tk) {
                print('<span class="t-dim">Loading dataset: 60.000 pictures of coffee cups…</span>');
                await sleep(500, tk);
                const epochs = 5;
                for (let e = 1; e <= epochs; e++) {
                    const loss = (0.92 * Math.pow(0.55, e - 1) + Math.random() * 0.02).toFixed(3);
                    const acc = (100 - loss * 38).toFixed(1);
                    const line = print('');
                    const label = 'Epoch ' + e + '/' + epochs + ' ';
                    await frames(tk, 21, 30, function (i) {
                        line.innerHTML = label + '<span class="t-accent">' + bar(i * 5, 20) + '</span> ' + SPIN[i % SPIN.length];
                    });
                    line.innerHTML = label + '<span class="t-accent">' + bar(100, 20) + '</span> loss: <span class="t-yellow">' + loss + '</span>  acc: <span class="t-green">' + acc + '%</span>';
                }
                print('<span class="t-green">✓</span> Model saved to <span class="t-accent">brain.pt</span> <span class="t-dim">(warning: slight overfitting on espresso)</span>');
            }
        },

        coffee: {
            desc: 'brew some fuel',
            run: async function (args, tk) {
                const steps = ['grinding beans', 'heating water to 92°C', 'extracting espresso', 'adding a pinch of love'];
                for (const step of steps) {
                    const line = print('');
                    await frames(tk, 11, 45, function (i) {
                        line.innerHTML = '<span class="t-yellow">' + bar(i * 10, 16) + '</span> ' + step + (i === 10 ? ' <span class="t-green">✓</span>' : '…');
                    });
                }
                const cup = pre('t-yellow');
                const steam = ['  ( (     ', '   ) )    ', '  ( (     '];
                const base = [' ........  ', ' |      |]', ' \\      / ', '  `----\'  '];
                await frames(tk, 12, 180, function (i) {
                    const s = i % 2 ? ['   ) )    ', '  ( (     ', '   ) )    '] : steam;
                    cup.textContent = s.concat(base).join('\n');
                });
                print('Your coffee is ready. Productivity +42%', 't-green');
            }
        },

        matrix: {
            desc: 'follow the white rabbit',
            run: async function (args, tk) {
                const w = Math.min(cols(), 80);
                const h = 12;
                const chars = '0101010123456789<>/{}[]$#*+=-:;|ZXYabcdef';
                const drops = Array.from({ length: w }, function () { return Math.floor(Math.random() * -h * 2); });
                const grid = Array.from({ length: h }, function () { return Array(w).fill(' '); });
                const screen = pre('t-green');
                await frames(tk, 70, 55, function () {
                    for (let x = 0; x < w; x++) {
                        // la colonna sfuma e la goccia scende
                        for (let y = 0; y < h; y++) if (Math.random() < 0.08) grid[y][x] = ' ';
                        const y = drops[x];
                        if (y >= 0 && y < h) grid[y][x] = chars[Math.floor(Math.random() * chars.length)];
                        drops[x] = y >= h + Math.random() * 10 ? 0 : y + 1;
                    }
                    screen.textContent = grid.map(function (r) { return r.join(''); }).join('\n');
                });
                screen.remove();
                print('<span class="t-green">Wake up, Neo…</span> <span class="t-dim">(the bugs have you)</span>');
            }
        },

        splat: {
            desc: 'render some Gaussian splats',
            run: async function (args, tk) {
                const w = Math.min(cols(), 64);
                const h = 13;
                const ramp = ' .·:-=+*#%@';
                const blobs = [[0.3, 0.4, 1.1], [0.7, 0.6, 0.8], [0.5, 0.3, 1.4], [0.45, 0.75, 0.9]];
                print('<span class="t-dim">Optimizing 3D Gaussians…</span>');
                const screen = pre('t-accent');
                const status = print('');
                await frames(tk, 80, 50, function (f) {
                    const t = f / 12;
                    let s = '';
                    for (let y = 0; y < h; y++) {
                        for (let x = 0; x < w; x++) {
                            const u = x / w;
                            const v = y / h;
                            let d = 0;
                            blobs.forEach(function (b, i) {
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
                    status.innerHTML = '<span class="t-dim">iter ' + String((f + 1) * 375).padStart(5) + '/30000  PSNR ' + (18 + 13.4 * (f + 1) / 80).toFixed(1) + ' dB</span>';
                });
                print('<span class="t-green">✓</span> Rendered. <span class="t-dim">Looks great from this angle. Do not rotate.</span>');
            }
        },

        robot: {
            desc: 'plan and execute a (friendly) trajectory',
            run: async function (args, tk) {
                print('<span class="t-dim">[MoveIt] planning trajectory for gesture "wave"…</span>');
                await sleep(500, tk);
                const up = ['   \\[^_^]   ', '     |_|\\   ', '     d b    '];
                const down = ['    [^_^]/  ', '    /|_|    ', '     d b    '];
                const bot = pre('t-accent');
                await frames(tk, 10, 220, function (i) {
                    bot.textContent = (i % 2 ? down : up).join('\n');
                });
                print('<span class="t-green">✓</span> Trajectory executed. Hi there! 👋');
            }
        },

        sl: {
            desc: 'typo? choo choo',
            hidden: true,
            run: async function (args, tk) {
                const w = cols();
                const car = [
                    '      ____                         ',
                    ' ____|[] |____  ______  ______     ',
                    '|  _   _   _  ||[]  []||[]  []|    ',
                    "'-(o)-(o)-(o)-''-o--o-''-o--o-'    "
                ];
                const smoke = [['  o  O  ', ' O  o   '], [' O  o   ', '  o  O  ']];
                const len = car[0].length;
                const train = pre();
                await frames(tk, w + len, 28, function (i) {
                    const off = w - i;
                    const s = smoke[Math.floor(i / 4) % 2];
                    const rows = s.concat(car).map(function (row) {
                        const padded = off >= 0 ? ' '.repeat(off) + row : row.slice(-off);
                        return padded.slice(0, w);
                    });
                    train.textContent = rows.join('\n');
                });
                train.remove();
                print("<span class=\"t-dim\">You meant 'ls', didn't you?</span>");
            }
        },

        cowsay: {
            desc: 'make the robot say something',
            run: function (args) {
                const text = args.join(' ') || 'Hire Gabriel, he builds robots!';
                const words = text.split(/\s+/);
                const lines = [];
                let curr = '';
                words.forEach(function (wd) {
                    if ((curr + ' ' + wd).trim().length > 34) { lines.push(curr); curr = wd; }
                    else curr = (curr + ' ' + wd).trim();
                });
                if (curr) lines.push(curr);
                const width = Math.max.apply(null, lines.map(function (l) { return l.length; }));
                const bubble = [' ' + '_'.repeat(width + 2)]
                    .concat(lines.map(function (l) { return '< ' + l.padEnd(width) + ' >'; }))
                    .concat([' ' + '-'.repeat(width + 2)]);
                const robot = ['     \\', '      \\   [°_°]', '         /|___|\\', '          d   b'];
                pre().textContent = bubble.concat(robot).join('\n');
                print('<span class="t-dim">(the cow is on vacation, the robot is covering)</span>');
            }
        },

        fortune: {
            desc: 'a random dev wisdom',
            run: function () {
                print('<span class="t-yellow">' + esc(pick([
                    'There are 10 types of people: those who understand binary and those who don\'t.',
                    'It works on my machine. Then we\'ll ship your machine.',
                    'A robot may not injure a human being… unless the URDF is wrong.',
                    '99 little bugs in the code, take one down, patch it around… 127 little bugs in the code.',
                    'Weeks of coding can save you hours of planning.',
                    'The best thing about a boolean is that even if you are wrong, you are only off by a bit.',
                    'Machine learning: when you can\'t explain it, but it has 98% accuracy.',
                    'git commit -m "final" && git commit -m "final2" && git commit -m "final_FINAL"'
                ])) + '</span>');
            }
        },

        git: {
            desc: 'git log, honestly',
            run: function (args) {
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
                    ['c0debee', 'init: hello world (1999-12-27)']
                ].forEach(function (c) {
                    print('<span class="t-yellow">' + c[0] + '</span> ' + esc(c[1]));
                });
            }
        },

        hire: {
            desc: 'the most important command',
            run: async function (args, tk) {
                print('<span class="t-green">✓</span> Excellent choice. Opening a channel…');
                print('  email   <a href="mailto:gabriel.taormina@protonmail.com">gabriel.taormina@protonmail.com</a>');
                print('  github  <a href="https://github.com/Deb0r0h" target="_blank" rel="noopener noreferrer">@Deb0r0h</a>');
                print('  linkedin <a href="https://www.linkedin.com/in/gabriel-taormina-612439288/" target="_blank" rel="noopener noreferrer">/in/gabriel-taormina</a>');
                await sleep(1200, tk);
                const contact = document.getElementById('contatto');
                if (contact) contact.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
            }
        },

        ls: {
            desc: 'list files',
            run: function () {
                print('<span class="t-path t-bold">projects/</span>  <span class="t-path t-bold">skills/</span>  about.txt  <span class="t-green">cv.pdf</span>');
            }
        },

        cat: {
            desc: 'read a file',
            hidden: true,
            run: function (args) {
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
            }
        },

        open: {
            desc: 'open cv',
            hidden: true,
            run: function (args) {
                if ((args[0] || '').toLowerCase() === 'cv' || (args[0] || '').toLowerCase() === 'cv.pdf') {
                    print('Opening CV…');
                    window.open('pdf/CV_github.pdf', '_blank', 'noopener');
                } else {
                    print('Usage: open cv', 't-dim');
                }
            }
        },

        cd: {
            desc: '',
            hidden: true,
            run: function () { print("cd: you're already exactly where you need to be."); }
        },

        rm: {
            desc: '',
            hidden: true,
            run: function () { print('rm: permission denied. Please don\'t delete my portfolio 🥺', 't-err'); }
        },

        vim: {
            desc: '',
            hidden: true,
            run: async function (args, tk) {
                print('<span class="t-dim">Entering vim… you are now trapped forever.</span>');
                await sleep(1500, tk);
                print(':q!  <span class="t-dim">— just kidding, you escaped. Rare skill.</span>');
            }
        },

        sudo: {
            desc: '',
            hidden: true,
            run: async function (args, tk) {
                const rest = args.join(' ');
                if (/make me a sandwich/i.test(rest)) { print('Okay. 🥪'); return; }
                if (/rm\s+-rf/.test(rest)) { print('🚨 Nice try. This incident will be reported.', 't-err'); return; }
                const line = print('[sudo] password for gabriel: ');
                for (let i = 0; i < 8; i++) {
                    await sleep(120, tk);
                    line.innerHTML += '*';
                }
                await sleep(400, tk);
                print('gabriel is not in the sudoers file. This incident will be reported.', 't-err');
            }
        },

        date: {
            desc: 'what time is it?',
            run: function () { print(esc(new Date().toString()) + ' <span class="t-dim">(coffee time, probably)</span>'); }
        },

        echo: {
            desc: 'echo echo echo',
            run: function (args) { print(esc(args.join(' '))); }
        },

        history: {
            desc: 'your past mistakes',
            run: function () {
                if (!history.length) print('No history yet.', 't-dim');
                history.forEach(function (h, i) { print(String(i + 1).padStart(4) + '  ' + esc(h)); });
            }
        },

        clear: {
            desc: 'clean slate',
            run: function () { out.innerHTML = ''; }
        },

        exit: {
            desc: 'try to leave',
            run: async function (args, tk) {
                print('logout');
                await sleep(600, tk);
                print('Connection to portfolio closed.', 't-dim');
                await sleep(900, tk);
                print('…just kidding, there is no escape. Welcome back! 🙂');
            }
        }
    };

    // alias
    const ALIASES = { python: 'train', python3: 'train', brew: 'coffee', robotsay: 'cowsay', neo: 'matrix', gaussian: 'splat', 'll': 'ls' };

    async function exec(raw, tk) {
        const parts = raw.trim().split(/\s+/);
        if (!parts[0]) return;
        let name = parts[0].toLowerCase();
        name = ALIASES[name] || name;
        const cmd = COMMANDS[name];
        if (!cmd) {
            print('zsh: command not found: ' + esc(parts[0]), 't-err');
            print('Try <span class="t-accent">help</span> to see what I can do.', 't-dim');
            return;
        }
        await cmd.run(parts.slice(1), tk);
    }

    // ---------------------------------------------------------------- runner

    function setBusy(busy) { form.classList.toggle('is-busy', busy); if (!busy) scroll(); }

    async function run(raw) {
        const tk = { cancelled: false };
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
    async function typeAndExec(cmd, tk) {
        const line = print(PROMPT + '<span class="t-typed"></span><span class="t-cursor"></span>');
        const typed = line.querySelector('.t-typed');
        await sleep(500, tk);
        for (const ch of cmd) {
            typed.textContent += ch;
            await sleep(55 + Math.random() * 70, tk);
        }
        await sleep(250, tk);
        line.querySelector('.t-cursor').remove();
        await exec(cmd, tk);
    }

    async function demo() {
        const tk = { cancelled: false, demo: true };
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
            const cursor = out.querySelector('.t-cursor');
            if (cursor) cursor.remove();
            print('<span class="t-dim">demo interrupted — your turn! Try</span> <span class="t-accent">help</span>');
        } finally {
            if (current === tk) current = null;
            setBusy(false);
        }
    }

    // ---------------------------------------------------------------- events

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (current) return;
        const raw = input.value;
        input.value = '';
        if (raw.trim()) {
            history.push(raw.trim());
        }
        histIdx = history.length;
        run(raw);
    });

    input.addEventListener('keydown', function (e) {
        // un tasto qualsiasi durante la demo la interrompe
        if (current && current.demo) {
            cancel(current);
            return;
        }
        if (e.ctrlKey && (e.key === 'c' || e.key === 'C')) {
            if (current) { e.preventDefault(); cancel(current); }
            else if (input.value) { print(PROMPT + esc(input.value) + '^C'); input.value = ''; }
            return;
        }
        if (e.ctrlKey && (e.key === 'l' || e.key === 'L')) {
            e.preventDefault();
            if (!current) out.innerHTML = '';
            return;
        }
        // mentre un comando gira la tastiera è ignorata (tranne Ctrl+C sopra)
        if (current) { e.preventDefault(); return; }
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
            if (!v || v.indexOf(' ') !== -1) return;
            const matches = Object.keys(COMMANDS).filter(function (n) { return !COMMANDS[n].hidden && n.indexOf(v) === 0; });
            if (matches.length === 1) input.value = matches[0] + ' ';
            else if (matches.length > 1) {
                print(PROMPT + esc(input.value));
                print(matches.map(function (m) { return '<span class="t-accent">' + m + '</span>'; }).join('  '));
            }
        }
    });

    body.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        if (window.getSelection && String(window.getSelection())) return; // lascia selezionare il testo
        if (current && current.demo) cancel(current);
        input.focus({ preventScroll: true });
    });

    // ---------------------------------------------------------------- start

    print('<span class="t-dim">gabriel-sh 1.0 — last login: ' + esc(new Date().toDateString()) + '</span>');

    if (!('IntersectionObserver' in window)) {
        print('Type <span class="t-accent">help</span> to get started.');
        return;
    }
    const observer = new IntersectionObserver(function (entries) {
        if (entries.some(function (en) { return en.isIntersecting; })) {
            observer.disconnect();
            demo();
        }
    }, { threshold: 0.4 });
    observer.observe(term);
})();

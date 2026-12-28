// Turns the page's sections into desktop windows when the screen has room for them.
(() => {
    const root = document.documentElement;
    const big = matchMedia('(min-width: 900px) and (min-height: 560px)');
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const wins = [...document.querySelectorAll('.win')];
    const taskbar = document.querySelector('.taskbar');
    const byId = (id) => wins.find((w) => w.id === id);
    let top = 10;
    let cascade = 0;

    // Where windows may live: under the menu bar, above the taskbar.
    const area = () => {
        const x = Math.round(document.querySelector('.desk-icons').getBoundingClientRect().right) + 8;
        return { x, y: 76, w: innerWidth - x - 12, h: innerHeight - 140 };
    };

    function place(win) {
        const a = area();
        const homeWidth = Math.min(420, a.w * 0.35);
        const spots = {
            home: [a.x, a.y, homeWidth, a.h],
            'work-clausewise': [a.x + homeWidth + 12, a.y, a.w - homeWidth - 12, a.h],
        };
        const step = (cascade++ % 6) * 28;
        const wide = win.classList.contains('case');
        const [x, y, w, h] = spots[win.id] ?? [a.x + (wide ? 24 : 80) + step, a.y + step, wide ? Math.min(1080, a.w - 60 - step) : Math.min(820, a.w - 200), a.h - step];
        Object.assign(win.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
    }

    // Keeps the title bar reachable.
    function clamp(win) {
        if (!win.style.left) return;
        const x = Math.min(Math.max(parseFloat(win.style.left), 120 - win.offsetWidth), innerWidth - 120);
        const y = Math.min(Math.max(parseFloat(win.style.top), 64), innerHeight - 100);
        Object.assign(win.style, { left: `${x}px`, top: `${y}px` });
    }

    function drawTaskbar() {
        taskbar.replaceChildren(...wins.filter((w) => w.dataset.running).map((win) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = win.dataset.title;
            button.setAttribute('aria-pressed', win.classList.contains('active'));
            button.addEventListener('click', () => (win.classList.contains('active') ? hide(win) : open(win)));
            return button;
        }));
    }

    function focus(win) {
        wins.forEach((w) => w.classList.toggle('active', w === win));
        if (win) win.style.zIndex = ++top;
        drawTaskbar();
    }

    function open(win, from) {
        const fresh = !win.classList.contains('open');
        if (!win.style.left) place(win);
        win.classList.add('open');
        win.dataset.running = '1';
        focus(win);
        clamp(win);
        win.focus({ preventScroll: true });
        if (fresh && from && !still.matches) {
            const a = from.getBoundingClientRect();
            const b = win.getBoundingClientRect();
            win.animate([
                { transformOrigin: 'top left', transform: `translate(${a.x - b.x}px, ${a.y - b.y}px) scale(${a.width / b.width}, ${a.height / b.height})`, opacity: 0.2 },
                { transformOrigin: 'top left', transform: 'none', opacity: 1 },
            ], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
        }
    }

    function hide(win, forget) {
        win.classList.remove('open', 'active');
        if (forget) delete win.dataset.running;
        const next = wins.filter((w) => w.classList.contains('open')).sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
        focus(next);
        next?.focus({ preventScroll: true });
    }

    function maximize(win) {
        if (win.classList.toggle('max')) {
            win.dataset.before = win.style.cssText;
            Object.assign(win.style, { left: '0px', top: '64px', width: `${innerWidth}px`, height: `${innerHeight - 116}px` });
        } else {
            win.style.cssText = win.dataset.before;
            focus(win);
        }
    }

    wins.forEach((win) => {
        win.tabIndex = -1;
        const bar = document.createElement('div');
        bar.className = 'bar';
        bar.innerHTML = '<span></span><button type="button" data-do="min" aria-label="Minimise">–</button><button type="button" data-do="max" aria-label="Maximise">□</button><button type="button" data-do="close" aria-label="Close">×</button>';
        bar.firstChild.textContent = win.dataset.title;
        bar.addEventListener('click', (event) => {
            const act = event.target.dataset.do;
            if (act === 'max') maximize(win);
            else if (act) hide(win, act === 'close');
        });
        bar.addEventListener('dblclick', (event) => { if (!event.target.dataset.do) maximize(win); });
        bar.addEventListener('pointerdown', (event) => {
            if (event.target.dataset.do || win.classList.contains('max')) return;
            const dx = event.clientX - win.offsetLeft;
            const dy = event.clientY - win.offsetTop;
            bar.setPointerCapture(event.pointerId);
            const move = (e) => { win.style.left = `${e.clientX - dx}px`; win.style.top = `${e.clientY - dy}px`; clamp(win); };
            bar.addEventListener('pointermove', move);
            bar.addEventListener('lostpointercapture', () => bar.removeEventListener('pointermove', move), { once: true });
        });
        win.addEventListener('pointerdown', () => { if (root.classList.contains('os') && !win.classList.contains('active')) focus(win); });
        win.prepend(bar);
    });

    function go(hash, from) {
        const win = byId(hash.slice(1));
        if (win) open(win, from);
        return Boolean(win);
    }

    document.addEventListener('click', (event) => {
        const link = event.target.closest('a[href^="#"]');
        if (link && root.classList.contains('os') && go(link.getAttribute('href'), link)) {
            event.preventDefault();
            history.replaceState(null, '', link.getAttribute('href'));
        }
    });
    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || !root.classList.contains('os')) return;
        const win = wins.find((w) => w.classList.contains('active'));
        if (win) hide(win, true);
    });
    addEventListener('hashchange', () => { if (root.classList.contains('os')) go(location.hash); });

    // The live app, loaded only when asked for.
    document.querySelectorAll('.try').forEach((button) => button.addEventListener('click', () => {
        const frame = document.createElement('iframe');
        frame.src = button.dataset.src;
        frame.title = 'Culina, running live';
        frame.sandbox = 'allow-scripts allow-same-origin allow-forms allow-popups';
        const win = button.closest('.win');
        win.querySelector('.shot').replaceChildren(frame);
        button.remove();
        win.classList.add('live');
        if (!win.classList.contains('max')) maximize(win);
        win.querySelector('.win-body').scrollTop = 0;
    }));

    const log = document.querySelector('.term-log');
    const input = document.getElementById('term-in');
    const names = () => wins.map((w) => w.id.replace('work-', '')).filter((n) => n !== 'terminal');
    document.querySelector('.term-line').addEventListener('submit', (event) => {
        event.preventDefault();
        const [command, arg = ''] = input.value.trim().toLowerCase().split(/\s+/);
        input.value = '';
        if (!command) return;
        let out = 'Unknown command. Type help.';
        if (command === 'help') out = 'ls             list what you can open\nopen <name>    open a window\nresume         open the resume\ntheme          light or dark\nclear          empty this screen';
        else if (command === 'ls') out = names().join('\n');
        else if (command === 'open') {
            const win = byId(arg) ?? byId(`work-${arg}`);
            if (win) open(win);
            out = win ? `Opening ${win.dataset.title}` : 'No such window. Try ls.';
        } else if (command === 'resume') { window.open('Michel-Kachouh-Resume.pdf', '_blank', 'noopener'); out = 'Opening the resume'; }
        else if (command === 'theme') { document.querySelector('.theme-toggle').click(); out = 'Switched'; }
        else if (command === 'clear') { log.textContent = ''; return; }
        log.textContent += `\n> ${command} ${arg}\n${out}`;
        event.target.scrollIntoView({ block: 'nearest' });
    });

    const clock = document.querySelector('.clock');
    const tick = () => { clock.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
    tick();
    setInterval(tick, 15000);
    clock.style.display = '';

    function sync() {
        root.classList.toggle('os', big.matches);
        wins.forEach((w) => { w.classList.remove('open', 'active', 'max'); w.removeAttribute('style'); delete w.dataset.running; });
        taskbar.replaceChildren();
        cascade = 0;
        if (!big.matches) return;
        scrollTo(0, 0);
        open(byId('home'));
        open(byId('work-clausewise'), document.querySelector('.desk-icons a'));
        if (location.hash) go(location.hash);
    }
    big.addEventListener('change', sync);
    addEventListener('resize', () => wins.forEach((w) => { if (w.classList.contains('open') && !w.classList.contains('max')) clamp(w); }));
    sync();
})();

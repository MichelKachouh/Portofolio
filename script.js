const themeToggle = document.getElementById('dark-light-toggle');
const themeLabel = themeToggle.querySelector('.theme-label');

function setTheme(isDark) {
    document.body.classList.toggle('dark-mode', isDark);
    themeLabel.textContent = isDark ? 'Light' : 'Dark';
    themeToggle.setAttribute('aria-label', `Switch to ${isDark ? 'light' : 'dark'} mode`);
}

const savedTheme = localStorage.getItem('portfolio-theme');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
setTheme(savedTheme ? savedTheme === 'dark' : prefersDark);

themeToggle.addEventListener('click', () => {
    const isDark = !document.body.classList.contains('dark-mode');
    setTheme(isDark);
    localStorage.setItem('portfolio-theme', isDark ? 'dark' : 'light');
});

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function initMotion() {
    if (prefersReducedMotion.matches) {
        document.documentElement.classList.add('motion-ready');
        return;
    }

    const revealGroups = [
        ['.about .section-index', '.about h2', '.about-copy'],
        ['.projects-header .section-index', '.projects-header h2', '.projects-header > p'],
        ['.project-card'],
        ['.github-banner'],
        ['.contact .section-index', '.contact-kicker', '.contact h2', '.contact-copy', '#contact-form'],
        ['footer']
    ];

    revealGroups.forEach((selectors) => {
        const elements = selectors.flatMap((selector) => [...document.querySelectorAll(selector)]);
        elements.forEach((element, index) => {
            element.classList.add('reveal');
            element.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 90}ms`);
        });
    });

    document.documentElement.classList.add('motion-ready');

    const pageWipe = document.createElement('div');
    pageWipe.className = 'page-wipe';
    pageWipe.setAttribute('aria-hidden', 'true');
    document.body.append(pageWipe);

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });

    document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

    const portrait = document.querySelector('.hero-portrait');
    if (portrait && window.matchMedia('(pointer: fine)').matches) {
        portrait.addEventListener('pointermove', (event) => {
            const bounds = portrait.getBoundingClientRect();
            const x = (event.clientX - bounds.left) / bounds.width - 0.5;
            const y = (event.clientY - bounds.top) / bounds.height - 0.5;
            portrait.style.setProperty('--portrait-x', `${x * 10}px`);
            portrait.style.setProperty('--portrait-y', `${y * 10}px`);
        });
        portrait.addEventListener('pointerleave', () => {
            portrait.style.setProperty('--portrait-x', '0px');
            portrait.style.setProperty('--portrait-y', '0px');
        });
    }

    const sections = [...document.querySelectorAll('main section[id]')];
    const navLinks = [...document.querySelectorAll('.site-header nav a')];
    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            navLinks.forEach((link) => {
                const active = link.getAttribute('href') === `#${entry.target.id}`;
                link.classList.toggle('is-active', active);
                if (active) link.setAttribute('aria-current', 'true');
                else link.removeAttribute('aria-current');
            });
        });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach((section) => navObserver.observe(section));

    const scrollProgress = document.createElement('div');
    scrollProgress.className = 'scroll-progress';
    scrollProgress.setAttribute('aria-hidden', 'true');
    document.body.prepend(scrollProgress);

    let scrollTicking = false;
    function updateScrollProgress() {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
        scrollProgress.style.transform = `scaleX(${Math.min(Math.max(progress, 0), 1)})`;
        scrollTicking = false;
    }
    window.addEventListener('scroll', () => {
        if (scrollTicking) return;
        scrollTicking = true;
        requestAnimationFrame(updateScrollProgress);
    }, { passive: true });
    updateScrollProgress();

    let parallaxTicking = false;
    function updateParallax() {
        const scrollY = window.scrollY;
        const heroProgress = Math.min(scrollY / Math.max(window.innerHeight, 1), 1);
        document.documentElement.style.setProperty('--hero-scroll', heroProgress.toFixed(3));
        document.documentElement.style.setProperty('--page-scroll-y', `${scrollY}px`);
        parallaxTicking = false;
    }
    window.addEventListener('scroll', () => {
        if (parallaxTicking) return;
        parallaxTicking = true;
        requestAnimationFrame(updateParallax);
    }, { passive: true });
    updateParallax();

    if (window.matchMedia('(pointer: fine)').matches) {
        const spotlight = document.createElement('div');
        spotlight.className = 'cursor-spotlight';
        spotlight.setAttribute('aria-hidden', 'true');
        document.body.append(spotlight);

        window.addEventListener('pointermove', (event) => {
            spotlight.style.setProperty('--cursor-x', `${event.clientX}px`);
            spotlight.style.setProperty('--cursor-y', `${event.clientY}px`);
            spotlight.classList.add('is-active');
        }, { passive: true });
        document.documentElement.addEventListener('mouseleave', () => spotlight.classList.remove('is-active'));

        document.querySelectorAll('.project-card').forEach((card) => {
            card.addEventListener('pointermove', (event) => {
                const bounds = card.getBoundingClientRect();
                const x = (event.clientX - bounds.left) / bounds.width - 0.5;
                const y = (event.clientY - bounds.top) / bounds.height - 0.5;
                card.style.setProperty('--tilt-x', `${y * -4}deg`);
                card.style.setProperty('--tilt-y', `${x * 5}deg`);
                card.style.setProperty('--glow-x', `${(x + 0.5) * 100}%`);
                card.style.setProperty('--glow-y', `${(y + 0.5) * 100}%`);
                card.style.setProperty('--art-x', `${x * -10}px`);
                card.style.setProperty('--art-y', `${y * -10}px`);
            });
            card.addEventListener('pointerleave', () => {
                card.style.setProperty('--tilt-x', '0deg');
                card.style.setProperty('--tilt-y', '0deg');
                card.style.setProperty('--art-x', '0px');
                card.style.setProperty('--art-y', '0px');
            });
        });

        document.querySelectorAll('.button, form button').forEach((button) => {
            button.addEventListener('pointermove', (event) => {
                const bounds = button.getBoundingClientRect();
                const x = event.clientX - bounds.left - bounds.width / 2;
                const y = event.clientY - bounds.top - bounds.height / 2;
                button.style.setProperty('--magnet-x', `${x * 0.12}px`);
                button.style.setProperty('--magnet-y', `${y * 0.18}px`);
            });
            button.addEventListener('pointerleave', () => {
                button.style.setProperty('--magnet-x', '0px');
                button.style.setProperty('--magnet-y', '0px');
            });
        });
    }

    document.querySelectorAll('.skill-row li, .tags li').forEach((chip) => {
        chip.addEventListener('pointerenter', () => chip.classList.add('is-bouncing'));
        chip.addEventListener('animationend', () => chip.classList.remove('is-bouncing'));
    });
}

initMotion();

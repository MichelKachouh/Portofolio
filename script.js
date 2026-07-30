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

const contactForm = document.getElementById('contact-form');
if (contactForm) {
    const sendButton = contactForm.querySelector('.send-button');
    const sendLabel = sendButton.querySelector('.send-label');
    const formStatus = contactForm.querySelector('.form-status');
    const formFields = [...contactForm.querySelectorAll('input, textarea')];

    function fieldErrorMessage(field) {
        if (field.validity.valueMissing) return `${field.closest('label').firstChild.textContent.trim()} is required.`;
        if (field.validity.typeMismatch) return 'Enter a valid email address, like name@example.com.';
        return 'Please check this field.';
    }

    function clearFieldError(field) {
        const label = field.closest('label');
        label.classList.remove('has-error');
        label.querySelector('.field-error')?.remove();
        field.removeAttribute('aria-invalid');
        field.removeAttribute('aria-describedby');
        if (field.value.trim() && field.validity.valid) label.classList.add('is-valid');
        else label.classList.remove('is-valid');
    }

    function showFieldError(field) {
        const label = field.closest('label');
        clearFieldError(field);
        label.classList.add('has-error');
        const error = document.createElement('span');
        const errorId = `${field.name}-error`;
        error.className = 'field-error';
        error.id = errorId;
        error.textContent = fieldErrorMessage(field);
        label.append(error);
        field.setAttribute('aria-invalid', 'true');
        field.setAttribute('aria-describedby', errorId);
    }

    formFields.forEach((field) => {
        field.addEventListener('input', () => clearFieldError(field));
        field.addEventListener('blur', () => {
            if (field.value && !field.validity.valid) showFieldError(field);
        });
    });

    contactForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (sendButton.disabled) return;

        const invalidFields = formFields.filter((field) => !field.validity.valid);
        if (invalidFields.length) {
            invalidFields.forEach(showFieldError);
            invalidFields[0].focus({ preventScroll: true });
            invalidFields[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
            formStatus.textContent = 'Please complete the highlighted fields.';
            formStatus.className = 'form-status is-error';
            return;
        }

        sendButton.disabled = true;
        sendButton.classList.remove('is-sent', 'has-error');
        sendButton.classList.add('is-sending');
        sendLabel.textContent = 'Sending';
        formStatus.textContent = 'Sending your message…';
        formStatus.className = 'form-status';

        try {
            const response = await fetch(contactForm.action, {
                method: 'POST',
                body: new FormData(contactForm),
                headers: { Accept: 'application/json' }
            });
            if (!response.ok) throw new Error('Message could not be sent');

            contactForm.reset();
            formFields.forEach(clearFieldError);
            sendLabel.textContent = 'Message sent';
            sendButton.classList.remove('is-sending');
            sendButton.classList.add('is-sent');
            formStatus.textContent = 'Message sent — thank you! I’ll get back to you soon.';
            formStatus.classList.add('is-success');

            setTimeout(() => {
                sendButton.classList.remove('is-sent');
                sendButton.disabled = false;
                sendLabel.textContent = 'Send message';
            }, 3200);
        } catch (error) {
            sendButton.classList.remove('is-sending');
            sendButton.classList.add('has-error');
            sendButton.disabled = false;
            sendLabel.textContent = 'Try again';
            formStatus.textContent = 'That didn’t send. Please check your connection and try again.';
            formStatus.classList.add('is-error');
            setTimeout(() => sendButton.classList.remove('has-error'), 700);
        }
    });
}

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

    const heroPanel = document.querySelector('.hero-panel');
    if (heroPanel && window.matchMedia('(pointer: fine)').matches) {
        heroPanel.addEventListener('pointermove', (event) => {
            const bounds = heroPanel.getBoundingClientRect();
            const x = (event.clientX - bounds.left) / bounds.width - 0.5;
            const y = (event.clientY - bounds.top) / bounds.height - 0.5;
            heroPanel.style.setProperty('--panel-rx', `${y * -8}deg`);
            heroPanel.style.setProperty('--panel-ry', `${x * 10}deg`);
            heroPanel.style.setProperty('--panel-glow-x', `${(x + 0.5) * 100}%`);
            heroPanel.style.setProperty('--panel-glow-y', `${(y + 0.5) * 100}%`);
        });
        heroPanel.addEventListener('pointerleave', () => {
            heroPanel.style.setProperty('--panel-rx', '0deg');
            heroPanel.style.setProperty('--panel-ry', '0deg');
            heroPanel.style.setProperty('--panel-glow-x', '80%');
            heroPanel.style.setProperty('--panel-glow-y', '10%');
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

    if (window.matchMedia('(min-width: 851px) and (pointer: fine)').matches) {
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
    } else {
        document.documentElement.style.setProperty('--hero-scroll', '0');
        document.documentElement.style.setProperty('--page-scroll-y', '0px');
    }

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

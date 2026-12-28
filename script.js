const themeToggle = document.querySelector('.theme-toggle');
function syncToggle() {
    const dark = document.documentElement.dataset.theme === 'dark';
    themeToggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
}
themeToggle?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch {}
    syncToggle();
    window.dispatchEvent(new Event('themechange'));
});
syncToggle();

const navLinks = [...document.querySelectorAll('.topnav a')];
const navTargets = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window && navTargets.length) {
    const spy = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id));
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navTargets.forEach((el) => spy.observe(el));
}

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
            formStatus.textContent = 'Message sent. Thanks, I’ll reply by email soon.';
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


const revealSelector = '.block-head, .fact, .about-text, .about-list div, .job, .case, .skill-card, .comment, .contact-intro';
const motionOk = !matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('IntersectionObserver' in window && motionOk) {
    document.documentElement.classList.add('js');
    document.querySelectorAll('.skill-card .chips li').forEach((li) => {
        li.style.setProperty('--i-n', [...li.parentElement.children].indexOf(li));
    });
    const targets = [...document.querySelectorAll(revealSelector)];
    targets.forEach((el) => {
        el.classList.add('reveal');
        const siblings = [...el.parentElement.children].filter((c) => c.matches(revealSelector));
        el.style.setProperty('--d', Math.min(siblings.indexOf(el), 4) * 0.08 + 's');
    });
    const reveal = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-in');
            reveal.unobserve(entry.target);
        });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach((el) => reveal.observe(el));
}

// ===== Living page: decoding text, counting numbers, tilting cards =====
const scramble = (element) => {
    const text = element.textContent;
    const glyphs = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789<>/{}=';
    element.setAttribute('aria-label', text);
    const start = performance.now();
    (function step(now) {
        const done = Math.floor(((now - start) / 900) * text.length);
        element.textContent = [...text].map((c, i) => (i < done || c === ' ' ? c : glyphs[Math.floor(Math.random() * glyphs.length)])).join('');
        if (done < text.length) requestAnimationFrame(step);
        else element.textContent = text;
    })(start);
};

const countUp = (element) => {
    const [, before, number, after] = element.textContent.match(/^(\D*)(\d+)(.*)$/) || [];
    if (!number) return;
    const start = performance.now();
    (function step(now) {
        const t = Math.min((now - start) / 1400, 1);
        element.textContent = before + Math.round(number * (1 - (1 - t) ** 3)) + after;
        if (t < 1) requestAnimationFrame(step);
    })(start);
};

if (motionOk && 'IntersectionObserver' in window) {
    const once = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            once.unobserve(entry.target);
            (entry.target.matches('.fact strong') ? countUp : scramble)(entry.target);
        });
    }, { threshold: 0.6 });
    document.querySelectorAll('h1, h2, .case h3, .fact strong').forEach((element) => once.observe(element));

    if (matchMedia('(pointer: fine)').matches) {
        document.querySelectorAll('.case, .fact, .skill-card, .hero-card').forEach((card) => {
            card.addEventListener('pointermove', (event) => {
                const box = card.getBoundingClientRect();
                const x = (event.clientX - box.left) / box.width;
                const y = (event.clientY - box.top) / box.height;
                const tilt = Math.min(7, 2400 / box.width);
                card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * tilt}deg) rotateY(${(x - 0.5) * tilt}deg) translateY(-4px)`;
                card.style.setProperty('--mx', `${x * 100}%`);
                card.style.setProperty('--my', `${y * 100}%`);
            });
            card.addEventListener('pointerleave', () => { card.style.transform = ''; });
        });
    }
}

const pauseButton = document.querySelector('.pause-motion');
pauseButton?.addEventListener('click', () => {
    const paused = document.body.classList.toggle('paused');
    pauseButton.textContent = paused ? 'Play motion' : 'Pause motion';
});

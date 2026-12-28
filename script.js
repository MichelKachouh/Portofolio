const themeToggle = document.querySelector('.theme-toggle');
function syncToggle() {
    const dark = document.documentElement.dataset.theme === 'dark';
    themeToggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
}
themeToggle?.addEventListener('click', () => {
    const apply = () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch {}
    syncToggle();
    window.dispatchEvent(new Event('themechange'));
    };
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();
    const box = themeToggle.getBoundingClientRect();
    document.documentElement.style.setProperty('--from-x', `${box.left + box.width / 2}px`);
    document.documentElement.style.setProperty('--from-y', `${box.top + box.height / 2}px`);
    document.startViewTransition(apply);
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


// Sections ease in once, as they are reached.
const motionOk = !matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('IntersectionObserver' in window && motionOk) {
    document.documentElement.classList.add('js');
    const reveal = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-in');
            reveal.unobserve(entry.target);
        });
    }, { threshold: 0.12 });
    document.querySelectorAll('.case, .job').forEach((element) => {
        element.classList.add('reveal');
        reveal.observe(element);
    });
}

// Names built from letters that swell as the pointer passes.
const flexLetters = [...document.querySelectorAll('.flex-type')].flatMap((element) => {
    const words = element.textContent.trim().split(' ');
    element.setAttribute('aria-label', words.join(' '));
    let index = 0;
    element.replaceChildren(...words.flatMap((word) => {
        const box = document.createElement('span');
        box.className = 'word';
        box.setAttribute('aria-hidden', 'true');
        box.append(...[...word].map((letter) => {
            const span = document.createElement('span');
            span.textContent = letter;
            span.style.setProperty('--n', index++);
            return span;
        }));
        return [box, ' '];
    }));
    return [...element.querySelectorAll('.word > span')];
});

const finePointer = matchMedia('(pointer: fine)').matches;
if (motionOk) {
    let x = -999;
    let y = -999;
    let queued = false;
    const cards = [...document.querySelectorAll('.case')];
    const badge = document.querySelector('.badge');
    const update = () => {
        queued = false;
        if (finePointer) {
            const boxes = flexLetters.map((letter) => letter.getBoundingClientRect());
            flexLetters.forEach((letter, i) => {
                const near = Math.max(0, 1 - Math.hypot(boxes[i].x + boxes[i].width / 2 - x, boxes[i].y + boxes[i].height / 2 - y) / 260);
                letter.style.fontWeight = Math.round(500 + near * 400);
                letter.style.translate = `0 ${-near * 0.07}em`;
            });
        }
        // A card steps back as the next one slides over it.
        cards.forEach((card, i) => {
            const next = cards[i + 1];
            const covered = next && getComputedStyle(card).position === 'sticky'
                ? Math.min(Math.max(1 - (next.getBoundingClientRect().top - card.getBoundingClientRect().top) / card.offsetHeight, 0), 1)
                : 0;
            card.style.scale = 1 - covered * 0.06;
            card.style.setProperty('--covered', covered);
        });
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('pointermove', (event) => {
        x = event.clientX;
        y = event.clientY;
        if (finePointer) {
            badge.style.translate = `${x}px ${y}px`;
            badge.classList.toggle('on', Boolean(event.target.closest('.shot')));
        }
        queue();
    }, { passive: true });
    queue();

    if (finePointer) {
        // Buttons lean towards the pointer.
        document.querySelectorAll('.btn, .theme-toggle').forEach((button) => {
            button.addEventListener('pointermove', (event) => {
                const box = button.getBoundingClientRect();
                button.style.translate = `${(event.clientX - box.left - box.width / 2) * 0.25}px ${(event.clientY - box.top - box.height / 2) * 0.4}px`;
            });
            button.addEventListener('pointerleave', () => { button.style.translate = ''; });
        });
    }
}

if (motionOk && 'IntersectionObserver' in window) {
    const count = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            count.unobserve(entry.target);
            const [, before, number, after] = entry.target.textContent.match(/^(\D*)(\d+)(.*)$/);
            const start = performance.now();
            (function step(now) {
                const t = Math.min(Math.max(now - start, 0) / 1600, 1);
                entry.target.textContent = before + Math.round(number * (1 - (1 - t) ** 3)) + after;
                if (t < 1) requestAnimationFrame(step);
            })(start);
        });
    }, { threshold: 0.7 });
    document.querySelectorAll('.fact strong').forEach((element) => count.observe(element));
}

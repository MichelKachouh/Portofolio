// The page opens as a test run: each check runs, then passes, once.
const run = document.querySelector('[data-run]');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (run && !reduceMotion) {
    const checks = [...run.querySelectorAll('.check')];
    const summary = document.querySelector('.summary');
    run.classList.add('is-running');
    summary?.classList.add('is-pending');
    checks.forEach((check, index) => {
        setTimeout(() => {
            check.classList.add('is-done');
            if (index === checks.length - 1) {
                summary?.classList.remove('is-pending');
                run.classList.remove('is-running');
            }
        }, 450 + index * 320);
    });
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
            formStatus.textContent = 'Comment posted. Thanks, I’ll reply by email soon.';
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


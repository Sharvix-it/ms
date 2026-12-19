// Progressive enhancement: use FormSubmit's documented JSON endpoint, preserving the HTML POST fallback.
(function () {
    'use strict';
    const form = document.querySelector('.project-enquiry-form');
    if (!form) return;
    const service = document.getElementById('enquiry-service');
    if (new URLSearchParams(window.location.search).get('service') === 'ui-ux' && service && !service.value) {
        service.value = 'UI/UX Design';
    }
    const status = document.getElementById('enquiry-status');
    const button = document.getElementById('enquiry-submit');
    const nativeButton = document.getElementById('enquiry-native');
    if (!status || !button || !nativeButton || !window.fetch || !window.FormData) return;
    const original = button.innerHTML;
    let busy = false;
    let useNative = false;
    const show = (message, kind) => {
        status.textContent = message;
        status.dataset.kind = kind;
        status.hidden = false;
    };
    nativeButton.addEventListener('click', () => {
        if (busy || !form.reportValidity()) return;
        useNative = true;
        form.requestSubmit(button);
    });
    form.addEventListener('submit', async (event) => {
        if (useNative) return;
        event.preventDefault();
        if (busy || !form.reportValidity()) return;
        busy = true;
        button.disabled = true;
        button.textContent = 'Sending enquiry…';
        form.setAttribute('aria-busy', 'true');
        nativeButton.hidden = true;
        show('Sending your project enquiry. Please wait…', 'pending');
        const details = Object.fromEntries(new FormData(form).entries());
        delete details._next; // Redirect only after a positive provider response.
        const controller = window.AbortController ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), 20000) : null;
        try {
            const endpoint = new URL(form.action);
            endpoint.pathname = '/ajax' + endpoint.pathname;
            const response = await fetch(endpoint.href, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(details),
                ...(controller ? { signal: controller.signal } : {})
            });
            const result = await response.json();
            const acknowledged = response.ok && (result.success === true || String(result.success).toLowerCase() === 'true');
            const providerMessage = typeof result.message === 'string' ? result.message : '';
            const activationRequired = /(?:activate|activation|confirm your form|confirmation email)/i.test(providerMessage);
            if (!acknowledged || activationRequired) throw new Error('Submission not confirmed');
            show('Thank you! Your enquiry has been submitted. Redirecting…', 'success');
            window.location.assign('contact-thank-you.html');
        } catch (_error) {
            show('We could not confirm your enquiry was sent. Please try the standard submission below or contact us on WhatsApp.', 'error');
            nativeButton.hidden = false;
        } finally {
            if (timer !== null) clearTimeout(timer);
            busy = false;
            button.disabled = false;
            button.innerHTML = original;
            form.removeAttribute('aria-busy');
        }
    });
})();

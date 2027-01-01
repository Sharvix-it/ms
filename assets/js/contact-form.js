// Submit directly to the Google Apps Script web app using an iframe and verify its response.
(function () {
    'use strict';
    const form = document.querySelector('.project-enquiry-form');
    if (!form) return;
    const service = document.getElementById('enquiry-service');
    const params = new URLSearchParams(window.location.search);
    const requestedService = params.get('service');
    const preset = {"product-design":"Digital Product Design","web-design-development":"Website Design & Development","mobile-app-design":"Mobile App Design","dashboard-design":"Admin Panel & Dashboard Design","design-strategy":"UX Research & Design Strategy","ui-ux":"UI/UX Design","ui-ux-design":"UI/UX Design","blockchain-web3-design":"Blockchain & Cryptocurrency Website","graphic-design-branding":"Graphic Design & Branding","social-media-marketing":"Social Media Marketing","digital-marketing-seo":"Digital Marketing & SEO"};
    if (service && !service.value && Object.prototype.hasOwnProperty.call(preset, requestedService)) service.value = preset[requestedService];
    const plan = params.get('plan');
    const plans = {starter: 'Starter', professional: 'Professional', enterprise: 'Enterprise'};
    const details = document.getElementById('enquiry-message');
    if (requestedService === 'web-design-development' && Object.prototype.hasOwnProperty.call(plans, plan) && details && !details.value) {
        details.value = 'I’m interested in the ' + plans[plan] + ' monthly website and social media package. Please share the scope and a quotation.';
    }
    const status = document.getElementById('enquiry-status');
    const button = document.getElementById('enquiry-submit');
    const nativeButton = document.getElementById('enquiry-native');
    if (!status || !button || !nativeButton || !window.crypto || !window.crypto.getRandomValues || !form.requestSubmit) return;
    const frame = document.createElement('iframe');
    frame.name = 'sharvix-enquiry-response';
    frame.title = 'Project enquiry submission result';
    frame.hidden = true;
    frame.setAttribute('aria-hidden', 'true');
    form.appendChild(frame);
    const token = document.createElement('input');
    token.type = 'hidden';
    token.name = 'submission_nonce';
    form.appendChild(token);
    const original = button.innerHTML;
    let busy = false, timer = null, nativeSubmit = false;
    const show = (message, kind) => {
        status.textContent = message;
        status.dataset.kind = kind;
        status.hidden = false;
    };
    const finish = () => {
        if (timer !== null) window.clearTimeout(timer);
        timer = null;
        busy = false;
        form.removeAttribute('target');
        form.removeAttribute('aria-busy');
        button.disabled = false;
        button.innerHTML = original;
    };
    nativeButton.addEventListener('click', () => {
        if (busy || !form.reportValidity()) return;
        nativeSubmit = true;
        form.removeAttribute('target');
        token.value = '';
        form.requestSubmit(button);
    });
    form.addEventListener('submit', event => {
        if (nativeSubmit) { nativeSubmit = false; return; }
        if (busy) { event.preventDefault(); return; }
        const random = new Uint32Array(4);
        window.crypto.getRandomValues(random);
        token.value = Array.from(random, n => n.toString(16).padStart(8,'0')).join('');
        busy = true;
        form.target = frame.name;
        button.disabled = true;
        button.textContent = 'Sending enquiry…';
        form.setAttribute('aria-busy','true');
        nativeButton.hidden = true;
        show('Sending your project enquiry. Please wait…','pending');
        timer = window.setTimeout(() => {
            finish();
            show('We could not confirm the result yet. Please try standard submission below or contact me on WhatsApp. Repeating the same enquiry shortly is protected against duplicates.','error');
            nativeButton.hidden = false;
        },45000);
        // Allow the browser's native, cross-origin POST; no CORS-dependent fetch.
    });
    window.addEventListener('message', event => {
        if (!busy || !token.value) return;
        let origin;
        try { origin = new URL(event.origin); } catch (_) { return; }
        if (origin.protocol !== 'https:' || !(origin.hostname === 'script.google.com' || origin.hostname === 'googleusercontent.com' || origin.hostname.endsWith('.googleusercontent.com'))) return;
        const response = event.data;
        if (!response || response.type !== 'sharvix-project-enquiry' || response.nonce !== token.value || typeof response.success !== 'boolean') return;
        token.value = '';
        finish();
        if (response.success) {
            // Never count attempts, failures, or unsolicited thank-you-page visits.
            if (response.duplicate !== true && window.msAnalytics) {
                try { window.msAnalytics.confirmEnquiry(); } catch (_) { /* Enquiry delivery never depends on analytics. */ }
            }
            show('Thank you! Your enquiry has been submitted. Redirecting…','success');
            window.location.assign('contact-thank-you.html');
        } else {
            show('We could not send your enquiry. Please verify your details, try standard submission, or contact me on WhatsApp.','error');
            nativeButton.hidden = false;
        }
    });
})();

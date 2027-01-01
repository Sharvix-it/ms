/* Mangat Singh website: opt-in GA4, no contact field values or ad tracking. */
(function () {
    'use strict';
    if (window.msAnalytics || location.hostname !== 'ms.primeznews.com') return;
    const measurementId = 'G-CQJD8C45DK';
    const preferenceKey = 'ms_analytics_consent_v1';
    const testKey = 'ms_analytics_test';
    const leadKey = 'ms_confirmed_enquiry_v1';
    const ttl = 5 * 60 * 1000;
    const disableKey = 'ga-disable-' + measurementId;
    const get = (storage, key) => { try { return window[storage].getItem(key); } catch (_) { return null; } };
    const put = (storage, key, value) => { try { window[storage].setItem(key, value); return true; } catch (_) { return false; } };
    const remove = (storage, key) => { try { window[storage].removeItem(key); } catch (_) {} };
    const params = new URLSearchParams(location.search);
    const testing = params.get('analytics_test') === '1' || get('sessionStorage', testKey) === '1';
    if (testing) { put('sessionStorage', testKey, '1'); remove('sessionStorage', leadKey); }
    let preference = get('localStorage', preferenceKey);
    let started = false;
    let banner;
    const allowedCampaignKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
    function cleanLocation() {
        const url = new URL(location.origin + location.pathname);
        allowedCampaignKeys.forEach(key => {
            const value = params.get(key);
            // Only ordinary campaign tags; never forward arbitrary query strings or email addresses.
            if (value && /^[a-zA-Z0-9_-]{1,80}$/.test(value)) url.searchParams.set(key, value);
        });
        return url.href;
    }
    function cleanReferrer() {
        try { const ref = new URL(document.referrer); return /^https?:$/.test(ref.protocol) ? ref.origin + ref.pathname : ''; }
        catch (_) { return ''; }
    }
    function event(name, properties) {
        if (!started || testing || preference !== 'accepted') return;
        window.gtag('event', name, Object.assign({send_to: measurementId}, properties || {}));
    }
    function consumeConfirmedLead() {
        if (location.pathname !== '/contact-thank-you.html') return;
        const marker = get('sessionStorage', leadKey);
        // Remove before emitting: direct visits, reloads and replay cannot create a new conversion.
        remove('sessionStorage', leadKey);
        const age = Date.now() - Number(marker);
        if (marker && Number.isFinite(age) && age >= 0 && age <= ttl) {
            event('generate_lead', {method: 'project_enquiry_form'});
        }
    }
    function start() {
        if (started || testing || preference !== 'accepted') return;
        window[disableKey] = false;
        window.dataLayer = window.dataLayer || [];
        window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
        window.gtag('consent', 'default', {analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'});
        window.gtag('js', new Date());
        window.gtag('config', measurementId, {
            allow_google_signals: false,
            allow_ad_personalization_signals: false,
            cookie_prefix: 'mangat_ms',
            cookie_domain: 'ms.primeznews.com',
            page_location: cleanLocation(),
            page_referrer: cleanReferrer()
        });
        started = true;
        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
        document.head.appendChild(script);
        consumeConfirmedLead();
    }
    function clearCookies() {
        document.cookie.split(';').forEach(cookie => {
            const name = cookie.split('=')[0].trim();
            if (/^mangat_ms_ga(?:_|$)/.test(name)) {
                document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
                document.cookie = name + '=; Max-Age=0; Path=/; Domain=ms.primeznews.com; Secure; SameSite=Lax';
            }
        });
    }
    function setPreference(choice) {
        preference = choice;
        put('localStorage', preferenceKey, choice);
        if (choice === 'accepted' && !testing) {
            if (started) {
                window[disableKey] = false;
                window.gtag('consent', 'update', {analytics_storage: 'granted'});
                // A previous page view was already sent before the visitor withdrew.
            } else start();
        } else {
            window[disableKey] = true;
            remove('sessionStorage', leadKey);
            if (started) window.gtag('consent', 'update', {analytics_storage: 'denied'});
            clearCookies();
        }
        if (banner) banner.hidden = true;
    }
    function showPreferences() {
        if (testing) return;
        if (!banner) {
            banner = document.createElement('section');
            banner.id = 'ms-analytics-preferences';
            banner.className = 'ms-analytics-preferences';
            banner.setAttribute('aria-labelledby', 'ms-analytics-heading');
            banner.innerHTML = '<h2 id="ms-analytics-heading">Analytics preferences</h2><p>Allow optional analytics to help improve this website. Your choice does not affect enquiries. <a href="/privacy.html">Privacy policy</a>.</p><div class="ms-analytics-actions"><button type="button" data-choice="declined">Decline</button><button type="button" data-choice="accepted">Allow analytics</button></div>';
            banner.addEventListener('click', e => {
                const button = e.target.closest('button[data-choice]');
                if (button) setPreference(button.dataset.choice);
            });
            document.body.appendChild(banner);
        }
        banner.hidden = false;
    }
    // Called only by contact-form.js after validating the Apps Script success response and nonce.
    window.msAnalytics = Object.freeze({
        confirmEnquiry: function () {
            if (testing || preference !== 'accepted') return;
            put('sessionStorage', leadKey, String(Date.now()));
        }
    });
    function init() {
        if (testing) return;
        if (preference === 'accepted') start();
        else {
            remove('sessionStorage', leadKey);
            if (preference !== 'declined') showPreferences();
        }
        document.addEventListener('click', function (e) {
            const settings = e.target.closest && e.target.closest('[data-ms-analytics-settings]');
            if (settings) { e.preventDefault(); showPreferences(); return; }
            const anchor = e.target.closest && e.target.closest('a[href]');
            if (!anchor) return;
            let url;
            try { url = new URL(anchor.href, location.href); } catch (_) { return; }
            if (url.protocol === 'whatsapp:' || ['wa.me', 'api.whatsapp.com', 'web.whatsapp.com'].includes(url.hostname)) event('whatsapp_click');
            else if (url.protocol === 'tel:') event('phone_click');
        }, true);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true});
    else init();
})();

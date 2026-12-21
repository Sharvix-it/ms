(() => {
    'use strict';

    const contents = document.getElementById("fs-toc");
    if (contents && window.matchMedia("(max-width:960px)").matches) contents.open = false;

    const tool = document.getElementById('offer-builder');
    if (!tool) return;

    const fields = Array.from(tool.querySelectorAll('.fs-inputs input'));
    const buttons = Array.from(tool.querySelectorAll('[data-copy]'));
    const caption = document.getElementById('fs-caption');
    const reply = document.getElementById('fs-reply');
    const error = tool.querySelector('.fs-error');
    const feedback = tool.querySelector('.fs-feedback');
    const presets = {
        product: fields.map(field => field.defaultValue),
        service: ['IELTS speaking mock test', 'Kharar', '499', 'A 30-minute session with written feedback', 'Tuesday or Thursday at 6 pm']
    };
    let mode = 'product';

    function sentence(value) {
        return /[.?!…]$/.test(value) ? value : value + '.';
    }

    function updateDrafts() {
        const [name, location, price, included, timing] = fields.map(field => field.value.trim());
        const amount = price.replace(/^₹\s*/, '');
        const validPrice = /^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d\d)*,\d{3})(?:\.\d{1,2})?$/.test(amount)
            && Number(amount.replaceAll(',', '')) > 0;
        const complete = fields.every(field => field.value.trim());
        const invalid = !complete || !validPrice;
        error.hidden = !invalid;
        error.textContent = !complete ? 'Fill in all five details to see both drafts.' :
            !validPrice ? 'Enter a price above zero, such as 699 or 1,499.' : '';
        fields.forEach((field, i) => field.setAttribute('aria-invalid', String(!field.value.trim() || (i === 2 && !validPrice))));
        tool.querySelector('.fs-drafts').hidden = invalid;
        buttons.forEach(b => { b.disabled = invalid; });
        feedback.textContent = '';
        if (invalid) return;

        const formatted = '₹' + Number(amount.replaceAll(',', '')).toLocaleString('en-IN', {maximumFractionDigits: 2});
        const isService = mode === 'service';
        const invitation = isService
            ? 'Message us on WhatsApp with your preferred day and time. We’ll confirm the slot and fee.'
            : 'Message us on WhatsApp with the quantity and date you need. We’ll confirm availability and the total.';
        const question = isService ? 'Which day and time would work for you?' : 'How many would you like, and for which date?';
        caption.textContent = [name + ' · ' + formatted, location, sentence(included), sentence(timing), '', invitation].join('\n');
        reply.textContent = ['Thanks for asking!', 'The price for “' + name + '” is ' + formatted + '.',
            'That includes ' + (/^(One|A|An|The) /.test(included) ? included[0].toLowerCase() + sentence(included).slice(1) : sentence(included)),
            sentence(timing), 'Our location is ' + sentence(location), question].join(' ');
    }

    tool.querySelectorAll('input[name="fs-kind"]').forEach(radio => {
        radio.checked = radio.value === mode;
        radio.addEventListener('change', () => {
            presets[mode] = fields.map(field => field.value);
            mode = radio.value;
            fields.forEach((field, i) => { field.value = presets[mode][i]; });
            updateDrafts();
        });
    });
    fields.forEach(field => field.addEventListener('input', updateDrafts));
    buttons.forEach(button => {
        button.hidden = false;
        button.addEventListener('click', async () => {
            const draft = document.getElementById(button.dataset.copy);
            const value = draft.textContent;
            try {
                await navigator.clipboard.writeText(value);
                feedback.textContent = draft === caption ? 'Caption copied.' : 'Reply copied.';
            } catch {
                const range = document.createRange();
                range.selectNodeContents(draft);
                const selection = window.getSelection();
                selection.removeAllRanges();
                selection.addRange(range);
                feedback.textContent = 'Text selected. Use Copy on your device.';
            }
        });
    });
    updateDrafts();
    tool.querySelector('.fs-editor').hidden = false;

    const week = document.querySelector('.fs-week');
    if (!week) return;
    const days = Array.from(week.querySelectorAll('input[type="checkbox"]'));
    function countDays() {
        const count = days.filter(day => day.checked).length;
        week.querySelector('progress').value = count;
        week.querySelector('output').textContent = count + ' of ' + days.length + ' days complete';
    }
    week.addEventListener('change', countDays);
    countDays();
    week.querySelector('.fs-progress').hidden = false;
})();

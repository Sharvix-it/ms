(() => {
    const search = document.getElementById('map-search');
    const buttons = [...document.querySelectorAll('[data-filter]')];
    const sections = [...document.querySelectorAll('[data-group]')];
    const status = document.getElementById('map-count');
    const empty = document.querySelector('.map-empty');
    const clear = document.querySelector('.map-clear');
    const format = new Intl.DateTimeFormat('en-GB', {day:'2-digit', month:'short', year:'numeric', timeZone:'UTC'});
    let filter = 'all';

    const normalise = value => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

    function showPages() {
        const words = normalise(search.value).split(' ');
        let count = 0;
        for (const section of sections) {
            const selected = filter === 'all' || section.dataset.group === filter;
            let matches = 0;
            for (const row of section.querySelectorAll('li')) {
                const link = row.querySelector('a');
                const text = normalise(link.textContent + ' ' + link.pathname);
                row.hidden = !selected || !words.every(word => text.includes(word));
                if (!row.hidden) matches++;
            }
            section.hidden = !matches;
            section.querySelector('h2 span').textContent = matches;
            count += matches;
        }
        clear.hidden = !search.value;
        for (const button of buttons) {
            const group = button.dataset.filter;
            const total = (group === 'all' ? sections : sections.filter(section => section.dataset.group === group))
                .reduce((sum, section) => sum + section.querySelectorAll('li').length, 0);
            button.querySelector('.map-filter-count').textContent = total;
            if (group === 'all') document.getElementById('map-total').textContent = total;
        }
        const updated = [...document.querySelectorAll('.map-section time')].map(time => time.dateTime).sort().pop();
        const stamp = document.getElementById('map-updated');
        if (updated && !Number.isNaN(Date.parse(updated))) {
            stamp.dateTime = updated;
            stamp.textContent = format.format(new Date(updated));
        } else stamp.parentElement.hidden = true;
        status.textContent = count + (count === 1 ? ' page' : ' pages');
        empty.hidden = count > 0;
    }

    function setFilter(group) {
        filter = group;
        for (const button of buttons) button.setAttribute('aria-pressed', button.dataset.filter === group);
        showPages();
    }

    for (const button of buttons) button.addEventListener('click', () => setFilter(button.dataset.filter));
    search.addEventListener('input', showPages);
    clear.addEventListener('click', () => {
        search.value = '';
        showPages();
        search.focus();
    });
    empty.querySelector('button').addEventListener('click', () => {
        search.value = '';
        setFilter('all');
        search.focus();
    });
    document.querySelector('.map-side').hidden = false;
    document.querySelector('.map-filters').hidden = false;
    showPages();

    // Preserve the built-in links if the XML request is unavailable.
    async function syncDirectory() {
        const response = await fetch('sitemap.xml');
        if (!response.ok) return;
        const xml = new DOMParser().parseFromString(await response.text(), 'application/xml');
        if (xml.querySelector('parsererror')) return;
        const records = new Map();
        for (const node of xml.getElementsByTagNameNS('*', 'url')) {
            const address = node.getElementsByTagNameNS('*', 'loc')[0]?.textContent.trim();
            if (!address) continue;
            const url = new URL(address);
            if (url.origin !== location.origin) continue;
            records.set(url.pathname, node.getElementsByTagNameNS('*', 'lastmod')[0]?.textContent.trim());
        }
        if (!records.size) return;
        const rows = new Map([...document.querySelectorAll('.map-section a')].map(a => [a.pathname, a]));

        // New blog pages can appear in the XML between static directory updates.
        const titles = new Map();
        if ([...records.keys()].some(path => !rows.has(path))) {
            try {
                const listing = await fetch('blog.html');
                if (listing.ok) {
                    const doc = new DOMParser().parseFromString(await listing.text(), 'text/html');
                    for (const a of doc.querySelectorAll('.b-featured-link,.b-card-link')) {
                        titles.set(new URL(a.getAttribute('href'), location.href).pathname, a.textContent);
                    }
                }
            } catch { /* Readable paths are sufficient when the blog list is unavailable. */ }
        }
        for (const [path, modified] of records) {
            let a = rows.get(path);
            if (!a) {
                const group = titles.has(path) ? 'articles' : path.endsWith('-case-study.html') ? 'projects' : 'main';
                const row = document.createElement('li');
                a = document.createElement('a');
                a.href = new URL(path, location.origin).href;
                const title = document.createElement('span');
                title.textContent = titles.get(path) || path.slice(1).replace(/\.html$/, '').replace(/-/g, ' ');
                title.className = 'map-title';
                const copy = document.createElement('span');
                copy.className = 'map-link-copy';
                const route = document.createElement('span');
                route.className = 'map-path';
                route.textContent = path;
                copy.append(title, route);
                a.append(copy);
                row.append(a);
                document.querySelector('[data-group="' + group + '"] ul').prepend(row);
            }
            const time = a.querySelector('time');
            if (modified && !Number.isNaN(Date.parse(modified))) {
                const stamp = time || document.createElement('time');
                stamp.dateTime = modified;
                stamp.textContent = format.format(new Date(modified));
                if (!time) a.append(stamp);
            } else if (time) time.remove();
        }
        for (const [path, a] of rows) if (!records.has(path)) a.closest('li').remove();
        showPages();
    }
    syncDirectory().catch(() => { /* Keep the static directory when offline. */ });
})();

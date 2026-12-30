(() => {
    'use strict';
    const notice=document.getElementById('notice');
    const button=document.getElementById('copy-notice');
    const status=document.getElementById('copied');
    if (!notice || !button || !status) return;
    button.closest('.copyrow').hidden=false;
    button.addEventListener('click', async () => {
        const words=[...notice.querySelectorAll('p')].map(p=>p.innerText.trim()).join('\n\n');
        try {
            await navigator.clipboard.writeText(words);
            status.textContent='Template copied.';
        } catch {
            const range=document.createRange();
            range.selectNodeContents(notice);
            const selection=window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);
            let copied=false;
            try {copied=document.execCommand('copy');} catch {}
            if(copied) selection.removeAllRanges();
            status.textContent=copied?'Template copied.':'Template selected. Choose Copy on your device.';
        }
    });
})();

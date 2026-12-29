(() => {
  const root = document.querySelector('.store-guide #budget');
  if (!root) return;
  const node = id => id === 'budget' ? root : root.querySelector('#' + id);
  const plan = node('plan'), build = node('build'), extra = node('extra'), care = node('care');
  const rupees = n => '₹' + n.toLocaleString('en-IN');
  function amount(input) {
    const raw = input.value.trim().replace(/^₹\s*/, '');
    const valid = /^(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{2})*,[0-9]{3}|[0-9]{1,3}(?:,[0-9]{3})+)$/.test(raw);
    const n = Number(raw.replaceAll(',', ''));
    const bad = input.value.trim() !== '' && (!valid || n > 999999999 || (input === build && n === 0));
    input.setAttribute('aria-invalid', String(bad));
    return bad ? NaN : n;
  }
  function calculate() {
    const option = plan.options[plan.selectedIndex];
    const first = amount(build), rest = amount(extra);
    node('annual').textContent = rupees(12 * Number(option.dataset.price));
    node('outright').textContent = Number.isNaN(first + rest) ? 'Check the amount in whole rupees' :
      (first ? rupees(first + rest + (care.checked ? 35988 : 0)) : 'Enter a quote');
    const link = node('ask-plan');
    link.querySelector('span').textContent = 'Ask about ' + option.textContent.split(' · ')[0];
    const address = new URL(link.href);
    address.searchParams.set('plan',plan.value);
    link.href = address.href;
  }
  for (const item of [plan, build, extra, care]) {
    item.addEventListener('input', calculate);
    item.addEventListener('change', calculate);
  }
  calculate();
  node('budget').hidden = false;
})();

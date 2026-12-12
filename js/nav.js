// With scripting off, the complete employment history stays in document order.
export function initNav() {
  const section = document.querySelector('#experience');
  const filters = section.querySelector('.companies');
  const buttons = [...filters.querySelectorAll('button')];
  const companies = section.querySelectorAll('[data-company]');
  const all = section.querySelector('[data-all]');
  let currentCompany = 0;

  function select(index) {
    if (index !== -1) currentCompany = index;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    companies.forEach((panel, i) => {
      panel.hidden = index !== -1 && i !== index;
    });
    all.setAttribute('aria-pressed', String(index === -1));
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => select(i)));
  all.addEventListener('click', () =>
    select(all.getAttribute('aria-pressed') === 'true' ? currentCompany : -1),
  );
  select(0);
  filters.hidden = all.hidden = false;
}

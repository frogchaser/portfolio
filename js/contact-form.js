export function initContactForm() {
  const form = document.querySelector('.contact-form');
  const confirmation = document.querySelector('.contact-form__status');
  const send = form.querySelector('[type=submit]');
  const failure = form.querySelector('[role=alert]');
  const fields = [...form.querySelectorAll('input, textarea')];
  form.noValidate = true;

  function check(input) {
    const value = input.value.trim();
    let error = '';
    if (input.name === 'name' && !value) error = 'Enter your name.';
    if (input.type === 'email' && (!input.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)))
      error = 'Enter a valid email address.';
    if (input.name === 'message' && value.length < 10) error = 'Write at least 10 characters.';
    document.getElementById(input.id + '-error').textContent = error;
    input.setAttribute('aria-invalid', String(Boolean(error)));
    return !error;
  }

  for (const input of fields) {
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') check(input);
    });
  }
  confirmation.querySelector('button').addEventListener('click', () => {
    confirmation.hidden = true;
    form.hidden = false;
    fields[0].focus();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (send.disabled) return;
    failure.textContent = '';
    const invalid = fields.filter((field) => !check(field));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    send.disabled = true;
    send.textContent = 'Sending…';
    fields.forEach((field) => {
      field.readOnly = true;
    });
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error('Submission failed');
      const here = form.contains(document.activeElement) || document.activeElement === document.body;
      form.reset();
      form.hidden = true;
      confirmation.hidden = false;
      if (here) confirmation.querySelector('h3').focus({ preventScroll: true });
    } catch {
      failure.textContent =
        'Delivery couldn’t be confirmed. Your message is still here. Try again or reach me on LinkedIn.';
    } finally {
      clearTimeout(timeout);
      fields.forEach((field) => {
        field.readOnly = false;
      });
      send.disabled = false;
      send.textContent = 'Send message';
    }
  });
}

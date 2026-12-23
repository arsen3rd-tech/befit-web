type Field = HTMLInputElement | HTMLTextAreaElement;

const REQUIRED: Record<string, string> = {
  name: 'Please enter your name.',
  email: 'Please enter your email address.',
  message: 'Please write a message.',
};

/** Checks one field and shows or clears its message. */
function check(field: Field): boolean {
  let text = '';
  if (!field.value.trim()) text = REQUIRED[field.name];
  else if (field.validity.typeMismatch) text = 'Please enter an email address like name@example.com.';
  document.getElementById(`${field.name}-error`)!.textContent = text;
  field.setAttribute('aria-invalid', String(Boolean(text)));
  return !text;
}

export function initContactForm(): void {
  const form = document.querySelector<HTMLFormElement>('#contact-form');
  const status = form?.querySelector<HTMLElement>('.form__status');
  if (!form || !status) return;
  form.noValidate = true;
  const fields = [...form.querySelectorAll<Field>('input, textarea')];

  // Once a field has been marked wrong, it clears as soon as it is right.
  fields.forEach((field) =>
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') check(field);
    }),
  );

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.textContent = '';
    const wrong = fields.filter((field) => !check(field));
    if (wrong.length) {
      wrong[0].focus();
      return;
    }
    const to = form.dataset.email;
    if (!to) {
      status.textContent = 'This form is not connected yet, so your message was not sent.';
      return;
    }
    const [name, email, message] = fields.map((field) => field.value.trim());
    const subject = encodeURIComponent(`Website message from ${name}`);
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
    status.textContent = 'Your email app should now be open. Press send there to finish.';
  });
}

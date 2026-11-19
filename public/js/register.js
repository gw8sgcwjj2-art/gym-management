import { isConfigured } from './supabaseClient.js';
import { signUp } from './auth.js';
import { validateRegistration } from './validation.js';
import { $, applyBrand, errMsg, readForm, setBusy, setupNotice, showErrors } from './ui.js';

applyBrand();

const form = $('#register-form');
const message = $('#form-message');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  message.textContent = '';
  message.className = 'form-message';
  const { valid, errors, values } = validateRegistration(readForm(form));
  showErrors(form, errors);
  if (!valid) return;
  if (!isConfigured) {
    setupNotice();
    return;
  }
  const button = $('#submit');
  setBusy(button, true, 'Creating account...');
  try {
    const { needsConfirmation } = await signUp(values);
    if (needsConfirmation) {
      form.hidden = true;
      const done = $('#done');
      done.textContent = 'Check your inbox and confirm your email, then log in. If you already have an account with this email, log in instead.';
      done.hidden = false;
    } else {
      window.location.replace('member.html');
    }
  } catch (err) {
    message.textContent = errMsg(err);
    message.className = 'form-message is-error';
    setBusy(button, false);
  }
});

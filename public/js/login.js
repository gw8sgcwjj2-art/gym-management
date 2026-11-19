import { isConfigured } from './supabaseClient.js';
import { ROLE_HOME, getSession, fetchProfile, signIn } from './auth.js';
import { validateLogin } from './validation.js';
import { $, applyBrand, errMsg, readForm, setBusy, setupNotice, showErrors } from './ui.js';

applyBrand();

const form = $('#login-form');
const message = $('#form-message');

if (new URLSearchParams(window.location.search).get('reason') === 'disabled') {
  const box = $('#reason');
  box.textContent = 'This account is disabled. Ask the front desk to re-enable it.';
  box.hidden = false;
}

// Already signed in? Go straight to the right dashboard.
(async () => {
  if (!isConfigured) {
    setupNotice();
    return;
  }
  try {
    const session = await getSession();
    if (!session) return;
    const profile = await fetchProfile(session.user.id);
    if (profile && profile.is_active) window.location.replace(ROLE_HOME[profile.role]);
  } catch {
    /* stay on the login page */
  }
})();

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  message.textContent = '';
  message.className = 'form-message';
  const { valid, errors, values } = validateLogin(readForm(form));
  showErrors(form, errors);
  if (!valid) return;
  if (!isConfigured) {
    setupNotice();
    return;
  }
  const button = $('#submit');
  setBusy(button, true, 'Logging in...');
  try {
    const profile = await signIn(values.email, values.password);
    window.location.replace(ROLE_HOME[profile.role]);
  } catch (err) {
    message.textContent = errMsg(err);
    message.className = 'form-message is-error';
    setBusy(button, false);
  }
});

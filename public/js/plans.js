import { BRAND } from './brand.js';
import { supabase } from './supabaseClient.js';
import { getSession, fetchProfile, renderAuthNav } from './auth.js';
import { fetchPlans, planCard } from './plans-view.js';
import { $, el, clear, applyBrand, errorState, emptyState, setBusy, toast, errMsg } from './ui.js';

applyBrand();
for (const [days, time] of BRAND.hours) $('#hours').append(el('dt', {}, days), el('dd', {}, time));
renderAuthNav($('#auth-nav'));

async function currentRole() {
  try {
    const session = await getSession();
    if (!session) return null;
    const profile = await fetchProfile(session.user.id);
    return profile && profile.is_active ? profile.role : null;
  } catch {
    return null;
  }
}

function requestButton(plan) {
  const wrap = el('div', {});
  const btn = el('button', { class: 'btn', type: 'button' }, 'Request this plan');
  btn.addEventListener('click', async () => {
    setBusy(btn, true, 'Sending request...');
    const { error } = await supabase.rpc('request_membership', { p_plan_id: plan.id });
    if (error) {
      toast(errMsg(error), 'error');
      setBusy(btn, false);
      return;
    }
    toast('Request sent. The front desk will confirm it when you pay.');
    clear(wrap).append(el('a', { class: 'btn btn--ghost', href: 'member.html#membership' }, 'View my membership'));
  });
  wrap.append(btn);
  return wrap;
}

const host = $('#plans');
async function load() {
  try {
    const [plans, role] = await Promise.all([fetchPlans(), currentRole()]);
    clear(host);
    if (!plans.length) {
      host.append(emptyState('Plans will appear here soon.'));
      return;
    }
    const cta = (plan) => {
      if (role === 'member') return requestButton(plan);
      if (role) return el('p', { class: 'field-hint' }, 'Members choose their own plans.');
      return el('a', { class: 'btn', href: 'register.html' }, 'Join to choose');
    };
    host.append(el('div', { class: 'plan-grid' }, plans.map((p, i) => planCard(p, i, cta(p)))));
  } catch (err) {
    errorState(host, err, load);
  }
}
load();

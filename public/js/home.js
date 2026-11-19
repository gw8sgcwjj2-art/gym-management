import { BRAND } from './brand.js';
import { renderAuthNav } from './auth.js';
import { fetchPlans, planCard } from './plans-view.js';
import { $, el, clear, applyBrand, errorState, emptyState } from './ui.js';

applyBrand();

const hours = $('#hours');
for (const [days, time] of BRAND.hours) hours.append(el('dt', {}, days), el('dd', {}, time));

renderAuthNav($('#auth-nav'));

const host = $('#plans-preview');
async function loadPlans() {
  try {
    const plans = await fetchPlans();
    clear(host);
    if (!plans.length) {
      host.append(emptyState('Plans will appear here soon.'));
      return;
    }
    host.append(el('div', { class: 'plan-grid' }, plans.slice(0, 3).map((p, i) => planCard(p, i, el('a', { class: 'btn', href: 'plans.html' }, 'View plan')))));
  } catch (err) {
    errorState(host, err, loadPlans);
  }
}
loadPlans();

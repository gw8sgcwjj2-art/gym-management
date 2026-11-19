// Fetching and drawing membership plans. Used by the home and plans pages.
import { supabase, isConfigured } from './supabaseClient.js';
import { el, formatMoney, setupNotice } from './ui.js';

export async function fetchPlans() {
  if (!isConfigured) {
    setupNotice();
    return [];
  }
  const { data, error } = await supabase
    .from('plans')
    .select('id, name, description, price, duration_days, features')
    .eq('is_active', true)
    .order('price', { ascending: true });
  if (error) throw error;
  return data;
}

// Each plan gets a competition plate colour by its position, cheapest first.
export function planCard(plan, index, cta) {
  const tier = (index % 4) + 1;
  const perDay = Math.max(1, Math.round(plan.price / plan.duration_days));
  return el(
    'article',
    { class: `plan plan--tier-${tier}`, 'aria-label': plan.name },
    el('h3', {}, plan.name),
    el('p', { class: 'plan__price' }, formatMoney(plan.price)),
    el('p', { class: 'plan__period' }, `for ${plan.duration_days} days, about ${formatMoney(perDay)} a day`),
    plan.description ? el('p', { class: 'plan__desc' }, plan.description) : null,
    el('ul', { class: 'plan__features plain-list' }, (plan.features || []).map((f) => el('li', {}, f))),
    cta || null
  );
}

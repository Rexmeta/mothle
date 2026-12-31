export const clientEnv = (name: string) =>
  (import.meta.env as Record<string, string | undefined>)[`VITE_${name}`];

export function httpsUrl(input?: string) {
  if (!input) return undefined;
  try {
    const url = new URL(input);
    return url.protocol === 'https:' && !url.username && !url.password ? url : undefined;
  } catch {
    return undefined;
  }
}

export const appBase = httpsUrl(clientEnv('ROLEPLAYX_APP_URL'));
// The general entry can open the public sign-in screen. Specific scenarios
// still require a configured service and an approved catalog entry.
export const serviceEntry = appBase?.origin ?? 'https://augur.kr/';
export const siteUrl = (httpsUrl(clientEnv('SITE_URL')) || new URL('https://roleplayx.ai')).origin;
export const indexing = clientEnv('SITE_INDEXABLE') === '1';

export function appLink(path?: string) {
  if (!appBase || !path || !/^\/(?!\/)[a-z0-9][a-z0-9/_-]*$/i.test(path)) return undefined;
  return new URL(path, appBase).href;
}

export const bookingUrl = httpsUrl(clientEnv('ROLEPLAYX_BOOKING_URL'))?.href;
export const leadEndpoint = httpsUrl(clientEnv('ROLEPLAYX_LEAD_ENDPOINT'))?.href;

export const leadIntents = ['demo','pilot','partner','custom','contact'] as const;
export type LeadIntent = typeof leadIntents[number];

export const plans = [
  {id:'starter', name:'Starter Pilot',defaultPrice:499,description:'Explore one priority conversation with a focused pilot.'},
  {id:'business', name:'Business Pilot',defaultPrice:1999,description:'Plan a pilot around a team’s priorities and evaluation criteria.'},
  {id:'partner', name:'Founding Partner',defaultPrice:4999,description:'Scope a broader rollout with RoleplayX and your program owners.'},
].map(plan => {
  const key = plan.id.toUpperCase();
  const price = Number(clientEnv('PILOT_'+key+'_PRICE_USD') || plan.defaultPrice);
  return {
    ...plan,
    price: Number.isFinite(price) && price > 0 ? price : plan.defaultPrice,
    entitlement: clientEnv('PILOT_'+key+'_ENTITLEMENT'),
    checkout: clientEnv('PILOTS_VERIFIED') === '1' && clientEnv('PILOT_'+key+'_ENTITLEMENT')
      ? appLink(clientEnv('PILOT_'+key+'_CHECKOUT_PATH')) : undefined,
  };
});

export const pilotsVerified = clientEnv('PILOTS_VERIFIED') === '1' && plans.every(plan => Boolean(plan.entitlement));

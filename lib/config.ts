export function httpsUrl(input?: string) {
  if (!input) return undefined;
  try {
    const url = new URL(input);
    return url.protocol === 'https:' && !url.username && !url.password ? url : undefined;
  } catch {
    return undefined;
  }
}

export const appBase = httpsUrl(process.env.ROLEPLAYX_APP_URL);
export const siteUrl = (httpsUrl(process.env.SITE_URL) || new URL('https://roleplayx.ai')).origin;
export const indexing = process.env.SITE_INDEXABLE === '1';

export function appLink(path?: string) {
  if (!appBase || !path || !/^\/(?!\/)[a-z0-9][a-z0-9/_-]*$/i.test(path)) return undefined;
  return new URL(path, appBase).href;
}

export const bookingUrl = httpsUrl(process.env.ROLEPLAYX_BOOKING_URL)?.href;
export const leadEndpoint = process.env.SITES_STATIC === '1'
  ? (process.env.SITES_INBOX==='1' ? '/api/lead/' : httpsUrl(process.env.ROLEPLAYX_LEAD_ENDPOINT)?.href)
  : (httpsUrl(process.env.ROLEPLAYX_LEAD_ENDPOINT)?.href || (httpsUrl(process.env.CRM_WEBHOOK_URL) ? '/api/lead/' : undefined));

export const leadIntents = ['demo','pilot','partner','custom','contact'] as const;
export type LeadIntent = typeof leadIntents[number];

export const plans = [
  {id:'starter', name:'Starter Pilot',defaultPrice:499,description:'Explore one priority conversation with a focused pilot.'},
  {id:'business', name:'Business Pilot',defaultPrice:1999,description:'Plan a pilot around a team’s priorities and evaluation criteria.'},
  {id:'partner', name:'Founding Partner',defaultPrice:4999,description:'Scope a broader rollout with RoleplayX and your program owners.'},
].map(plan => {
  const key = plan.id.toUpperCase();
  const price = Number(process.env['PILOT_'+key+'_PRICE_USD'] || plan.defaultPrice);
  return {
    ...plan,
    price: Number.isFinite(price) && price > 0 ? price : plan.defaultPrice,
    entitlement: process.env['PILOT_'+key+'_ENTITLEMENT'],
    checkout: process.env.PILOTS_VERIFIED === '1' && process.env['PILOT_'+key+'_ENTITLEMENT']
      ? appLink(process.env['PILOT_'+key+'_CHECKOUT_PATH']) : undefined,
  };
});

export const pilotsVerified = process.env.PILOTS_VERIFIED === '1' && plans.every(plan => Boolean(plan.entitlement));

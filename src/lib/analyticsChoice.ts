const key = 'em.analytics.v1';
let sessionOnly: string | null = null;
export function readChoice() {
  try { return sessionOnly ?? localStorage.getItem(key); } catch { return sessionOnly; }
}
export const analyticsAllowed = () => readChoice()==='yes';
export function saveChoice(allow:boolean) {
  const value = allow?'yes':'no';
  try { localStorage.setItem(key,value); sessionOnly=null; }
  catch { sessionOnly=value; }
}
export function clearAnalytics() {
  window.dataLayer = [];
  for (const item of document.cookie.split(';')) {
    const name = item.trim().split('=')[0];
    if (!/^(_ga(?:_.+)?|_gid|_gat.*|_gac_.+|_gcl_.+)$/.test(name)) continue;
    for(const domain of ['', '; Domain='+location.hostname, '; Domain=energymix.info']) {
      document.cookie = name+'=; Max-Age=0; Path=/'+domain;
    }
  }
}

declare global {interface Window { energyAnalyticsAllowed?: () => boolean }}
if(typeof window!=='undefined') window.energyAnalyticsAllowed=analyticsAllowed;

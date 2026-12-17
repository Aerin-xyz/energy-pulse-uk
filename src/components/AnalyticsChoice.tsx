import {useEffect, useRef, useState} from 'react';
import {analyticsAllowed, saveChoice, readChoice, clearAnalytics} from '../lib/analyticsChoice';

let started = false;
function startAnalytics() {
  if (started || !analyticsAllowed() || !['energymix.info','www.energymix.info'].includes(location.hostname)) return;
  started = true;
  // Never replay interactions made before opt-in.
  window.dataLayer = [];
  window.dataLayer.push({'gtm.start': Date.now(),event:'gtm.js'});
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-K3QJHHTW';
  document.head.appendChild(tag);
}

export default function AnalyticsChoice() {
  const [choice,setChoice] = useState(readChoice);
  const [open,setOpen] = useState(!choice);
  const control = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    function sync() {
      const latest = readChoice();
      setChoice(latest);
      if (latest === 'yes') startAnalytics();
      else {
        clearAnalytics();
        if (started) location.reload();
      }
    }
    sync();
    window.addEventListener('storage',sync);
    window.addEventListener('pageshow',sync);
    return () => {
      window.removeEventListener('storage',sync);
      window.removeEventListener('pageshow',sync);
    };
  },[]);
  function choose(allow:boolean) {
    saveChoice(allow);
    setChoice(readChoice());
    setOpen(false);
    if (allow) startAnalytics();
    else {
      clearAnalytics();
      if (started) location.reload();
    }
    requestAnimationFrame(()=>control.current?.focus());
  }
  const button='flex-1 rounded-md border border-slate-500 bg-slate-800 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-700';
  if (!open) return <button type="button" ref={control} className="fixed bottom-2 left-2 z-50 rounded-md border border-slate-600 bg-slate-950 px-3 py-2 text-xs text-slate-100" onClick={()=>setOpen(true)}>Cookie settings</button>;
  return <section aria-label="Analytics preferences" className="fixed bottom-3 left-3 right-3 z-50 max-h-[85vh] max-w-md overflow-auto rounded-xl border border-slate-600 bg-slate-950 p-4 text-white shadow-xl">
    <h2 className="font-semibold">Optional analytics</h2>
    <p className="my-3 text-sm leading-5 text-slate-200">With your permission, Google Analytics uses cookies to tell us which charts and reports people use. The site works without them. Change your choice in Cookie settings. <a className="underline" href="/privacy/" onClick={()=>setOpen(false)}>Privacy policy</a></p>
    <div className="flex gap-2"><button type="button" className={button} onClick={()=>choose(false)}>{choice==='yes'?'Withdraw consent':'Essential only'}</button><button type="button" className={button} onClick={()=>choose(true)}>Allow analytics</button></div>
  </section>;
}

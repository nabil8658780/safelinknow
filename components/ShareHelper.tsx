'use client';

import { useEffect } from 'react';

/** Puts the short link in the address bar without loading it, so the app's Share uses that URL. */
export default function ShareHelper({ slug }: { slug: string }) {
  useEffect(() => {
    window.history.replaceState(null, '', `/s/${slug}`);
  }, [slug]);

  return (
    <main className="min-h-[100dvh] bg-slate-950 text-slate-100 flex items-center justify-center p-5">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4">
        <h1 className="text-xl font-bold text-white">Google লিংক বানান</h1>
        <p className="font-mono text-sm text-indigo-300 break-all">/s/{slug}</p>
        <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-300 leading-relaxed">
          <li>এই পেজটা Google অ্যাপে খোলা আছে কি না দেখুন। Chrome-এ হলে হবে না।</li>
          <li>Google অ্যাপের Share বাটন চেপে লিংক কপি করুন।</li>
          <li>
            <span className="font-mono">share.google</span> লিংকটা SafeLinkNow-এ আপনার লিংকের নিচে
            বসান।
          </li>
        </ol>
        <p className="text-xs text-slate-400">পেজ রিফ্রেশ করবেন না, করলে আসল সাইটে চলে যাবে।</p>
      </div>
    </main>
  );
}

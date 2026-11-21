import Link from 'next/link';
import { AlertCircle, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-slate-950 p-4 text-white">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center shadow-2xl">
        <div className="w-14 h-14 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="w-7 h-7" />
        </div>

        <h1 className="text-2xl font-bold text-white mb-2">Link Not Found</h1>
        <p className="text-sm text-slate-400 mb-6">
          This shortened link does not exist, has expired, or has been disabled.
        </p>

        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-medium text-white transition-colors duration-200"
        >
          <ArrowLeft className="w-4 h-4" />
          Create your own short link
        </Link>
      </div>
    </main>
  );
}


export default function Loading() {
  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-slate-950 p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-6 animate-pulse">
        <div className="w-14 h-14 bg-slate-800 rounded-2xl mx-auto" />
        <div className="h-6 bg-slate-800 rounded-lg w-1/2 mx-auto" />
        <div className="h-4 bg-slate-800 rounded-lg w-3/4 mx-auto" />
        <div className="h-24 bg-slate-950 rounded-2xl border border-slate-800" />
        <div className="h-3 bg-slate-800 rounded-full w-full" />
      </div>
    </main>
  );
}


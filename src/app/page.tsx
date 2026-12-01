'use client';

import { useState } from 'react';

export default function Home() {
  const [task, setTask] = useState('');
  const [activeStep, setActiveStep] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [architect, setArchitect] = useState('');
  const [developer, setDeveloper] = useState('');
  const [realityCheck, setRealityCheck] = useState('');

  async function callStep(payload: Record<string, string>) {
    const res = await fetch('/api/run-agency', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal menjalankan agen.');
    return data.output as string;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!task.trim()) return;

    setError(null);
    setArchitect('');
    setDeveloper('');
    setRealityCheck('');

    try {
      setActiveStep('1/3 Architect sedang menyusun rencana...');
      const archOut = await callStep({ step: 'architect', task });
      setArchitect(archOut);

      setActiveStep('2/3 Developer sedang menulis solusi...');
      const devOut = await callStep({ step: 'developer', task, architect: archOut });
      setDeveloper(devOut);

      setActiveStep('3/3 Reality Checker sedang mengaudit...');
      const rcOut = await callStep({
        step: 'realityCheck',
        task,
        architect: archOut,
        developer: devOut,
      });
      setRealityCheck(rcOut);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan.');
    } finally {
      setActiveStep(null);
    }
  }

  const isReady = realityCheck.includes('STATUS: READY');

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="space-y-2 border-b border-zinc-800 pb-6">
          <h1 className="text-2xl font-bold tracking-tight">Mini AI Agency</h1>
          <p className="text-sm text-zinc-400">
            Orkestrasi 3 agen spesialis dari vault Obsidian (Architect → Developer → Reality Checker)
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-4">
          <textarea
            rows={4}
            value={task}
            onChange={(e) => setTask(e.target.value)}
            placeholder="Tulis ide atau tugas proyekmu di sini..."
            className="w-full rounded-lg bg-zinc-900 border border-zinc-800 p-4 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
            disabled={!!activeStep}
          />
          <button
            type="submit"
            disabled={!!activeStep || !task.trim()}
            className="px-5 py-2.5 rounded-lg bg-zinc-100 text-zinc-900 text-sm font-medium hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {activeStep ?? 'Jalankan Tim Agen'}
          </button>
        </form>

        {error && (
          <div className="p-4 rounded-lg bg-red-950/50 border border-red-800 text-red-200 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-6">
          {architect && (
            <section className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-blue-400">1. Architect</h2>
                <span className="text-xs text-zinc-500">docs/agents/01_architect.md</span>
              </div>
              <div className="text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed">
                {architect}
              </div>
            </section>
          )}

          {developer && (
            <section className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-emerald-400">2. Developer</h2>
                <span className="text-xs text-zinc-500">docs/agents/02_developer.md</span>
              </div>
              <div className="text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed">
                {developer}
              </div>
            </section>
          )}

          {realityCheck && (
            <section className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h2 className="font-semibold text-amber-400">3. Reality Checker</h2>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                      isReady
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                        : 'bg-amber-950 text-amber-300 border border-amber-700'
                    }`}
                  >
                    {isReady ? 'READY' : 'NEEDS WORK'}
                  </span>
                </div>
                <span className="text-xs text-zinc-500">docs/agents/03_reality_check.md</span>
              </div>
              <div className="text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed">
                {realityCheck}
              </div>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}

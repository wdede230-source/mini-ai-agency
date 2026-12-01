'use client';

import { useEffect, useState } from 'react';

interface AgentMeta {
  fileName: string;
  label: string;
}

interface CustomResult {
  fileName: string;
  label: string;
  output: string;
}

export default function Home() {
  const [task, setTask] = useState('');
  const [agents, setAgents] = useState<AgentMeta[]>([]);
  const [activeStep, setActiveStep] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [architect, setArchitect] = useState('');
  const [developer, setDeveloper] = useState('');
  const [realityCheck, setRealityCheck] = useState('');
  const [wasRevised, setWasRevised] = useState(false);
  const [customResults, setCustomResults] = useState<CustomResult[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/run-agency')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.agents)) setAgents(data.agents);
      })
      .catch(() => {});
  }, []);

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

  function copyMarkdown(key: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!task.trim()) return;

    setError(null);
    setArchitect('');
    setDeveloper('');
    setRealityCheck('');
    setWasRevised(false);
    setCustomResults([]);

    try {
      setActiveStep('1/3 Architect sedang menyusun rencana...');
      const archOut = await callStep({ step: 'architect', task });
      setArchitect(archOut);

      setActiveStep('2/3 Developer sedang menulis solusi...');
      let devOut = await callStep({ step: 'developer', task, architect: archOut });
      setDeveloper(devOut);

      setActiveStep('3/3 Reality Checker sedang mengaudit...');
      let rcOut = await callStep({
        step: 'realityCheck',
        task,
        architect: archOut,
        developer: devOut,
      });
      setRealityCheck(rcOut);

      // Auto-Revision Loop jika status masih NEEDS WORK
      if (!rcOut.includes('STATUS: READY')) {
        setActiveStep('Auto-Revision: Developer memperbaiki temuan NEEDS WORK...');
        devOut = await callStep({
          step: 'revise',
          task,
          architect: archOut,
          developer: devOut,
          realityCheck: rcOut,
        });
        setDeveloper(devOut);
        setWasRevised(true);

        setActiveStep('Audit Ulang: Reality Checker memverifikasi revisi...');
        rcOut = await callStep({
          step: 'realityCheck',
          task,
          architect: archOut,
          developer: devOut,
        });
        setRealityCheck(rcOut);
      }

      // Jalankan agen tambahan apa pun yang ditambahkan di docs/agents/ Obsidian
      const coreFiles = new Set(['01_architect.md', '02_developer.md', '03_reality_check.md']);
      const extraAgents = agents.filter((a) => !coreFiles.has(a.fileName));

      for (const extra of extraAgents) {
        setActiveStep(`Agen Tambahan (${extra.label}) sedang bekerja...`);
        const extraOut = await callStep({
          step: 'custom',
          fileName: extra.fileName,
          task,
          context: `Rencana Architect:\n${archOut}\n\nHasil Developer:\n${devOut}\n\nHasil Audit:\n${rcOut}`,
        });
        setCustomResults((prev) => [
          ...prev,
          { fileName: extra.fileName, label: extra.label, output: extraOut },
        ]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan.');
    } finally {
      setActiveStep(null);
    }
  }

  const isReady = realityCheck.includes('STATUS: READY');

  function buildFullMarkdown() {
    const sections = [
      `# Mini AI Agency Output\n\n**Tugas:** ${task}`,
      architect ? `## 1. Architect\n\n${architect}` : '',
      developer ? `## 2. Developer${wasRevised ? ' (Revised)' : ''}\n\n${developer}` : '',
      realityCheck ? `## 3. Reality Checker\n\n${realityCheck}` : '',
      ...customResults.map((c) => `## ${c.label}\n\n${c.output}`),
    ].filter(Boolean);
    return sections.join('\n\n---\n\n');
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="space-y-3 border-b border-zinc-800 pb-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-2xl font-bold tracking-tight">Mini AI Agency</h1>
            {architect && !activeStep && (
              <button
                type="button"
                onClick={() => copyMarkdown('all', buildFullMarkdown())}
                className="text-xs px-3 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition"
              >
                {copiedKey === 'all' ? '✓ Tersalin ke Clipboard!' : 'Salin Semua (Obsidian MD)'}
              </button>
            )}
          </div>
          <p className="text-sm text-zinc-400">
            Single Source of Truth dari Obsidian Vault • Auto-Revision Loop aktif
          </p>
          {agents.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {agents.map((ag) => (
                <span
                  key={ag.fileName}
                  className="text-xs px-2.5 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400"
                >
                  {ag.label} ({ag.fileName})
                </span>
              ))}
            </div>
          )}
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
                <button
                  type="button"
                  onClick={() => copyMarkdown('arch', architect)}
                  className="text-xs px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                >
                  {copiedKey === 'arch' ? '✓ Tersalin' : 'Copy MD'}
                </button>
              </div>
              <div className="text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed">
                {architect}
              </div>
            </section>
          )}

          {developer && (
            <section className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <h2 className="font-semibold text-emerald-400">2. Developer</h2>
                  {wasRevised && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-700">
                      Auto-Revised
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => copyMarkdown('dev', developer)}
                  className="text-xs px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                >
                  {copiedKey === 'dev' ? '✓ Tersalin' : 'Copy MD'}
                </button>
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
                <button
                  type="button"
                  onClick={() => copyMarkdown('rc', realityCheck)}
                  className="text-xs px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                >
                  {copiedKey === 'rc' ? '✓ Tersalin' : 'Copy MD'}
                </button>
              </div>
              <div className="text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed">
                {realityCheck}
              </div>
            </section>
          )}

          {customResults.map((item) => (
            <section
              key={item.fileName}
              className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-purple-400">{item.label}</h2>
                <button
                  type="button"
                  onClick={() => copyMarkdown(item.fileName, item.output)}
                  className="text-xs px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                >
                  {copiedKey === item.fileName ? '✓ Tersalin' : 'Copy MD'}
                </button>
              </div>
              <div className="text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed">
                {item.output}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}

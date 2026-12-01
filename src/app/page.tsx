'use client';

import { useEffect, useState } from 'react';

interface AgentMeta {
  id: string;
  division: string;
  fileName: string;
  label: string;
  content: string;
}

interface AgentOutput {
  agent: AgentMeta;
  output: string;
  revised?: boolean;
}

const DIVISION_COLORS: Record<string, string> = {
  engineering: 'text-blue-400 border-blue-800/60 bg-blue-950/30',
  design: 'text-pink-400 border-pink-800/60 bg-pink-950/30',
  academic: 'text-cyan-400 border-cyan-800/60 bg-cyan-950/30',
  marketing: 'text-orange-400 border-orange-800/60 bg-orange-950/30',
  business: 'text-emerald-400 border-emerald-800/60 bg-emerald-950/30',
  testing: 'text-amber-400 border-amber-800/60 bg-amber-950/30',
};

export default function Home() {
  const [task, setTask] = useState('');
  const [agents, setAgents] = useState<AgentMeta[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'engineering/01_architect.md',
    'engineering/02_developer.md',
    'testing/99_reality_checker.md',
  ]);
  const [activeStep, setActiveStep] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<AgentOutput[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/run-agency')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.agents)) {
          setAgents(data.agents);
        }
      })
      .catch(() => {});
  }, []);

  function toggleAgent(id: string) {
    if (id === 'testing/99_reality_checker.md') return;
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function applyPreset(ids: string[]) {
    setSelectedIds([...ids, 'testing/99_reality_checker.md']);
  }

  function downloadAgentFile(agent: AgentMeta) {
    const blob = new Blob([agent.content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = agent.fileName;
    a.click();
    URL.revokeObjectURL(url);
  }

  function copyText(key: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  }

  async function callAgent(agentId: string, context: string, mode = 'execute') {
    const res = await fetch('/api/run-agency', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agentId, task, context, mode }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal menjalankan agen.');
    return data.output as string;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!task.trim()) return;

    const activeTeam = agents.filter(
      (a) => selectedIds.includes(a.id) && a.id !== 'testing/99_reality_checker.md'
    );
    const realityChecker = agents.find((a) => a.id === 'testing/99_reality_checker.md');

    if (activeTeam.length === 0) {
      setError('Pilih minimal 1 agen spesialis sebelum menjalankan tim.');
      return;
    }

    setError(null);
    setResults([]);

    try {
      const currentOutputs: AgentOutput[] = [];
      let accumulatedContext = '';

      for (let i = 0; i < activeTeam.length; i++) {
        const agent = activeTeam[i];
        setActiveStep(
          `[${i + 1}/${activeTeam.length + (realityChecker ? 1 : 0)}] ${agent.label} (${agent.division}/) bekerja...`
        );
        const out = await callAgent(agent.id, accumulatedContext);
        currentOutputs.push({ agent, output: out });
        setResults([...currentOutputs]);
        accumulatedContext += `\n\n### Hasil ${agent.label} (${agent.division}):\n${out}`;
      }

      if (realityChecker) {
        setActiveStep(`QA Gate: ${realityChecker.label} mengaudit hasil tim...`);
        let auditOut = await callAgent(realityChecker.id, accumulatedContext);
        currentOutputs.push({ agent: realityChecker, output: auditOut });
        setResults([...currentOutputs]);

        if (!auditOut.includes('STATUS: READY') && activeTeam.length > 0) {
          const lastWorker = activeTeam[activeTeam.length - 1];
          setActiveStep(`Auto-Revision: ${lastWorker.label} memperbaiki temuan NEEDS WORK...`);
          const revisedOut = await callAgent(
            lastWorker.id,
            `${accumulatedContext}\n\n### Audit Reality Checker (NEEDS WORK):\n${auditOut}`,
            'revise'
          );

          const workerIdx = currentOutputs.findIndex((r) => r.agent.id === lastWorker.id);
          if (workerIdx !== -1) {
            currentOutputs[workerIdx] = {
              agent: lastWorker,
              output: revisedOut,
              revised: true,
            };
          }

          const updatedContext = currentOutputs
            .filter((r) => r.agent.id !== realityChecker.id)
            .map((r) => `\n\n### Hasil ${r.agent.label}:\n${r.output}`)
            .join('');

          setActiveStep(`Audit Ulang: ${realityChecker.label} memverifikasi revisi...`);
          auditOut = await callAgent(realityChecker.id, updatedContext);
          const rcIdx = currentOutputs.findIndex((r) => r.agent.id === realityChecker.id);
          if (rcIdx !== -1) {
            currentOutputs[rcIdx] = { agent: realityChecker, output: auditOut };
          }
          setResults([...currentOutputs]);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan.');
    } finally {
      setActiveStep(null);
    }
  }

  const auditResult = results.find((r) => r.agent.id === 'testing/99_reality_checker.md');
  const isShipReady = auditResult?.output.includes('STATUS: READY');

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="space-y-2 border-b border-zinc-800 pb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">The Mini Agency</h1>
              <p className="text-sm text-zinc-400">
                Multi-Division AI Specialists • 1 File = 1 Expert • Reality Check Gate
              </p>
            </div>
            {results.length > 0 && !activeStep && (
              <button
                type="button"
                onClick={() =>
                  copyText(
                    'all',
                    results.map((r) => `## ${r.agent.label}\n\n${r.output}`).join('\n\n---\n\n')
                  )
                }
                className="text-xs px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 transition"
              >
                {copiedKey === 'all' ? '✓ Tersalin ke Clipboard!' : 'Salin Semua (Obsidian MD)'}
              </button>
            )}
          </div>
        </header>

        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              1. Pilih Tim Spesialis ({selectedIds.length} Aktif)
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  applyPreset(['engineering/01_architect.md', 'engineering/02_developer.md'])
                }
                className="text-[11px] px-2.5 py-1 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300"
              >
                Preset: Coding App
              </button>
              <button
                type="button"
                onClick={() =>
                  applyPreset(['academic/04_research_outliner.md', 'academic/05_academic_writer.md'])
                }
                className="text-[11px] px-2.5 py-1 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300"
              >
                Preset: Laporan / Esai
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {agents.map((agent) => {
              const active = selectedIds.includes(agent.id);
              const isGate = agent.id === 'testing/99_reality_checker.md';
              const badgeStyle =
                DIVISION_COLORS[agent.division] || 'text-zinc-300 border-zinc-700 bg-zinc-900';

              return (
                <div
                  key={agent.id}
                  onClick={() => toggleAgent(agent.id)}
                  className={`cursor-pointer rounded-xl border p-3.5 transition flex flex-col justify-between gap-3 ${
                    active
                      ? 'bg-zinc-900 border-zinc-500 shadow-sm'
                      : 'bg-zinc-950/60 border-zinc-800/80 opacity-60 hover:opacity-90'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={`inline-block text-[10px] font-mono uppercase px-2 py-0.5 rounded border mb-1.5 ${badgeStyle}`}
                      >
                        {agent.division}/
                      </span>
                      <h3 className="text-sm font-semibold text-zinc-100">{agent.label}</h3>
                    </div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                        active
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {isGate ? 'WAJIB' : active ? 'AKTIF' : 'OFF'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80">
                    <span className="text-[11px] font-mono text-zinc-500 truncate max-w-[130px]">
                      {agent.fileName}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        downloadAgentFile(agent);
                      }}
                      className="text-[11px] text-zinc-400 hover:text-zinc-100 underline shrink-0"
                    >
                      Unduh .md
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
            2. Instruksi Tugas Proyek / Laporan
          </label>
          <textarea
            rows={3}
            value={task}
            onChange={(e) => setTask(e.target.value)}
            placeholder="Tulis spesifikasi aplikasi, rancangan database, atau topik laporan/esai yang ingin dikerjakan..."
            className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-4 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
            disabled={!!activeStep}
          />
          <button
            type="submit"
            disabled={!!activeStep || !task.trim()}
            className="px-5 py-2.5 rounded-lg bg-zinc-100 text-zinc-900 text-sm font-semibold hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {activeStep ?? 'Jalankan Tim Spesialis'}
          </button>
        </form>

        {error && (
          <div className="p-4 rounded-xl bg-red-950/50 border border-red-800 text-red-200 text-sm">
            {error}
          </div>
        )}

        {results.length > 0 && (
          <section className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                Reality Check • Ship Checklist
              </div>
              <div className="flex flex-wrap gap-4 text-xs text-zinc-300 pt-1">
                <span>✅ Spesialis selesai ({results.length - (auditResult ? 1 : 0)} agen)</span>
                <span>
                  {!auditResult
                    ? '⏳ Menunggu audit...'
                    : isShipReady
                    ? '✅ Audit Reality Checker lulus'
                    : '❌ Ditemukan catatan perbaikan'}
                </span>
              </div>
            </div>

            <div>
              {!auditResult ? (
                <span className="px-4 py-2 rounded-lg bg-zinc-800 text-zinc-400 text-xs font-mono">
                  CHECKING...
                </span>
              ) : isShipReady ? (
                <span className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold tracking-wider shadow">
                  ✓ SHIP IT • READY
                </span>
              ) : (
                <span className="px-4 py-2 rounded-lg bg-red-950 text-red-300 border border-red-700 text-xs font-bold tracking-wider">
                  ✕ NEEDS WORK
                </span>
              )}
            </div>
          </section>
        )}

        <div className="space-y-6">
          {results.map(({ agent, output, revised }) => (
            <section
              key={agent.id}
              className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-mono text-zinc-500">{agent.division}/</span>
                  <h2 className="font-semibold text-zinc-100">{agent.label}</h2>
                  {revised && (
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-700">
                      Auto-Revised
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => copyText(agent.id, output)}
                  className="text-xs px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                >
                  {copiedKey === agent.id ? '✓ Tersalin' : 'Copy MD'}
                </button>
              </div>
              <div className="text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed">
                {output}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}

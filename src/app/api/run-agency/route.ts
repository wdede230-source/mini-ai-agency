import { NextResponse } from 'next/server';
import { listAllAgents, loadAgentById } from '@/lib/agentLoader';
import { runAgentPrompt } from '@/lib/gemini';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const agents = await listAllAgents();
    return NextResponse.json({ agents });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Gagal memuat daftar agen.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const agentId = String(body?.agentId ?? '');
    const task = typeof body?.task === 'string' ? body.task.trim() : '';
    const context = String(body?.context ?? '');
    const mode = String(body?.mode ?? 'execute');

    if (!task || !agentId) {
      return NextResponse.json({ error: 'Tugas dan agen wajib diisi.' }, { status: 400 });
    }

    const instruction = await loadAgentById(agentId);

    const userPrompt =
      mode === 'revise'
        ? `Permintaan Awal Pengguna:\n${task}\n\nKonteks Tim:\n${context}\n\nTugasmu: Perbaiki hasil kerja sebelumnya berdasarkan seluruh temuan dan instruksi perbaikan dari Reality Checker.`
        : context
        ? `Permintaan Awal Pengguna:\n${task}\n\nHasil Kerja Tim Sebelumnya:\n${context}`
        : `Permintaan Pengguna:\n${task}`;

    const output = await runAgentPrompt(instruction, userPrompt);
    return NextResponse.json({ output });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Terjadi kesalahan pada server.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

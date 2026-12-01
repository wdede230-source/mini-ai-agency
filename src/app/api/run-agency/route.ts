import { NextResponse } from 'next/server';
import { loadAgentPrompt } from '@/lib/agentLoader';
import { runAgentPrompt } from '@/lib/gemini';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const step = body?.step as 'architect' | 'developer' | 'realityCheck';
    const task = typeof body?.task === 'string' ? body.task.trim() : '';

    if (!task) {
      return NextResponse.json({ error: 'Tugas tidak boleh kosong.' }, { status: 400 });
    }

    if (step === 'architect') {
      const instruction = await loadAgentPrompt('01_architect.md');
      const output = await runAgentPrompt(instruction, `Permintaan Pengguna:\n${task}`);
      return NextResponse.json({ output });
    }

    if (step === 'developer') {
      const instruction = await loadAgentPrompt('02_developer.md');
      const architect = String(body?.architect ?? '');
      const output = await runAgentPrompt(
        instruction,
        `Permintaan Pengguna:\n${task}\n\nRencana dari Architect:\n${architect}`
      );
      return NextResponse.json({ output });
    }

    if (step === 'realityCheck') {
      const instruction = await loadAgentPrompt('03_reality_check.md');
      const architect = String(body?.architect ?? '');
      const developer = String(body?.developer ?? '');
      const output = await runAgentPrompt(
        instruction,
        `Permintaan Awal Pengguna:\n${task}\n\nRencana Architect:\n${architect}\n\nHasil Kerja Developer:\n${developer}`
      );
      return NextResponse.json({ output });
    }

    return NextResponse.json({ error: 'Step agen tidak valid.' }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Terjadi kesalahan pada server.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

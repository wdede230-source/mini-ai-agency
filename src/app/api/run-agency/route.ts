import { NextResponse } from 'next/server';
import { listAgents, loadAgentPrompt } from '@/lib/agentLoader';
import { runAgentPrompt } from '@/lib/gemini';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const agents = await listAgents();
    return NextResponse.json({ agents });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Gagal memuat daftar agen.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const step = String(body?.step ?? '');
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

    if (step === 'revise') {
      const instruction = await loadAgentPrompt('02_developer.md');
      const architect = String(body?.architect ?? '');
      const previousDeveloper = String(body?.developer ?? '');
      const auditFeedback = String(body?.realityCheck ?? '');
      const output = await runAgentPrompt(
        instruction,
        `Permintaan Awal Pengguna:\n${task}\n\nRencana Architect:\n${architect}\n\nDraf Sebelumnya:\n${previousDeveloper}\n\nCatatan Audit Reality Checker (STATUS: NEEDS WORK):\n${auditFeedback}\n\nTugasmu sekarang: Perbaiki draf sebelumnya berdasarkan seluruh temuan dan saran perbaikan dari Reality Checker di atas.`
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

    if (step === 'custom') {
      const fileName = String(body?.fileName ?? '');
      const context = String(body?.context ?? '');
      const instruction = await loadAgentPrompt(fileName);
      const output = await runAgentPrompt(
        instruction,
        `Permintaan Pengguna:\n${task}\n\nKonteks Hasil Tim Sebelumnya:\n${context}`
      );
      return NextResponse.json({ output });
    }

    return NextResponse.json({ error: 'Step agen tidak valid.' }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Terjadi kesalahan pada server.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

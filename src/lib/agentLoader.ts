import fs from 'fs/promises';
import path from 'path';

export interface AgentMeta {
  fileName: string;
  label: string;
}

const AGENTS_DIR = path.join(process.cwd(), 'docs', 'agents');

export async function loadAgentPrompt(fileName: string): Promise<string> {
  const safeName = path.basename(fileName);
  const filePath = path.join(AGENTS_DIR, safeName);
  return await fs.readFile(filePath, 'utf-8');
}

export async function listAgents(): Promise<AgentMeta[]> {
  const entries = await fs.readdir(AGENTS_DIR, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => entry.name)
    .sort()
    .map((fileName) => {
      const clean = fileName.replace(/^\d+_/, '').replace(/\.md$/, '');
      const label = clean
        .split('_')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      return { fileName, label };
    });
}

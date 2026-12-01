import fs from 'fs/promises';
import path from 'path';

export interface AgentMeta {
  id: string;
  division: string;
  fileName: string;
  label: string;
  content: string;
}

const AGENTS_DIR = path.join(process.cwd(), 'docs', 'agents');

export async function listAllAgents(): Promise<AgentMeta[]> {
  const divisions = await fs.readdir(AGENTS_DIR, { withFileTypes: true });
  const agents: AgentMeta[] = [];

  for (const div of divisions) {
    if (!div.isDirectory()) continue;
    const divPath = path.join(AGENTS_DIR, div.name);
    const files = await fs.readdir(divPath, { withFileTypes: true });

    for (const file of files) {
      if (!file.isFile() || !file.name.endsWith('.md')) continue;
      const fullPath = path.join(divPath, file.name);
      const content = await fs.readFile(fullPath, 'utf-8');
      const cleanName = file.name.replace(/^\d+_/, '').replace(/\.md$/, '');
      const label = cleanName
        .split(/[-_]/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');

      agents.push({
        id: `${div.name}/${file.name}`,
        division: div.name,
        fileName: file.name,
        label,
        content,
      });
    }
  }

  return agents.sort((a, b) => a.fileName.localeCompare(b.fileName));
}

export async function loadAgentById(id: string): Promise<string> {
  const normalized = path.normalize(id).replace(/^(\.\.(\/|\\|$))+/, '');
  const fullPath = path.join(AGENTS_DIR, normalized);
  return await fs.readFile(fullPath, 'utf-8');
}

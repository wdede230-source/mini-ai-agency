import fs from 'fs/promises';
import path from 'path';

export async function loadAgentPrompt(fileName: string): Promise<string> {
  const filePath = path.join(process.cwd(), 'docs', 'agents', fileName);
  return await fs.readFile(filePath, 'utf-8');
}

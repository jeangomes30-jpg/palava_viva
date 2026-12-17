import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SEMVER_REGEX = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

function resolveVersionFilePath(): string {
  const currentDir = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    resolve(currentDir, '..', '..', '..', 'VERSION'),
    resolve(process.cwd(), 'VERSION'),
    resolve(process.cwd(), '..', 'VERSION'),
  ];

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }

  throw new Error('Arquivo VERSION (fonte única de versão) não encontrado na raiz do repositório.');
}

export function readAppVersion(): string {
  const versionPath = resolveVersionFilePath();
  const raw = readFileSync(versionPath, 'utf-8').trim();

  if (!SEMVER_REGEX.test(raw)) {
    throw new Error(`Formato inválido no arquivo VERSION: "${raw}". Esperado SemVer (ex.: 0.1.0).`);
  }

  return raw;
}

export const APP_VERSION = readAppVersion();

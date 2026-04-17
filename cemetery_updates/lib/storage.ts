import fs from 'node:fs';
import path from 'node:path';
import type { AgreementSubmission } from '@/types/agreement';

const dataDir = path.join(process.cwd(), 'data');
const dataFile = path.join(dataDir, 'agreements.json');

function ensureStore() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, '[]', 'utf8');
  }
}

function randomBlock(length = 4): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export function createReferenceId(): string {
  return `AGR-${randomBlock()}-${randomBlock()}`;
}

export function saveAgreement(submission: AgreementSubmission): string {
  ensureStore();
  const raw = fs.readFileSync(dataFile, 'utf8');
  const agreements: AgreementSubmission[] = JSON.parse(raw);
  const referenceId = submission.referenceId ?? createReferenceId();
  agreements.unshift({ ...submission, referenceId });
  fs.writeFileSync(dataFile, JSON.stringify(agreements, null, 2), 'utf8');
  return referenceId;
}

import type { ClaimScanResult, KnowledgeFact } from '@/ai/types';

export class ClaimScanner {
  scan(line: string, knownFacts: KnowledgeFact[], prohibitedClaims: string[]): ClaimScanResult {
    const violations: string[] = [];
    const normalizedLine = line.toLowerCase();

    for (const claim of prohibitedClaims) {
      if (claim.length < 8) {
        continue;
      }

      if (normalizedLine.includes(claim.toLowerCase())) {
        violations.push(`Referenced prohibited claim: ${claim.slice(0, 60)}`);
      }
    }

    const properNouns = extractProperNouns(line);
    for (const noun of properNouns) {
      const allowed = knownFacts.some((fact) => fact.content.toLowerCase().includes(noun.toLowerCase()));
      if (!allowed && isSensitiveProperNoun(noun)) {
        violations.push(`Unexpected proper noun not in known facts: ${noun}`);
      }
    }

    return { ok: violations.length === 0, violations };
  }
}

export const claimScanner = new ClaimScanner();

function extractProperNouns(line: string): string[] {
  const matches = line.match(/\b[A-Z][a-z]{2,}\b/g);
  return matches ?? [];
}

function isSensitiveProperNoun(noun: string): boolean {
  const common = new Set(['I', 'The', 'Can', 'Look', 'Hey', 'Honestly']);
  return !common.has(noun);
}

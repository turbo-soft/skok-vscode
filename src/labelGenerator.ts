import { Match } from './search';

/**
 * Get set of characters that could continue valid matches
 */
export function getContinuationChars(
  pattern: string,
  matches: Match[],
  getLineText: (lineNum: number) => string | undefined
): Set<string> {
  const chars = new Set<string>();
  const patternLen = pattern.length;

  for (const match of matches) {
    const line = getLineText(match.line);
    if (line) {
      const nextCol = match.col + patternLen;
      if (nextCol < line.length) {
        const c = line[nextCol].toLowerCase();
        if (/[a-z]/.test(c)) {
          chars.add(c);
        }
      }
    }
  }

  return chars;
}

/**
 * Generate labels avoiding specified first characters
 * This is the key "smart labels" algorithm that ensures labels
 * don't conflict with continuing the search
 */
export function generateSafeLabels(
  labelChars: string,
  count: number,
  avoid: Set<string>
): string[] {
  const result: string[] = [];
  const len = labelChars.length;

  // First pass: labels not starting with avoided chars
  for (let i = 0; i < len; i++) {
    const first = labelChars[i];
    if (!avoid.has(first.toLowerCase())) {
      for (let j = 0; j < len; j++) {
        result.push(first + labelChars[j]);
        if (result.length >= count) return result;
      }
    }
  }

  // Second pass: fill with remaining if needed
  for (let i = 0; i < len; i++) {
    const first = labelChars[i];
    if (avoid.has(first.toLowerCase())) {
      for (let j = 0; j < len; j++) {
        result.push(first + labelChars[j]);
        if (result.length >= count) return result;
      }
    }
  }

  return result;
}

import * as vscode from 'vscode';

export interface Match {
  line: number;  // 0-indexed
  col: number;   // 0-indexed
}

/**
 * Find all matches of pattern in the visible buffer area
 */
export function findMatches(editor: vscode.TextEditor, pattern: string): Match[] {
  if (pattern === '') {
    return [];
  }

  const matches: Match[] = [];
  const document = editor.document;

  // Get visible line range
  const visibleRanges = editor.visibleRanges;
  if (visibleRanges.length === 0) {
    return [];
  }

  const firstLine = visibleRanges[0].start.line;
  const lastLine = visibleRanges[visibleRanges.length - 1].end.line;

  // Escape special regex characters for literal matching
  const escapedPattern = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(escapedPattern, 'gi');

  for (let lineNum = firstLine; lineNum <= lastLine; lineNum++) {
    const line = document.lineAt(lineNum);
    const text = line.text;

    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      matches.push({
        line: lineNum,
        col: match.index,
      });
    }
  }

  return matches;
}

/**
 * Get text of a specific line
 */
export function getLineText(editor: vscode.TextEditor, lineNum: number): string | undefined {
  const document = editor.document;
  if (lineNum < 0 || lineNum >= document.lineCount) {
    return undefined;
  }
  return document.lineAt(lineNum).text;
}

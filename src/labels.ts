import * as vscode from 'vscode';
import { Match } from './search';

let decorationType: vscode.TextEditorDecorationType | undefined;

function ensureDecorationType(): vscode.TextEditorDecorationType {
  if (!decorationType) {
    // Create a minimal decoration type - actual styling is done per-decoration
    decorationType = vscode.window.createTextEditorDecorationType({});
  }
  return decorationType;
}

export interface LabelMap {
  [label: string]: Match;
}

/**
 * Display labels at match positions using decorations
 * Returns a map of label -> match position
 */
export function display(
  editor: vscode.TextEditor,
  matches: Match[],
  labelList: string[]
): LabelMap {
  const config = vscode.workspace.getConfiguration('skok');
  const background = config.get<string>('labelBackground', '#ff007c');
  const foreground = config.get<string>('labelForeground', '#ffffff');

  const labelMap: LabelMap = {};
  const decorations: vscode.DecorationOptions[] = [];

  for (let i = 0; i < matches.length; i++) {
    if (i >= labelList.length) break;

    const match = matches[i];
    const label = labelList[i];
    labelMap[label] = match;

    // Position at the match location, zero-width range
    const pos = new vscode.Position(match.line, match.col);
    const range = new vscode.Range(pos, pos);

    decorations.push({
      range,
      renderOptions: {
        before: {
          contentText: label,
          backgroundColor: background,
          color: foreground,
          fontWeight: 'bold',
          border: '1px solid ' + background,
          margin: '0 2px 0 0',
        },
      },
    });
  }

  const decType = ensureDecorationType();
  editor.setDecorations(decType, decorations);

  return labelMap;
}

/**
 * Clear all displayed labels
 */
export function clear(editor: vscode.TextEditor): void {
  if (decorationType) {
    editor.setDecorations(decorationType, []);
  }
}

/**
 * Dispose of decoration resources
 */
export function dispose(): void {
  if (decorationType) {
    decorationType.dispose();
    decorationType = undefined;
  }
}

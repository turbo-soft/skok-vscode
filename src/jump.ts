import * as vscode from 'vscode';
import { Match } from './search';

/**
 * Jump cursor to the specified position
 */
export function jumpTo(editor: vscode.TextEditor, pos: Match): boolean {
  if (!pos) {
    return false;
  }

  const position = new vscode.Position(pos.line, pos.col);
  editor.selection = new vscode.Selection(position, position);
  editor.revealRange(new vscode.Range(position, position));

  return true;
}

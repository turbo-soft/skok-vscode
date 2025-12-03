import * as vscode from 'vscode';
import { findMatches, getLineText, Match } from './search';
import * as labels from './labels';
import { jumpTo } from './jump';
import { getContinuationChars, generateSafeLabels } from './labelGenerator';

let skokActive = false;
let pattern = '';
let labelMap: labels.LabelMap = {};
let currentMatches: Match[] = [];
let statusBarItem: vscode.StatusBarItem;
let pendingFirstChar: string | undefined;

function getConfig() {
  const config = vscode.workspace.getConfiguration('skok');
  return {
    labels: config.get<string>('labels', 'asdghklqwertyuiopzxcvbnmfj'),
  };
}

function updateStatusBar() {
  if (skokActive) {
    if (pendingFirstChar) {
      statusBarItem.text = `Skok: ${pattern} [${pendingFirstChar}`;
    } else {
      statusBarItem.text = `Skok: ${pattern}`;
    }
    statusBarItem.show();
  } else {
    statusBarItem.hide();
  }
}

function updateLabels(editor: vscode.TextEditor) {
  labels.clear(editor);
  labelMap = {};

  if (pattern === '') {
    return;
  }

  currentMatches = findMatches(editor, pattern);

  if (currentMatches.length > 0) {
    const config = getConfig();
    const avoid = getContinuationChars(pattern, currentMatches, (lineNum) =>
      getLineText(editor, lineNum)
    );
    const labelList = generateSafeLabels(config.labels, currentMatches.length, avoid);
    labelMap = labels.display(editor, currentMatches, labelList);
  }
}

function deactivateSkok() {
  const editor = vscode.window.activeTextEditor;
  if (editor) {
    labels.clear(editor);
  }

  skokActive = false;
  pattern = '';
  labelMap = {};
  currentMatches = [];
  pendingFirstChar = undefined;

  updateStatusBar();

  // Remove context for keybindings
  vscode.commands.executeCommand('setContext', 'skokActive', false);
}

function handleInput(text: string) {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    deactivateSkok();
    return;
  }

  // Handle second character of label
  if (pendingFirstChar) {
    const full = pendingFirstChar.toLowerCase() + text.toLowerCase();
    pendingFirstChar = undefined;

    for (const lbl of Object.keys(labelMap)) {
      if (lbl.toLowerCase() === full) {
        const pos = labelMap[lbl];
        labels.clear(editor);
        jumpTo(editor, pos);
        deactivateSkok();
        return;
      }
    }

    // Label not found, just update status and continue
    updateStatusBar();
    return;
  }

  // Check for label jump
  if (Object.keys(labelMap).length > 0 && /^[a-zA-Z]$/.test(text)) {
    const charLower = text.toLowerCase();
    const continuation = getContinuationChars(pattern, currentMatches, (lineNum) =>
      getLineText(editor, lineNum)
    );
    const couldContinue = continuation.has(charLower);

    if (!couldContinue) {
      // Check if matches a label first character
      let hasLabel = false;
      for (const lbl of Object.keys(labelMap)) {
        if (lbl[0].toLowerCase() === charLower) {
          hasLabel = true;
          break;
        }
      }

      if (hasLabel) {
        // Wait for second character
        pendingFirstChar = text;
        updateStatusBar();
        return;
      }
    }
  }

  // Extend search
  pattern += text;
  updateLabels(editor);
  updateStatusBar();
}

function handleBackspace() {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    deactivateSkok();
    return;
  }

  if (pendingFirstChar) {
    pendingFirstChar = undefined;
    updateStatusBar();
    return;
  }

  if (pattern.length > 0) {
    pattern = pattern.slice(0, -1);
    updateLabels(editor);
    updateStatusBar();
  }
}

function handleEscape() {
  deactivateSkok();
}

function activateSkok() {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    return;
  }

  skokActive = true;
  pattern = '';
  labelMap = {};
  currentMatches = [];
  pendingFirstChar = undefined;

  updateStatusBar();

  // Set context for keybindings
  vscode.commands.executeCommand('setContext', 'skokActive', true);
}

export function activate(context: vscode.ExtensionContext) {
  // Create status bar item
  statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
  context.subscriptions.push(statusBarItem);

  // Register activation command
  const activateCommand = vscode.commands.registerCommand('skok.activate', () => {
    if (!skokActive) {
      activateSkok();
    }
  });
  context.subscriptions.push(activateCommand);

  // Register escape handler
  const escapeCommand = vscode.commands.registerCommand('skok.escape', () => {
    if (skokActive) {
      handleEscape();
    }
  });
  context.subscriptions.push(escapeCommand);

  // Register backspace handler
  const backspaceCommand = vscode.commands.registerCommand('skok.backspace', () => {
    if (skokActive) {
      handleBackspace();
    } else {
      vscode.commands.executeCommand('deleteLeft');
    }
  });
  context.subscriptions.push(backspaceCommand);

  // Register character input command
  const charInputCommand = vscode.commands.registerCommand('skok.char', (args: { char: string }) => {
    if (skokActive && args?.char) {
      handleInput(args.char);
    }
  });
  context.subscriptions.push(charInputCommand);

  // Clean up on deactivate
  context.subscriptions.push({
    dispose: () => {
      labels.dispose();
    },
  });
}

export function deactivate() {
  deactivateSkok();
  labels.dispose();
}

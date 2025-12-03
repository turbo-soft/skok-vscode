# Skok for VS Code

AceJump-style motion plugin with smart labels for fast text navigation.

## Installation

Download the latest `.vsix` from [Releases](https://github.com/turbo-soft/skok-vscode/releases) and install:

```bash
code --install-extension skok-0.0.1.vsix
```

Or in VS Code: `Ctrl+Shift+P` → "Extensions: Install from VSIX..."

## Features

- **Smart Labels**: Labels are generated to never conflict with continuing your search
- **Fast Navigation**: Jump to any visible text with minimal keystrokes
- **Case-insensitive Search**: Find matches regardless of case

## Usage

1. Press `f` in Vim normal mode to activate Skok
2. Type characters to search - matches will be highlighted with 2-character labels
3. Type a label to jump to that location
4. Press `Escape` to cancel, `Backspace` to delete characters

## How Smart Labels Work

When you search for "get" and matches include "getUser" and "getName":

- The next characters ('u', 'n') could continue the search
- Labels are generated avoiding 'u' and 'n' as first characters
- This ensures typing a label won't accidentally extend your search

## Configuration

| Setting | Default | Description |
|---------|---------|-------------|
| `skok.labels` | `asdghklqwertyuiopzxcvbnmfj` | Characters used for labels |
| `skok.labelBackground` | `#ff007c` | Label background color |
| `skok.labelForeground` | `#ffffff` | Label text color |

## Keybindings

| Key | Action |
|-----|--------|
| `f` (Vim normal mode) | Activate Skok |
| `Escape` | Cancel and exit |
| `Backspace` | Delete last character |

## Development

```bash
npm install
npm run compile
```

Press `F5` in VS Code to launch the extension in debug mode.

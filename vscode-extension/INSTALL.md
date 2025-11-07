# Installation Guide - QAgents Helper Extension

## Prerequisites

Before building the extension, ensure you have:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **VS Code** (v1.80.0 or higher) - [Download](https://code.visualstudio.com/)

## Building the Extension

### On Windows

1. Open Command Prompt or PowerShell
2. Navigate to the extension directory:
   ```cmd
   cd C:\path\to\qagents\vscode-extension
   ```
3. Run the build script:
   ```cmd
   build-extension.cmd
   ```

### On Linux/Mac

1. Open Terminal
2. Navigate to the extension directory:
   ```bash
   cd /path/to/qagents/vscode-extension
   ```
3. Make the script executable:
   ```bash
   chmod +x build-extension.sh
   ```
4. Run the build script:
   ```bash
   ./build-extension.sh
   ```

### Manual Build

If the scripts don't work, you can build manually:

```bash
# Install dependencies
npm install

# Compile TypeScript
npm run compile

# Package the extension
npm run package
```

## Installing the Extension

### Method 1: Via VS Code UI

1. Open VS Code
2. Click on the Extensions icon in the sidebar (or press `Ctrl+Shift+X`)
3. Click the `...` (More Actions) button at the top of the Extensions panel
4. Select **"Install from VSIX..."**
5. Navigate to the `vscode-extension` folder
6. Select `qagents-helper-1.0.0.vsix`
7. Click **Install**
8. Reload VS Code when prompted

### Method 2: Via Command Line

```bash
code --install-extension qagents-helper-1.0.0.vsix
```

### Method 3: Drag and Drop

1. Open VS Code
2. Open the Extensions panel (`Ctrl+Shift+X`)
3. Drag the `.vsix` file into the Extensions panel
4. Confirm installation

## Verifying Installation

1. Open VS Code
2. Press `Ctrl+Shift+P` to open the Command Palette
3. Type "QAgents" - you should see all the extension commands
4. Look for the "🚀 QAgents" indicator in the status bar (bottom left)

## Troubleshooting

### "vsce: command not found"

Install vsce globally:
```bash
npm install -g @vscode/vsce
```

### Compilation Errors

Make sure you have TypeScript installed:
```bash
npm install -g typescript
```

### Extension Not Showing Up

1. Check if the extension is enabled:
   - Go to Extensions panel
   - Search for "QAgents Helper"
   - Make sure it's enabled

2. Reload VS Code:
   - Press `Ctrl+Shift+P`
   - Type "Reload Window"
   - Press Enter

### Permission Issues (Linux/Mac)

If you get permission errors:
```bash
sudo npm install -g @vscode/vsce
```

## Uninstalling

1. Open VS Code
2. Go to Extensions (`Ctrl+Shift+X`)
3. Find "QAgents Helper"
4. Click the gear icon
5. Select "Uninstall"

Or via command line:
```bash
code --uninstall-extension qagents.qagents-helper
```

## Updating

To update to a new version:

1. Uninstall the old version (see above)
2. Build the new version
3. Install the new `.vsix` file

## Support

For issues or questions:
- Check the [README.md](README.md) for usage information
- Review the [CHANGELOG.md](CHANGELOG.md) for version history
- Submit issues to the QAgents repository
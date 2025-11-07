# Windows Installation Guide - QAgents Helper Extension

## 🪟 For Windows Users

This guide is specifically for installing the QAgents Helper extension on Windows.

---

## ✅ Prerequisites

Before installing, make sure you have:

- ✅ **VS Code** installed ([Download here](https://code.visualstudio.com/))
- ✅ **Windows 10 or 11**

That's it! No other requirements needed for installation.

---

## 📥 Installation Methods

### Method 1: Using VS Code UI (Recommended for Windows)

This is the easiest method for Windows users:

1. **Locate the VSIX file**
   - Open File Explorer
   - Navigate to: `qagents\vscode-extension\`
   - Find: `qagents-helper-1.0.0.vsix`

2. **Open VS Code**
   - Launch Visual Studio Code

3. **Open Extensions Panel**
   - Click the Extensions icon in the left sidebar (or press `Ctrl+Shift+X`)

4. **Install from VSIX**
   - Click the `...` (three dots) menu at the top of the Extensions panel
   - Select **"Install from VSIX..."**
   - Browse to the `qagents-helper-1.0.0.vsix` file
   - Click **"Install"**

5. **Reload VS Code**
   - Click **"Reload"** when prompted
   - Or press `Ctrl+Shift+P` → Type "Reload Window" → Press Enter

6. **Verify Installation**
   - Look for "🚀 QAgents" in the bottom-left status bar
   - Press `Ctrl+Shift+P` and type "QAgents" to see all commands

---

### Method 2: Drag and Drop (Easiest!)

1. **Open VS Code**
2. **Open Extensions Panel** (`Ctrl+Shift+X`)
3. **Drag** the `qagents-helper-1.0.0.vsix` file from File Explorer
4. **Drop** it into the Extensions panel
5. **Click Install**
6. **Reload** VS Code

---

### Method 3: Command Line (PowerShell)

If you prefer using PowerShell:

1. **Open PowerShell**
   - Press `Win+X`
   - Select "Windows PowerShell" or "Terminal"

2. **Navigate to the extension folder**
   ```powershell
   cd C:\path\to\qagents\vscode-extension
   ```

3. **Install the extension**
   ```powershell
   code --install-extension qagents-helper-1.0.0.vsix
   ```

4. **Restart VS Code**

---

### Method 4: Command Line (Command Prompt)

If you prefer using Command Prompt:

1. **Open Command Prompt**
   - Press `Win+R`
   - Type `cmd` and press Enter

2. **Navigate to the extension folder**
   ```cmd
   cd C:\path\to\qagents\vscode-extension
   ```

3. **Install the extension**
   ```cmd
   code --install-extension qagents-helper-1.0.0.vsix
   ```

4. **Restart VS Code**

---

## 🔍 Verifying Installation

After installation, verify everything is working:

### Check 1: Status Bar
- Look at the bottom-left corner of VS Code
- You should see: **🚀 QAgents**

### Check 2: Commands
1. Press `Ctrl+Shift+P`
2. Type "QAgents"
3. You should see 10 commands:
   - QAgents: Validate Agent Configuration
   - QAgents: Create New Agent
   - QAgents: Start Backend Server
   - QAgents: Start Frontend Server
   - QAgents: Run Tests
   - QAgents: Deploy to Staging
   - QAgents: Deploy to Production
   - QAgents: Enrich Agent Registry
   - QAgents: Generate Agents from Mindmap
   - QAgents: View Recent Logs

### Check 3: Extensions Panel
1. Press `Ctrl+Shift+X`
2. Search for "QAgents Helper"
3. It should show as **Installed**

---

## 🎯 First Steps After Installation

### 1. Open the QAgents Project
```
File → Open Folder → Select the qagents folder
```

### 2. Try a Command
```
Ctrl+Shift+P → Type "QAgents: Create New Agent"
```

### 3. Test Code Snippets
- Create a new file: `test-agent.toml`
- Type: `agent-config`
- Press `Tab`
- See the magic! ✨

---

## ⚙️ Configuration (Optional)

Customize the extension for your needs:

1. **Open Settings**
   - Press `Ctrl+,`
   - Or: `File → Preferences → Settings`

2. **Search for "QAgents"**

3. **Configure Options**:
   - Backend Port (default: 5000)
   - Frontend Port (default: 3000)
   - Auto-validate agents (default: enabled)
   - Show deployment notifications (default: enabled)

**Example Configuration**:
```json
{
  "qagents.backendPort": 5000,
  "qagents.frontendPort": 3000,
  "qagents.autoValidateAgents": true,
  "qagents.showDeploymentNotifications": true
}
```

---

## 🐛 Troubleshooting

### Problem: Extension doesn't appear after installation

**Solution 1**: Reload VS Code
- Press `Ctrl+Shift+P`
- Type "Reload Window"
- Press Enter

**Solution 2**: Restart VS Code completely
- Close all VS Code windows
- Open VS Code again

**Solution 3**: Check if it's installed
- Press `Ctrl+Shift+X`
- Search for "QAgents Helper"
- If it shows "Installed", try reloading

---

### Problem: Commands not showing in Command Palette

**Solution**: Make sure you're in the QAgents workspace
- `File → Open Folder → Select qagents folder`
- The extension activates when it detects agent files

---

### Problem: "code: command not found" in PowerShell/CMD

**Solution**: Add VS Code to PATH
1. Open VS Code
2. Press `Ctrl+Shift+P`
3. Type "Shell Command: Install 'code' command in PATH"
4. Press Enter
5. Restart your terminal

---

### Problem: Installation fails with "corrupt" error

**Solution**: Re-download or rebuild
1. Delete the `.vsix` file
2. Open Command Prompt in the extension folder
3. Run: `build-extension.cmd`
4. Try installing the new `.vsix` file

---

## 🔄 Updating the Extension

To update to a newer version:

1. **Uninstall the old version**
   - `Ctrl+Shift+X` → Find "QAgents Helper"
   - Click gear icon → "Uninstall"

2. **Install the new version**
   - Follow the installation steps above with the new `.vsix` file

---

## 🗑️ Uninstalling

If you need to remove the extension:

### Method 1: Via UI
1. Press `Ctrl+Shift+X`
2. Search for "QAgents Helper"
3. Click the gear icon
4. Select "Uninstall"
5. Reload VS Code

### Method 2: Via Command Line
```powershell
code --uninstall-extension qagents.qagents-helper
```

---

## 💡 Windows-Specific Tips

### Tip 1: Pin to Taskbar
Pin VS Code to your taskbar for quick access:
- Right-click VS Code icon → "Pin to taskbar"

### Tip 2: Create Desktop Shortcut
Create a shortcut to open the QAgents project:
1. Right-click Desktop → New → Shortcut
2. Location: `"C:\Program Files\Microsoft VS Code\Code.exe" "C:\path\to\qagents"`
3. Name: "QAgents Project"

### Tip 3: Windows Terminal Integration
If using Windows Terminal:
1. Open Windows Terminal
2. Add a new profile for QAgents development
3. Set starting directory to the qagents folder

### Tip 4: File Explorer Integration
Right-click any folder → "Open with Code" to quickly open projects

---

## 📚 Additional Resources

- **Full Documentation**: See `README.md` in the extension folder
- **Quick Start Guide**: See `QUICK-START.md`
- **Feature List**: See `FEATURES.md`
- **General Install Guide**: See `INSTALL.md`

---

## 🎉 Success!

You're all set! The QAgents Helper extension is now installed and ready to use on Windows.

### Quick Test:
1. Press `Ctrl+Shift+P`
2. Type "QAgents"
3. See all the available commands!

**Happy coding on Windows! 🪟🚀**

---

## 📧 Need Help?

If you encounter any issues:
1. Check the troubleshooting section above
2. Review the documentation files
3. Check VS Code's Output panel (`View → Output`)
4. Look for error messages in the Developer Console (`Help → Toggle Developer Tools`)

---

*Installation Guide for Windows - QAgents Helper Extension v1.0.0*
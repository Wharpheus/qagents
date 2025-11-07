# QAgents Helper Extension - Quick Start

## 🎉 Your Extension is Ready!

The **qagents-helper-1.0.0.vsix** file has been successfully created!

## 📦 Installation (3 Easy Steps)

### Windows Users

1. **Open VS Code**
2. **Press** `Ctrl+Shift+X` to open Extensions
3. **Click** the `...` menu → **"Install from VSIX..."**
4. **Select** `qagents-helper-1.0.0.vsix`

### Alternative: Command Line

```bash
code --install-extension qagents-helper-1.0.0.vsix
```

## ✨ What You Get

### 10 Powerful Commands

Access via `Ctrl+Shift+P` → Type "QAgents":

1. **Validate Agent Configuration** - Check agent.toml/yaml files
2. **Create New Agent** - Scaffold new agents with templates
3. **Start Backend Server** - Launch Flask backend
4. **Start Frontend Server** - Launch React frontend  
5. **Run Tests** - Execute test suites
6. **Deploy to Staging** - Trigger staging deployment
7. **Deploy to Production** - Trigger production deployment
8. **Enrich Agent Registry** - Run enrichment process
9. **Generate from Mindmap** - Create agents from mindmaps
10. **View Recent Logs** - Browse log files

### Code Snippets

Type these prefixes in your files:

**TOML/YAML Files:**
- `agent-config` → Complete agent configuration
- `agent-trigger` → Trigger configuration

**Python Files:**
- `qagents-route` → Flask route template
- `qagents-handler` → Agent handler class

**TypeScript Files:**
- `qagents-service` → Agent service class
- `qagents-repo` → Prisma repository

### Auto-Validation

Agent files are automatically validated when you save them!

## 🚀 First Steps After Installation

1. **Verify Installation**
   - Look for "🚀 QAgents" in the status bar (bottom left)
   - Press `Ctrl+Shift+P` and type "QAgents" to see commands

2. **Try Creating an Agent**
   - Press `Ctrl+Shift+P`
   - Type "QAgents: Create New Agent"
   - Follow the prompts

3. **Validate an Existing Agent**
   - Open any `agent.toml` or `agent.yaml` file
   - Right-click → "QAgents: Validate Agent Configuration"

## ⚙️ Configuration

Customize in VS Code Settings (`Ctrl+,`):

```json
{
  "qagents.backendPort": 5000,
  "qagents.frontendPort": 3000,
  "qagents.autoValidateAgents": true,
  "qagents.showDeploymentNotifications": true
}
```

## 📚 Documentation

- **README.md** - Full feature documentation
- **INSTALL.md** - Detailed installation guide
- **CHANGELOG.md** - Version history

## 🐛 Troubleshooting

**Extension not showing?**
- Reload VS Code: `Ctrl+Shift+P` → "Reload Window"

**Commands not working?**
- Check if you're in the QAgents workspace
- Some commands require specific files to be open

**Need to rebuild?**
- Windows: Run `build-extension.cmd`
- Linux/Mac: Run `./build-extension.sh`

## 💡 Pro Tips

1. **Right-click context menu** - Right-click on agent files for quick validation
2. **Status bar** - Click the "🚀 QAgents" indicator for quick actions
3. **Keyboard shortcuts** - Assign custom shortcuts to your favorite commands
4. **Snippets** - Start typing snippet prefixes for instant code templates

## 🎯 Next Steps

- Explore all commands in the Command Palette
- Try the code snippets in different file types
- Configure the extension to match your workflow
- Share the .vsix file with your team!

## 📧 Support

For issues or questions, refer to the main QAgents repository documentation.

---

**Enjoy coding with QAgents Helper! 🚀**
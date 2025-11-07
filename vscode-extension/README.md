# QAgents Helper - VS Code Extension

A comprehensive VS Code extension for developing with the QAgents project. Provides commands, snippets, validation, and utilities to streamline your workflow.

## Features

### 🚀 Commands

- **Validate Agent Configuration** - Validate agent.toml or agent.yaml files
- **Create New Agent** - Scaffold a new agent with templates
- **Start Backend Server** - Launch the Flask backend
- **Start Frontend Server** - Launch the React frontend
- **Run Tests** - Execute test suites (backend, frontend, runtime, or all)
- **Deploy to Staging** - Trigger staging deployment
- **Deploy to Production** - Trigger production deployment
- **Enrich Agent Registry** - Run agent enrichment process
- **Generate from Mindmap** - Generate agents from mindmap files
- **View Recent Logs** - Quick access to log files

### 📝 Code Snippets

#### TOML Snippets
- `agent-config` - Complete agent configuration
- `agent-trigger` - Agent trigger configuration

#### YAML Snippets
- `agent-config` - Complete agent configuration

#### Python Snippets
- `qagents-route` - Flask route template
- `qagents-handler` - Agent handler class

#### TypeScript Snippets
- `qagents-service` - Agent service class
- `qagents-repo` - Prisma repository class

### ⚙️ Configuration

- `qagents.backendPort` - Backend server port (default: 5000)
- `qagents.frontendPort` - Frontend server port (default: 3000)
- `qagents.autoValidateAgents` - Auto-validate on save (default: true)
- `qagents.showDeploymentNotifications` - Show deployment notifications (default: true)

## Installation

### From VSIX File

1. Download the `.vsix` file
2. Open VS Code
3. Go to Extensions (Ctrl+Shift+X)
4. Click the "..." menu at the top
5. Select "Install from VSIX..."
6. Choose the downloaded file

### From Source

```bash
cd vscode-extension
npm install
npm run compile
npm run package
```

This will create a `.vsix` file that you can install.

## Usage

### Quick Start

1. Open the QAgents project in VS Code
2. Press `Ctrl+Shift+P` to open the command palette
3. Type "QAgents" to see all available commands

### Creating a New Agent

1. Run command: `QAgents: Create New Agent`
2. Enter agent name
3. Choose configuration format (TOML or YAML)
4. Edit the generated template

### Validating Agents

- **Automatic**: Agents are validated on save (if enabled in settings)
- **Manual**: Right-click on agent.toml/agent.yaml → "QAgents: Validate Agent Configuration"

### Running Services

Use the command palette to start services:
- `QAgents: Start Backend Server`
- `QAgents: Start Frontend Server`

### Deployment

⚠️ **Important**: Deployment commands require GitHub CLI (`gh`) to be installed and authenticated.

1. Run `QAgents: Deploy to Staging` or `QAgents: Deploy to Production`
2. Confirm the deployment
3. Monitor progress in the terminal

## Requirements

- VS Code 1.80.0 or higher
- Node.js (for TypeScript/React development)
- Python 3.8+ (for Flask backend)
- GitHub CLI (for deployment commands)

## Extension Settings

Configure the extension in VS Code settings:

```json
{
  "qagents.backendPort": 5000,
  "qagents.frontendPort": 3000,
  "qagents.autoValidateAgents": true,
  "qagents.showDeploymentNotifications": true
}
```

## Known Issues

- Deployment commands require GitHub CLI authentication
- Some commands assume specific project structure

## Release Notes

### 1.0.0

Initial release with:
- Agent validation
- Code snippets for TOML, YAML, Python, TypeScript
- Service management commands
- Deployment integration
- Log viewer

## Contributing

Contributions are welcome! Please submit issues and pull requests to the QAgents repository.

## License

See LICENSE file in the QAgents repository.
import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import * as TOML from 'toml';
import * as YAML from 'yaml';

export function activate(context: vscode.ExtensionContext) {
    console.log('QAgents Helper extension is now active!');

    // Register commands
    context.subscriptions.push(
        vscode.commands.registerCommand('qagents.validateAgent', validateAgent),
        vscode.commands.registerCommand('qagents.createAgent', createAgent),
        vscode.commands.registerCommand('qagents.runBackend', runBackend),
        vscode.commands.registerCommand('qagents.runFrontend', runFrontend),
        vscode.commands.registerCommand('qagents.runTests', runTests),
        vscode.commands.registerCommand('qagents.deployStaging', deployStaging),
        vscode.commands.registerCommand('qagents.deployProduction', deployProduction),
        vscode.commands.registerCommand('qagents.enrichAgents', enrichAgents),
        vscode.commands.registerCommand('qagents.generateFromMindmap', generateFromMindmap),
        vscode.commands.registerCommand('qagents.viewLogs', viewLogs)
    );

    // Auto-validate on save
    context.subscriptions.push(
        vscode.workspace.onDidSaveTextDocument((document) => {
            const config = vscode.workspace.getConfiguration('qagents');
            if (config.get('autoValidateAgents') && 
                (document.fileName.endsWith('agent.toml') || document.fileName.endsWith('agent.yaml'))) {
                validateAgent();
            }
        })
    );

    // Status bar items
    const statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
    statusBarItem.text = "$(rocket) QAgents";
    statusBarItem.tooltip = "QAgents Helper Extension";
    statusBarItem.show();
    context.subscriptions.push(statusBarItem);
}

async function validateAgent() {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        vscode.window.showErrorMessage('No active editor found');
        return;
    }

    const document = editor.document;
    const filePath = document.fileName;
    
    try {
        const content = document.getText();
        let parsed: any;

        if (filePath.endsWith('.toml')) {
            parsed = TOML.parse(content);
        } else if (filePath.endsWith('.yaml') || filePath.endsWith('.yml')) {
            parsed = YAML.parse(content);
        } else {
            vscode.window.showErrorMessage('File must be agent.toml or agent.yaml');
            return;
        }

        // Validate required fields
        const errors: string[] = [];
        
        if (!parsed.name) errors.push('Missing required field: name');
        if (!parsed.description) errors.push('Missing required field: description');
        if (!parsed.version) errors.push('Missing required field: version');
        
        if (errors.length > 0) {
            vscode.window.showErrorMessage(`Agent validation failed:\n${errors.join('\n')}`);
        } else {
            vscode.window.showInformationMessage(`✅ Agent configuration is valid: ${parsed.name}`);
        }
    } catch (error: any) {
        vscode.window.showErrorMessage(`Parse error: ${error.message}`);
    }
}

async function createAgent() {
    const agentName = await vscode.window.showInputBox({
        prompt: 'Enter agent name',
        placeHolder: 'my-awesome-agent'
    });

    if (!agentName) return;

    const agentType = await vscode.window.showQuickPick(
        ['TOML', 'YAML'],
        { placeHolder: 'Select configuration format' }
    );

    if (!agentType) return;

    const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
    if (!workspaceFolder) {
        vscode.window.showErrorMessage('No workspace folder found');
        return;
    }

    const agentDir = path.join(workspaceFolder.uri.fsPath, 'agents', agentName);
    
    if (!fs.existsSync(agentDir)) {
        fs.mkdirSync(agentDir, { recursive: true });
    }

    const ext = agentType === 'TOML' ? 'toml' : 'yaml';
    const configPath = path.join(agentDir, `agent.${ext}`);
    const readmePath = path.join(agentDir, 'README.md');

    const template = agentType === 'TOML' ? getTomlTemplate(agentName) : getYamlTemplate(agentName);
    
    fs.writeFileSync(configPath, template);
    fs.writeFileSync(readmePath, getReadmeTemplate(agentName));

    const doc = await vscode.workspace.openTextDocument(configPath);
    await vscode.window.showTextDocument(doc);

    vscode.window.showInformationMessage(`✅ Created new agent: ${agentName}`);
}

async function runBackend() {
    const terminal = vscode.window.createTerminal('QAgents Backend');
    terminal.show();
    terminal.sendText('cd standalone/backend && python app.py');
}

async function runFrontend() {
    const terminal = vscode.window.createTerminal('QAgents Frontend');
    terminal.show();
    terminal.sendText('cd standalone/frontend && npm start');
}

async function runTests() {
    const testType = await vscode.window.showQuickPick(
        ['All Tests', 'Backend Tests', 'Frontend Tests', 'Runtime Tests'],
        { placeHolder: 'Select test suite' }
    );

    const terminal = vscode.window.createTerminal('QAgents Tests');
    terminal.show();

    switch (testType) {
        case 'Backend Tests':
            terminal.sendText('cd standalone/backend && pytest');
            break;
        case 'Frontend Tests':
            terminal.sendText('cd standalone/frontend && npm test');
            break;
        case 'Runtime Tests':
            terminal.sendText('cd standalone/runtime-files && npm test');
            break;
        default:
            terminal.sendText('pytest && cd standalone/frontend && npm test && cd ../runtime-files && npm test');
    }
}

async function deployStaging() {
    const confirm = await vscode.window.showWarningMessage(
        'Deploy to staging environment?',
        'Yes', 'No'
    );

    if (confirm === 'Yes') {
        const terminal = vscode.window.createTerminal('QAgents Deploy');
        terminal.show();
        terminal.sendText('gh workflow run deploy.yml -f target_environment=staging');
        vscode.window.showInformationMessage('🚀 Staging deployment initiated');
    }
}

async function deployProduction() {
    const confirm = await vscode.window.showWarningMessage(
        '⚠️ Deploy to PRODUCTION environment? This action requires approval.',
        'Yes', 'No'
    );

    if (confirm === 'Yes') {
        const terminal = vscode.window.createTerminal('QAgents Deploy');
        terminal.show();
        terminal.sendText('gh workflow run deploy.yml -f target_environment=production');
        vscode.window.showInformationMessage('🚀 Production deployment initiated');
    }
}

async function enrichAgents() {
    const terminal = vscode.window.createTerminal('QAgents Enrich');
    terminal.show();
    terminal.sendText('cd standalone/runtime-files && node enrich-now.mjs');
}

async function generateFromMindmap() {
    const terminal = vscode.window.createTerminal('QAgents Generate');
    terminal.show();
    terminal.sendText('cd standalone/runtime-files && node generate_agents_from_mindmaps.mjs');
}

async function viewLogs() {
    const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
    if (!workspaceFolder) return;

    const logsDir = path.join(workspaceFolder.uri.fsPath, 'standalone', 'logs');
    
    if (!fs.existsSync(logsDir)) {
        vscode.window.showErrorMessage('Logs directory not found');
        return;
    }

    const logFiles = fs.readdirSync(logsDir)
        .filter(f => f.endsWith('.json'))
        .sort()
        .reverse()
        .slice(0, 10);

    const selected = await vscode.window.showQuickPick(logFiles, {
        placeHolder: 'Select log file to view'
    });

    if (selected) {
        const logPath = path.join(logsDir, selected);
        const doc = await vscode.workspace.openTextDocument(logPath);
        await vscode.window.showTextDocument(doc);
    }
}

function getTomlTemplate(name: string): string {
    return `name = "${name}"
description = "Description of ${name} agent"
version = "1.0.0"
author = "Your Name"

[triggers]
events = ["pull_request", "push"]

[configuration]
enabled = true

[permissions]
contents = "read"
pull-requests = "write"
`;
}

function getYamlTemplate(name: string): string {
    return `name: ${name}
description: Description of ${name} agent
version: 1.0.0
author: Your Name

triggers:
  events:
    - pull_request
    - push

configuration:
  enabled: true

permissions:
  contents: read
  pull-requests: write
`;
}

function getReadmeTemplate(name: string): string {
    return `# ${name}

## Description

Brief description of what this agent does.

## Configuration

\`\`\`yaml
# Configuration options
\`\`\`

## Usage

How to use this agent.

## Examples

Example scenarios and outputs.
`;
}

export function deactivate() {}
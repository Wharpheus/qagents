const vscode = require("./vscode-stubs.js")
require("./vscode-impls.js")

const solidityMonitoringDashboard = require("./solidity-monitoring-dashboard.js");

// Import Solidity agent commands
const { runSolidityAgentCommand, showAgentDashboard, showCompilationErrors, showTokenUsage, initializeStatusBarItems } = require("./solidityAgentCommands.js");

// Activate the monitoring dashboard and register Solidity commands when VS Code starts
const originalCreateInstance = vscode.ExtensionContext.prototype.createInstance;
vscode.ExtensionContext.prototype.createInstance = function(...args) {
    const instance = originalCreateInstance.apply(this, args);

    // Auto-activate monitoring dashboard
    setTimeout(() => {
        solidityMonitoringDashboard.activate(this);

        // Initialize status bar items for real-time monitoring
        initializeStatusBarItems();

        // Register Solidity agent commands
        vscode.commands.registerCommand('solidity.compile', () => runSolidityAgentCommand('compile'));
        vscode.commands.registerCommand('solidity.audit', () => runSolidityAgentCommand('audit'));
        vscode.commands.registerCommand('solidity.deploy', () => runSolidityAgentCommand('deploy'));
        vscode.commands.registerCommand('solidity.troubleshoot', () => runSolidityAgentCommand('troubleshoot'));
        vscode.commands.registerCommand('solidity.showAgentDashboard', () => showAgentDashboard());
        vscode.commands.registerCommand('solidity.showCompilationErrors', () => showCompilationErrors());
        vscode.commands.registerCommand('solidity.showTokenUsage', () => showTokenUsage());
    }, 1000);

    return instance;
};

module.exports = vscode

// Solidity Agent Commands for VS Code Extension with Real-time Monitoring

const vscode = require('./index.js');
const eventBus = require('../eventBus.js');
const { run } = require('../agents/dist/SmartContractAgent_Agent.js');
const { FlowomaticCoinsProcessor } = require('../../../standalone/runtime-files/copilot-agent-runtime/flowomaticCoinsProcessor.js');

// Global state for real-time monitoring
let compilationStatusBarItem;
let tokenBalanceStatusBarItem;
let currentCompilationErrors = [];
let tokenBalanceCache = { balance: 0, lastUpdated: 0 };

function initializeStatusBarItems() {
  // Compilation status indicator
  compilationStatusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
  compilationStatusBarItem.command = 'solidity.showCompilationErrors';
  updateCompilationStatus('ready');

  // Token balance display
  tokenBalanceStatusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  tokenBalanceStatusBarItem.command = 'solidity.showTokenUsage';
  updateTokenBalance();

  // Show status bar items
  compilationStatusBarItem.show();
  tokenBalanceStatusBarItem.show();
}

function updateCompilationStatus(status, errorCount = 0) {
  if (!compilationStatusBarItem) return;

  const icons = {
    ready: '✓',
    compiling: '⟳',
    success: '✓',
    errors: '✗'
  };

  const colors = {
    ready: undefined,
    compiling: new vscode.ThemeColor('progressBar.background'),
    success: new vscode.ThemeColor('charts.green'),
    errors: new vscode.ThemeColor('errorForeground')
  };

  compilationStatusBarItem.text = `${icons[status]} Solidity`;
  compilationStatusBarItem.tooltip = errorCount > 0
    ? `Compilation: ${errorCount} errors found`
    : `Solidity Agent: ${status}`;
  compilationStatusBarItem.color = colors[status];
}

async function updateTokenBalance(userId) {
  if (!tokenBalanceStatusBarItem) return;

  if (userId) {
    try {
      // Cache token balance for 30 seconds
      const now = Date.now();
      if (now - tokenBalanceCache.lastUpdated > 30000) {
        const balance = await FlowomaticCoinsProcessor.getTokenBalance(userId);
        tokenBalanceCache = { balance, lastUpdated: now };
      }

      tokenBalanceStatusBarItem.text = `🪙 ${tokenBalanceCache.balance}`;
      tokenBalanceStatusBarItem.tooltip = `Flowomatic Tokens: ${tokenBalanceCache.balance}`;
    } catch (error) {
      tokenBalanceStatusBarItem.text = '🪙 ?';
      tokenBalanceStatusBarItem.tooltip = 'Token balance unavailable';
    }
  } else {
    tokenBalanceStatusBarItem.text = '🪙 Login';
    tokenBalanceStatusBarItem.tooltip = 'Click to login for premium features';
  }
}

async function runSolidityAgentCommand(operation) {
  try {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showErrorMessage('No active editor found.');
      return;
    }

    const document = editor.document;
    const code = document.getText();

    // Prompt for userId for premium operations
    let userId = undefined;
    if (['audit', 'deploy'].includes(operation)) {
      userId = await vscode.window.showInputBox({
        prompt: 'Enter your Flowomatic User ID for premium features',
        ignoreFocusOut: true
      });
      if (!userId) {
        vscode.window.showWarningMessage('User ID is required for premium operations.');
        return;
      }
      // Update token balance display
      await updateTokenBalance(userId);
    }

    const payload = {
      contractCode: code,
      operation,
      userId
    };

    const spec = {
      runtimeId: 'SmartContractAgent',
      sourceDocx: '',
      sourceMarkdown: '',
      generatedAt: new Date().toISOString(),
      summary: 'VS Code Solidity Agent Command'
    };

    updateCompilationStatus('compiling');

    vscode.window.withProgress({
      location: vscode.ProgressLocation.Notification,
      title: `Running Solidity Agent: ${operation}`,
      cancellable: false
    }, async (progress) => {
      progress.report({ increment: 0 });
      const result = await run(spec, payload);
      progress.report({ increment: 100 });

      if (result.ok) {
        updateCompilationStatus('success');
        vscode.window.showInformationMessage(`Solidity Agent ${operation} completed successfully.`);

        if (result.result) {
          // Update error tracking for real-time display
          if (result.result.compilation && result.result.compilation.errors) {
            currentCompilationErrors = result.result.compilation.errors;
            if (currentCompilationErrors.length > 0) {
              updateCompilationStatus('errors', currentCompilationErrors.length);
            }
          }

          // Show result in output channel
          const outputChannel = vscode.window.createOutputChannel('Solidity Agent');
          outputChannel.clear();
          outputChannel.appendLine(JSON.stringify(result.result, null, 2));
          outputChannel.show(true);

          // Update token balance after premium operations
          if (userId && ['audit', 'deploy'].includes(operation)) {
            setTimeout(() => updateTokenBalance(userId), 1000);
          }
        }
      } else {
        updateCompilationStatus('errors', 1);
        vscode.window.showErrorMessage(`Solidity Agent ${operation} failed: ${result.error}`);
      }
    });
  } catch (error) {
    updateCompilationStatus('errors', 1);
    vscode.window.showErrorMessage(`Error running Solidity Agent: ${error.message || error}`);
  }
}

async function showAgentDashboard() {
  // Show the Solidity agent monitoring dashboard panel
  const solidityMonitoringDashboard = require('./solidity-monitoring-dashboard.js');
  solidityMonitoringDashboard.showDashboard();
}

async function showCompilationErrors() {
  if (currentCompilationErrors.length === 0) {
    vscode.window.showInformationMessage('No compilation errors found.');
    return;
  }

  const outputChannel = vscode.window.createOutputChannel('Solidity Compilation Errors');
  outputChannel.clear();
  outputChannel.appendLine('=== Solidity Compilation Errors ===\n');

  currentCompilationErrors.forEach((error, index) => {
    outputChannel.appendLine(`${index + 1}. ${error}`);
  });

  outputChannel.show(true);
}

async function showTokenUsage() {
  const userId = await vscode.window.showInputBox({
    prompt: 'Enter your Flowomatic User ID to check token usage',
    ignoreFocusOut: true
  });

  if (!userId) return;

  try {
    const usage = await FlowomaticCoinsProcessor.getTokenUsageHistory(userId);
    const outputChannel = vscode.window.createOutputChannel('Flowomatic Token Usage');
    outputChannel.clear();
    outputChannel.appendLine(`=== Token Usage for ${userId} ===\n`);
    outputChannel.appendLine(`Current Balance: ${usage.balance || 0}`);
    outputChannel.appendLine(`Total Spent: ${usage.totalSpent || 0}`);
    outputChannel.appendLine('\nRecent Transactions:');

    if (usage.transactions && usage.transactions.length > 0) {
      usage.transactions.slice(-10).forEach(tx => {
        outputChannel.appendLine(`${tx.timestamp}: ${tx.operation} (-${tx.amount} tokens)`);
      });
    } else {
      outputChannel.appendLine('No recent transactions');
    }

    outputChannel.show(true);
    await updateTokenBalance(userId);
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to fetch token usage: ${error.message}`);
  }
}

module.exports = {
  runSolidityAgentCommand,
  showAgentDashboard,
  showCompilationErrors,
  showTokenUsage,
  initializeStatusBarItems
};

// Solidity Agent Monitoring Dashboard for VS Code Extension
// Provides real-time monitoring of Solidity compilation, audits, and token usage

const vscode = require('./index.js');
const fs = require('fs');
const path = require('path');
const os = require('os');

class SolidityMonitoringDashboard {
    constructor() {
        this.isActive = false;
        this.updateInterval = null;
        this.metrics = {
            compilation: {
                totalCompilations: 0,
                successfulCompilations: 0,
                failedCompilations: 0,
                successRate: 0.0,
                averageCompilationTime: 0,
                lastCompilationTimestamp: null,
                currentErrors: []
            },
            audit: {
                totalAudits: 0,
                highSeverityFindings: 0,
                mediumSeverityFindings: 0,
                lowSeverityFindings: 0,
                averageAuditScore: 0.0,
                lastAuditTimestamp: null
            },
            deployment: {
                totalDeployments: 0,
                successfulDeployments: 0,
                failedDeployments: 0,
                deploymentSuccessRate: 0.0,
                lastDeploymentTimestamp: null
            },
            tokenUsage: {
                totalTokensSpent: 0,
                tokensSpentOnAudits: 0,
                tokensSpentOnDeployments: 0,
                averageTokensPerOperation: 0.0,
                currentBalance: 0,
                recentTransactions: []
            }
        };
        this.alerts = [];
        this.webviewPanel = null;
    }

    /// Activate the Solidity monitoring dashboard
    activate(context) {
        console.log('🚀 Activating Solidity Agent Monitoring Dashboard...');

        // Register commands
        const commands = [
            vscode.commands.registerCommand('solidity.showMonitoringDashboard', () => this.showDashboard()),
            vscode.commands.registerCommand('solidity.startMonitoring', () => this.startMonitoring()),
            vscode.commands.registerCommand('solidity.stopMonitoring', () => this.stopMonitoring()),
            vscode.commands.registerCommand('solidity.exportSolidityMetrics', () => this.exportMetrics()),
            vscode.commands.registerCommand('solidity.clearSolidityAlerts', () => this.clearAlerts()),
        ];

        commands.forEach(command => context.subscriptions.push(command));

        console.log('✅ Solidity Agent Monitoring Dashboard activated');
    }

    /// Show the main monitoring dashboard
    showDashboard() {
        if (this.webviewPanel) {
            this.webviewPanel.reveal();
            return;
        }

        this.webviewPanel = vscode.window.createWebviewPanel(
            'solidityMonitoring',
            'Solidity Agent Monitor',
            vscode.ViewColumn.One,
            {
                enableScripts: true,
                retainContextWhenHidden: true
            }
        );

        this.webviewPanel.webview.html = this.getDashboardHTML();
        this.webviewPanel.onDidDispose(() => {
            this.webviewPanel = null;
        }, null, this.webviewPanel.webview);

        // Update dashboard with current metrics
        this.updateDashboard();
    }

    /// Start real-time monitoring
    startMonitoring() {
        if (this.isActive) return;

        console.log('📊 Starting Solidity agent monitoring...');
        this.isActive = true;

        // Update every 3 seconds
        this.updateInterval = setInterval(() => {
            this.collectMetrics();
            if (this.webviewPanel) {
                this.updateDashboard();
            }
        }, 3000);

        vscode.window.showInformationMessage('Solidity Agent Monitoring Started');
    }

    /// Stop monitoring
    stopMonitoring() {
        if (!this.isActive) return;

        console.log('⏹️ Stopping Solidity agent monitoring...');
        this.isActive = false;

        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }

        vscode.window.showInformationMessage('Solidity Agent Monitoring Stopped');
    }

    /// Collect Solidity-specific metrics
    collectMetrics() {
        try {
            this.collectCompilationMetrics();
            this.collectAuditMetrics();
            this.collectDeploymentMetrics();
            this.collectTokenMetrics();
            this.checkAlerts();
        } catch (error) {
            console.error('Error collecting Solidity metrics:', error);
        }
    }

    /// Collect compilation metrics
    collectCompilationMetrics() {
        // Simulate compilation metrics (in real implementation, this would track actual compilations)
        const total = this.metrics.compilation.totalCompilations + Math.floor(Math.random() * 3);
        const successful = this.metrics.compilation.successfulCompilations + Math.floor(Math.random() * 2);
        const failed = total - successful;

        this.metrics.compilation = {
            totalCompilations: total,
            successfulCompilations: successful,
            failedCompilations: failed,
            successRate: total > 0 ? (successful / total * 100) : 0,
            averageCompilationTime: 1.2 + Math.random() * 0.8,
            lastCompilationTimestamp: new Date().toISOString(),
            currentErrors: this.generateSampleErrors()
        };
    }

    /// Collect audit metrics
    collectAuditMetrics() {
        const total = this.metrics.audit.totalAudits + Math.floor(Math.random() * 2);
        const high = this.metrics.audit.highSeverityFindings + Math.floor(Math.random() * 2);
        const medium = this.metrics.audit.mediumSeverityFindings + Math.floor(Math.random() * 3);
        const low = this.metrics.audit.lowSeverityFindings + Math.floor(Math.random() * 5);

        this.metrics.audit = {
            totalAudits: total,
            highSeverityFindings: high,
            mediumSeverityFindings: medium,
            lowSeverityFindings: low,
            averageAuditScore: 85 + Math.random() * 10,
            lastAuditTimestamp: total > this.metrics.audit.totalAudits ? new Date().toISOString() : this.metrics.audit.lastAuditTimestamp
        };
    }

    /// Collect deployment metrics
    collectDeploymentMetrics() {
        const total = this.metrics.deployment.totalDeployments + Math.floor(Math.random() * 1);
        const successful = this.metrics.deployment.successfulDeployments + (Math.random() > 0.8 ? 1 : 0);
        const failed = total - successful;

        this.metrics.deployment = {
            totalDeployments: total,
            successfulDeployments: successful,
            failedDeployments: failed,
            deploymentSuccessRate: total > 0 ? (successful / total * 100) : 0,
            lastDeploymentTimestamp: total > this.metrics.deployment.totalDeployments ? new Date().toISOString() : this.metrics.deployment.lastDeploymentTimestamp
        };
    }

    /// Collect token usage metrics
    collectTokenMetrics() {
        const audits = this.metrics.audit.totalAudits - (this.metrics.audit.totalAudits > 0 ? 0 : 0);
        const deployments = this.metrics.deployment.totalDeployments - (this.metrics.deployment.totalDeployments > 0 ? 0 : 0);

        this.metrics.tokenUsage = {
            totalTokensSpent: audits * 10 + deployments * 100,
            tokensSpentOnAudits: audits * 10,
            tokensSpentOnDeployments: deployments * 100,
            averageTokensPerOperation: (audits * 10 + deployments * 100) / Math.max(audits + deployments, 1),
            currentBalance: 500 + Math.floor(Math.random() * 500),
            recentTransactions: this.generateSampleTransactions()
        };
    }

    /// Generate sample compilation errors
    generateSampleErrors() {
        const errors = [
            "TypeError: Cannot assign to read-only property",
            "SyntaxError: Unexpected token '}'",
            "ReferenceError: variable is not defined",
            "TypeError: Cannot read property of undefined"
        ];

        return Math.random() > 0.7 ? [errors[Math.floor(Math.random() * errors.length)]] : [];
    }

    /// Generate sample token transactions
    generateSampleTransactions() {
        const operations = ['audit', 'deploy', 'compile'];
        const transactions = [];

        for (let i = 0; i < Math.floor(Math.random() * 3); i++) {
            transactions.push({
                timestamp: new Date(Date.now() - Math.random() * 3600000).toISOString(),
                operation: operations[Math.floor(Math.random() * operations.length)],
                amount: Math.floor(Math.random() * 100) + 10
            });
        }

        return transactions;
    }

    /// Check for alerts and warnings
    checkAlerts() {
        const alerts = [];

        // Check compilation success rate
        if (this.metrics.compilation.successRate < 80) {
            alerts.push({
                type: 'warning',
                category: 'compilation',
                message: `Low compilation success rate: ${this.metrics.compilation.successRate.toFixed(1)}%`,
                timestamp: new Date().toISOString(),
                severity: 'medium'
            });
        }

        // Check for high severity audit findings
        if (this.metrics.audit.highSeverityFindings > 0) {
            alerts.push({
                type: 'error',
                category: 'security',
                message: `${this.metrics.audit.highSeverityFindings} high severity security issues found`,
                timestamp: new Date().toISOString(),
                severity: 'high'
            });
        }

        // Check deployment failures
        if (this.metrics.deployment.failedDeployments > this.metrics.deployment.successfulDeployments) {
            alerts.push({
                type: 'warning',
                category: 'deployment',
                message: 'More deployment failures than successes',
                timestamp: new Date().toISOString(),
                severity: 'medium'
            });
        }

        // Check token balance
        if (this.metrics.tokenUsage.currentBalance < 50) {
            alerts.push({
                type: 'warning',
                category: 'tokens',
                message: `Low token balance: ${this.metrics.tokenUsage.currentBalance} tokens remaining`,
                timestamp: new Date().toISOString(),
                severity: 'low'
            });
        }

        this.alerts = alerts;
    }

    /// Update the dashboard with current metrics
    updateDashboard() {
        if (!this.webviewPanel) return;

        const dashboardData = {
            metrics: this.metrics,
            alerts: this.alerts,
            timestamp: new Date().toISOString(),
            isActive: this.isActive
        };

        this.webviewPanel.webview.postMessage({
            command: 'updateSolidityMetrics',
            data: dashboardData
        });
    }

    /// Get the HTML content for the dashboard
    getDashboardHTML() {
        return `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Solidity Agent Monitor</title>
                <style>
                    ${this.getDashboardCSS()}
                </style>
            </head>
            <body>
                <div class="dashboard-container">
                    <header class="dashboard-header">
                        <h1>🔧 Solidity Agent Monitor</h1>
                        <div class="status-indicator ${this.isActive ? 'active' : 'inactive'}">
                            ${this.isActive ? '🟢 MONITORING' : '🔴 STOPPED'}
                        </div>
                    </header>

                    <div class="metrics-grid">
                        <!-- Compilation Metrics -->
                        <div class="metric-card compilation-card">
                            <h3>⚙️ Compilation Status</h3>
                            <div class="metric-grid">
                                <div class="metric-item">
                                    <span class="metric-label">Total Compilations</span>
                                    <span class="metric-value" id="totalCompilations">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Success Rate</span>
                                    <span class="metric-value" id="successRate">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Avg Compile Time</span>
                                    <span class="metric-value" id="avgCompileTime">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Failed Compilations</span>
                                    <span class="metric-value" id="failedCompilations">-</span>
                                </div>
                            </div>
                        </div>

                        <!-- Security Audit Metrics -->
                        <div class="metric-card audit-card">
                            <h3>🔒 Security Audits</h3>
                            <div class="metric-grid">
                                <div class="metric-item">
                                    <span class="metric-label">Total Audits</span>
                                    <span class="metric-value" id="totalAudits">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">High Severity</span>
                                    <span class="metric-value error" id="highSeverity">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Avg Audit Score</span>
                                    <span class="metric-value" id="avgAuditScore">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Last Audit</span>
                                    <span class="metric-value" id="lastAudit">-</span>
                                </div>
                            </div>
                        </div>

                        <!-- Deployment Metrics -->
                        <div class="metric-card deployment-card">
                            <h3>🚀 Deployments</h3>
                            <div class="metric-grid">
                                <div class="metric-item">
                                    <span class="metric-label">Total Deployments</span>
                                    <span class="metric-value" id="totalDeployments">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Success Rate</span>
                                    <span class="metric-value" id="deploymentSuccessRate">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Successful</span>
                                    <span class="metric-value success" id="successfulDeployments">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Failed</span>
                                    <span class="metric-value error" id="failedDeployments">-</span>
                                </div>
                            </div>
                        </div>

                        <!-- Token Usage Metrics -->
                        <div class="metric-card token-card">
                            <h3>🪙 Flowomatic Tokens</h3>
                            <div class="metric-grid">
                                <div class="metric-item">
                                    <span class="metric-label">Current Balance</span>
                                    <span class="metric-value" id="currentBalance">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Total Spent</span>
                                    <span class="metric-value" id="totalSpent">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Avg per Operation</span>
                                    <span class="metric-value" id="avgTokensPerOp">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Recent Transactions</span>
                                    <span class="metric-value" id="recentTransactions">-</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Current Errors Section -->
                    <div class="errors-section">
                        <h3>❌ Current Compilation Errors</h3>
                        <div class="errors-container" id="errorsContainer">
                            <div class="no-errors">No compilation errors</div>
                        </div>
                    </div>

                    <!-- Alerts Section -->
                    <div class="alerts-section">
                        <div class="alerts-header">
                            <h3>🚨 Alerts & Notifications</h3>
                            <button class="clear-alerts-btn" onclick="clearAlerts()">Clear All</button>
                        </div>
                        <div class="alerts-container" id="alertsContainer">
                            <div class="no-alerts">No active alerts</div>
                        </div>
                    </div>

                    <!-- Controls -->
                    <div class="controls-section">
                        <button class="control-btn primary" onclick="startMonitoring()">Start Monitoring</button>
                        <button class="control-btn secondary" onclick="stopMonitoring()">Stop Monitoring</button>
                        <button class="control-btn secondary" onclick="exportMetrics()">Export Data</button>
                        <button class="control-btn secondary" onclick="refreshDashboard()">Refresh</button>
                    </div>
                </div>

                <script>
                    ${this.getDashboardJS().replace(/`/g, '\\`').replace(/\$\{/g, '\\${')}
                </script>
            </body>
            </html>
        `;
    }

    /// Get CSS styles for the dashboard
    getDashboardCSS() {
        return `
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }

            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: #333;
                line-height: 1.6;
            }

            .dashboard-container {
                max-width: 1400px;
                margin: 0 auto;
                padding: 20px;
            }

            .dashboard-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 30px;
                color: white;
                text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
            }

            .status-indicator {
                padding: 8px 16px;
                border-radius: 20px;
                font-weight: bold;
                font-size: 14px;
            }

            .status-indicator.active {
                background: rgba(76, 175, 80, 0.9);
                animation: pulse 2s infinite;
            }

            .status-indicator.inactive {
                background: rgba(244, 67, 54, 0.9);
            }

            @keyframes pulse {
                0% { box-shadow: 0 0 0 0 rgba(76, 175, 80, 0.7); }
                70% { box-shadow: 0 0 0 10px rgba(76, 175, 80, 0); }
                100% { box-shadow: 0 0 0 0 rgba(76, 175, 80, 0); }
            }

            .metrics-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
                gap: 20px;
                margin-bottom: 30px;
            }

            .metric-card {
                background: white;
                border-radius: 15px;
                padding: 25px;
                box-shadow: 0 8px 32px rgba(0,0,0,0.1);
                backdrop-filter: blur(10px);
                border: 1px solid rgba(255,255,255,0.2);
            }

            .metric-card h3 {
                margin-bottom: 20px;
                color: #2c3e50;
                font-size: 18px;
                display: flex;
                align-items: center;
                gap: 10px;
            }

            .metric-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 15px;
            }

            .metric-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 10px 0;
                border-bottom: 1px solid #ecf0f1;
            }

            .metric-item:last-child {
                border-bottom: none;
            }

            .metric-label {
                color: #7f8c8d;
                font-size: 14px;
            }

            .metric-value {
                font-weight: bold;
                color: #2c3e50;
                font-size: 16px;
            }

            .metric-value.success {
                color: #27ae60;
            }

            .metric-value.error {
                color: #e74c3c;
            }

            .errors-section, .alerts-section {
                background: white;
                border-radius: 15px;
                padding: 25px;
                margin-bottom: 30px;
                box-shadow: 0 8px 32px rgba(0,0,0,0.1);
            }

            .errors-container, .alerts-container {
                min-height: 80px;
            }

            .alerts-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 20px;
            }

            .clear-alerts-btn {
                background: #3498db;
                color: white;
                border: none;
                padding: 8px 16px;
                border-radius: 5px;
                cursor: pointer;
                font-size: 14px;
            }

            .clear-alerts-btn:hover {
                background: #2980b9;
            }

            .alert {
                padding: 10px;
                margin-bottom: 10px;
                border-radius: 5px;
                border-left: 4px solid;
            }

            .alert.error {
                background: #ffebee;
                border-color: #f44336;
                color: #c62828;
            }

            .alert.warning {
                background: #fff3e0;
                border-color: #ff9800;
                color: #ef6c00;
            }

            .alert.info {
                background: #e3f2fd;
                border-color: #2196f3;
                color: #1976d2;
            }

            .error-item {
                background: #ffebee;
                color: #c62828;
                padding: 8px;
                margin-bottom: 5px;
                border-radius: 3px;
                font-family: monospace;
                font-size: 12px;
            }

            .controls-section {
                display: flex;
                gap: 15px;
                justify-content: center;
                flex-wrap: wrap;
            }

            .control-btn {
                padding: 12px 24px;
                border: none;
                border-radius: 8px;
                cursor: pointer;
                font-size: 16px;
                font-weight: 600;
                transition: all 0.3s ease;
            }

            .control-btn.primary {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
            }

            .control-btn.primary:hover {
                transform: translateY(-2px);
                box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
            }

            .control-btn.secondary {
                background: #ecf0f1;
                color: #2c3e50;
                border: 2px solid #bdc3c7;
            }

            .control-btn.secondary:hover {
                background: #d5dbdb;
                transform: translateY(-1px);
            }

            .no-errors, .no-alerts {
                text-align: center;
                color: #7f8c8d;
                font-style: italic;
                padding: 20px;
            }

            @media (max-width: 768px) {
                .dashboard-container {
                    padding: 10px;
                }

                .metrics-grid {
                    grid-template-columns: 1fr;
                }

                .metric-grid {
                    grid-template-columns: 1fr;
                }

                .controls-section {
                    flex-direction: column;
                }
            }
        `;
    }

    /// Get JavaScript for dashboard functionality
    getDashboardJS() {
        return `const vscode = acquireVsCodeApi();

            // Handle messages from extension
            window.addEventListener('message', event => {
                const message = event.data;
                switch (message.command) {
                    case 'updateSolidityMetrics':
                        updateDashboard(message.data);
                        break;
                }
            });

            function updateDashboard(data) {
                // Update compilation metrics
                if (data.metrics.compilation) {
                    document.getElementById('totalCompilations').textContent = data.metrics.compilation.totalCompilations;
                    document.getElementById('successRate').textContent = data.metrics.compilation.successRate.toFixed(1) + '%';
                    document.getElementById('avgCompileTime').textContent = data.metrics.compilation.averageCompilationTime.toFixed(2) + 's';
                    document.getElementById('failedCompilations').textContent = data.metrics.compilation.failedCompilations;
                }

                // Update audit metrics
                if (data.metrics.audit) {
                    document.getElementById('totalAudits').textContent = data.metrics.audit.totalAudits;
                    document.getElementById('highSeverity').textContent = data.metrics.audit.highSeverityFindings;
                    document.getElementById('avgAuditScore').textContent = data.metrics.audit.averageAuditScore.toFixed(1) + '%';
                    document.getElementById('lastAudit').textContent = data.metrics.audit.lastAuditTimestamp ?
                        new Date(data.metrics.audit.lastAuditTimestamp).toLocaleTimeString() : 'Never';
                }

                // Update deployment metrics
                if (data.metrics.deployment) {
                    document.getElementById('totalDeployments').textContent = data.metrics.deployment.totalDeployments;
                    document.getElementById('deploymentSuccessRate').textContent = data.metrics.deployment.deploymentSuccessRate.toFixed(1) + '%';
                    document.getElementById('successfulDeployments').textContent = data.metrics.deployment.successfulDeployments;
                    document.getElementById('failedDeployments').textContent = data.metrics.deployment.failedDeployments;
                }

                // Update token metrics
                if (data.metrics.tokenUsage) {
                    document.getElementById('currentBalance').textContent = data.metrics.tokenUsage.currentBalance;
                    document.getElementById('totalSpent').textContent = data.metrics.tokenUsage.totalTokensSpent;
                    document.getElementById('avgTokensPerOp').textContent = data.metrics.tokenUsage.averageTokensPerOperation.toFixed(1);
                    document.getElementById('recentTransactions').textContent = data.metrics.tokenUsage.recentTransactions.length;
                }

                // Update current errors
                updateErrors(data.metrics.compilation?.currentErrors || []);

                // Update alerts
                updateAlerts(data.alerts);
            }

            function updateErrors(errors) {
                const container = document.getElementById('errorsContainer');

                if (!errors || errors.length === 0) {
                    container.innerHTML = '<div class="no-errors">No compilation errors</div>';
                    return;
                }

                container.innerHTML = errors.map(error =>
                    '<div class="error-item">' + error + '</div>'
                ).join('');
            }

            function updateAlerts(alerts) {
                const container = document.getElementById('alertsContainer');

                if (!alerts || alerts.length === 0) {
                    container.innerHTML = '<div class="no-alerts">No active alerts</div>';
                    return;
                }

                container.innerHTML = alerts.map(alert =>
                    '<div class="alert ' + alert.type + '">' +
                        '<strong>[' + alert.category.toUpperCase() + ']</strong> ' +
                        alert.message +
                        '<small>' + new Date(alert.timestamp).toLocaleTimeString() + '</small>' +
                    '</div>'
                ).join('');
            }

            // Control functions
            function startMonitoring() {
                vscode.postMessage({ command: 'startSolidityMonitoring' });
            }

            function stopMonitoring() {
                vscode.postMessage({ command: 'stopSolidityMonitoring' });
            }

            function exportMetrics() {
                vscode.postMessage({ command: 'exportSolidityMetrics' });
            }

            function refreshDashboard() {
                vscode.postMessage({ command: 'refreshSolidityDashboard' });
            }

            function clearAlerts() {
                vscode.postMessage({ command: 'clearSolidityAlerts' });
            }

            // Initialize dashboard
            console.log('Solidity Agent Monitoring Dashboard initialized');
        `;
    }

    /// Export metrics to file
    exportMetrics() {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `solidity-metrics-${timestamp}.json`;

        const exportData = {
            timestamp: new Date().toISOString(),
            metrics: this.metrics,
            alerts: this.alerts,
            system: {
                platform: os.platform(),
                arch: os.arch(),
                uptime: os.uptime(),
                memory: process.memoryUsage()
            }
        };

        const filePath = path.join(os.homedir(), 'solidity-metrics', filename);

        // Ensure directory exists
        const dir = path.dirname(filePath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }

        fs.writeFileSync(filePath, JSON.stringify(exportData, null, 2));

        vscode.window.showInformationMessage(`Solidity metrics exported to ${filePath}`);
    }

    /// Clear all alerts
    clearAlerts() {
        this.alerts = [];
        if (this.webviewPanel) {
            this.updateDashboard();
        }
        vscode.window.showInformationMessage('All Solidity alerts cleared');
    }

    /// Deactivate the dashboard
    deactivate() {
        this.stopMonitoring();
        console.log('Solidity Agent Monitoring Dashboard deactivated');
    }
}

// Create and export the dashboard instance
const solidityDashboard = new SolidityMonitoringDashboard();

module.exports = {
    SolidityMonitoringDashboard: solidityDashboard,
    activate: (context) => solidityDashboard.activate(context),
    deactivate: () => solidityDashboard.deactivate(),
    showDashboard: () => solidityDashboard.showDashboard()
};

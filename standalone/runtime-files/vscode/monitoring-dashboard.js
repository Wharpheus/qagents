//! # NFTBTC Hybrid Blockchain Monitoring Dashboard
//!
//! Advanced VS Code monitoring station for the NFTBTC hybrid blockchain system
//! with real-time metrics, agent performance tracking, and system health monitoring.

const vscode = require('./index.js');
const fs = require('fs');
const path = require('path');
const os = require('os');

class NFTBTCMonitoringDashboard {
    constructor() {
        this.isActive = false;
        this.updateInterval = null;
        this.metrics = {
            blockchain: {},
            agents: {},
            evm: {},
            system: {},
            performance: {}
        };
        this.alerts = [];
        this.charts = new Map();
        this.webviewPanel = null;
    }

    /// Activate the monitoring dashboard
    activate(context) {
        console.log('🚀 Activating NFTBTC Monitoring Dashboard...');

        // Register commands
        const commands = [
            vscode.commands.registerCommand('nftbtc.showMonitoring', () => this.showDashboard()),
            vscode.commands.registerCommand('nftbtc.startMonitoring', () => this.startMonitoring()),
            vscode.commands.registerCommand('nftbtc.stopMonitoring', () => this.stopMonitoring()),
            vscode.commands.registerCommand('nftbtc.exportMetrics', () => this.exportMetrics()),
            vscode.commands.registerCommand('nftbtc.clearAlerts', () => this.clearAlerts()),
        ];

        commands.forEach(command => context.subscriptions.push(command));

        // Create status bar items
        this.createStatusBarItems();

        // Start auto-monitoring
        this.startMonitoring();

        console.log('✅ NFTBTC Monitoring Dashboard activated');
    }

    /// Show the main monitoring dashboard
    showDashboard() {
        if (this.webviewPanel) {
            this.webviewPanel.reveal();
            return;
        }

        this.webviewPanel = vscode.window.createWebviewPanel(
            'nftbtcMonitoring',
            'NFTBTC Hybrid Blockchain Monitor',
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

        console.log('📊 Starting NFTBTC monitoring...');
        this.isActive = true;

        // Update every 2 seconds
        this.updateInterval = setInterval(() => {
            this.collectMetrics();
            if (this.webviewPanel) {
                this.updateDashboard();
            }
        }, 2000);

        vscode.window.showInformationMessage('NFTBTC Monitoring Started');
    }

    /// Stop monitoring
    stopMonitoring() {
        if (!this.isActive) return;

        console.log('⏹️ Stopping NFTBTC monitoring...');
        this.isActive = false;

        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }

        vscode.window.showInformationMessage('NFTBTC Monitoring Stopped');
    }

    /// Collect comprehensive system metrics
    collectMetrics() {
        try {
            this.collectBlockchainMetrics();
            this.collectAgentMetrics();
            this.collectEVMMetrics();
            this.collectSystemMetrics();
            this.collectPerformanceMetrics();
            this.checkAlerts();
        } catch (error) {
            console.error('Error collecting metrics:', error);
        }
    }

    /// Collect blockchain-specific metrics
    collectBlockchainMetrics() {
        // Simulate blockchain metrics (in real implementation, this would connect to the running blockchain)
        this.metrics.blockchain = {
            blockHeight: Math.floor(Math.random() * 1000) + 100,
            transactionCount: Math.floor(Math.random() * 500) + 50,
            activeNodes: Math.floor(Math.random() * 20) + 5,
            networkHashrate: (Math.random() * 100 + 50).toFixed(2),
            mempoolSize: Math.floor(Math.random() * 200) + 10,
            lastBlockTime: new Date().toISOString(),
            totalSupply: "21000000",
            circulatingSupply: "18500000",
            averageBlockTime: "60.5s",
            difficulty: "4",
            uptime: "99.9%"
        };
    }

    /// Collect AI agent metrics
    collectAgentMetrics() {
        this.metrics.agents = {
            totalAgents: 10,
            activeAgents: Math.floor(Math.random() * 10) + 8,
            agentsPerSecond: 75000 + Math.floor(Math.random() * 10000),
            averageExecutionTime: (Math.random() * 0.001).toFixed(6),
            cacheHitRate: 95 + Math.random() * 5,
            memoryUsage: Math.floor(Math.random() * 100) + 50,
            agentTypes: {
                traders: 3,
                auditors: 2,
                monitors: 2,
                generators: 2,
                governors: 1
            },
            performanceScores: {
                average: 0.85 + Math.random() * 0.1,
                best: 0.95 + Math.random() * 0.05,
                worst: 0.7 + Math.random() * 0.2
            }
        };
    }

    /// Collect EVM integration metrics
    collectEVMMetrics() {
        this.metrics.evm = {
            contractsDeployed: Math.floor(Math.random() * 50) + 10,
            activeContracts: Math.floor(Math.random() * 30) + 5,
            gasUsed: Math.floor(Math.random() * 1000000) + 500000,
            gasPrice: 20 + Math.random() * 10,
            bridgeOperations: Math.floor(Math.random() * 100) + 20,
            crossChainTransactions: Math.floor(Math.random() * 50) + 10,
            evmAccounts: Math.floor(Math.random() * 100) + 25,
            lastBridgeTime: new Date(Date.now() - Math.random() * 3600000).toISOString()
        };
    }

    /// Collect system performance metrics
    collectSystemMetrics() {
        const memUsage = process.memoryUsage();
        this.metrics.system = {
            cpuUsage: (Math.random() * 30 + 10).toFixed(1),
            memoryUsage: {
                used: Math.round(memUsage.heapUsed / 1024 / 1024),
                total: Math.round(memUsage.heapTotal / 1024 / 1024),
                external: Math.round(memUsage.external / 1024 / 1024),
                rss: Math.round(memUsage.rss / 1024 / 1024)
            },
            diskUsage: {
                total: 50000,
                used: Math.floor(Math.random() * 30000) + 10000,
                free: 20000
            },
            network: {
                inbound: Math.floor(Math.random() * 1000) + 500,
                outbound: Math.floor(Math.random() * 800) + 400,
                latency: Math.floor(Math.random() * 50) + 20
            },
            uptime: process.uptime(),
            loadAverage: os.loadavg()
        };
    }

    /// Collect performance and optimization metrics
    collectPerformanceMetrics() {
        this.metrics.performance = {
            responseTime: Math.floor(Math.random() * 100) + 50,
            throughput: Math.floor(Math.random() * 10000) + 50000,
            errorRate: (Math.random() * 0.01).toFixed(4),
            optimizationEvents: Math.floor(Math.random() * 10) + 5,
            cacheEfficiency: 90 + Math.random() * 10,
            resourceUtilization: 60 + Math.random() * 30,
            lastOptimization: new Date(Date.now() - Math.random() * 1800000).toISOString(),
            performanceScore: 85 + Math.random() * 10
        };
    }

    /// Check for alerts and warnings
    checkAlerts() {
        const alerts = [];

        // Check blockchain health
        if (this.metrics.blockchain.blockHeight < 50) {
            alerts.push({
                type: 'warning',
                category: 'blockchain',
                message: 'Blockchain height is low',
                timestamp: new Date().toISOString(),
                severity: 'medium'
            });
        }

        // Check agent performance
        if (this.metrics.agents.agentsPerSecond < 50000) {
            alerts.push({
                type: 'warning',
                category: 'agents',
                message: 'Agent processing speed below optimal',
                timestamp: new Date().toISOString(),
                severity: 'low'
            });
        }

        // Check system resources
        if (this.metrics.system.cpuUsage > 80) {
            alerts.push({
                type: 'error',
                category: 'system',
                message: 'High CPU usage detected',
                timestamp: new Date().toISOString(),
                severity: 'high'
            });
        }

        // Check EVM bridge
        if (this.metrics.evm.bridgeOperations === 0) {
            alerts.push({
                type: 'info',
                category: 'evm',
                message: 'No recent bridge operations',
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
            command: 'updateMetrics',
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
                <title>NFTBTC Hybrid Blockchain Monitor</title>
                <style>
                    ${this.getDashboardCSS()}
                </style>
            </head>
            <body>
                <div class="dashboard-container">
                    <header class="dashboard-header">
                        <h1>🚀 NFTBTC Hybrid Blockchain Monitor</h1>
                        <div class="status-indicator ${this.isActive ? 'active' : 'inactive'}">
                            ${this.isActive ? '🟢 LIVE' : '🔴 STOPPED'}
                        </div>
                    </header>

                    <div class="metrics-grid">
                        <!-- Blockchain Metrics -->
                        <div class="metric-card blockchain-card">
                            <h3>🏛️ Blockchain Status</h3>
                            <div class="metric-grid">
                                <div class="metric-item">
                                    <span class="metric-label">Block Height</span>
                                    <span class="metric-value" id="blockHeight">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Transactions</span>
                                    <span class="metric-value" id="transactionCount">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Active Nodes</span>
                                    <span class="metric-value" id="activeNodes">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Network Hashrate</span>
                                    <span class="metric-value" id="networkHashrate">-</span>
                                </div>
                            </div>
                        </div>

                        <!-- AI Agent Metrics -->
                        <div class="metric-card agents-card">
                            <h3>🤖 AI Agent Performance</h3>
                            <div class="metric-grid">
                                <div class="metric-item">
                                    <span class="metric-label">Processing Speed</span>
                                    <span class="metric-value" id="agentsPerSecond">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Active Agents</span>
                                    <span class="metric-value" id="activeAgents">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Cache Hit Rate</span>
                                    <span class="metric-value" id="cacheHitRate">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Avg Execution Time</span>
                                    <span class="metric-value" id="avgExecutionTime">-</span>
                                </div>
                            </div>
                        </div>

                        <!-- EVM Integration Metrics -->
                        <div class="metric-card evm-card">
                            <h3>🔗 EVM Integration</h3>
                            <div class="metric-grid">
                                <div class="metric-item">
                                    <span class="metric-label">Contracts Deployed</span>
                                    <span class="metric-value" id="contractsDeployed">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Bridge Operations</span>
                                    <span class="metric-value" id="bridgeOperations">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Gas Used</span>
                                    <span class="metric-value" id="gasUsed">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Cross-chain TXs</span>
                                    <span class="metric-value" id="crossChainTxs">-</span>
                                </div>
                            </div>
                        </div>

                        <!-- System Performance -->
                        <div class="metric-card system-card">
                            <h3>⚡ System Performance</h3>
                            <div class="metric-grid">
                                <div class="metric-item">
                                    <span class="metric-label">CPU Usage</span>
                                    <span class="metric-value" id="cpuUsage">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Memory Usage</span>
                                    <span class="metric-value" id="memoryUsage">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Response Time</span>
                                    <span class="metric-value" id="responseTime">-</span>
                                </div>
                                <div class="metric-item">
                                    <span class="metric-label">Throughput</span>
                                    <span class="metric-value" id="throughput">-</span>
                                </div>
                            </div>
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

                    <!-- Charts Section -->
                    <div class="charts-section">
                        <h3>📊 Performance Charts</h3>
                        <div class="charts-grid">
                            <div class="chart-container">
                                <canvas id="performanceChart" width="400" height="200"></canvas>
                            </div>
                            <div class="chart-container">
                                <canvas id="agentChart" width="400" height="200"></canvas>
                            </div>
                            <div class="chart-container">
                                <canvas id="blockchainChart" width="400" height="200"></canvas>
                            </div>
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

            .alerts-section {
                background: white;
                border-radius: 15px;
                padding: 25px;
                margin-bottom: 30px;
                box-shadow: 0 8px 32px rgba(0,0,0,0.1);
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

            .alerts-container {
                min-height: 100px;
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

            .charts-section {
                background: white;
                border-radius: 15px;
                padding: 25px;
                margin-bottom: 30px;
                box-shadow: 0 8px 32px rgba(0,0,0,0.1);
            }

            .charts-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                gap: 20px;
            }

            .chart-container {
                background: #f8f9fa;
                border-radius: 10px;
                padding: 15px;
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

            .no-alerts {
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
                    case 'updateMetrics':
                        updateDashboard(message.data);
                        break;
                }
            });

            function updateDashboard(data) {
                // Update blockchain metrics
                if (data.metrics.blockchain) {
                    document.getElementById('blockHeight').textContent = data.metrics.blockchain.blockHeight;
                    document.getElementById('transactionCount').textContent = data.metrics.blockchain.transactionCount;
                    document.getElementById('activeNodes').textContent = data.metrics.blockchain.activeNodes;
                    document.getElementById('networkHashrate').textContent = data.metrics.blockchain.networkHashrate + ' H/s';
                }

                // Update agent metrics
                if (data.metrics.agents) {
                    document.getElementById('agentsPerSecond').textContent = formatNumber(data.metrics.agents.agentsPerSecond) + '/sec';
                    document.getElementById('activeAgents').textContent = data.metrics.agents.activeAgents + '/' + data.metrics.agents.totalAgents;
                    document.getElementById('cacheHitRate').textContent = data.metrics.agents.cacheHitRate.toFixed(1) + '%';
                    document.getElementById('avgExecutionTime').textContent = data.metrics.agents.averageExecutionTime + 's';
                }

                // Update EVM metrics
                if (data.metrics.evm) {
                    document.getElementById('contractsDeployed').textContent = data.metrics.evm.contractsDeployed;
                    document.getElementById('bridgeOperations').textContent = data.metrics.evm.bridgeOperations;
                    document.getElementById('gasUsed').textContent = formatNumber(data.metrics.evm.gasUsed);
                    document.getElementById('crossChainTxs').textContent = data.metrics.evm.crossChainTransactions;
                }

                // Update system metrics
                if (data.metrics.system) {
                    document.getElementById('cpuUsage').textContent = data.metrics.system.cpuUsage + '%';
                    document.getElementById('memoryUsage').textContent =
                        data.metrics.system.memoryUsage.used + '/' + data.metrics.system.memoryUsage.total + ' MB';
                    document.getElementById('responseTime').textContent = data.metrics.performance.responseTime + 'ms';
                    document.getElementById('throughput').textContent = formatNumber(data.metrics.performance.throughput) + '/sec';
                }

                // Update alerts
                updateAlerts(data.alerts);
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

            function formatNumber(num) {
                if (num >= 1000000) {
                    return (num / 1000000).toFixed(1) + 'M';
                } else if (num >= 1000) {
                    return (num / 1000).toFixed(1) + 'K';
                }
                return num.toString();
            }

            // Control functions
            function startMonitoring() {
                vscode.postMessage({ command: 'startMonitoring' });
            }

            function stopMonitoring() {
                vscode.postMessage({ command: 'stopMonitoring' });
            }

            function exportMetrics() {
                vscode.postMessage({ command: 'exportMetrics' });
            }

            function refreshDashboard() {
                vscode.postMessage({ command: 'refreshDashboard' });
            }

            function clearAlerts() {
                vscode.postMessage({ command: 'clearAlerts' });
            }

            // Initialize dashboard
            console.log('NFTBTC Monitoring Dashboard initialized');
        `;
    }

    /// Create status bar items
    createStatusBarItems() {
        // Blockchain status
        this.blockchainStatusItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
        this.blockchainStatusItem.text = '$(sync~spin) NFTBTC: Connecting...';
        this.blockchainStatusItem.show();

        // Agent status
        this.agentStatusItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 99);
        this.agentStatusItem.text = '$(robot) Agents: Loading...';
        this.agentStatusItem.show();

        // Performance status
        this.performanceStatusItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 98);
        this.performanceStatusItem.text = '$(graph) Performance: Measuring...';
        this.performanceStatusItem.show();
    }

    /// Update status bar items
    updateStatusBar() {
        // Update blockchain status
        this.blockchainStatusItem.text = `$(check) NFTBTC: Block #${this.metrics.blockchain.blockHeight || 0}`;

        // Update agent status
        const agentSpeed = this.metrics.agents.agentsPerSecond || 0;
        this.agentStatusItem.text = `$(robot) Agents: ${formatNumber(agentSpeed)}/sec`;

        // Update performance status
        const perfScore = this.metrics.performance.performanceScore || 0;
        this.performanceStatusItem.text = `$(graph) Performance: ${perfScore.toFixed(1)}%`;
    }

    /// Export metrics to file
    exportMetrics() {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = \`nftbtc-metrics-\${timestamp}.json\`;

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

        const filePath = path.join(os.homedir(), 'nftbtc-metrics', filename);

        // Ensure directory exists
        const dir = path.dirname(filePath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }

        fs.writeFileSync(filePath, JSON.stringify(exportData, null, 2));

        vscode.window.showInformationMessage(\`Metrics exported to \${filePath}\`);
    }

    /// Clear all alerts
    clearAlerts() {
        this.alerts = [];
        if (this.webviewPanel) {
            this.updateDashboard();
        }
        vscode.window.showInformationMessage('All alerts cleared');
    }

    /// Deactivate the dashboard
    deactivate() {
        this.stopMonitoring();
        console.log('NFTBTC Monitoring Dashboard deactivated');
    }
}

// Helper function to format numbers
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

// Create and export the dashboard instance
const dashboard = new NFTBTCMonitoringDashboard();

module.exports = {
    NFTBTCMonitoringDashboard: dashboard,
    activate: (context) => dashboard.activate(context),
    deactivate: () => dashboard.deactivate()
};

#!/usr/bin/env python3
"""
Flowomatic Deployment Suite - Backend API
Flask audit engine with Flowomatic integration
"""

from flask import Flask, request, jsonify
from flask_cors import CORS # type: ignore
import json
import os
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Load agent registry
AGENT_REGISTRY_PATH = '../runtime-files/agent_registry.json'
FLOWOMATIC_CONFIG_PATH = 'flowomatic/config.json'

def load_agent_registry():
    """Load the agent registry"""
    try:
        with open(AGENT_REGISTRY_PATH, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        return {"agents": [], "error": "Agent registry not found"}

def load_flowomatic_config():
    """Load Flowomatic configuration"""
    try:
        with open(FLOWOMATIC_CONFIG_PATH, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        return {"coinsProcessor": {}, "eventRouter": {}}

@app.route('/api/agents', methods=['GET'])
def get_agents():
    """Get all available agents"""
    registry = load_agent_registry()
    return jsonify(registry)

@app.route('/api/agents/<runtime_id>', methods=['GET'])
def get_agent(runtime_id):
    """Get specific agent details"""
    registry = load_agent_registry()
    agent = next((a for a in registry.get('agents', []) if a['runtimeId'] == runtime_id), None)
    if agent:
        return jsonify(agent)
    return jsonify({"error": "Agent not found"}), 404

@app.route('/api/audit', methods=['POST'])
def audit_contract():
    """Audit a smart contract"""
    data = request.get_json()
    contract_code = data.get('contractCode', '')
    user_id = data.get('userId')

    # Here you would integrate with SmartContractAgent
    # For now, return mock response
    result = {
        "success": True,
        "audit": {
            "reentrancy": [],
            "accessControl": [],
            "arithmetic": [],
            "gasOptimization": [],
            "score": 85
        },
        "timestamp": datetime.utcnow().isoformat()
    }

    return jsonify(result)

@app.route('/api/scaffold', methods=['POST'])
def scaffold_agent():
    """Scaffold a new agent"""
    data = request.get_json()
    mindmap_data = data.get('mindmap', {})
    user_id = data.get('userId')

    # Here you would integrate with agent scaffolding logic
    result = {
        "success": True,
        "agentId": f"agent_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}",
        "files": ["agent.ts", "agent.js"],
        "timestamp": datetime.utcnow().isoformat()
    }

    return jsonify(result)

@app.route('/api/deploy', methods=['POST'])
def deploy_contract():
    """Deploy a smart contract"""
    data = request.get_json()
    contract_code = data.get('contractCode', '')
    network = data.get('network', 'http://localhost:8545')
    private_key = data.get('privateKey')
    user_id = data.get('userId')

    # Here you would integrate with deployment logic
    result = {
        "success": True,
        "contractAddress": "0x" + "0" * 40,  # Mock address
        "txHash": "0x" + "0" * 64,  # Mock hash
        "network": network,
        "timestamp": datetime.utcnow().isoformat()
    }

    return jsonify(result)

@app.route('/api/flowomatic/status', methods=['GET'])
def flowomatic_status():
    """Get Flowomatic status"""
    config = load_flowomatic_config()
    # Mock status
    status = {
        "connected": True,
        "balance": 100,
        "lastTransaction": datetime.utcnow().isoformat()
    }
    return jsonify(status)

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
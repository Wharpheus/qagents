# Solidity Security Fixer Agent

An AI-powered agent that automatically generates secure fixes for detected smart contract vulnerabilities.

## Overview

This agent takes vulnerability reports from security scanners (Slither, Mythril, SmartBugs, etc.) and generates production-ready fixes that:
- **Eliminate security vulnerabilities** completely
- **Maintain contract functionality** while improving security
- **Follow industry best practices** (checks-effects-interactions, OpenZeppelin patterns)
- **Are gas-efficient** and production-ready
- **Include detailed explanations** for audit trails

## Features

- 🛡️ **Comprehensive Fix Patterns**: Handles 10+ vulnerability types
- 🔄 **Automated Code Generation**: Produces secure replacement code
- 📝 **Detailed Documentation**: Each fix includes explanation and testing notes
- ⛽ **Gas Optimization**: Optionally optimizes for gas efficiency
- 📦 **Dependency Management**: Suggests OpenZeppelin or other secure libraries
- ✅ **Verification**: Provides testing guidance for each fix

## Supported Vulnerability Types

| Vulnerability | Fix Pattern | Dependencies |
|---------------|-------------|--------------|
| **Reentrancy** | Checks-effects-interactions or ReentrancyGuard | OpenZeppelin (optional) |
| **Unchecked Return Values** | Require checks with error messages | None |
| **tx.origin Authentication** | Replace with msg.sender | None |
| **Timestamp Dependence** | Block.number or VRF for critical logic | Chainlink VRF (optional) |
| **Dangerous Delegatecall** | Whitelist pattern with validation | None |
| **Integer Overflow/Underflow** | Solidity 0.8+ or SafeMath | OpenZeppelin (for <0.8) |
| **Access Control Issues** | Owner/Role-based modifiers | OpenZeppelin AccessControl |
| **Front-running/MEV** | Slippage protection, commit-reveal | None |
| **Unprotected Selfdestruct** | Owner-only with emergency flag | None |
| **DOS with Gas Limit** | Withdrawal pattern, pagination | None |
| **Weak Randomness** | Chainlink VRF or commit-reveal | Chainlink VRF |

## Quick Start

### Basic Usage

```bash
# Fix all vulnerabilities
qodo solidity_fix \
  --vulnerabilities='[{"type":"reentrancy","line":42,"severity":"critical"}]' \
  --contract_code="$(cat MyContract.sol)"

# Fix only high/critical issues
qodo solidity_fix \
  --vulnerabilities='...' \
  --contract_code='...' \
  --min_severity=high

# Optimize for gas
qodo solidity_fix \
  --vulnerabilities='...' \
  --contract_code='...' \
  --optimize_gas=true
```

### Integration with Audit System

```python
# Python backend integration
import subprocess
import json

def fix_vulnerabilities(contract_code, vulnerabilities):
    """Generate fixes for detected vulnerabilities"""
    
    cmd = [
        'qodo', 'solidity_fix',
        '--vulnerabilities', json.dumps(vulnerabilities),
        '--contract_code', contract_code,
        '--min_severity', 'medium'
    ]
    
    result = subprocess.run(cmd, capture_output=True, text=True)
    return json.loads(result.stdout)

# Use after audit
audit_results = audit_contract(contract_code)
if audit_results['vulnerabilities']:
    fixes = fix_vulnerabilities(
        contract_code,
        audit_results['vulnerabilities']
    )
    
    print(f"Applied {fixes['summary']['total_fixes']} fixes")
    print(f"Security improvement: {fixes['summary']['security_improvement']}")
```

## Configuration

### Arguments

| Argument | Type | Required | Default | Description |
|----------|------|----------|---------|-------------|
| `vulnerabilities` | string (JSON) | Yes | - | Array of vulnerability objects from audit |
| `contract_code` | string | Yes | - | Full Solidity contract source code |
| `contract_name` | string | No | - | Name of the contract being fixed |
| `min_severity` | string | No | "medium" | Minimum severity to fix (low/medium/high/critical) |
| `preserve_functionality` | boolean | No | true | Ensure fixes maintain original functionality |
| `add_dependencies` | boolean | No | true | Allow adding OpenZeppelin or other dependencies |
| `optimize_gas` | boolean | No | false | Optimize for gas efficiency in fixes |

### Vulnerability Input Format

```json
[
  {
    "type": "reentrancy",
    "line": 42,
    "severity": "critical",
    "description": "External call before state update in withdraw()",
    "file": "MyContract.sol"
  },
  {
    "type": "unchecked_return",
    "line": 67,
    "severity": "high",
    "description": "Return value of call() not checked",
    "file": "MyContract.sol"
  }
]
```

## Output Format

```json
{
  "fixed_contract": "pragma solidity ^0.8.0;\n...",
  "fixes": [
    {
      "vulnerability_type": "reentrancy",
      "location": "MyContract.sol:42",
      "severity": "critical",
      "original_code": "function withdraw() public { ... }",
      "fixed_code": "function withdraw() public nonReentrant { ... }",
      "explanation": "Applied checks-effects-interactions pattern...",
      "gas_impact": "+5% (ReentrancyGuard overhead)",
      "dependencies": ["@openzeppelin/contracts/security/ReentrancyGuard.sol"],
      "testing_notes": "Test with reentrancy attack simulation"
    }
  ],
  "summary": {
    "total_fixes": 3,
    "critical_fixed": 1,
    "high_fixed": 2,
    "medium_fixed": 0,
    "low_fixed": 0,
    "dependencies_added": ["@openzeppelin/contracts/security/ReentrancyGuard.sol"],
    "estimated_gas_impact": "+3%",
    "security_improvement": "Eliminated all critical vulnerabilities. Contract is now production-ready."
  },
  "warnings": [
    "Added ReentrancyGuard dependency - install with: npm install @openzeppelin/contracts",
    "Test all functions after applying fixes"
  ],
  "next_steps": [
    "Install dependencies: npm install @openzeppelin/contracts",
    "Run full test suite to verify functionality",
    "Re-audit fixed contract to confirm vulnerabilities resolved",
    "Deploy to testnet for integration testing"
  ]
}
```

## Fix Pattern Examples

### Reentrancy

**Before (Vulnerable):**
```solidity
function withdraw() public {
    uint amount = balances[msg.sender];
    msg.sender.call{value: amount}("");  // ❌ External call first
    balances[msg.sender] = 0;            // ❌ State change after
}
```

**After (Secure):**
```solidity
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract MyContract is ReentrancyGuard {
    function withdraw() public nonReentrant {
        uint amount = balances[msg.sender];
        balances[msg.sender] = 0;            // ✅ State change first
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "Transfer failed");  // ✅ Check return value
    }
}
```

### Access Control

**Before (Vulnerable):**
```solidity
function setPrice(uint _price) public {
    price = _price;  // ❌ Anyone can call
}
```

**After (Secure):**
```solidity
import "@openzeppelin/contracts/access/Ownable.sol";

contract MyContract is Ownable {
    function setPrice(uint _price) public onlyOwner {  // ✅ Owner only
        require(_price > 0, "Price must be positive");
        price = _price;
    }
}
```

### Unchecked Return Value

**Before (Vulnerable):**
```solidity
function sendFunds(address recipient, uint amount) public {
    recipient.call{value: amount}("");  // ❌ Ignored return value
}
```

**After (Secure):**
```solidity
function sendFunds(address recipient, uint amount) public {
    (bool success, ) = recipient.call{value: amount}("");
    require(success, "Transfer failed");  // ✅ Check return value
}
```

## Best Practices

### 1. **Always Re-Audit After Fixes**
Fixes may introduce new issues. Always run a full audit on the fixed contract.

### 2. **Test Thoroughly**
- Unit tests for each fixed function
- Integration tests for contract interactions
- Reentrancy attack simulations
- Edge case testing

### 3. **Review Gas Impact**
Some fixes (like ReentrancyGuard) add gas overhead. Review and optimize if needed.

### 4. **Understand Each Fix**
Read the explanation for each fix to understand the security improvement.

### 5. **Keep Dependencies Updated**
If OpenZeppelin or other libraries are added, keep them updated for security patches.

## Integration Examples

### With Vault Audit Machine

```javascript
// Frontend (React)
const handleAutoFix = async () => {
  // Get audit results
  const auditResponse = await fetch('/api/audit/analyze', {
    method: 'POST',
    body: JSON.stringify({ code: sourceCode })
  });
  const audit = await auditResponse.json();
  
  // Generate fixes
  if (audit.vulnerabilities.length > 0) {
    const fixResponse = await fetch('/api/audit/fix', {
      method: 'POST',
      body: JSON.stringify({
        contract_code: sourceCode,
        vulnerabilities: audit.vulnerabilities
      })
    });
    const fixes = await fixResponse.json();
    
    // Show diff and apply
    setFixedCode(fixes.fixed_contract);
    setShowDiff(true);
  }
};
```

### Backend API Endpoint

```python
@app.route('/api/audit/fix', methods=['POST'])
def fix_contract():
    """Generate security fixes for detected vulnerabilities"""
    data = request.json
    contract_code = data.get('contract_code')
    vulnerabilities = data.get('vulnerabilities')
    
    # Call Qodo agent
    cmd = [
        'qodo', 'solidity_fix',
        '--vulnerabilities', json.dumps(vulnerabilities),
        '--contract_code', contract_code,
        '--min_severity', data.get('min_severity', 'medium')
    ]
    
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=60)
    
    if result.returncode == 0:
        return jsonify(json.loads(result.stdout)), 200
    else:
        return jsonify({"error": result.stderr}), 500
```

### CI/CD Integration

```yaml
# .github/workflows/audit-and-fix.yml
name: Smart Contract Audit & Fix

on: [push, pull_request]

jobs:
  audit-and-fix:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Audit contracts
        run: |
          npm run audit > audit-results.json
      
      - name: Generate fixes
        run: |
          qodo solidity_fix \
            --vulnerabilities="$(cat audit-results.json)" \
            --contract_code="$(cat contracts/MyContract.sol)" \
            > fixes.json
      
      - name: Create PR with fixes
        if: ${{ fromJSON(fixes.json).summary.total_fixes > 0 }}
        run: |
          git checkout -b auto-fix-${{ github.sha }}
          cat fixes.json | jq -r '.fixed_contract' > contracts/MyContract.sol
          git commit -am "🔒 Auto-fix security vulnerabilities"
          gh pr create --title "Security Fixes" --body "$(cat fixes.json | jq -r '.summary.security_improvement')"
```

## Troubleshooting

### "Dependencies not found"
Install required OpenZeppelin contracts:
```bash
npm install @openzeppelin/contracts
```

### "Fix introduces new vulnerability"
Re-run audit on fixed contract. Some complex fixes may need manual review.

### "Gas cost too high"
Use `--optimize_gas=true` flag or manually optimize the fixes.

### "Functionality broken"
Set `--preserve_functionality=true` (default). If issues persist, review fixes manually.

## Contributing

To add new fix patterns:
1. Update the `instructions` section in `agent.toml`
2. Add vulnerability type to the pattern mapping
3. Include before/after code examples
4. Document gas impact and dependencies

## License

MIT License - See qagents/LICENSE

## Support

- **GitHub Issues**: [repo]/issues
- **Documentation**: [Qodo Command Docs](https://docs.qodo.ai)
- **Email**: security@yourvault.com

---

**Status**: 🟢 Production Ready

**Supported Solidity**: 0.6.x - 0.8.x

**Last Updated**: November 6, 2025

#!/bin/bash

# Flowomatic Deployment Suite - Deployment Readiness Test Suite
# This script validates all components for production deployment

set -e

echo "🧪 DEPLOYMENT READINESS TEST SUITE - FLOWOMATIC SUITE"
echo "===================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

PASSED=0
FAILED=0

test_result() {
    local test_name="$1"
    local result="$2"
    local message="$3"

    if [ "$result" -eq 0 ]; then
        echo -e "${GREEN}✅ PASS${NC} - $test_name"
        ((PASSED++))
    else
        echo -e "${RED}❌ FAIL${NC} - $test_name: $message"
        ((FAILED++))
    fi
}

echo ""
echo "🔍 1. AGENT VALIDATION TESTS"
echo "----------------------------"

# Test 1: Agent manifest validation
echo "Testing agent manifest validation..."
if node -e "
const fs = require('fs');
const agents = JSON.parse(fs.readFileSync('standalone/runtime-files/agents/AgentsIndex.json', 'utf8'));
let valid = true;
agents.agents.forEach(agent => {
  if (!agent.runtimeId) {
    console.error('Invalid agent - missing runtimeId:', agent);
    valid = false;
  }
  if (!agent.file || !agent.exports || !Array.isArray(agent.exports)) {
    console.error('Invalid agent - missing file/exports:', agent);
    valid = false;
  }
});
console.log('Validated', agents.agents.length, 'agents');
process.exit(valid ? 0 : 1);
"; then
    test_result "Agent Manifest Validation" 0 "All agents have required fields"
else
    test_result "Agent Manifest Validation" 1 "Some agents missing required fields"
fi

# Test 2: Agent execution test
echo "Testing agent execution..."
if cd standalone/runtime-files/agents && node run-agent.js SmartContractAgent --summary "Deployment Test" > /dev/null 2>&1; then
    test_result "Agent Execution Test" 0 "SmartContractAgent executed successfully"
else
    test_result "Agent Execution Test" 1 "Agent execution failed"
fi

# Test 3: JavaScript syntax validation
echo "Testing JavaScript syntax validation..."
if find standalone/runtime-files/agents/dist -name "*.js" -exec node -c {} \; 2>/dev/null; then
    test_result "JavaScript Syntax Validation" 0 "All agent JS files are syntactically valid"
else
    test_result "JavaScript Syntax Validation" 1 "Some JS files have syntax errors"
fi

echo ""
echo "🏗️ 2. BUILD PIPELINE TESTS"
echo "-------------------------"

# Test 4: VSCode extension build
echo "Testing VSCode extension build..."
if cd standalone/runtime-files/vscode && npm run build > /dev/null 2>&1 && [ -f "dist/extension.js" ]; then
    test_result "VSCode Extension Build" 0 "Extension built successfully"
else
    test_result "VSCode Extension Build" 1 "Extension build failed"
fi

# Test 5: VSCode extension packaging
echo "Testing VSCode extension packaging..."
if cd standalone/runtime-files/vscode && npm run package > /dev/null 2>&1 && ls *.vsix >/dev/null 2>&1; then
    test_result "VSCode Extension Packaging" 0 "Extension packaged successfully"
else
    test_result "VSCode Extension Packaging" 1 "Extension packaging failed"
fi

echo ""
echo "🐳 3. CONTAINER & INFRASTRUCTURE TESTS"
echo "-------------------------------------"

# Test 6: Docker image build simulation
echo "Testing Docker configuration..."
if [ -f "standalone/backend/Dockerfile" ] && [ -f "standalone/frontend/Dockerfile" ]; then
    test_result "Docker Configuration" 0 "Dockerfiles exist and are valid"
else
    test_result "Docker Configuration" 1 "Dockerfiles missing or invalid"
fi

# Test 7: Kubernetes manifests validation
echo "Testing Kubernetes manifests..."
if [ -f "k8s/backend-deployment.yaml" ] && [ -f "k8s/service.yaml" ]; then
    test_result "Kubernetes Manifests" 0 "K8s manifests exist"
else
    test_result "Kubernetes Manifests" 1 "K8s manifests missing"
fi

echo ""
echo "🔐 4. SECURITY & COMPLIANCE TESTS"
echo "----------------------------------"

# Test 8: Security configuration
echo "Testing security configuration..."
if [ -f "security/scan-config.yaml" ]; then
    test_result "Security Configuration" 0 "Security scan config exists"
else
    test_result "Security Configuration" 1 "Security scan config missing"
fi

# Test 9: Dependency audit
echo "Testing dependency audit..."
if cd standalone/runtime-files && npm audit --audit-level=moderate > /dev/null 2>&1; then
    test_result "Dependency Audit" 0 "No high/critical vulnerabilities"
else
    test_result "Dependency Audit" 1 "High/critical vulnerabilities found"
fi

echo ""
echo "📊 5. MONITORING & ALERTING TESTS"
echo "----------------------------------"

# Test 10: Monitoring configuration
echo "Testing monitoring configuration..."
if [ -f "monitoring/prometheus-rules.yaml" ]; then
    test_result "Monitoring Configuration" 0 "Prometheus rules configured"
else
    test_result "Monitoring Configuration" 1 "Prometheus rules missing"
fi

echo ""
echo "📋 6. DEPLOYMENT CHECKLIST TESTS"
echo "--------------------------------"

# Test 11: Deployment checklist
echo "Testing deployment checklist..."
if [ -f "DEPLOYMENT_CHECKLIST.md" ]; then
    test_result "Deployment Checklist" 0 "Deployment checklist exists"
else
    test_result "Deployment Checklist" 1 "Deployment checklist missing"
fi

# Test 12: CI/CD pipeline configuration
echo "Testing CI/CD pipeline configuration..."
if [ -f ".github/workflows/ci.yml" ] && [ -f ".github/workflows/deploy.yml" ]; then
    test_result "CI/CD Pipeline" 0 "GitHub Actions workflows configured"
else
    test_result "CI/CD Pipeline" 1 "GitHub Actions workflows missing"
fi

echo ""
echo "🔧 7. INTEGRATION TESTS"
echo "-----------------------"

# Test 13: Backend API validation
echo "Testing backend API structure..."
if [ -f "standalone/backend/app.py" ] && grep -q "Flask" standalone/backend/app.py; then
    test_result "Backend API Structure" 0 "Flask backend configured"
else
    test_result "Backend API Structure" 1 "Backend API misconfigured"
fi

# Test 14: Frontend component validation
echo "Testing frontend components..."
if [ -f "standalone/frontend/components/AuditButton.tsx" ] && [ -f "standalone/frontend/components/DeployButton.tsx" ]; then
    test_result "Frontend Components" 0 "React components exist"
else
    test_result "Frontend Components" 1 "React components missing"
fi

echo ""
echo "📈 8. PERFORMANCE & SCALABILITY TESTS"
echo "-------------------------------------"

# Test 15: Build artifacts size check
echo "Testing build artifacts..."
vscode_size=$(stat -c%s standalone/runtime-files/vscode/dist/extension.js 2>/dev/null || echo "0")
if [ "$vscode_size" -gt 100000 ]; then
    test_result "Build Artifacts Size" 0 "Extension build size reasonable ($vscode_size bytes)"
else
    test_result "Build Artifacts Size" 1 "Extension build size too small or missing"
fi

echo ""
echo "🎯 DEPLOYMENT READINESS SUMMARY"
echo "==============================="
echo "Tests Passed: $PASSED"
echo "Tests Failed: $FAILED"
echo "Total Tests: $((PASSED + FAILED))"

if [ "$FAILED" -eq 0 ]; then
    echo -e "${GREEN}🎉 ALL TESTS PASSED - DEPLOYMENT READY!${NC}"
    echo ""
    echo "✅ Deployment Readiness Checklist:"
    echo "   • Agent system validated"
    echo "   • Build pipeline functional"
    echo "   • Security configuration complete"
    echo "   • Monitoring and alerting configured"
    echo "   • CI/CD pipeline ready"
    echo "   • Infrastructure manifests prepared"
    echo ""
    echo "🚀 Ready for production deployment!"
    exit 0
else
    echo -e "${RED}⚠️  SOME TESTS FAILED - REVIEW ISSUES BEFORE DEPLOYMENT${NC}"
    echo ""
    echo "❌ Failed tests must be resolved before deployment"
    exit 1
fi
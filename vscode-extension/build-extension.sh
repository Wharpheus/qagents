#!/bin/bash

# Build script for QAgents VS Code Extension

echo "🔨 Building QAgents Helper Extension..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Compile TypeScript
echo "🔧 Compiling TypeScript..."
npm run compile

if [ $? -ne 0 ]; then
    echo "❌ Compilation failed!"
    exit 1
fi

# Package extension
echo "📦 Packaging extension..."
npm run package

if [ $? -eq 0 ]; then
    echo "✅ Extension built successfully!"
    echo ""
    echo "📦 VSIX file created:"
    ls -lh *.vsix
    echo ""
    echo "To install:"
    echo "  1. Open VS Code"
    echo "  2. Go to Extensions (Ctrl+Shift+X)"
    echo "  3. Click '...' menu → 'Install from VSIX...'"
    echo "  4. Select the .vsix file"
    echo ""
    echo "Or install via command line:"
    echo "  code --install-extension qagents-helper-1.0.0.vsix"
else
    echo "❌ Packaging failed!"
    exit 1
fi
#!/bin/bash

# Flowomatic Deployment Suite - Release Build Script
# Creates cross-platform VSIX packages and deployment artifacts

set -e

echo "🚀 FLOWOMATIC DEPLOYMENT SUITE - RELEASE BUILD"
echo "=============================================="

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Create release directory
RELEASE_DIR="release-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$RELEASE_DIR"

echo ""
echo "📦 Building VSCode Extension Packages..."
echo "----------------------------------------"

# Build for Linux
echo -e "${BLUE}Building for Linux...${NC}"
cd standalone/runtime-files/vscode
npm run build > /dev/null 2>&1
npx vsce package --target linux-x64 --out "../../../$RELEASE_DIR/nftbtc-monitoring-linux.vsix"
echo -e "${GREEN}✅ Linux package created${NC}"

# Build for Windows (if on Windows or using cross-compilation)
echo -e "${BLUE}Building for Windows...${NC}"
npx vsce package --target win32-x64 --out "../../../$RELEASE_DIR/nftbtc-monitoring-windows.vsix"
echo -e "${GREEN}✅ Windows package created${NC}"

cd ../../..

echo ""
echo "🐳 Building Docker Images..."
echo "-----------------------------"

# Build backend image
echo -e "${BLUE}Building backend Docker image...${NC}"
docker build -t flowomatic-backend:latest -f standalone/backend/Dockerfile standalone/backend/
echo -e "${GREEN}✅ Backend image built${NC}"

# Build frontend image
echo -e "${BLUE}Building frontend Docker image...${NC}"
docker build -t flowomatic-frontend:latest -f standalone/frontend/Dockerfile standalone/frontend/
echo -e "${GREEN}✅ Frontend image built${NC}"

echo ""
echo "📋 Creating Deployment Package..."
echo "----------------------------------"

# Create deployment archive
echo -e "${BLUE}Creating deployment archive...${NC}"
tar -czf "$RELEASE_DIR/flowomatic-suite.tar.gz" \
    --exclude='node_modules' \
    --exclude='.git' \
    --exclude='*.log' \
    --exclude='dist' \
    standalone/

echo -e "${GREEN}✅ Deployment archive created${NC}"

echo ""
echo "🔐 Generating Checksums..."
echo "---------------------------"

cd "$RELEASE_DIR"
sha256sum *.vsix *.tar.gz > checksums.sha256
cd ..

echo ""
echo "📊 Release Summary"
echo "=================="
echo ""
echo -e "${GREEN}✅ Release artifacts created in: $RELEASE_DIR${NC}"
echo ""
echo "📦 VSCode Extensions:"
ls -lh "$RELEASE_DIR"/*.vsix
echo ""
echo "🐳 Docker Images:"
docker images | grep flowomatic
echo ""
echo "📋 Deployment Package:"
ls -lh "$RELEASE_DIR"/*.tar.gz
echo ""
echo "🔐 Checksums:"
cat "$RELEASE_DIR/checksums.sha256"
echo ""

echo -e "${GREEN}🎉 RELEASE BUILD COMPLETE!${NC}"
echo ""
echo "📋 Next Steps:"
echo "   1. Test the VSIX packages on target platforms"
echo "   2. Deploy Docker images to registry"
echo "   3. Upload release artifacts to GitHub"
echo "   4. Update deployment documentation"
echo ""
echo -e "${YELLOW}⚠️  Remember to test installations on both Windows and Linux!${NC}"
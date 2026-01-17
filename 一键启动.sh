#!/bin/bash

# 远程尽调 AI 辅助演示系统 - 一键启动脚本
# 适用于 macOS 和 Linux

echo "=========================================="
echo "远程尽调 AI 辅助演示系统"
echo "=========================================="
echo ""

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查 Node.js
echo "📦 检查 Node.js 环境..."
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ 未检测到 Node.js${NC}"
    echo ""
    echo "请先安装 Node.js："
    echo "1. 访问 https://nodejs.org/"
    echo "2. 下载并安装 LTS 版本"
    echo "3. 重新运行此脚本"
    exit 1
fi

NODE_VERSION=$(node -v)
echo -e "${GREEN}✅ Node.js 已安装：${NODE_VERSION}${NC}"
echo ""

# 检查 npm
echo "📦 检查 npm..."
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ 未检测到 npm${NC}"
    exit 1
fi

NPM_VERSION=$(npm -v)
echo -e "${GREEN}✅ npm 已安装：${NPM_VERSION}${NC}"
echo ""

# 检查依赖
echo "📦 检查项目依赖..."
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}⚠️  未检测到依赖，正在安装...${NC}"
    echo ""
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ 依赖安装失败${NC}"
        exit 1
    fi
    echo ""
else
    echo -e "${GREEN}✅ 依赖已安装${NC}"
    echo ""
fi

# 检查端口 3000
echo "🔍 检查端口 3000..."
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo -e "${YELLOW}⚠️  端口 3000 已被占用${NC}"
    echo ""
    echo "是否尝试关闭占用端口的进程？(y/n)"
    read -r response
    if [[ "$response" =~ ^[Yy]$ ]]; then
        echo "正在关闭占用端口的进程..."
        lsof -ti:3000 | xargs kill -9 2>/dev/null
        sleep 2
        echo -e "${GREEN}✅ 端口已释放${NC}"
        echo ""
    else
        echo "请手动关闭占用端口的程序，或修改 vite.config.js 中的端口配置"
        exit 1
    fi
else
    echo -e "${GREEN}✅ 端口 3000 可用${NC}"
    echo ""
fi

# 启动开发服务器
echo "🚀 启动开发服务器..."
echo ""
echo "=========================================="
echo -e "${GREEN}✅ 开发服务器已启动！${NC}"
echo "=========================================="
echo ""
echo "📍 访问地址："
echo -e "   ${GREEN}尽调工作端：${NC}http://localhost:3000"
echo -e "   ${GREEN}客户端：${NC}    http://localhost:3000/customer"
echo ""
echo "💡 提示："
echo "   - 首次使用需要允许浏览器访问摄像头和麦克风"
echo "   - 建议使用 Chrome 浏览器获得最佳体验"
echo "   - 按 ${YELLOW}Ctrl+C${NC} 停止服务器"
echo ""
echo "=========================================="
echo ""

# 启动开发服务器
npm run dev


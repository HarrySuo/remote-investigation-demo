#!/bin/bash

# 远程尽调 Demo 快速启动脚本

echo "=========================================="
echo "远程尽调 AI 辅助 Demo 启动脚本"
echo "=========================================="
echo ""

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 未安装 Node.js，请先安装 Node.js"
    exit 1
fi

echo "✅ Node.js 版本: $(node -v)"
echo ""

# 检查依赖
if [ ! -d "node_modules" ]; then
    echo "⚠️  未检测到 node_modules，正在安装依赖..."
    npm install
    echo ""
fi

# 检查环境变量
if [ ! -f ".env" ]; then
    echo "⚠️  未检测到 .env 文件，正在从示例创建..."
    cp .env.example .env
    echo "⚠️  请编辑 .env 文件配置正确的 AppKey 和 Token"
    echo ""
fi

# 检查 Token 是否过期（简单检查：如果 Token 时间戳早于当前时间）
if [ -f ".env" ]; then
    echo "📋 检查 Token 配置..."
    TOKEN_TIME=$(grep "VITE_INVESTIGATOR_TOKEN" .env | cut -d':' -f4)
    CURRENT_TIME=$(date +%s)

    if [ ! -z "$TOKEN_TIME" ]; then
        # Token 时间戳是毫秒，转换为秒
        TOKEN_TIME_SEC=$((TOKEN_TIME / 1000))
        TOKEN_EXPIRE_TIME=$((TOKEN_TIME_SEC + 86400))

        if [ $CURRENT_TIME -gt $TOKEN_EXPIRE_TIME ]; then
            echo "⚠️  Token 已过期，正在重新生成..."
            npm run generate-token
        else
            echo "✅ Token 仍然有效"
        fi
    else
        echo "⚠️  未检测到 Token，正在生成..."
        npm run generate-token
    fi
    echo ""
fi

# 启动开发服务器
echo "🚀 启动开发服务器..."
echo ""
echo "=========================================="
echo "📍 访问地址："
echo "   尽调工作端：http://localhost:3000"
echo "   客户端：    http://localhost:3000/customer"
echo "=========================================="
echo ""
echo "按 Ctrl+C 停止服务器"
echo ""

npm run dev

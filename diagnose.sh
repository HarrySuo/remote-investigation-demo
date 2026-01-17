#!/bin/bash

# 远程尽调 Demo 诊断脚本

echo "=========================================="
echo "远程尽调 Demo 诊断工具"
echo "=========================================="
echo ""

# 1. 检查 Node.js
echo "1. 检查 Node.js 环境..."
if command -v node &> /dev/null; then
    echo "   ✅ Node.js 版本: $(node -v)"
else
    echo "   ❌ Node.js 未安装"
    echo "   解决方案: 访问 https://nodejs.org/ 下载安装"
    exit 1
fi

if command -v npm &> /dev/null; then
    echo "   ✅ npm 版本: $(npm -v)"
else
    echo "   ❌ npm 未安装"
    exit 1
fi
echo ""

# 2. 检查项目依赖
echo "2. 检查项目依赖..."
if [ -d "node_modules" ]; then
    echo "   ✅ node_modules 目录存在"
    DEPS_COUNT=$(ls -1 node_modules 2>/dev/null | wc -l)
    echo "   📦 已安装依赖包: $DEPS_COUNT 个"
else
    echo "   ❌ node_modules 目录不存在"
    echo "   解决方案: 运行 'npm install'"
    echo ""
    read -p "是否现在安装依赖? (y/n): " install_deps
    if [ "$install_deps" = "y" ]; then
        echo "   正在安装依赖..."
        npm install
        echo "   ✅ 依赖安装完成"
    fi
fi
echo ""

# 3. 检查关键文件
echo "3. 检查关键文件..."
files_to_check=(
    "package.json"
    "vite.config.js"
    "index.html"
    "src/main.jsx"
    "src/App.jsx"
    ".env"
)

all_files_exist=true
for file in "${files_to_check[@]}"; do
    if [ -f "$file" ]; then
        echo "   ✅ $file"
    else
        echo "   ❌ $file 不存在"
        all_files_exist=false
    fi
done

if [ "$all_files_exist" = false ]; then
    echo ""
    echo "   ⚠️  缺少关键文件，请检查项目结构"
fi
echo ""

# 4. 检查端口占用
echo "4. 检查端口 3000 是否被占用..."
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "   ⚠️  端口 3000 已被占用"
    echo "   占用进程: $(lsof -ti:3000)"
    echo ""
    read -p "是否结束占用进程? (y/n): " kill_process
    if [ "$kill_process" = "y" ]; then
        kill -9 $(lsof -ti:3000) 2>/dev/null
        echo "   ✅ 已结束占用进程"
    fi
else
    echo "   ✅ 端口 3000 可用"
fi
echo ""

# 5. 检查环境变量
echo "5. 检查环境变量配置..."
if [ -f ".env" ]; then
    echo "   ✅ .env 文件存在"

    # 检查关键配置
    if grep -q "VITE_NERTC_APP_KEY=" .env; then
        echo "   ✅ AppKey 已配置"
    else
        echo "   ❌ AppKey 未配置"
    fi

    if grep -q "VITE_INVESTIGATOR_TOKEN=" .env; then
        echo "   ✅ 尽调工作端 Token 已配置"
    else
        echo "   ⚠️  尽调工作端 Token 未配置"
    fi

    if grep -q "VITE_CUSTOMER_TOKEN=" .env; then
        echo "   ✅ 客户端 Token 已配置"
    else
        echo "   ⚠️  客户端 Token 未配置"
    fi
else
    echo "   ❌ .env 文件不存在"
    echo "   解决方案: 从 .env.example 复制或创建新文件"
fi
echo ""

# 6. 检查依赖是否正确安装
echo "6. 检查关键依赖..."
dependencies=(
    "react"
    "react-dom"
    "react-router-dom"
    "antd"
    "nertc-web-sdk"
)

for dep in "${dependencies[@]}"; do
    if [ -d "node_modules/$dep" ]; then
        echo "   ✅ $dep"
    else
        echo "   ❌ $dep 未安装"
    fi
done
echo ""

# 7. 尝试启动开发服务器
echo "=========================================="
echo "诊断完成"
echo "=========================================="
echo ""

read -p "是否尝试启动开发服务器? (y/n): " start_server
if [ "$start_server" = "y" ]; then
    echo ""
    echo "正在启动开发服务器..."
    echo "按 Ctrl+C 停止服务器"
    echo ""
    npm run dev
fi

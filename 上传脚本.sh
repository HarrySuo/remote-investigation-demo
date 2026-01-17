#!/bin/bash

# GitHub 上传脚本
# 使用方法: bash 上传脚本.sh

echo "=========================================="
echo "GitHub 上传助手"
echo "=========================================="
echo ""

# 检查 Git 是否安装
if ! command -v git &> /dev/null; then
    echo "❌ 未安装 Git，请先安装 Git"
    echo "访问: https://git-scm.com/"
    exit 1
fi

echo "✅ Git 已安装: $(git --version)"
echo ""

# 检查是否已经是 Git 仓库
if [ -d ".git" ]; then
    echo "ℹ️  项目已经是 Git 仓库"
else
    echo "📦 初始化 Git 仓库..."
    git init
    echo "✅ Git 仓库初始化完成"
    echo ""
fi

# 添加所有文件
echo "📝 添加文件到暂存区..."
git add .
echo "✅ 文件已添加"
echo ""

# 创建提交
echo "💾 创建提交..."
read -p "请输入提交信息（直接回车使用默认信息）: " commit_message
if [ -z "$commit_message" ]; then
    commit_message="初始提交: 远程尽调 AI 辅助演示系统"
fi

git commit -m "$commit_message"
echo "✅ 提交已创建"
echo ""

# 提示添加远程仓库
echo "=========================================="
echo "📋 下一步操作："
echo "=========================================="
echo ""
echo "1. 在 GitHub 上创建新仓库"
echo "   访问: https://github.com/new"
echo ""
echo "2. 创建仓库后，复制仓库地址（HTTPS）"
echo ""
echo "3. 运行以下命令添加远程仓库："
echo "   git remote add origin <您的仓库地址>"
echo ""
echo "4. 运行以下命令推送到 GitHub："
echo "   git branch -M main"
echo "   git push -u origin main"
echo ""
echo "=========================================="
echo ""

# 检查是否已有远程仓库
if git remote get-url origin &> /dev/null; then
    echo "ℹ️  检测到已有远程仓库:"
    git remote -v
    echo ""
    read -p "是否直接推送到远程仓库？(y/n): " push_now
    if [[ "$push_now" =~ ^[Yy]$ ]]; then
        git branch -M main
        git push -u origin main
        echo ""
        echo "✅ 已推送到 GitHub！"
    fi
fi

echo ""
echo "详细说明请参考: 上传到GitHub.md"
echo ""

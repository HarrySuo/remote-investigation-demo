#!/bin/bash

# GitHub 上传脚本 - 一键上传到 remote-investigation-demo

echo "=========================================="
echo "上传项目到 GitHub"
echo "=========================================="
echo ""

# 获取 GitHub 用户名
echo "请输入您的 GitHub 用户名："
read -r GITHUB_USERNAME

if [ -z "$GITHUB_USERNAME" ]; then
    echo "❌ 用户名不能为空"
    exit 1
fi

echo ""
echo "✅ GitHub 用户名: $GITHUB_USERNAME"
echo ""

# 进入项目目录
cd "$(dirname "$0")" || exit

# 1. 初始化 Git 仓库（如果还没有）
if [ ! -d ".git" ]; then
    echo "📦 初始化 Git 仓库..."
    git init
    echo "✅ Git 仓库初始化完成"
    echo ""
else
    echo "ℹ️  Git 仓库已存在"
    echo ""
fi

# 2. 添加所有文件
echo "📝 添加文件到暂存区..."
git add .
echo "✅ 文件已添加"
echo ""

# 3. 检查是否有更改
if git diff --cached --quiet && git diff --quiet; then
    echo "ℹ️  没有需要提交的更改"
else
    # 4. 创建提交
    echo "💾 创建提交..."
    git commit -m "初始提交: 远程尽调 AI 辅助演示系统"
    echo "✅ 提交已创建"
    echo ""
fi

# 5. 设置分支名为 main
git branch -M main 2>/dev/null || echo "分支已是 main"

# 6. 检查并添加远程仓库
REMOTE_URL="https://github.com/$GITHUB_USERNAME/remote-investigation-demo.git"
if git remote get-url origin &> /dev/null; then
    echo "ℹ️  远程仓库已存在:"
    git remote -v
    echo ""
    read -p "是否更新远程仓库地址？(y/n): " update_remote
    if [[ "$update_remote" =~ ^[Yy]$ ]]; then
        git remote set-url origin "$REMOTE_URL"
        echo "✅ 远程仓库地址已更新"
        echo ""
    fi
else
    echo "📡 添加远程仓库: $REMOTE_URL"
    git remote add origin "$REMOTE_URL"
    echo "✅ 远程仓库已添加"
    echo ""
fi

# 7. 推送到 GitHub
echo "🚀 推送到 GitHub..."
echo ""
git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "=========================================="
    echo "✅ 上传成功！"
    echo "=========================================="
    echo ""
    echo "📍 仓库地址:"
    echo "   https://github.com/$GITHUB_USERNAME/remote-investigation-demo"
    echo ""
else
    echo ""
    echo "❌ 上传失败"
    echo ""
    echo "可能的原因："
    echo "1. 认证失败 - 请确保使用了 Personal Access Token"
    echo "2. 仓库不存在 - 请确认仓库名称正确"
    echo "3. 网络问题 - 请检查网络连接"
    echo ""
    echo "提示：如果提示输入密码，请使用 GitHub Personal Access Token（不是账户密码）"
    echo "创建 Token: https://github.com/settings/tokens"
fi

#!/bin/bash

# 网易云信 Token 快速重新生成脚本
# 用途：当 Token 过期后，快速生成新的 Token 并更新到 .env 文件

echo "========================================"
echo "网易云信 Token 重新生成工具"
echo "========================================"
echo ""

# 生成 Token
OUTPUT=$(node docs/token-generator.js)

# 提取 Token
INVESTIGATOR_TOKEN=$(echo "$OUTPUT" | sed -n '/尽调工作端 Token/,/^$/p' | grep -v '尽调工作端' | grep -v '^$' | tr -d '\r')
CUSTOMER_TOKEN=$(echo "$OUTPUT" | sed -n '/客户端 Token/,/^$/p' | grep -v '客户端' | grep -v '^$' | tr -d '\r')

echo ""
echo "正在更新 .env 文件..."
echo ""

# 备份原文件
cp .env .env.backup

# 更新 .env 文件
sed -i '' "s|^VITE_INVESTIGATOR_TOKEN=.*|VITE_INVESTIGATOR_TOKEN=$INVESTIGATOR_TOKEN|" .env
sed -i '' "s|^VITE_CUSTOMER_TOKEN=.*|VITE_CUSTOMER_TOKEN=$CUSTOMER_TOKEN|" .env

echo "✓ Token 已成功更新到 .env 文件"
echo "✓ 原文件已备份为 .env.backup"
echo ""
echo "请重启开发服务器以使新 Token 生效："
echo "  npm run dev"
echo ""
echo "========================================"

#!/bin/bash

# 视频尽调全流程自检脚本
# 用于检查项目配置和环境是否就绪

echo "========================================="
echo "视频尽调全流程自检"
echo "========================================="
echo ""

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 检查计数
pass_count=0
fail_count=0

# 检查函数
check_item() {
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓${NC} $1"
        ((pass_count++))
    else
        echo -e "${RED}✗${NC} $1"
        ((fail_count++))
    fi
}

# 1. 检查 Node.js 是否安装
echo "1. 检查 Node.js..."
if command -v node &> /dev/null; then
    node_version=$(node -v)
    check_item "Node.js 已安装 (版本: $node_version)"
else
    echo -e "${RED}✗${NC} Node.js 未安装"
    ((fail_count++))
fi

# 2. 检查 npm 是否安装
echo ""
echo "2. 检查 npm..."
if command -v npm &> /dev/null; then
    npm_version=$(npm -v)
    check_item "npm 已安装 (版本: $npm_version)"
else
    echo -e "${RED}✗${NC} npm 未安装"
    ((fail_count++))
fi

# 3. 检查项目依赖是否安装
echo ""
echo "3. 检查项目依赖..."
if [ -d "node_modules" ]; then
    check_item "依赖已安装 (node_modules 存在)"
else
    echo -e "${YELLOW}⚠${NC} 依赖未安装，请运行: npm install"
    ((fail_count++))
fi

# 4. 检查关键文件
echo ""
echo "4. 检查关键文件..."

files_to_check=(
    ".env"
    "src/App.jsx"
    "src/components/VideoCallReal.jsx"
    "src/components/CustomerView.jsx"
    "package.json"
    "vite.config.js"
)

for file in "${files_to_check[@]}"; do
    if [ -f "$file" ]; then
        check_item "文件存在: $file"
    else
        echo -e "${RED}✗${NC} 文件不存在: $file"
        ((fail_count++))
    fi
done

# 5. 检查环境变量配置
echo ""
echo "5. 检查环境变量配置..."

if [ -f ".env" ]; then
    if grep -q "VITE_NERTC_APP_KEY" .env; then
        check_item "VITE_NERTC_APP_KEY 已配置"
    else
        echo -e "${RED}✗${NC} VITE_NERTC_APP_KEY 未配置"
        ((fail_count++))
    fi

    if grep -q "VITE_NERTC_CHANNEL_NAME" .env; then
        check_item "VITE_NERTC_CHANNEL_NAME 已配置"
    else
        echo -e "${RED}✗${NC} VITE_NERTC_CHANNEL_NAME 未配置"
        ((fail_count++))
    fi

    if grep -q "VITE_INVESTIGATOR_UID" .env; then
        check_item "VITE_INVESTIGATOR_UID 已配置"
    else
        echo -e "${RED}✗${NC} VITE_INVESTIGATOR_UID 未配置"
        ((fail_count++))
    fi

    if grep -q "VITE_CUSTOMER_UID" .env; then
        check_item "VITE_CUSTOMER_UID 已配置"
    else
        echo -e "${RED}✗${NC} VITE_CUSTOMER_UID 未配置"
        ((fail_count++))
    fi
else
    echo -e "${RED}✗${NC} .env 文件不存在"
    ((fail_count++))
fi

# 6. 检查代码中的关键问题
echo ""
echo "6. 检查代码中的关键问题..."

# 检查 VideoCallReal.jsx 中的 token 配置
if grep -q "token: undefined" src/components/VideoCallReal.jsx; then
    echo -e "${GREEN}✓${NC} VideoCallReal.jsx: Token 已设置为 undefined（测试模式）"
    ((pass_count++))
else
    echo -e "${YELLOW}⚠${NC} VideoCallReal.jsx: Token 可能未正确配置"
    ((fail_count++))
fi

# 检查是否使用了正确的 API
if grep -q "navigator.mediaDevices.getUserMedia" src/components/VideoCallReal.jsx; then
    echo -e "${GREEN}✓${NC} VideoCallReal.jsx: 使用正确的 getUserMedia API"
    ((pass_count++))
else
    echo -e "${YELLOW}⚠${NC} VideoCallReal.jsx: 可能未使用正确的 API"
    ((fail_count++))
fi

# 7. 检查文档
echo ""
echo "7. 检查文档..."

docs=(
    "README.md"
    "QUICK_START.md"
    "VIDEO_CALL_TEST_ACCEPTANCE.md"
    "docs/TOKEN_SOLUTION.md"
)

for doc in "${docs[@]}"; do
    if [ -f "$doc" ]; then
        check_item "文档存在: $doc"
    else
        echo -e "${YELLOW}⚠${NC} 文档不存在: $doc"
        ((fail_count++))
    fi
done

# 8. 网易云信配置提示
echo ""
echo "========================================="
echo -e "${YELLOW}8. 重要提醒${NC}"
echo "========================================="
echo ""
echo "⚠️  请确保已完成以下网易云信控制台配置："
echo ""
echo "1. 访问 https://app.yunxin.163.com/"
echo "2. 找到应用: ece52ee2a340cc42fb834ae04aced627"
echo "3. 进入「应用设置」→「安全模式」"
echo "4. ${RED}关闭安全模式${NC}"
echo "5. 保存设置"
echo ""

# 9. 总结
echo "========================================="
echo "自检结果"
echo "========================================="
echo ""
echo -e "通过: ${GREEN}$pass_count${NC} 项"
echo -e "失败: ${RED}$fail_count${NC} 项"
echo ""

if [ $fail_count -eq 0 ]; then
    echo -e "${GREEN}✓ 所有检查项通过！${NC}"
    echo ""
    echo "可以开始测试："
    echo "  1. 确认网易云信控制台已关闭安全模式"
    echo "  2. 运行: npm run dev"
    echo "  3. 访问: http://localhost:3000"
    echo "  4. 参考 VIDEO_CALL_TEST_ACCEPTANCE.md 进行测试"
    echo ""
    exit 0
else
    echo -e "${RED}✗ 发现 $fail_count 个问题${NC}"
    echo ""
    echo "请解决以上问题后再进行测试"
    echo ""
    exit 1
fi

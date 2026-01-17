# 远程尽调 Demo 快速参考指南

## 🚀 快速开始

### 启动项目
```bash
# 方法1：使用启动脚本（推荐）
bash start-demo.sh

# 方法2：手动启动
npm install
npm run generate-token  # 如果 Token 过期
npm run dev
```

### 访问地址
- **尽调工作端**：http://localhost:3000
- **客户端**：http://localhost:3000/customer

---

## 🔑 关键配置

### 环境变量 (.env)
```env
# AppKey（网易云信控制台获取）
VITE_NERTC_APP_KEY=ece52ee2a340cc42fb834ae04aced627

# 房间名称
VITE_NERTC_CHANNEL_NAME=remote_demonstration_room

# 用户 ID
VITE_INVESTIGATOR_UID=1001
VITE_CUSTOMER_UID=2001

# Token（24小时有效）
VITE_INVESTIGATOR_TOKEN=...
VITE_CUSTOMER_TOKEN=...
```

### 重新生成 Token
```bash
npm run generate-token
```
Token 有效期：24 小时

---

## 📋 完整流程

### 尽调工作端流程
```
欢迎页
  ↓ 点击"开始演示"
创建任务 (步骤0)
  ↓ 填写信息并点击"创建任务"
证照核验 (步骤1)
  ↓ 上传证照并点击"下一步"
视频尽调 (步骤2)
  ↓ 点击"发起视频通话" → 挂断
AI分析 (步骤3)
  ↓ 自动完成分析
报告生成 (步骤4)
  ↓ 点击"生成报告"
合规报告 (步骤5)
  ↓ 点击"重新开始"
返回欢迎页
```

### 客户端流程
```
欢迎页
  ↓ 点击"模拟来电（测试用）"
来电弹窗
  ↓ 点击"接听"
视频通话
  ↓ 点击"挂断"或"返回"
返回欢迎页
```

---

## 🐛 常见问题

### 问题1：无法访问页面
**原因**：开发服务器未启动
**解决**：运行 `npm run dev`

### 问题2：Token 过期错误 (SERVER_AUTH_ERROR 10119)
**原因**：Token 有效期24小时，已过期
**解决**：运行 `npm run generate-token` 重新生成

### 问题3：视频尽调后无法进入AI分析
**原因**：步骤跳转错误
**解决**：已修复，确保使用最新代码

### 问题4：摄像头无法调用
**原因**：浏览器未授权或设备被占用
**解决**：
1. 刷新页面，重新授权
2. 关闭其他使用摄像头的应用
3. 检查系统权限设置

### 问题5：看不到对方视频
**原因**：对方未加入房间或流未订阅成功
**解决**：
1. 确认双方都已成功加入房间
2. 检查网络连接
3. 查看浏览器控制台错误信息

---

## 📁 重要文件

### 配置文件
- `.env` - 环境变量配置
- `vite.config.js` - Vite 配置（端口3000）
- `package.json` - 项目依赖和脚本

### 核心组件
- `src/App.jsx` - 尽调工作端主应用
- `src/components/CustomerView.jsx` - 客户端主界面
- `src/components/VideoCallReal.jsx` - 视频通话组件

### 文档
- `README.md` - 项目说明
- `TEST_REPORT.md` - 完整测试报告
- `docs/REAL_RTC_SETUP.md` - RTC SDK 配置指南
- `docs/token-generator.js` - Token 生成工具

---

## 🔧 开发命令

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 生成 Token
npm run generate-token

# 构建生产版本
npm run build

# 预览生产版本
npm run preview
```

---

## 📊 测试清单

### 功能测试
- [ ] 尽调工作端完整流程（5个步骤）
- [ ] 客户端完整流程（来电→接听→通话→结束）
- [ ] 双端联调（双方视频通话）
- [ ] RTC SDK 集成（Token认证、房间加入、流发布）

### 兼容性测试
- [ ] Chrome 最新版
- [ ] Safari 最新版
- [ ] Firefox 最新版
- [ ] Edge 最新版

### 性能测试
- [ ] 页面加载速度
- [ ] 视频通话流畅度
- [ ] 内存占用

---

## 🎯 关键修复记录

### 1. Token 认证错误（2026-01-16）
- **问题**：SERVER_AUTH_ERROR 10119
- **原因**：AppKey 处于安全模式，需要 Token
- **解决**：创建 Token 生成工具并配置

### 2. 步骤跳转错误（2026-01-16）
- **问题**：视频尽调后直接跳到报告生成
- **原因**：`handleVideoComplete` 中步骤号错误
- **解决**：修改为跳转到 AI 分析（步骤3）

---

## 📞 技术支持

如有问题，请查看：
1. `TEST_REPORT.md` - 完整测试报告和问题清单
2. `docs/REAL_RTC_SETUP.md` - RTC SDK 配置指南
3. 浏览器控制台 - 查看错误信息

---

**最后更新**：2026-01-16
**版本**：v1.0

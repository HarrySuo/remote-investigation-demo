# 无法访问问题排查指南

## 问题现象

"无法访问" - 浏览器无法打开 localhost:3000

---

## 可能原因和解决方案

### 原因 1：开发服务器未启动 ⚠️ 最常见

**症状**：
- 浏览器显示 "无法连接" 或 "This site can't be reached"
- 地址栏显示 `http://localhost:3000` 或 `http://127.0.0.1:3000`

**解决方案**：

```bash
# 1. 打开终端，进入项目目录
cd "/Users/pd/AI 工作台/过程文档/远程尽调 AI 辅助/demo"

# 2. 启动开发服务器
npm run dev
```

**预期输出**：
```
  VITE v5.0.0  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

**验证**：
- 看到 `Local: http://localhost:3000/` 表示启动成功
- 保持终端窗口打开，不要关闭

---

### 原因 2：端口 3000 被占用

**症状**：
- 启动时报错：`Error: Port 3000 is already in use`

**解决方案**：

**方法 1：结束占用端口的进程**
```bash
# 查找占用端口的进程
lsof -ti:3000

# 结束进程（替换 <PID> 为实际的进程 ID）
kill -9 <PID>
```

**方法 2：修改 Vite 配置使用其他端口**
```bash
# 编辑 vite.config.js，修改端口号为 3001
# server: {
#   port: 3001,  # 改为 3001
#   ...
# }

# 然后访问 http://localhost:3001
```

**方法 3：使用命令行指定端口**
```bash
npx vite --port 3001
```

---

### 原因 3：依赖未安装

**症状**：
- 启动时报错：`Error: Cannot find module 'xxx'`
- 或者 `node_modules` 目录不存在

**解决方案**：

```bash
# 安装所有依赖
npm install

# 如果安装失败，尝试删除 node_modules 后重新安装
rm -rf node_modules package-lock.json
npm install
```

**预期输出**：
```
added xxx packages in xxxs
```

---

### 原因 4：Node.js 或 npm 未安装

**症状**：
- 运行 `npm` 或 `node` 命令报错：`command not found`

**解决方案**：

检查版本：
```bash
node -v
npm -v
```

如果未安装，访问 [Node.js 官网](https://nodejs.org/) 下载安装（推荐 LTS 版本）。

---

### 原因 5：浏览器缓存问题

**症状**：
- 服务器已启动，但页面一直显示加载中
- 或者显示旧的内容

**解决方案**：

**方法 1：硬刷新**
- Windows/Linux: `Ctrl + Shift + R`
- Mac: `Cmd + Shift + R`

**方法 2：清除缓存**
1. 打开浏览器开发者工具（F12）
2. 右键点击刷新按钮
3. 选择"清空缓存并硬性重新加载"

**方法 3：使用无痕模式**
- Chrome: `Cmd + Shift + N` (Mac) 或 `Ctrl + Shift + N` (Windows)
- Firefox: `Cmd + Shift + P` (Mac) 或 `Ctrl + Shift + P` (Windows)

---

### 原因 6：防火墙或安全软件阻止

**症状**：
- 服务器已启动，但浏览器无法连接
- 其他网络应用正常

**解决方案**：

1. 检查防火墙设置，允许 Node.js 访问网络
2. 暂时禁用安全软件测试
3. 添加 localhost 到白名单

---

## 快速诊断步骤

### 步骤 1：检查服务器是否启动

打开新的终端窗口，运行：
```bash
lsof -i :3000
```

**如果看到输出**：
```
COMMAND   PID   USER   FD   TYPE  DEVICE SIZE/OFF NODE NAME
node      1234   user   24u  IPv6  0t0    TCP    *:3000 (LISTEN)
```
✅ 服务器正在运行

**如果没有输出**：
❌ 服务器未启动，请运行 `npm run dev`

---

### 步骤 2：检查端口是否可达

在终端运行：
```bash
curl http://localhost:3000
```

**如果返回 HTML 内容**：
✅ 服务器正常响应

**如果报错**：
```
curl: (7) Failed to connect to localhost port 3000: Connection refused
```
❌ 服务器未启动或端口被占用

---

### 步骤 3：检查浏览器控制台

1. 在浏览器中打开 http://localhost:3000
2. 按 `F12` 打开开发者工具
3. 查看 `Console` 标签页

**常见错误信息**：

| 错误信息 | 原因 | 解决方案 |
|---------|------|---------|
| `net::ERR_CONNECTION_REFUSED` | 服务器未启动 | 运行 `npm run dev` |
| `net::ERR_CONNECTION_TIMED_OUT` | 端口被占用 | 结束占用进程或改用其他端口 |
| `Failed to load resource` | 文件路径错误 | 检查文件是否存在于正确位置 |
| `Uncaught ReferenceError: xxx is not defined` | 代码错误 | 检查浏览器控制台的错误信息 |

---

## 使用诊断脚本

项目包含诊断脚本 `diagnose.sh`，可以自动检查常见问题：

```bash
# 运行诊断脚本
bash diagnose.sh

# 或者
sh diagnose.sh
```

诊断脚本会检查：
- ✅ Node.js 和 npm 是否安装
- ✅ 依赖是否已安装
- ✅ 关键文件是否存在
- ✅ 端口是否被占用
- ✅ 环境变量配置
- ✅ 关键依赖是否正确安装

---

## 正确的启动流程

### 完整启动步骤

```bash
# 1. 打开终端
# 2. 进入项目目录
cd "/Users/pd/AI 工作台/过程文档/远程尽调 AI 辅助/demo"

# 3. 检查依赖（首次运行）
npm install

# 4. 生成 Token（如果过期）
npm run generate-token

# 5. 启动开发服务器
npm run dev

# 6. 打开浏览器，访问：
#    尽调工作端：http://localhost:3000
#    客户端：http://localhost:3000/customer
```

### 重要提示

⚠️ **保持终端窗口打开**
- 开发服务器运行在终端中
- 关闭终端会停止服务器
- 不要按 `Ctrl + C`，除非要停止服务器

---

## 仍然无法解决？

### 收集诊断信息

请提供以下信息以便进一步排查：

1. **操作系统版本**：
   ```bash
   uname -a  # Mac/Linux
   # 或
   systeminfo  # Windows
   ```

2. **Node.js 版本**：
   ```bash
   node -v
   npm -v
   ```

3. **终端错误信息**：
   - 复制运行 `npm run dev` 时的完整输出

4. **浏览器控制台错误**：
   - 按 F12 打开开发者工具
   - 截图或复制 Console 标签页的错误信息

5. **运行诊断脚本**：
   ```bash
   bash diagnose.sh
   ```
   - 复制诊断脚本的输出

---

## 常见问题 FAQ

### Q1：启动后立即退出怎么办？

**A**：检查是否有错误信息
- 查看 `node_modules` 是否存在
- 尝试重新安装依赖：`rm -rf node_modules && npm install`
- 检查 package.json 是否有语法错误

### Q2：可以使用其他端口吗？

**A**：可以，修改 `vite.config.js`：
```javascript
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3001,  // 改为其他端口
    // ...
  }
})
```

### Q3：如何在不同设备上访问？

**A**：需要在配置中暴露网络访问：
```javascript
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',  // 允许外部访问
    port: 3000,
    // ...
  }
})
```
然后使用设备的 IP 地址访问，如 `http://192.168.1.100:3000`

### Q4：启动很慢怎么办？

**A**：正常情况下首次启动需要几秒钟
- Vite 需要构建依赖
- 首次访问需要编译
- 后续访问会很快

---

## 联系支持

如果以上方法都无法解决问题，请：
1. 查看 `TEST_REPORT.md` 了解已知问题
2. 查看 `QUICK_REFERENCE.md` 的常见问题部分
3. 提供详细的错误信息和系统环境

---

**最后更新**：2026-01-16
**文档版本**：v1.0

# 上传项目到 GitHub 指南

## 📋 准备工作

### 1. 确保已安装 Git

检查 Git 是否已安装：

```bash
git --version
```

如果未安装，请访问 https://git-scm.com/ 下载安装。

### 2. 配置 Git（如果第一次使用）

```bash
git config --global user.name "您的名字"
git config --global user.email "your.email@example.com"
```

---

## 🚀 上传步骤

### 步骤 1：初始化 Git 仓库

在项目目录下执行：

```bash
cd "/Users/pd/AI 工作台/过程文档/远程尽调 AI 辅助/demo"
git init
```

### 步骤 2：添加所有文件

```bash
git add .
```

### 步骤 3：创建初始提交

```bash
git commit -m "初始提交: 远程尽调 AI 辅助演示系统"
```

### 步骤 4：在 GitHub 上创建新仓库

1. 访问 https://github.com/new
2. 填写仓库信息：
   - **Repository name**: `remote-investigation-demo`（或您喜欢的名字）
   - **Description**: `网易云信远程尽调 AI 辅助演示系统`
   - **Visibility**: 选择 Public 或 Private
   - **不要**勾选 "Initialize this repository with a README"
3. 点击 "Create repository"

### 步骤 5：添加远程仓库地址

GitHub 会显示仓库地址，执行：

```bash
git remote add origin https://github.com/您的用户名/remote-investigation-demo.git
```

**注意**：将 `您的用户名` 和 `remote-investigation-demo` 替换为实际的 GitHub 用户名和仓库名。

### 步骤 6：推送到 GitHub

```bash
git branch -M main
git push -u origin main
```

如果提示输入用户名和密码：
- 用户名：您的 GitHub 用户名
- 密码：使用 Personal Access Token（不是账户密码）

---

## 🔑 GitHub Personal Access Token 设置

如果使用 HTTPS 方式推送，需要创建 Personal Access Token：

### 创建 Token 步骤：

1. 访问 https://github.com/settings/tokens
2. 点击 "Generate new token" → "Generate new token (classic)"
3. 填写信息：
   - **Note**: `上传远程尽调demo`
   - **Expiration**: 选择过期时间（如 90 days）
   - **Scopes**: 勾选 `repo`（完整仓库权限）
4. 点击 "Generate token"
5. **复制 Token**（只显示一次，请妥善保存）

推送时，密码输入框输入这个 Token 即可。

---

## 📝 完整命令序列

```bash
# 1. 进入项目目录
cd "/Users/pd/AI 工作台/过程文档/远程尽调 AI 辅助/demo"

# 2. 初始化 Git
git init

# 3. 添加所有文件
git add .

# 4. 创建提交
git commit -m "初始提交: 远程尽调 AI 辅助演示系统"

# 5. 添加远程仓库（替换为您的仓库地址）
git remote add origin https://github.com/您的用户名/仓库名.git

# 6. 推送到 GitHub
git branch -M main
git push -u origin main
```

---

## ⚠️ 注意事项

### 1. 不要提交敏感信息

`.gitignore` 文件已经配置好，会排除：
- `node_modules/` - 依赖包（客户可以自己安装）
- `.env` - 环境变量（包含 AppKey 和 Token）

### 2. 如果文件太大

如果 `node_modules` 太大导致上传失败，确保 `.gitignore` 包含 `node_modules/`。

### 3. 后续更新代码

```bash
git add .
git commit -m "更新说明"
git push
```

---

## 🔄 使用 SSH 方式（可选，更安全）

### 1. 生成 SSH 密钥

```bash
ssh-keygen -t ed25519 -C "your.email@example.com"
```

### 2. 添加 SSH 密钥到 GitHub

1. 复制公钥内容：
   ```bash
   cat ~/.ssh/id_ed25519.pub
   ```
2. 访问 https://github.com/settings/keys
3. 点击 "New SSH key"
4. 粘贴公钥内容

### 3. 使用 SSH 地址添加远程仓库

```bash
git remote add origin git@github.com:您的用户名/仓库名.git
```

---

## ✅ 验证上传成功

上传完成后，访问您的 GitHub 仓库地址：

```
https://github.com/您的用户名/remote-investigation-demo
```

应该能看到所有项目文件。

---

## 📦 后续：使用 GitHub Pages 部署（可选）

如果想让客户直接访问在线演示：

1. 在仓库设置中启用 GitHub Pages
2. 选择构建分支（通常是 `gh-pages`）
3. 客户可以通过链接访问演示

---

## 🆘 常见问题

### Q1: 提示 "remote origin already exists"

**解决**：
```bash
git remote remove origin
git remote add origin https://github.com/您的用户名/仓库名.git
```

### Q2: 推送时提示认证失败

**解决**：
- 检查是否使用了 Personal Access Token
- 确保 Token 有 `repo` 权限

### Q3: 文件太大无法上传

**解决**：
- 确保 `.gitignore` 正确配置
- 不要提交 `node_modules` 文件夹

---

**祝您上传顺利！** 🎉

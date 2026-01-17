# ERR_PROXY_CONNECTION_FAILED 代理连接失败解决方案

## 错误说明

错误信息：`POST https://nrtc.netease.im/nrtc/getChannelInfos.action net::ERR_PROXY_CONNECTION_FAILED`

这个错误表示浏览器无法通过代理服务器连接到网易云信的服务器。

## 问题原因

1. **浏览器配置了代理，但代理无法连接**
   - 代理服务器不可用
   - 代理配置错误
   - 代理需要认证但未提供

2. **系统代理设置问题**
   - 系统级别的代理配置有误
   - 代理自动配置（PAC）文件有问题

3. **网络环境限制**
   - 公司网络强制使用代理
   - 代理服务器不允许访问某些域名

## 解决方案

### 方案 1：禁用浏览器代理（如果不需要代理）

#### Chrome 浏览器

1. 打开 Chrome 设置
   - 点击右上角三个点 → 设置
   - 或者直接访问 `chrome://settings/`

2. 进入高级设置
   - 向下滚动，点击「高级」
   - 找到「系统」部分

3. 打开代理设置
   - 点击「打开您计算机的代理设置」
   - 这会打开系统代理设置

4. 禁用代理
   - macOS: 系统设置 → 网络 → 高级 → 代理 → 取消勾选所有代理选项
   - Windows: 控制面板 → Internet 选项 → 连接 → 局域网设置 → 取消勾选代理服务器

#### 或者在 Chrome 中使用命令行

```bash
# 关闭代理的 Chrome
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --no-proxy-server
```

#### Firefox 浏览器

1. 打开 Firefox 设置
   - 点击右上角三条横线 → 设置

2. 进入网络设置
   - 向下滚动到「网络设置」
   - 点击「设置...」

3. 选择连接设置
   - 选择「不使用代理服务器」
   - 点击「确定」

### 方案 2：配置正确的代理设置

如果需要使用代理，请确保：

1. **代理服务器正常运行**
   ```bash
   # 测试代理服务器是否可达
   curl -x http://proxy.example.com:8080 https://www.baidu.com
   ```

2. **浏览器代理配置正确**
   - 确认代理地址和端口正确
   - 如果需要认证，提供正确的用户名和密码

3. **代理允许访问网易云信域名**
   确保代理允许访问以下域名：
   - `*.netease.im`
   - `*.yunxin.163.com`
   - `*.yunxinvcloud.com`
   - `*.live.126.net`

### 方案 3：使用系统环境变量（开发环境）

在开发环境中，可以临时禁用代理：

#### macOS/Linux

```bash
# 临时禁用代理启动开发服务器
export NO_PROXY=*
export http_proxy=
export https_proxy=
npm run dev
```

或者创建一个启动脚本：

```bash
#!/bin/bash
export NO_PROXY=*
export http_proxy=
export https_proxy=
npm run dev
```

#### Windows (PowerShell)

```powershell
$env:NO_PROXY="*"
$env:http_proxy=""
$env:https_proxy=""
npm run dev
```

### 方案 4：检查系统代理配置

#### macOS

1. 打开「系统设置」→「网络」
2. 选择当前连接的网络（Wi-Fi 或以太网）
3. 点击「详细信息...」
4. 选择「代理」标签
5. 检查代理设置：
   - 如果没有使用代理，确保所有选项都未勾选
   - 如果使用代理，确保代理服务器地址和端口正确

#### Windows

1. 打开「设置」→「网络和 Internet」→「代理」
2. 检查「手动代理设置」：
   - 如果不需要代理，确保「使用代理服务器」是关闭的
   - 如果需要代理，确保地址和端口正确

### 方案 5：使用 VPN 或切换网络

如果代理是必需的，但当前代理无法正常工作：

1. **切换到手机热点**
   - 断开当前 Wi-Fi
   - 连接到手机热点（通常不需要代理）

2. **使用 VPN**
   - 如果公司网络要求使用 VPN，确保 VPN 连接正常

3. **更换网络环境**
   - 尝试在不需要代理的网络环境下测试

### 方案 6：配置代理例外（如果必须使用代理）

如果必须使用代理，但代理限制访问某些域名，可以：

1. **配置代理例外列表**
   - 在浏览器代理设置中添加例外：
     - `*.netease.im`
     - `*.yunxin.163.com`
     - `*.yunxinvcloud.com`
     - `*.live.126.net`

2. **使用 PAC 文件**
   ```javascript
   function FindProxyForURL(url, host) {
       if (dnsDomainIs(host, ".netease.im") ||
           dnsDomainIs(host, ".yunxin.163.com") ||
           dnsDomainIs(host, ".yunxinvcloud.com") ||
           dnsDomainIs(host, ".live.126.net")) {
           return "DIRECT";
       }
       return "PROXY proxy.example.com:8080";
   }
   ```

## 快速诊断步骤

1. ✅ **检查浏览器控制台 Network 标签**
   - 查看失败的请求
   - 确认错误是否为 `ERR_PROXY_CONNECTION_FAILED`

2. ✅ **测试代理连接**
   ```bash
   # 测试代理是否可用
   curl -x http://your-proxy:port https://www.baidu.com
   ```

3. ✅ **检查系统代理设置**
   - macOS: 系统设置 → 网络 → 代理
   - Windows: 设置 → 网络和 Internet → 代理

4. ✅ **尝试禁用代理**
   - 如果不需要代理，临时禁用以验证问题

5. ✅ **切换网络测试**
   - 使用手机热点或其他不需要代理的网络

## 常见问题

### Q1: 如何知道浏览器是否使用代理？

A: 在 Chrome 中：
1. 打开开发者工具 (F12)
2. 进入 Network 标签
3. 查看请求，如果使用代理，会显示代理相关信息

或者访问：`chrome://net-internals/#proxy`

### Q2: 公司网络强制使用代理怎么办？

A: 如果公司网络强制使用代理，需要：
1. 联系 IT 部门配置代理例外
2. 或使用 VPN 连接到其他网络
3. 或在不需要代理的网络环境下测试

### Q3: 本地开发需要代理吗？

A: 通常不需要。本地开发可以直接访问互联网，不需要代理。如果遇到代理问题，建议禁用代理。

## 相关链接

- [Chrome 代理设置](chrome://settings/)
- [Firefox 网络设置](about:preferences#general)
- [网易云信文档](https://doc.yunxin.163.com/)


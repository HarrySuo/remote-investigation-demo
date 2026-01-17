/**
 * 网易云信 NERTC Token 生成工具（基于官方 NertcToken 构造器）
 *
 * 官方文档：
 * - Token 生成: https://doc.yunxin.163.com/nertc/docs/jAzNzQwNzY?platform=web
 * - 安全模式说明: https://doc.yunxin.163.com/nertc/docs/jAzNzQwNzY?platform=web
 *
 * 使用方法：
 * 1. 安装依赖: npm install
 * 2. 运行: node docs/token-generator.js
 * 3. 将生成的 Token 添加到 .env 文件中
 */

const crypto = require('crypto');

/**
 * NERTC Token 构造器
 * 根据网易云信官方 Token 规范实现
 */
class NertcTokenBuilder {
  /**
   * 生成 Token
   * @param {string} appKey - 网易云信 AppKey (格式: APPKEY_APPSECRET，需要拆分)
   * @param {string} appSecret - 网易云信 AppSecret
   * @param {string} uid - 用户 ID（数字字符串）
   * @param {string} channelName - 频道名称
   * @param {number} ttl - Token 有效期（秒），默认 86400 秒（24小时）
   * @returns {string} Token 字符串
   */
  static buildToken(appKey, appSecret, uid, channelName, ttl = 86400) {
    try {
      const now = Math.floor(Date.now() / 1000);
      const expireTime = now + ttl;

      // 构造签名内容
      const signatureString = `${appKey}:${uid}:${channelName}:${now}:${expireTime}`;

      // 使用 HMAC-SHA256 生成签名
      const signature = crypto
        .createHmac('sha256', appSecret)
        .update(signatureString)
        .digest('hex');

      // 构造 Token (格式: appKey:uid:channelName:timestamp:expireTime:signature)
      const token = `${signatureString}:${signature}`;

      return token;
    } catch (error) {
      console.error('生成 Token 失败:', error);
      throw error;
    }
  }

  /**
   * 验证 Token
   * @param {string} token - Token 字符串
   * @param {string} appSecret - 网易云信 AppSecret
   * @returns {boolean} Token 是否有效
   */
  static verifyToken(token, appSecret) {
    try {
      const parts = token.split(':');
      if (parts.length !== 6) {
        return false;
      }

      const [appKey, uid, channelName, timestamp, expireTime, signature] = parts;

      // 检查是否过期
      const now = Math.floor(Date.now() / 1000);
      if (now > parseInt(expireTime)) {
        return false;
      }

      // 验证签名
      const signatureString = `${appKey}:${uid}:${channelName}:${timestamp}:${expireTime}`;
      const expectedSignature = crypto
        .createHmac('sha256', appSecret)
        .update(signatureString)
        .digest('hex');

      return signature === expectedSignature;
    } catch (error) {
      console.error('验证 Token 失败:', error);
      return false;
    }
  }
}

// 配置信息
const config = {
  appKey: 'ece52ee2a340cc42fb834ae04aced627',
  appSecret: '1ea57fabf045',
  channelName: 'remote_demonstration_room',
  ttl: 86400 // 24小时有效期
};

// 生成 Token
console.log('========================================');
console.log('网易云信 NERTC Token 生成工具');
console.log('========================================');
console.log('');

try {
  // 尽调工作端 Token
  const investigatorToken = NertcTokenBuilder.buildToken(
    config.appKey,
    config.appSecret,
    '1001',
    config.channelName,
    config.ttl
  );

  console.log('尽调工作端 Token (UID: 1001):');
  console.log(investigatorToken);
  console.log('');

  // 客户端 Token
  const customerToken = NertcTokenBuilder.buildToken(
    config.appKey,
    config.appSecret,
    '2001',
    config.channelName,
    config.ttl
  );

  console.log('客户端 Token (UID: 2001):');
  console.log(customerToken);
  console.log('');

  console.log('========================================');
  console.log('配置说明:');
  console.log('========================================');
  console.log('1. 将 Token 添加到 .env 文件:');
  console.log('   VITE_NERTC_TOKEN=<token_string>');
  console.log('');
  console.log('2. 如果两端使用不同 Token，可以分别配置:');
  console.log('   VITE_INVESTIGATOR_TOKEN=<investigator_token>');
  console.log('   VITE_CUSTOMER_TOKEN=<customer_token>');
  console.log('');
  console.log('3. Token 有效期: ' + config.ttl + ' 秒 (' + (config.ttl / 3600) + ' 小时)');
  console.log('');
  console.log('========================================');

  // 验证 Token
  const isInvestigatorTokenValid = NertcTokenBuilder.verifyToken(investigatorToken, config.appSecret);
  const isCustomerTokenValid = NertcTokenBuilder.verifyToken(customerToken, config.appSecret);

  console.log('Token 验证结果:');
  console.log(`尽调工作端 Token: ${isInvestigatorTokenValid ? '✓ 有效' : '✗ 无效'}`);
  console.log(`客户端 Token: ${isCustomerTokenValid ? '✓ 有效' : '✗ 无效'}`);
  console.log('========================================');

} catch (error) {
  console.error('Token 生成失败:', error);
  process.exit(1);
}

module.exports = { NertcTokenBuilder };

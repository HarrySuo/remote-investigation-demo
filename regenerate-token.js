/**
 * 快速重新生成 Token 的脚本
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// 配置信息
const config = {
  appKey: 'ece52ee2a340cc42fb834ae04aced627',
  appSecret: '1ea57fabf045',
  channelName: 'remote_demonstration_room',
  ttl: 86400 // 24小时有效期
};

function generateToken(appKey, appSecret, uid, channelName, ttl) {
  const now = Math.floor(Date.now() / 1000);
  const expireTime = now + ttl;
  const signatureString = `${appKey}:${uid}:${channelName}:${now}:${expireTime}`;
  const signature = crypto
    .createHmac('sha256', appSecret)
    .update(signatureString)
    .digest('hex');
  return `${signatureString}:${signature}`;
}

// 生成 Token
const investigatorToken = generateToken(
  config.appKey,
  config.appSecret,
  '1001',
  config.channelName,
  config.ttl
);

const customerToken = generateToken(
  config.appKey,
  config.appSecret,
  '2001',
  config.channelName,
  config.ttl
);

console.log('========================================');
console.log('Token 生成成功');
console.log('========================================');
console.log('尽调工作端 Token:');
console.log(investigatorToken);
console.log('');
console.log('客户端 Token:');
console.log(customerToken);
console.log('');
console.log('========================================');
console.log('现在正在更新 .env 文件...');
console.log('========================================');

// 读取 .env 文件
const envPath = path.join(__dirname, '.env');
let envContent = fs.readFileSync(envPath, 'utf8');

// 更新 Token
envContent = envContent.replace(
  /VITE_INVESTIGATOR_TOKEN=.*/,
  `VITE_INVESTIGATOR_TOKEN=${investigatorToken}`
);

envContent = envContent.replace(
  /VITE_CUSTOMER_TOKEN=.*/,
  `VITE_CUSTOMER_TOKEN=${customerToken}`
);

// 写回 .env 文件
fs.writeFileSync(envPath, envContent, 'utf8');

console.log('✓ .env 文件已更新');
console.log('');
console.log('========================================');
console.log('请重启开发服务器以应用新的 Token');
console.log('========================================');

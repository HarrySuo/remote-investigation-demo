/**
 * 简单的 Token 生成工具（临时使用）
 * 注意：生产环境中应该在服务器端生成 Token
 */

function generateSimpleToken(appKey, uid) {
  const timestamp = Math.floor(Date.now() / 1000) + 86400 // 24小时有效期
  return `${appKey}:${uid}:${timestamp}:${appKey.substring(0, 32)}`
}

const appKey = 'ece52ee2a340cc42fb834ae04aced627'

// 生成两个用户的 Token
console.log('尽调工作端 Token (UID: 1001):')
console.log(generateSimpleToken(appKey, '1001'))
console.log('')
console.log('客户端 Token (UID: 2001):')
console.log(generateSimpleToken(appKey, '2001'))

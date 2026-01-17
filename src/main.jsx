import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ConfigProvider, message } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import RoleSelectionPage from './components/RoleSelectionPage'
import App from './App'
import CustomerView from './components/CustomerView'
import './index.css'

/**
 * 双端路由配置
 * 支持三种角色访问：
 * 1. 首页角色选择: / - 角色选择页面
 * 2. 尽调工作端（银行侧）: /bank 或 /investigator - 银行尽调工作端
 * 3. 客户端（企业侧）: /customer - 企业客户端
 */

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ConfigProvider locale={zhCN}>
        <Routes>
          {/* 首页 - 角色选择 */}
          <Route path="/" element={<RoleSelectionPage onRoleSelect={(role) => {
            if (role === 'investigator') {
              window.location.href = '/bank'
            } else if (role === 'customer') {
              window.location.href = '/customer'
            }
          }} />} />
          
          {/* 银行端路由 */}
          <Route path="/bank" element={<App />} />
          <Route path="/investigator" element={<App />} />
          
          {/* 客户端路由 */}
          <Route path="/customer" element={<CustomerView onExit={() => {
            message.success('已退出客户端')
            window.location.href = '/'
          }} />} />
          
          {/* 默认重定向到首页 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ConfigProvider>
    </BrowserRouter>
  </React.StrictMode>
)

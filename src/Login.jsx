import { useState, useRef } from 'react'
import {
  login as loginApi,
  sendVerifyCode,
  COUNTRY_TO_REGION,
  LOGIN_TYPE_PASSWORD,
  LOGIN_TYPE_SMS,
  SCENE_LOGIN,
} from './api.js'
import './Login.css'

function Login({ onLogin }) {
  const countryCodes = [
    { code: '+86', name: '中国大陆' },
    { code: '+852', name: '中国香港' },
    { code: '+853', name: '中国澳门' },
    { code: '+886', name: '中国台湾' },
    { code: '+1', name: '美国' },
    { code: '+81', name: '日本' },
    { code: '+82', name: '韩国' },
    { code: '+65', name: '新加坡' },
    { code: '+60', name: '马来西亚' },
    { code: '+63', name: '菲律宾' },
    { code: '+66', name: '泰国' },
    { code: '+91', name: '印度' },
    { code: '+44', name: '英国' },
    { code: '+33', name: '法国' },
    { code: '+49', name: '德国' },
  ]

  const [mode, setMode] = useState('sms')
  const [countryCode, setCountryCode] = useState('+86')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const timerRef = useRef(null)

  const startCountdown = () => {
    setCountdown(60)
    timerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current)
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  const handleSendCode = async () => {
    setError('')

    if (!phone) {
      setError('请输入手机号')
      return
    }

    try {
      await sendVerifyCode({
        regionCode: COUNTRY_TO_REGION[countryCode],
        phone: `${countryCode}${phone}`,
        scene: SCENE_LOGIN,
      })
      startCountdown()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!phone) {
      setError('请输入手机号')
      return
    }

    const fullPhone = `${countryCode}${phone}`
    const regionCode = COUNTRY_TO_REGION[countryCode]

    setLoading(true)

    try {
      const result = await loginApi({
        loginType: mode === 'password' ? LOGIN_TYPE_PASSWORD : LOGIN_TYPE_SMS,
        regionCode,
        phone: fullPhone,
        password: mode === 'password' ? password : undefined,
        verifyCode: mode === 'sms' ? code : undefined,
      })

      onLogin(result.token)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const switchMode = (newMode) => {
    setMode(newMode)
    setError('')
    setPassword('')
    setCode('')
  }

  return (
    <div className="login-page">

      <div className="tom">
        <div className="tom-body">
          <svg viewBox="0 0 120 130" width="120" height="130">
          <ellipse cx="35" cy="55" rx="12" ry="14" fill="#5b7a9a" />
          <ellipse cx="85" cy="55" rx="12" ry="14" fill="#5b7a9a" />
          <polygon points="28,50 15,30 38,48" fill="#5b7a9a" />
          <polygon points="92,50 105,30 82,48" fill="#5b7a9a" />
          <ellipse cx="60" cy="65" rx="42" ry="38" fill="#6b8eae" />
          <polygon points="32,40 25,18 38,40" fill="#5b7a9a" />
          <polygon points="88,40 95,18 82,40" fill="#5b7a9a" />
          <ellipse cx="45" cy="58" rx="9" ry="11" fill="white" />
          <ellipse cx="75" cy="58" rx="9" ry="11" fill="white" />
          <circle cx="47" cy="60" r="5" fill="#222" />
          <circle cx="77" cy="60" r="5" fill="#222" />
          <circle cx="49" cy="57" r="1.5" fill="white" />
          <circle cx="79" cy="57" r="1.5" fill="white" />
          <ellipse cx="60" cy="72" rx="5" ry="3.5" fill="#f4a0a0" />
          <path d="M52 74 Q60 78 68 74" stroke="#555" strokeWidth="1.5" fill="none" />
          <line x1="30" y1="65" x2="15" y2="62" stroke="#666" strokeWidth="1.2" />
          <line x1="30" y1="68" x2="15" y2="70" stroke="#666" strokeWidth="1.2" />
          <line x1="90" y1="65" x2="105" y2="62" stroke="#666" strokeWidth="1.2" />
          <line x1="90" y1="68" x2="105" y2="70" stroke="#666" strokeWidth="1.2" />
          <ellipse cx="17" cy="98" rx="14" ry="10" fill="#6b8eae" />
          <ellipse cx="14" cy="94" rx="4" ry="3.5" fill="#5b7a9a" />
          <ellipse cx="20" cy="93" rx="4" ry="3.5" fill="#5b7a9a" />
          <ellipse cx="12" cy="102" rx="3.5" ry="3" fill="#5b7a9a" />
        </svg>
        </div>
      </div>

      <div className="jerry">
        <div className="jerry-body">
          <svg viewBox="0 0 100 110" width="100" height="110">
          <path d="M75 10 Q85 2 80 20 Q78 30 65 50" stroke="#c4956a" strokeWidth="2" fill="none" strokeLinecap="round" />
          <circle cx="42" cy="20" r="16" fill="#d4a574" />
          <circle cx="70" cy="20" r="16" fill="#d4a574" />
          <circle cx="42" cy="20" r="11" fill="#f0c8a0" />
          <circle cx="70" cy="20" r="11" fill="#f0c8a0" />
          <ellipse cx="56" cy="55" rx="30" ry="26" fill="#c4956a" />
          <ellipse cx="56" cy="70" rx="14" ry="10" fill="#f0dcc8" />
          <circle cx="47" cy="52" r="4" fill="#222" />
          <circle cx="65" cy="52" r="4" fill="#222" />
          <circle cx="48" cy="50" r="1.2" fill="white" />
          <circle cx="66" cy="50" r="1.2" fill="white" />
          <circle cx="56" cy="60" r="3.5" fill="#333" />
          <line x1="40" y1="62" x2="22" y2="60" stroke="#999" strokeWidth="0.8" />
          <line x1="40" y1="64" x2="22" y2="66" stroke="#999" strokeWidth="0.8" />
          <line x1="72" y1="62" x2="90" y2="60" stroke="#999" strokeWidth="0.8" />
          <line x1="72" y1="64" x2="90" y2="66" stroke="#999" strokeWidth="0.8" />
          <ellipse cx="56" cy="83" rx="7" ry="4" fill="#e8a0a0" />
        </svg>
        </div>
      </div>

      <div className="cheese cheese-1">
        <svg viewBox="0 0 30 30" width="30" height="30">
          <polygon points="2,28 2,12 15,2 28,12 28,28" fill="#f9d857" />
          <circle cx="10" cy="18" r="3" fill="#e8c440" />
          <circle cx="22" cy="14" r="2" fill="#e8c440" />
          <circle cx="16" cy="24" r="2.5" fill="#e8c440" />
        </svg>
      </div>

      <div className="cheese cheese-2">
        <svg viewBox="0 0 24 24" width="24" height="24">
          <polygon points="2,22 2,10 12,2 22,10 22,22" fill="#f9d857" />
          <circle cx="9" cy="14" r="2" fill="#e8c440" />
          <circle cx="17" cy="17" r="1.5" fill="#e8c440" />
        </svg>
      </div>

      <div className="cheese cheese-3">
        <svg viewBox="0 0 20 20" width="20" height="20">
          <polygon points="1,18 1,8 10,1 19,8 19,18" fill="#f9d857" />
          <circle cx="8" cy="12" r="1.8" fill="#e8c440" />
          <circle cx="15" cy="14" r="1.2" fill="#e8c440" />
        </svg>
      </div>

      <div className="paw-prints">
        <span className="paw p1">🐾</span>
        <span className="paw p2">🐾</span>
        <span className="paw p3">🐾</span>
      </div>

      <form className="login-form" onSubmit={handleSubmit}>
        <h1>登录</h1>

        <div className="tabs">
          <button
            type="button"
            className={`tab ${mode === 'sms' ? 'active' : ''}`}
            onClick={() => switchMode('sms')}
          >
            验证码登录
          </button>
          <button
            type="button"
            className={`tab ${mode === 'password' ? 'active' : ''}`}
            onClick={() => switchMode('password')}
          >
            密码登录
          </button>
        </div>

        <div className="field">
          <label htmlFor="phone">手机号</label>
          <div className="phone-row">
            <select
              className="country-select"
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
            >
              {countryCodes.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.code} {item.name}
                </option>
              ))}
            </select>
            <input
              id="phone"
              type="tel"
              maxLength={11}
              placeholder="请输入手机号"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
            />
          </div>
        </div>

        {mode === 'password' ? (
          <div className="field">
            <label htmlFor="password">密码</label>
            <input
              id="password"
              type="password"
              placeholder="请输入密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        ) : (
          <div className="field">
            <label htmlFor="code">验证码</label>
            <div className="code-row">
              <input
                id="code"
                type="text"
                maxLength={6}
                placeholder="请输入验证码"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              />
              <button
                type="button"
                className="send-code-btn"
                disabled={countdown > 0}
                onClick={handleSendCode}
              >
                {countdown > 0 ? `${countdown}s 后重发` : '发送验证码'}
              </button>
            </div>
          </div>
        )}

        {error && <p className="error">{error}</p>}

        <button type="submit" className="login-btn" disabled={loading}>
          {loading ? '登录中...' : '登 录'}
        </button>
      </form>
    </div>
  )
}

export default Login

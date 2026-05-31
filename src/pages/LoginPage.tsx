// src/pages/LoginPage.tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'

export default function LoginPage() {
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode]     = useState<'login' | 'register'>('login')
  const [email, setEmail]   = useState('')
  const [pw, setPw]         = useState('')
  const [name, setName]     = useState('')
  const [err, setErr]       = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    setErr(''); setLoading(true)
    try {
      if (mode === 'login') {
        await login(email, pw)
        navigate('/')
      } else {
        if (!name.trim()) { setErr('이름을 입력하세요'); setLoading(false); return }
        await register(email, pw, name)
        navigate('/')
      }
    } catch (e: any) {
      const msg = e.code === 'auth/wrong-password' ? '비밀번호가 틀렸습니다'
        : e.code === 'auth/user-not-found' ? '존재하지 않는 계정입니다'
        : e.code === 'auth/email-already-in-use' ? '이미 사용 중인 이메일입니다'
        : e.message
      setErr(msg)
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm w-full max-w-sm p-8">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white text-lg">🏗</div>
          <div>
            <div className="text-sm font-semibold text-gray-800">현장 공정 관리 시스템</div>
            <div className="text-xs text-gray-400">스마트 아파트 현장</div>
          </div>
        </div>

        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg mb-6">
          {(['login','register'] as const).map(m => (
            <button key={m} onClick={() => setMode(m)}
              className={`flex-1 text-xs py-1.5 rounded-md font-medium transition-colors
                ${mode === m ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500'}`}>
              {m === 'login' ? '로그인' : '회원가입'}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {mode === 'register' && (
            <input value={name} onChange={e => setName(e.target.value)}
              placeholder="이름"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100" />
          )}
          <input value={email} onChange={e => setEmail(e.target.value)}
            placeholder="이메일" type="email"
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100" />
          <input value={pw} onChange={e => setPw(e.target.value)}
            placeholder="비밀번호" type="password"
            onKeyDown={e => e.key === 'Enter' && submit()}
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100" />
        </div>

        {err && <p className="text-xs text-red-600 mt-2">{err}</p>}

        <button onClick={submit} disabled={loading}
          className="w-full mt-4 bg-blue-600 text-white text-sm font-medium py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
          {loading ? '처리 중...' : mode === 'login' ? '로그인' : '가입하기'}
        </button>

        <p className="text-xs text-gray-400 text-center mt-4">
          가입 후 관리자가 권한을 부여합니다
        </p>
      </div>
    </div>
  )
}

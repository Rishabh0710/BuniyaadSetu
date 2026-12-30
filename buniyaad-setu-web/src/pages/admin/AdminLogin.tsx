import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function AdminLogin() {
  const { i18n } = useTranslation()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (!username || !password) {
      setError(i18n.language === 'hi' ? 'सभी फील्ड भरें' : 'Fill all fields')
      return
    }

    setLoading(true)
    setError('')
    
    // Simulate API call
    setTimeout(() => {
      if (username === 'admin' && password === 'admin123') {
        localStorage.setItem('adminToken', 'super-secret-token')
        navigate('/admin/dashboard')
      } else {
        setError('Invalid admin credentials')
      }
      setLoading(false)
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-mesh-gradient flex items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative floating shapes */}
      <div className="absolute top-20 left-20 w-64 h-64 bg-red-400/30 rounded-full blur-3xl animate-float opacity-50"></div>
      
      <div className="glass-card max-w-md w-full p-10 animate-slide-up relative z-10">
        <div className="text-center mb-8">
          <div className="inline-block p-4 bg-red-100 rounded-full mb-4">
            <span className="text-4xl">🛡️</span>
          </div>
          <h1 className="text-3xl font-black text-gray-900 mb-2">Admin Portal</h1>
          <p className="text-gray-500 font-medium">Restricted Access Only</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 font-semibold text-sm animate-fade-in shadow-sm">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-sm font-bold text-gray-700 uppercase tracking-wide">
              Username
            </label>
            <input
              type="text"
              placeholder="admin"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-5 py-4 bg-white/80 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:ring-4 focus:ring-red-500/20 focus:outline-none transition-all font-semibold text-lg text-gray-900 shadow-sm"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-bold text-gray-700 uppercase tracking-wide">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-4 bg-white/80 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:ring-4 focus:ring-red-500/20 focus:outline-none transition-all font-semibold text-lg text-gray-900 shadow-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 mt-8 bg-red-600 text-white font-bold text-lg rounded-xl hover:bg-red-700 disabled:opacity-70 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-red-500/30"
          >
            {loading ? 'Authenticating...' : 'Secure Login →'}
          </button>
        </form>
      </div>
    </div>
  )
}

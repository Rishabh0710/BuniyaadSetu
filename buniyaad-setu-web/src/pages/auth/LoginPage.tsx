import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { authApi } from '../../services/api'
import { loginThunk, registerThunk, clearError } from '../../store/authSlice'
import type { AppDispatch, RootState } from '../../store/index'

export default function LoginPage() {
  const { i18n } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const role = location.state?.role || 'homeowner' // 'homeowner' or 'contractor'
  const workerType = location.state?.workerType as string | undefined // 'contractor' | 'labour' | 'agency'

  const dispatch = useDispatch<AppDispatch>()
  const { loading, error } = useSelector((state: RootState) => state.auth)

  const [isLogin, setIsLogin] = useState(true) // Toggle between Login and Signup
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('') // Only for signup
  const [password, setPassword] = useState('')
  const [localError, setLocalError] = useState('')

  // Forgot password flow
  const [forgotMode, setForgotMode] = useState(false)
  const [forgotStep, setForgotStep] = useState<1 | 2>(1)
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [devOtp, setDevOtp] = useState('')
  const [forgotLoading, setForgotLoading] = useState(false)
  const [forgotMsg, setForgotMsg] = useState('')

  const resetForgot = () => {
    setForgotMode(false); setForgotStep(1); setOtp(''); setNewPassword('')
    setDevOtp(''); setForgotMsg(''); setLocalError('')
  }

  const handleForgotSendOtp = async () => {
    setLocalError(''); setForgotMsg('')
    if (phone.length !== 10) {
      setLocalError(i18n.language === 'hi' ? '10 अंकों का नंबर दर्ज करें' : 'Enter 10-digit number')
      return
    }
    setForgotLoading(true)
    try {
      const res = await authApi.forgotPassword(phone)
      if (res.success) {
        setDevOtp(res.devOtp ?? '')
        setForgotStep(2)
        setForgotMsg(res.message)
      } else {
        setLocalError(res.message)
      }
    } catch {
      setLocalError(i18n.language === 'hi' ? 'सर्वर से कनेक्ट नहीं हो पाया' : 'Could not reach server')
    } finally {
      setForgotLoading(false)
    }
  }

  const handleResetPassword = async () => {
    setLocalError(''); setForgotMsg('')
    if (!otp || !newPassword) {
      setLocalError(i18n.language === 'hi' ? 'OTP और नया पासवर्ड भरें' : 'Enter OTP and new password')
      return
    }
    if (newPassword.length < 4) {
      setLocalError(i18n.language === 'hi' ? 'पासवर्ड कम से कम 4 अंक का हो' : 'Password must be at least 4 chars')
      return
    }
    setForgotLoading(true)
    try {
      const res = await authApi.resetPassword(phone, otp, newPassword)
      if (res.success) {
        setForgotMsg(res.message)
        setTimeout(() => { resetForgot(); setIsLogin(true) }, 1500)
      } else {
        setLocalError(res.message)
      }
    } catch {
      setLocalError(i18n.language === 'hi' ? 'सर्वर से कनेक्ट नहीं हो पाया' : 'Could not reach server')
    } finally {
      setForgotLoading(false)
    }
  }

  const handleSubmit = async () => {
    setLocalError('')
    dispatch(clearError())

    if (!phone || !password || (!isLogin && !name)) {
      setLocalError(i18n.language === 'hi' ? 'सभी फील्ड भरें' : 'Fill all fields')
      return
    }
    if (phone.length !== 10) {
      setLocalError(i18n.language === 'hi' ? '10 अंकों का नंबर दर्ज करें' : 'Enter 10-digit number')
      return
    }

    if (isLogin) {
      const result = await dispatch(loginThunk({ email: phone, password }))
      if (loginThunk.fulfilled.match(result)) {
        const userType = result.payload.user?.userType
        if (userType === 'Contractor') {
          navigate('/contractor/dashboard')
        } else {
          navigate('/homeowner/dashboard')
        }
      }
    } else {
      const result = await dispatch(registerThunk({
        fullName: name,
        email: '',
        phoneNumber: phone,
        password,
        userType: role === 'contractor' ? 'Contractor' : 'Homeowner',
      }))
      if (registerThunk.fulfilled.match(result)) {
        if (workerType) localStorage.setItem('workerType', workerType)
        const userType = result.payload.user?.userType
        if (userType === 'Contractor') {
          navigate('/contractor/dashboard')
        } else {
          navigate('/homeowner/dashboard')
        }
      }
    }
  }

  const displayError = localError || error || ''

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden animate-slide-up">
        
        {/* Header */}
        <div className={`p-8 text-white ${role === 'contractor' ? 'bg-[#25D366]' : 'bg-blue-600'}`}>
          <button
            onClick={() => navigate('/')}
            className="text-white/80 hover:text-white font-bold flex items-center gap-2 mb-6 transition-colors"
          >
            ← {i18n.language === 'hi' ? 'वापस' : 'Back'}
          </button>
          <div className="flex items-center gap-4">
            <span className="text-5xl bg-white/20 p-4 rounded-2xl">
              {role === 'contractor' ? '👷‍♂️' : '🏡'}
            </span>
            <div>
              <h1 className="text-3xl font-black mb-1">
                {isLogin 
                  ? (i18n.language === 'hi' ? 'लॉगिन करें' : 'Login') 
                  : (i18n.language === 'hi' ? 'नया खाता बनाएं' : 'Sign Up')}
              </h1>
              <p className="text-white/90 font-medium text-lg">
                {forgotMode
                  ? (i18n.language === 'hi' ? 'पासवर्ड रीसेट' : 'Reset Password')
                  : role === 'contractor'
                  ? (i18n.language === 'hi' ? 'ठेकेदार पोर्टल' : 'Contractor Portal')
                  : (i18n.language === 'hi' ? 'मालिक पोर्टल' : 'Homeowner Portal')}
              </p>
            </div>
          </div>
        </div>

        <div className="p-8">
          
          {/* Demo Info Box */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6 text-sm text-yellow-800 font-bold">
            {i18n.language === 'hi' 
              ? 'डेमो के लिए कोई भी 10 अंकों का नंबर और पासवर्ड डालें।' 
              : 'For demo, enter any 10-digit number and password.'}
          </div>

          {displayError && (
            <div className="mb-6 p-4 bg-red-100 border-l-4 border-red-500 text-red-700 font-bold rounded">
              ⚠️ {displayError}
            </div>
          )}

          {forgotMsg && (
            <div className="mb-6 p-4 bg-green-100 border-l-4 border-green-500 text-green-700 font-bold rounded">
              ✅ {forgotMsg}
            </div>
          )}

          {/* ─── Forgot Password flow ─── */}
          {forgotMode ? (
            <div className="space-y-5">
              {forgotStep === 1 ? (
                <>
                  <p className="text-gray-600 font-semibold">
                    {i18n.language === 'hi'
                      ? 'अपने 10 अंकों के फोन नंबर पर OTP भेजेंगे'
                      : 'We will send an OTP to your 10-digit phone number'}
                  </p>
                  <div className="space-y-2">
                    <label className="block text-gray-700 font-bold">
                      {i18n.language === 'hi' ? 'फोन नंबर' : 'Phone Number'}
                    </label>
                    <div className="flex gap-2">
                      <div className="w-20 bg-gray-100 border-2 border-gray-200 rounded-2xl flex items-center justify-center font-bold text-gray-600 text-lg">
                        +91
                      </div>
                      <input
                        type="tel"
                        maxLength={10}
                        placeholder="9876543210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                        className="flex-1 p-4 bg-gray-50 border-2 border-gray-200 rounded-2xl text-lg font-bold focus:border-blue-500 focus:outline-none tracking-widest transition-colors"
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleForgotSendOtp}
                    disabled={forgotLoading}
                    className="w-full py-5 bg-blue-600 hover:bg-blue-700 text-white text-xl font-black rounded-2xl transition-all shadow-lg disabled:opacity-50"
                  >
                    {forgotLoading
                      ? (i18n.language === 'hi' ? 'भेज रहे हैं...' : 'Sending...')
                      : (i18n.language === 'hi' ? 'OTP भेजें →' : 'Send OTP →')}
                  </button>
                </>
              ) : (
                <>
                  <p className="text-gray-600 font-semibold">
                    {i18n.language === 'hi'
                      ? `OTP ${phone} पर भेजा गया`
                      : `OTP sent to ${phone}`}
                  </p>
                  {devOtp && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-sm text-yellow-800 font-bold">
                      🧪 Demo OTP: <span className="text-lg tracking-widest">{devOtp}</span>
                    </div>
                  )}
                  <div className="space-y-2">
                    <label className="block text-gray-700 font-bold">
                      {i18n.language === 'hi' ? 'OTP' : 'OTP'}
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="••••••"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      className="w-full p-4 bg-gray-50 border-2 border-gray-200 rounded-2xl text-2xl font-black text-center tracking-[0.5em] focus:border-blue-500 focus:outline-none transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-gray-700 font-bold">
                      {i18n.language === 'hi' ? 'नया पासवर्ड' : 'New Password'}
                    </label>
                    <input
                      type="password"
                      placeholder="••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full p-4 bg-gray-50 border-2 border-gray-200 rounded-2xl text-lg font-bold focus:border-blue-500 focus:outline-none transition-colors tracking-widest"
                    />
                  </div>
                  <button
                    onClick={handleResetPassword}
                    disabled={forgotLoading}
                    className="w-full py-5 bg-green-600 hover:bg-green-700 text-white text-xl font-black rounded-2xl transition-all shadow-lg disabled:opacity-50"
                  >
                    {forgotLoading
                      ? (i18n.language === 'hi' ? 'सेट कर रहे हैं...' : 'Updating...')
                      : (i18n.language === 'hi' ? 'पासवर्ड बदलें ✓' : 'Reset Password ✓')}
                  </button>
                  <button
                    onClick={() => setForgotStep(1)}
                    className="w-full py-2 text-gray-500 font-bold hover:text-gray-900"
                  >
                    ← {i18n.language === 'hi' ? 'OTP फिर से भेजें' : 'Resend OTP'}
                  </button>
                </>
              )}
              <button
                onClick={resetForgot}
                className="w-full py-2 text-blue-600 font-bold hover:text-blue-800"
              >
                {i18n.language === 'hi' ? '← लॉगिन पर वापस' : '← Back to Login'}
              </button>
            </div>
          ) : (
          <>
          <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-5">
            
            {!isLogin && (
              <div className="space-y-2">
                <label className="block text-gray-700 font-bold">
                  {i18n.language === 'hi' ? 'आपका नाम' : 'Your Name'}
                </label>
                <input
                  type="text"
                  placeholder={i18n.language === 'hi' ? 'उदा. राजेश कुमार' : 'e.g. Rajesh Kumar'}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-4 bg-gray-50 border-2 border-gray-200 rounded-2xl text-lg font-bold focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-gray-700 font-bold">
                {i18n.language === 'hi' ? 'फोन नंबर' : 'Phone Number'}
              </label>
              <div className="flex gap-2">
                <div className="w-20 bg-gray-100 border-2 border-gray-200 rounded-2xl flex items-center justify-center font-bold text-gray-600 text-lg">
                  +91
                </div>
                <input
                  type="tel"
                  maxLength={10}
                  placeholder="9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  className="flex-1 p-4 bg-gray-50 border-2 border-gray-200 rounded-2xl text-lg font-bold focus:border-blue-500 focus:outline-none tracking-widest transition-colors"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-gray-700 font-bold">
                {i18n.language === 'hi' ? 'पासवर्ड (Pin)' : 'Password (Pin)'}
              </label>
              <input
                type="password"
                placeholder="••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-4 bg-gray-50 border-2 border-gray-200 rounded-2xl text-lg font-bold focus:border-blue-500 focus:outline-none transition-colors tracking-widest"
              />
            </div>

            {isLogin && (
              <div className="text-right -mt-2">
                <button
                  type="button"
                  onClick={() => { setForgotMode(true); setForgotStep(1); setLocalError(''); setForgotMsg('') }}
                  className="text-sm font-bold text-blue-600 hover:text-blue-800"
                >
                  {i18n.language === 'hi' ? 'पासवर्ड भूल गए?' : 'Forgot Password?'}
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-5 text-white text-2xl font-black rounded-2xl transition-all shadow-lg mt-6 ${
                role === 'contractor' 
                  ? 'bg-[#25D366] hover:bg-[#128C7E]' 
                  : 'bg-blue-600 hover:bg-blue-700'
              } disabled:opacity-50`}
            >
              {loading 
                ? (i18n.language === 'hi' ? 'प्रतीक्षा करें...' : 'Please wait...')
                : (isLogin 
                    ? (i18n.language === 'hi' ? 'लॉगिन करें →' : 'Login →')
                    : (i18n.language === 'hi' ? 'खाता बनाएं →' : 'Create Account →')
                  )}
            </button>
          </form>

          <div className="mt-8 text-center border-t border-gray-100 pt-6">
            <p className="text-gray-500 font-bold mb-4">
              {isLogin 
                ? (i18n.language === 'hi' ? 'खाता नहीं है?' : "Don't have an account?")
                : (i18n.language === 'hi' ? 'पहले से खाता है?' : "Already have an account?")}
            </p>
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setLocalError('');
                dispatch(clearError());
                setName('');
                setPhone('');
                setPassword('');
              }}
              className={`px-8 py-3 rounded-xl font-black border-2 transition-colors ${
                role === 'contractor'
                  ? 'text-[#25D366] border-[#25D366] hover:bg-green-50'
                  : 'text-blue-600 border-blue-600 hover:bg-blue-50'
              }`}
            >
              {isLogin 
                ? (i18n.language === 'hi' ? 'नया खाता बनाएं' : 'Sign Up Here')
                : (i18n.language === 'hi' ? 'लॉगिन करें' : 'Login Here')}
            </button>
          </div>
          </>
          )}

        </div>
      </div>
    </div>
  )
}

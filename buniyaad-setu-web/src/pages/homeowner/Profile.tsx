import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { projectApi, authApi, HomeownerDashboardDto } from '../../services/api'
import { setUser } from '../../store/authSlice'
import type { AppDispatch, RootState } from '../../store'

type BottomTab = 'home' | 'create' | 'find' | 'notifications' | 'profile'

export default function HomeownerProfile() {
  const { i18n } = useTranslation()
  const navigate = useNavigate()
  const routeLocation = useLocation()
  const user = useSelector((state: RootState) => state.auth.user)
  const dispatch = useDispatch<AppDispatch>()
  const isHi = i18n.language === 'hi'

  const [dashboard, setDashboard] = useState<HomeownerDashboardDto | null>(null)
  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState('')
  const [editBio, setEditBio] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')

  const startEdit = () => {
    setEditName(user?.fullName ?? '')
    setEditBio(user?.bio ?? '')
    setEditing(true)
    setSaveMsg('')
  }

  const saveProfile = async () => {
    setSaving(true)
    setSaveMsg('')
    try {
      const res = await authApi.updateProfile({ fullName: editName, bio: editBio })
      if (res.success && res.user) {
        if (res.token) localStorage.setItem('token', res.token)
        dispatch(setUser(res.user))
        setEditing(false)
        setSaveMsg(isHi ? '✅ सेव हो गया' : '✅ Saved')
      } else {
        setSaveMsg(res.message || 'Failed')
      }
    } catch {
      setSaveMsg(isHi ? 'सर्वर से कनेक्ट नहीं हो पाया' : 'Could not connect')
    } finally {
      setSaving(false)
    }
  }

  const activeTab: BottomTab = (() => {
    const path = routeLocation.pathname
    if (path.includes('/create-project')) return 'create'
    if (path.includes('/find-contractor')) return 'find'
    if (path.includes('/notifications')) return 'notifications'
    if (path.includes('/profile')) return 'profile'
    return 'home'
  })()

  useEffect(() => {
    projectApi.getDashboard()
      .then((res) => { if (res.success) setDashboard(res.data) })
      .catch(() => {})
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/')
  }

  const memberSince = user?.createdDate
    ? new Date(user.createdDate).toLocaleDateString(isHi ? 'hi-IN' : 'en-IN', { year: 'numeric', month: 'long' })
    : '—'

  const stats = [
    { label: isHi ? 'सक्रिय प्रोजेक्ट' : 'Active Projects', value: String(dashboard?.activeProjects.length ?? 0), icon: '📁' },
    { label: isHi ? 'पूरे हुए' : 'Completed', value: String(dashboard?.completedProjectsCount ?? 0), icon: '✅' },
    { label: isHi ? 'कुल खर्च' : 'Total Spent', value: dashboard ? `₹${(dashboard.totalSpent / 100000).toFixed(1)}L` : '₹0', icon: '💰' },
    { label: isHi ? 'ठेकेदार' : 'Contractors', value: String(dashboard?.totalContractorsHired ?? 0), icon: '👷' },
  ]

  const bottomTabs: { id: BottomTab; icon: string; hiLabel: string; enLabel: string; path: string }[] = [
    { id: 'home',          icon: '🏠', hiLabel: 'घर',       enLabel: 'Home',       path: '/homeowner/dashboard' },
    { id: 'create',        icon: '➕', hiLabel: 'नया काम',   enLabel: 'New Work',   path: '/homeowner/create-project' },
    { id: 'find',          icon: '🔍', hiLabel: 'ठेकेदार',   enLabel: 'Find',       path: '/homeowner/find-contractor' },
    { id: 'notifications', icon: '🔔', hiLabel: 'सूचना',     enLabel: 'Alerts',     path: '/homeowner/notifications' },
    { id: 'profile',       icon: '👤', hiLabel: 'प्रोफाइल',  enLabel: 'Profile',    path: '/homeowner/profile' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4 flex items-center gap-3 sticky top-0 z-10 shadow">
        <button onClick={() => navigate(-1)} className="text-2xl font-bold">←</button>
        <h1 className="text-xl font-black">{isHi ? 'मेरी प्रोफाइल' : 'My Profile'}</h1>
      </div>

      <div className="max-w-lg mx-auto px-4">
        {/* Profile card */}
        <div className="bg-white rounded-3xl p-6 shadow-md border border-gray-100 mt-4 flex flex-col items-center">
          <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center text-5xl border-4 border-blue-500 mb-3 overflow-hidden">
            {user?.profilePictureUrl
              ? <img src={user.profilePictureUrl} alt={user.fullName} className="w-full h-full object-cover" />
              : '🏠'}
          </div>
          <h2 className="text-2xl font-black text-gray-900">{user?.fullName || (isHi ? 'मकान मालिक' : 'Homeowner')}</h2>
          <p className="text-gray-500 font-semibold mt-1">{user?.phoneNumber ? `+91 ${user.phoneNumber}` : ''}</p>
          {user?.email && <p className="text-gray-400 text-sm font-medium">{user.email}</p>}
          {user?.bio && !editing && (
            <p className="text-gray-500 text-sm font-medium mt-2 text-center">{user.bio}</p>
          )}
          <span className="mt-3 px-4 py-1 rounded-full text-sm font-bold bg-blue-100 text-blue-700">
            🏡 {isHi ? 'मकान मालिक' : 'Homeowner'}
          </span>
          <p className="text-xs text-gray-400 font-semibold mt-2">
            {isHi ? 'सदस्यता' : 'Member since'} {memberSince}
          </p>

          {/* Edit profile */}
          {editing ? (
            <div className="w-full mt-4 space-y-3">
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder={isHi ? 'आपका नाम' : 'Your name'}
                className="w-full p-3 bg-gray-50 border-2 border-gray-200 rounded-xl font-bold focus:border-blue-500 focus:outline-none"
              />
              <textarea
                rows={2}
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                placeholder={isHi ? 'अपना परिचय लिखें (optional)' : 'Write a short bio (optional)'}
                className="w-full p-3 bg-gray-50 border-2 border-gray-200 rounded-xl font-bold focus:border-blue-500 focus:outline-none resize-none"
              />
              <div className="flex gap-2">
                <button
                  onClick={saveProfile}
                  disabled={saving}
                  className="flex-1 py-3 bg-blue-600 text-white font-black rounded-xl disabled:opacity-50"
                >
                  {saving ? '...' : (isHi ? 'सेव करें' : 'Save')}
                </button>
                <button
                  onClick={() => setEditing(false)}
                  className="flex-1 py-3 bg-gray-200 text-gray-700 font-black rounded-xl"
                >
                  {isHi ? 'रद्द' : 'Cancel'}
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={startEdit}
              className="mt-4 px-6 py-2 bg-blue-50 text-blue-600 font-black rounded-xl hover:bg-blue-100 transition"
            >
              ✏️ {isHi ? 'प्रोफाइल संपादित करें' : 'Edit Profile'}
            </button>
          )}
          {saveMsg && <p className="text-sm font-bold text-green-600 mt-2">{saveMsg}</p>}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mt-4">
          {stats.map((s, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-center">
              <div className="text-2xl mb-1">{s.icon}</div>
              <p className="text-xl font-black text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500 font-bold mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Settings */}
        <div className="bg-white rounded-3xl shadow-md border border-gray-100 mt-4 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <span className="font-black text-gray-800">{isHi ? 'भाषा / Language' : 'Language'}</span>
            <div className="flex gap-2">
              <button
                onClick={() => i18n.changeLanguage('hi')}
                className={`px-4 py-1.5 rounded-xl text-sm font-black transition ${i18n.language === 'hi' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}
              >
                हिन्दी
              </button>
              <button
                onClick={() => i18n.changeLanguage('en')}
                className={`px-4 py-1.5 rounded-xl text-sm font-black transition ${i18n.language === 'en' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}
              >
                English
              </button>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full px-5 py-4 text-red-600 font-black text-left hover:bg-red-50 transition flex items-center gap-2"
          >
            🚪 {isHi ? 'लॉग आउट' : 'Logout'}
          </button>
        </div>
      </div>

      {/* Bottom nav — same as dashboard */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] z-40">
        <div className="max-w-lg mx-auto flex items-center justify-around py-2">
          {bottomTabs.map((tab) => {
            const isActive = tab.id === activeTab
            return (
              <button
                key={tab.id}
                onClick={() => navigate(tab.path)}
                className={`flex flex-col items-center gap-1 px-2 py-2 rounded-xl transition-colors min-w-0 ${
                  isActive ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <span style={{ fontSize: 32 }} role="img" aria-label={tab.enLabel}>{tab.icon}</span>
                <span className={`text-xs font-bold leading-tight text-center ${isActive ? 'text-blue-600' : 'text-gray-500'}`}>
                  {isHi ? tab.hiLabel : tab.enLabel}
                </span>
                {isActive && <div className="w-6 h-1 bg-blue-500 rounded-full mt-0.5" />}
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}

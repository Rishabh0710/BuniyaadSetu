import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useLocation } from 'react-router-dom'
import { projectApi, HomeownerDashboardDto } from '../../services/api'
import { WORK_TYPES } from '../../data/workTypes'
import AIChatBot from '../../components/AIChatBot'

type BottomTab = 'home' | 'create' | 'find' | 'notifications' | 'profile'

export default function HomeownerDashboard() {
  const { i18n } = useTranslation()
  const navigate = useNavigate()
  const routeLocation = useLocation()

  const [dashboard, setDashboard] = useState<HomeownerDashboardDto | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const activeTab: BottomTab = (() => {
    const path = routeLocation.pathname
    if (path.includes('/create-project')) return 'create'
    if (path.includes('/find-contractor')) return 'find'
    if (path.includes('/notifications')) return 'notifications'
    if (path.includes('/profile')) return 'profile'
    return 'home'
  })()

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true)
        const res = await projectApi.getDashboard()
        if (res.success) {
          setDashboard(res.data)
        } else {
          setError(res.message || 'Failed to load dashboard')
        }
      } catch {
        setError('Could not connect to server. Showing cached data.')
        setDashboard({
          activeProjects: [],
          completedProjectsCount: 0,
          totalSpent: 0,
          totalContractorsHired: 0,
        })
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/')
  }

  const projects = dashboard?.activeProjects ?? []

  const typeLabel = (id?: string) => {
    const wt = WORK_TYPES.find((w) => w.id === id)
    return wt ? (i18n.language === 'hi' ? wt.hi : wt.en) : id
  }

  const bottomTabs: { id: BottomTab; icon: string; hiLabel: string; enLabel: string; path: string }[] = [
    { id: 'home',          icon: '🏠', hiLabel: 'घर',              enLabel: 'Home',       path: '/homeowner/dashboard' },
    { id: 'create',        icon: '➕', hiLabel: 'नया काम',          enLabel: 'New Work',   path: '/homeowner/create-project' },
    { id: 'find',          icon: '🔍', hiLabel: 'ठेकेदार',          enLabel: 'Find',       path: '/homeowner/find-contractor' },
    { id: 'notifications', icon: '🔔', hiLabel: 'सूचना',            enLabel: 'Alerts',     path: '/homeowner/notifications' },
    { id: 'profile',       icon: '👤', hiLabel: 'प्रोफाइल',         enLabel: 'Profile',    path: '/homeowner/profile' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-900 to-slate-900 pb-24">
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur-md sticky top-0 z-40 bg-white/5">
        <div className="max-w-7xl mx-auto px-8 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-black bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              🏠 {i18n.language === 'hi' ? 'मेरे प्रोजेक्ट' : 'My Projects'}
            </h1>
          </div>
          <button
            onClick={handleLogout}
            className="px-6 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 text-red-300 rounded-lg font-semibold transition"
          >
            {i18n.language === 'hi' ? '🚪 लॉग आउट' : '🚪 Logout'}
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-8 py-12">

        {/* Error banner */}
        {error && (
          <div className="mb-6 p-4 bg-yellow-500/20 border border-yellow-500/50 text-yellow-300 rounded-xl font-semibold">
            ⚠️ {error}
          </div>
        )}

        {/* Loading spinner */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-400 font-bold text-lg">
              {i18n.language === 'hi' ? 'लोड हो रहा है...' : 'Loading...'}
            </p>
          </div>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
              {[
                { label: i18n.language === 'hi' ? 'सक्रिय' : 'Active', value: String(projects.length), icon: '📁', color: 'from-cyan-500 to-blue-500' },
                { label: i18n.language === 'hi' ? 'बोलियां' : 'Bids', value: String(projects.reduce((acc, p) => acc + (p.bidsCount || 0), 0)), icon: '📋', color: 'from-purple-500 to-pink-500' },
                { label: i18n.language === 'hi' ? 'खर्च' : 'Spent', value: dashboard ? `₹${(dashboard.totalSpent / 100000).toFixed(1)}L` : '₹0', icon: '💰', color: 'from-green-500 to-emerald-500' },
                { label: i18n.language === 'hi' ? 'पूर्ण' : 'Completed', value: String(dashboard?.completedProjectsCount ?? 0), icon: '✅', color: 'from-orange-500 to-red-500' },
              ].map((stat, i) => (
                <div key={i} className="bg-gradient-to-br from-white/5 to-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 hover:border-white/40 transition-all duration-300">
                  <div className="flex justify-between items-start mb-4">
                    <div className="text-3xl">{stat.icon}</div>
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${stat.color} opacity-20`}></div>
                  </div>
                  <p className="text-gray-400 text-xs uppercase tracking-widest font-bold mb-2">{stat.label}</p>
                  <p className="text-4xl font-black bg-gradient-to-r from-cyan-300 to-blue-300 bg-clip-text text-transparent">{stat.value}</p>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 mb-12">
              <button
                onClick={() => navigate('/homeowner/create-project')}
                className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold rounded-xl transition transform hover:scale-105 shadow-xl hover:shadow-cyan-500/50"
              >
                + {i18n.language === 'hi' ? 'नया प्रोजेक्ट' : 'New Project'}
              </button>
              <button
                onClick={() => navigate('/homeowner/find-contractor')}
                className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-bold rounded-xl transition transform hover:scale-105 shadow-xl hover:shadow-purple-500/50"
              >
                🔍 {i18n.language === 'hi' ? 'ठेकेदार खोजें' : 'Find Contractor'}
              </button>
            </div>

            {/* Work categories — homeowner picks what they need */}
            <div className="mb-12">
              <h2 className="text-2xl font-black text-white mb-6">
                🔨 {i18n.language === 'hi' ? 'क्या काम करवाना है?' : 'What work do you need?'}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {WORK_TYPES.map((wt) => (
                  <button
                    key={wt.id}
                    onClick={() => navigate(`/homeowner/create-project?type=${wt.id}`)}
                    className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 rounded-2xl p-5 hover:border-cyan-400/60 hover:bg-cyan-500/10 transition-all duration-300 flex flex-col items-center gap-2 group"
                  >
                    <span className="text-4xl group-hover:scale-110 transition-transform">{wt.icon}</span>
                    <span className="text-sm font-bold text-gray-200 text-center leading-tight">
                      {i18n.language === 'hi' ? wt.hi : wt.en}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Projects */}
            <div>
              <h2 className="text-2xl font-black text-white mb-8">📊 {i18n.language === 'hi' ? 'परियोजनाएं' : 'Projects'}</h2>

              {projects.length === 0 ? (
                <div className="text-center py-16 text-gray-400">
                  <div className="text-6xl mb-4">📂</div>
                  <p className="text-xl font-bold">
                    {i18n.language === 'hi' ? 'कोई प्रोजेक्ट नहीं। पहला प्रोजेक्ट बनाएं!' : 'No projects yet. Create your first one!'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {projects.map((project, idx) => (
                    <div key={project.projectId || idx} className="bg-gradient-to-r from-white/5 to-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 hover:border-white/40 hover:bg-white/15 transition-all duration-300 group">
                      <div className="flex justify-between items-center">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-white mb-2 group-hover:text-cyan-300 transition">{project.projectTitle}</h3>
                          <div className="flex flex-wrap gap-2 items-center text-sm text-gray-400">
                            {project.projectType && (
                              <span className="px-3 py-1 rounded-full font-semibold bg-purple-500/30 text-purple-300">
                                {typeLabel(project.projectType)}
                              </span>
                            )}
                            {project.budgetRange && <span>💵 {project.budgetRange}</span>}
                            <span>📝 {project.bidsCount} {i18n.language === 'hi' ? 'बोलियां' : 'bids'}</span>
                            <span className={`px-3 py-1 rounded-full font-semibold ${
                              project.status === 'Open' || project.status === 'active' ? 'bg-cyan-500/30 text-cyan-300' :
                              project.status === 'Planning' || project.status === 'planning' ? 'bg-yellow-500/30 text-yellow-300' :
                              'bg-green-500/30 text-green-300'
                            }`}>
                              {project.status === 'Open' || project.status === 'active' ? '🔵 Active' :
                               project.status === 'Planning' || project.status === 'planning' ? '🟡 Planning' : '✅ Completed'}
                            </span>
                          </div>
                        </div>
                        <button
                            onClick={() => navigate(`/homeowner/project/${project.projectId}`)}
                            className="px-6 py-3 bg-cyan-500/20 hover:bg-cyan-500/40 border border-cyan-500/50 text-cyan-300 font-semibold rounded-lg transition">
                          विवरण →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <AIChatBot />

      {/* Bottom nav */}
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
                  {i18n.language === 'hi' ? tab.hiLabel : tab.enLabel}
                </span>
                {isActive && (
                  <div className="w-6 h-1 bg-blue-500 rounded-full mt-0.5" />
                )}
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}

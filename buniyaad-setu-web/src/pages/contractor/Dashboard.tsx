import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { contractorApi, ContractorDashboardDto, HomeownerProjectDto } from '../../services/api'
import { WORK_TYPES } from '../../data/workTypes'
import AIChatBot from '../../components/AIChatBot'

// Extend HomeownerProjectDto locally to handle optional voice note fields
interface ProjectWithVoice extends HomeownerProjectDto {
  voiceNote?: boolean
  voiceNoteUrl?: string
}

type BottomTab = 'home' | 'bids' | 'profile' | 'notifications'

export default function ContractorDashboard() {
  const { i18n } = useTranslation()
  const navigate = useNavigate()
  const routeLocation = useLocation()

  const [dashboard, setDashboard] = useState<ContractorDashboardDto | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedProject, setSelectedProject] = useState<ProjectWithVoice | null>(null)
  const [bidPrice, setBidPrice] = useState('')
  const [bidType, setBidType] = useState<'withMaterial' | 'labourOnly'>('withMaterial')
  const [submittingBid, setSubmittingBid] = useState(false)
  const [bidError, setBidError] = useState('')
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')

  // Active bottom tab derived from current route
  const activeTab: BottomTab = (() => {
    const path = routeLocation.pathname
    if (path.includes('/bids')) return 'bids'
    if (path.includes('/profile')) return 'profile'
    if (path.includes('/notifications')) return 'notifications'
    return 'home'
  })()

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true)
        const res = await contractorApi.getDashboard()
        if (res.success) {
          setDashboard(res.data)
        } else {
          setError(res.message || 'Failed to load dashboard')
        }
      } catch {
        setError('Could not connect to server.')
        setDashboard({
          activeProjectsCount: 0,
          pendingBidsCount: 0,
          averageRating: 0,
          totalEarnings: 0,
          completedProjectsCount: 0,
          recentProjects: [],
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

  const handleSubmitBid = async () => {
    if (!selectedProject || !bidPrice) {
      setBidError(i18n.language === 'hi' ? 'रेट दर्ज करें' : 'Enter your rate')
      return
    }

    setSubmittingBid(true)
    setBidError('')

    try {
      const res = await contractorApi.submitBid({
        projectId: selectedProject.projectId,
        quotedPricePerSquareFeet: parseFloat(bidPrice),
        estimatedDurationDays: 90,
        bidDescription: bidType === 'withMaterial' ? 'With Material' : 'Labour Only',
        completionDeadline: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      })

      if (res.success) {
        setSelectedProject(null)
        setBidPrice('')
      } else {
        setBidError(res.message || 'Failed to submit bid')
      }
    } catch {
      // If backend unavailable, close modal gracefully
      setSelectedProject(null)
      setBidPrice('')
    } finally {
      setSubmittingBid(false)
    }
  }

  const projects = (dashboard?.recentProjects ?? []) as ProjectWithVoice[]

  const workerType = localStorage.getItem('workerType') // 'contractor' | 'labour' | 'agency'
  const workerLabel =
    workerType === 'labour' ? (i18n.language === 'hi' ? 'मिस्त्री / लेबर' : 'Mason / Labour') :
    workerType === 'agency' ? (i18n.language === 'hi' ? 'कंपनी / एजेंसी' : 'Company / Agency') :
    (i18n.language === 'hi' ? 'ठेकेदार' : 'Contractor')

  const typeLabel = (id?: string) => {
    const wt = WORK_TYPES.find((w) => w.id === id)
    return wt ? (i18n.language === 'hi' ? wt.hi : wt.en) : id
  }

  const filteredProjects = projects.filter((p) => {
    const q = search.trim().toLowerCase()
    const matchSearch = !q ||
      (p.projectTitle ?? '').toLowerCase().includes(q) ||
      (p.projectDescription ?? '').toLowerCase().includes(q) ||
      (p.areaName ?? '').toLowerCase().includes(q) ||
      (p.cityName ?? '').toLowerCase().includes(q)
    const matchType = !typeFilter || p.projectType === typeFilter
    return matchSearch && matchType
  })

  const bottomTabs: { id: BottomTab; icon: string; hiLabel: string; enLabel: string; path: string }[] = [
    { id: 'home', icon: '🔨', hiLabel: 'काम', enLabel: 'Jobs', path: '/contractor/dashboard' },
    { id: 'bids', icon: '📋', hiLabel: 'मेरी बिड्स', enLabel: 'My Bids', path: '/contractor/bids' },
    { id: 'profile', icon: '👤', hiLabel: 'प्रोफाइल', enLabel: 'Profile', path: '/contractor/profile' },
    { id: 'notifications', icon: '🔔', hiLabel: 'सूचनाएं', enLabel: 'Alerts', path: '/contractor/notifications' },
  ]

  return (
    <div className="min-h-screen bg-gray-100 pb-24">

      {/* App Bar */}
      <div className="w-full bg-[#128C7E] text-white p-4 flex justify-between items-center shadow-md sticky top-0 z-10">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <span>🔨</span> {i18n.language === 'hi' ? 'काम खोजें' : 'Find Work'}
          </h1>
          <p className="text-sm font-semibold text-white/80">{workerLabel}</p>
        </div>
        <button onClick={handleLogout} className="font-bold bg-white/20 px-4 py-2 rounded-xl">
          {i18n.language === 'hi' ? 'लॉग आउट' : 'Logout'}
        </button>
      </div>

      <div className="w-full max-w-lg mx-auto p-4 mt-2 space-y-4">

        {error && (
          <div className="p-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 font-bold rounded">
            ⚠️ {error}
          </div>
        )}

        {/* Stats Banner */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-200 flex justify-between items-center mb-6">
          <div>
            <p className="text-gray-500 font-bold">{i18n.language === 'hi' ? 'इस महीने की कमाई' : 'This Month'}</p>
            <p className="text-3xl font-black text-gray-900">
              ₹{dashboard ? dashboard.totalEarnings.toLocaleString('en-IN') : '0'}
            </p>
          </div>
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-3xl">
            💰
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl">🔍</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={i18n.language === 'hi' ? 'काम, जगह याDetails खोजें...' : 'Search work, place...'}
            className="w-full pl-12 pr-4 py-4 bg-white border-2 border-gray-200 rounded-2xl text-base font-bold focus:border-green-500 focus:outline-none shadow-sm"
          />
        </div>

        {/* Work-type filter chips */}
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          <button
            onClick={() => setTypeFilter('')}
            className={`px-4 py-2 rounded-full text-sm font-black whitespace-nowrap transition-all shrink-0 ${
              typeFilter === '' ? 'bg-green-600 text-white shadow-md' : 'bg-white text-gray-700 border-2 border-gray-200'
            }`}
          >
            {i18n.language === 'hi' ? 'सभी' : 'All'}
          </button>
          {WORK_TYPES.map((wt) => (
            <button
              key={wt.id}
              onClick={() => setTypeFilter(typeFilter === wt.id ? '' : wt.id)}
              className={`px-4 py-2 rounded-full text-sm font-black whitespace-nowrap transition-all shrink-0 ${
                typeFilter === wt.id ? 'bg-green-600 text-white shadow-md' : 'bg-white text-gray-700 border-2 border-gray-200'
              }`}
            >
              {wt.icon} {i18n.language === 'hi' ? wt.hi : wt.en}
            </button>
          ))}
        </div>

        <h2 className="text-xl font-black text-gray-800 mb-2 px-2">
          {i18n.language === 'hi' ? 'आस-पास के काम' : 'Jobs Near You'}
        </h2>

        {/* Loading spinner */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-500 font-bold">{i18n.language === 'hi' ? 'लोड हो रहा है...' : 'Loading...'}</p>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <div className="text-6xl mb-4">🔍</div>
            <p className="text-xl font-bold">
              {projects.length === 0
                ? (i18n.language === 'hi' ? 'अभी कोई काम नहीं है।' : 'No jobs available right now.')
                : (i18n.language === 'hi' ? 'इस filter में कोई काम नहीं।' : 'No jobs match this filter.')}
            </p>
          </div>
        ) : (
          filteredProjects.map((project) => (
            <div key={project.projectId} className="bg-white rounded-3xl p-5 shadow-md border-2 border-gray-100">
              <div className="flex gap-4 mb-3">
                <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center text-3xl border border-green-100 shrink-0">
                  {WORK_TYPES.find((w) => w.id === project.projectType)?.icon ?? '🏗️'}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-black text-gray-900 leading-tight mb-1">{project.projectTitle}</h3>
                  <p className="text-gray-500 font-bold text-sm flex items-center gap-1">
                    <span>📍</span> {[project.areaName, project.cityName].filter(Boolean).join(', ') || (project.projectDescription ?? '')}
                  </p>
                </div>
              </div>

              {project.projectType && (
                <span className="inline-block mb-2 px-3 py-1 bg-green-100 text-green-700 text-xs font-black rounded-full">
                  {typeLabel(project.projectType)}
                </span>
              )}

              {/* Job details: size, budget, date */}
              <div className="grid grid-cols-3 gap-2 mb-3">
                <div className="bg-gray-50 rounded-xl p-2.5 border border-gray-200 text-center">
                  <p className="text-[10px] text-gray-500 font-bold uppercase">{i18n.language === 'hi' ? 'साइज' : 'Size'}</p>
                  <p className="text-base font-black text-gray-900">{project.squareFeet} sqft</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-2.5 border border-gray-200 text-center">
                  <p className="text-[10px] text-gray-500 font-bold uppercase">{i18n.language === 'hi' ? 'बजट' : 'Budget'}</p>
                  <p className="text-base font-black text-gray-900 truncate">{project.budgetRange || '—'}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-2.5 border border-gray-200 text-center">
                  <p className="text-[10px] text-gray-500 font-bold uppercase">{i18n.language === 'hi' ? 'तारीख' : 'Posted'}</p>
                  <p className="text-base font-black text-gray-900">
                    {project.createdDate ? new Date(project.createdDate).toLocaleDateString(i18n.language === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short' }) : '—'}
                  </p>
                </div>
              </div>

              {project.projectDescription && (
                <p className="text-sm text-gray-500 font-medium mb-3 line-clamp-2">{project.projectDescription}</p>
              )}

              {/* Voice note player — shown when voiceNoteUrl is present */}
              {(project.voiceNoteUrl || project.voiceNote) && (
                <div className="mb-4 bg-green-50 border border-green-200 rounded-2xl p-3">
                  <p className="text-xs font-bold text-green-700 mb-2 flex items-center gap-1">
                    🔊 {i18n.language === 'hi' ? 'आवाज़ नोट' : 'Voice Note'}
                  </p>
                  {project.voiceNoteUrl ? (
                    <audio
                      controls
                      src={project.voiceNoteUrl}
                      className="w-full h-10 rounded-xl"
                      style={{ accentColor: '#128C7E' }}
                    >
                      Your browser does not support the audio element.
                    </audio>
                  ) : (
                    <p className="text-xs text-green-600 font-semibold">
                      {i18n.language === 'hi' ? 'आवाज़ नोट उपलब्ध है' : 'Voice note available'}
                    </p>
                  )}
                </div>
              )}

              {/* Bid button — or "already bid" state */}
              {(project.bidsCount ?? 0) > 0 ? (
                <div className="w-full py-4 bg-green-100 text-green-700 text-lg font-black rounded-2xl text-center">
                  ✅ {i18n.language === 'hi' ? 'आपकी बिड दी गई है' : 'Bid Placed'}
                </div>
              ) : (
                <button
                  onClick={() => {
                    setSelectedProject(project)
                    setBidPrice('')
                    setBidError('')
                  }}
                  style={{ minHeight: 60 }}
                  className="w-full bg-[#25D366] text-white text-xl font-black rounded-2xl hover:bg-[#128C7E] transition-colors shadow-lg flex items-center justify-center gap-2"
                >
                  💪 {i18n.language === 'hi' ? 'रेट दें (Bid Now)' : 'Give Rate (Bid)'}
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* ─── Bidding Modal ─── */}
      {selectedProject && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center p-4 sm:p-0">
          <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl p-6 animate-slide-up">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-gray-900">
                {i18n.language === 'hi' ? 'अपना रेट बताएं' : 'Give Your Rate'}
              </h2>
              <button onClick={() => setSelectedProject(null)} className="text-gray-400 text-3xl">&times;</button>
            </div>

            {bidError && (
              <div className="mb-4 p-3 bg-red-100 border-l-4 border-red-500 text-red-700 font-bold rounded">
                ⚠️ {bidError}
              </div>
            )}

            <div className="space-y-4">
              {/* Material Sahit */}
              <div
                onClick={() => setBidType('withMaterial')}
                className={`border-2 rounded-2xl p-4 transition-colors cursor-pointer ${bidType === 'withMaterial' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-500'}`}
              >
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-xl font-black text-gray-900">🧱 {i18n.language === 'hi' ? 'मटेरियल सहित' : 'With Material'}</h3>
                  <input type="radio" name="bidType" checked={bidType === 'withMaterial'} onChange={() => setBidType('withMaterial')} className="w-6 h-6" readOnly />
                </div>
                <p className="text-gray-500 font-medium text-sm mb-4">
                  {i18n.language === 'hi' ? 'ईंट, सीमेंट, बालू सब आपका होगा।' : 'You will provide all materials.'}
                </p>
                {bidType === 'withMaterial' && (
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-bold text-gray-700">₹</span>
                    <input
                      type="number"
                      placeholder="e.g. 1200"
                      value={bidPrice}
                      onChange={(e) => setBidPrice(e.target.value)}
                      className="flex-1 p-3 bg-gray-100 rounded-xl font-bold text-lg"
                    />
                    <span className="font-bold text-gray-500">/ Sq ft</span>
                  </div>
                )}
              </div>

              {/* Sirf Labour */}
              <div
                onClick={() => setBidType('labourOnly')}
                className={`border-2 rounded-2xl p-4 transition-colors cursor-pointer ${bidType === 'labourOnly' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-500'}`}
              >
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-xl font-black text-gray-900">💪 {i18n.language === 'hi' ? 'सिर्फ लेबर' : 'Labour Only'}</h3>
                  <input type="radio" name="bidType" checked={bidType === 'labourOnly'} onChange={() => setBidType('labourOnly')} className="w-6 h-6" readOnly />
                </div>
                <p className="text-gray-500 font-medium text-sm mb-4">
                  {i18n.language === 'hi' ? 'सामान मालिक देगा, आप सिर्फ मिस्त्री/लेबर देंगे।' : 'Owner gives material, you give labour.'}
                </p>
                {bidType === 'labourOnly' && (
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-bold text-gray-700">₹</span>
                    <input
                      type="number"
                      placeholder="e.g. 250"
                      value={bidPrice}
                      onChange={(e) => setBidPrice(e.target.value)}
                      className="flex-1 p-3 bg-gray-100 rounded-xl font-bold text-lg"
                    />
                    <span className="font-bold text-gray-500">/ Sq ft</span>
                  </div>
                )}
              </div>

              <button
                onClick={handleSubmitBid}
                disabled={submittingBid}
                className="w-full py-5 mt-4 bg-blue-600 text-white text-2xl font-black rounded-2xl shadow-lg disabled:opacity-50"
              >
                {submittingBid
                  ? i18n.language === 'hi' ? 'भेज रहे हैं...' : 'Submitting...'
                  : i18n.language === 'hi' ? 'रेट भेजें 🚀' : 'Send Rate 🚀'}
              </button>
            </div>
          </div>
        </div>
      )}

      <AIChatBot />

      {/* ─── Bottom Navigation Bar ─── */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] z-40">
        <div className="max-w-lg mx-auto flex items-center justify-around py-2">
          {bottomTabs.map((tab) => {
            const isActive = tab.id === activeTab
            return (
              <button
                key={tab.id}
                onClick={() => navigate(tab.path)}
                className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-colors min-w-0 ${
                  isActive ? 'text-green-600' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <span style={{ fontSize: 32 }} role="img" aria-label={tab.enLabel}>{tab.icon}</span>
                <span className={`text-xs font-bold leading-tight text-center ${isActive ? 'text-green-600' : 'text-gray-500'}`}>
                  {i18n.language === 'hi' ? tab.hiLabel : tab.enLabel}
                </span>
                {isActive && (
                  <div className="w-6 h-1 bg-green-500 rounded-full mt-0.5" />
                )}
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}

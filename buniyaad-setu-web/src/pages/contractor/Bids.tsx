import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { contractorApi, MyBidDto } from '../../services/api'
import { WORK_TYPES } from '../../data/workTypes'

type BottomTab = 'home' | 'bids' | 'profile' | 'notifications'

const STATUS_STYLE: Record<string, { hi: string; en: string; cls: string }> = {
  Pending:   { hi: 'पेंडिंग',   en: 'Pending',   cls: 'bg-yellow-100 text-yellow-700' },
  Accepted:  { hi: 'स्वीकृत',    en: 'Accepted',  cls: 'bg-green-100 text-green-700' },
  Rejected:  { hi: 'अस्वीकृत',   en: 'Rejected',  cls: 'bg-red-100 text-red-700' },
  Completed: { hi: 'पूरा',       en: 'Completed', cls: 'bg-blue-100 text-blue-700' },
}

export default function MyBids() {
  const { i18n } = useTranslation()
  const navigate = useNavigate()
  const routeLocation = useLocation()
  const isHi = i18n.language === 'hi'

  const [bids, setBids] = useState<MyBidDto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const activeTab: BottomTab = (() => {
    const path = routeLocation.pathname
    if (path.includes('/bids')) return 'bids'
    if (path.includes('/profile')) return 'profile'
    if (path.includes('/notifications')) return 'notifications'
    return 'home'
  })()

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const res = await contractorApi.getMyBids()
        if (res.success) setBids(res.data ?? [])
        else setError(res.message || 'Failed to load bids')
      } catch {
        setError(isHi ? 'सर्वर से कनेक्ट नहीं हो पाया' : 'Could not connect to server')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [isHi])

  const typeLabel = (id?: string) => {
    const wt = WORK_TYPES.find((w) => w.id === id)
    return wt ? (isHi ? wt.hi : wt.en) : id || ''
  }

  const bottomTabs: { id: BottomTab; icon: string; hiLabel: string; enLabel: string; path: string }[] = [
    { id: 'home', icon: '🔨', hiLabel: 'काम', enLabel: 'Jobs', path: '/contractor/dashboard' },
    { id: 'bids', icon: '📋', hiLabel: 'मेरी बिड्स', enLabel: 'My Bids', path: '/contractor/bids' },
    { id: 'profile', icon: '👤', hiLabel: 'प्रोफाइल', enLabel: 'Profile', path: '/contractor/profile' },
    { id: 'notifications', icon: '🔔', hiLabel: 'सूचनाएं', enLabel: 'Alerts', path: '/contractor/notifications' },
  ]

  return (
    <div className="min-h-screen bg-gray-100 pb-24">
      {/* App Bar */}
      <div className="w-full bg-[#128C7E] text-white p-4 flex items-center gap-3 shadow-md sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="text-2xl font-bold">←</button>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <span>📋</span> {isHi ? 'मेरी बिड्स' : 'My Bids'}
        </h1>
      </div>

      <div className="w-full max-w-lg mx-auto p-4 mt-2 space-y-4">
        {error && (
          <div className="p-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 font-bold rounded">
            ⚠️ {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-500 font-bold">{isHi ? 'लोड हो रहा है...' : 'Loading...'}</p>
          </div>
        ) : bids.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <div className="text-6xl mb-4">📭</div>
            <p className="text-xl font-bold">
              {isHi ? 'अभी तक कोई बिड नहीं है।' : 'No bids yet.'}
            </p>
            <button
              onClick={() => navigate('/contractor/dashboard')}
              className="mt-4 px-6 py-3 bg-[#25D366] text-white font-bold rounded-2xl"
            >
              {isHi ? 'काम देखें →' : 'Browse Jobs →'}
            </button>
          </div>
        ) : (
          bids.map((bid) => {
            const st = STATUS_STYLE[bid.status] ?? STATUS_STYLE.Pending
            return (
              <div key={bid.bidId} className="bg-white rounded-3xl p-5 shadow-md border-2 border-gray-100">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-black text-gray-900 flex-1">{bid.projectTitle}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-black shrink-0 ${st.cls}`}>
                    {isHi ? st.hi : st.en}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 mb-3">
                  {bid.projectType && (
                    <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full">
                      {typeLabel(bid.projectType)}
                    </span>
                  )}
                  <span className="bg-gray-100 text-gray-600 text-xs font-bold px-3 py-1 rounded-full">
                    {bid.squareFeet} {isHi ? 'वर्ग फुट' : 'sq ft'}
                  </span>
                  <span className="bg-gray-100 text-gray-600 text-xs font-bold px-3 py-1 rounded-full">
                    📅 {new Date(bid.bidDate).toLocaleDateString(isHi ? 'hi-IN' : 'en-IN')}
                  </span>
                </div>

                <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200 flex justify-between items-center">
                  <div>
                    <p className="text-xs text-gray-500 font-bold">{isHi ? 'आपका रेट' : 'Your Rate'}</p>
                    <p className="text-lg font-black text-gray-900">₹{bid.quotedPricePerSquareFeet}/sqft</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500 font-bold">{isHi ? 'कुल अनुमान' : 'Total Estimate'}</p>
                    <p className="text-lg font-black text-green-600">
                      ₹{bid.totalEstimatedCost.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                {bid.bidDescription && (
                  <p className="text-sm text-gray-500 font-medium mt-3">{bid.bidDescription}</p>
                )}
              </div>
            )
          })
        )}
      </div>

      {/* Bottom nav */}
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
                  {isHi ? tab.hiLabel : tab.enLabel}
                </span>
                {isActive && <div className="w-6 h-1 bg-green-500 rounded-full mt-0.5" />}
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}

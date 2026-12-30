import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { contractorApi } from '../../services/api'
import StarRating from '../../components/StarRating'

interface ContractorCard {
  contractorProfileId: number
  fullName: string
  profilePictureUrl?: string
  specializationType: string
  yearsOfExperience: number
  ratePerSquareFeet: number
  averageRating: number
  totalProjectsCompleted: number
  areaName: string
  cityName: string
  isAvailable: boolean
}

const FILTERS = [
  { id: '', icon: '🏘️', hi: 'सभी', en: 'All' },
  { id: 'Residential', icon: '🏡', hi: 'घर', en: 'House' },
  { id: 'Commercial', icon: '🏢', hi: 'दुकान', en: 'Commercial' },
  { id: 'Painting', icon: '🎨', hi: 'पेंट', en: 'Paint' },
  { id: 'Labour', icon: '💪', hi: 'लेबर', en: 'Labour' },
  { id: 'Tile', icon: '🪨', hi: 'टाइल', en: 'Tile' },
]

export default function FindContractor() {
  const navigate = useNavigate()
  const { i18n } = useTranslation()
  const isHi = i18n.language === 'hi'

  const [contractors, setContractors] = useState<ContractorCard[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('')
  const [saved, setSaved] = useState<number[]>([])

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const res = await contractorApi.getNearbyContractors(1)
        if (res.success && Array.isArray(res.data)) {
          // Map backend ContractorProfileDto shape to our card shape
          const mapped = (res.data as unknown[]).map((c: unknown) => {
            const d = c as {
              contractorProfileId: number
              userId: number
              specializationType?: string
              yearsOfExperience?: number
              ratePerSquareFeet?: number
              averageRating?: number
              totalProjectsCompleted?: number
              isAvailable?: boolean
              user?: { fullName?: string; profilePictureUrl?: string; phoneNumber?: string }
              location?: { areaName?: string; cityName?: string }
            }
            return {
              contractorProfileId: d.contractorProfileId,
              fullName: d.user?.fullName ?? `Contractor #${d.contractorProfileId}`,
              profilePictureUrl: d.user?.profilePictureUrl,
              specializationType: d.specializationType ?? 'General',
              yearsOfExperience: d.yearsOfExperience ?? 0,
              ratePerSquareFeet: d.ratePerSquareFeet ?? 0,
              averageRating: d.averageRating ?? 0,
              totalProjectsCompleted: d.totalProjectsCompleted ?? 0,
              areaName: d.location?.areaName ?? '',
              cityName: d.location?.cityName ?? '',
              isAvailable: d.isAvailable ?? true,
            } as ContractorCard
          })
          setContractors(mapped)
        } else {
          setContractors([])
        }
      } catch {
        setContractors([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const toggleSave = (id: number) => {
    setSaved((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    )
  }

  const filtered = contractors.filter((c) => {
    const matchSearch =
      !search ||
      c.fullName.toLowerCase().includes(search.toLowerCase()) ||
      c.areaName.toLowerCase().includes(search.toLowerCase()) ||
      c.cityName.toLowerCase().includes(search.toLowerCase())
    const matchFilter = !activeFilter || c.specializationType === activeFilter
    return matchSearch && matchFilter
  })

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4 flex items-center gap-3 sticky top-0 z-10 shadow">
        <button onClick={() => navigate(-1)} className="text-2xl font-bold">←</button>
        <h1 className="text-xl font-black">
          {isHi ? 'ठेकेदार खोजें' : 'Find Contractors'}
        </h1>
      </div>

      <div className="max-w-lg mx-auto px-4">
        {/* Search bar */}
        <div className="mt-4 mb-3 relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl">🔍</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isHi ? 'नाम या एरिया खोजें...' : 'Search by name or area...'}
            className="w-full pl-12 pr-4 py-4 bg-white border-2 border-gray-200 rounded-2xl text-base font-bold focus:border-blue-500 focus:outline-none shadow-sm"
          />
        </div>

        {/* Filter chips */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 no-scrollbar">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setActiveFilter(f.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-black whitespace-nowrap transition-all shrink-0 ${
                activeFilter === f.id
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white text-gray-700 border-2 border-gray-200 hover:border-blue-400'
              }`}
            >
              <span>{f.icon}</span>
              <span>{isHi ? f.hi : f.en}</span>
            </button>
          ))}
        </div>

        {/* Loading skeletons */}
        {loading ? (
          <div className="space-y-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="bg-white rounded-3xl p-5 animate-pulse border border-gray-100">
                <div className="flex gap-4 items-center mb-4">
                  <div className="w-16 h-16 bg-gray-200 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
                <div className="h-10 bg-gray-200 rounded-xl" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-6xl mb-3">🔍</div>
            <p className="font-bold text-lg">
              {isHi ? 'कोई ठेकेदार नहीं मिला।' : 'No contractors found.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((c) => (
              <div
                key={c.contractorProfileId}
                className="bg-white rounded-3xl p-5 shadow-md border-2 border-gray-100"
              >
                <div className="flex gap-4 items-start mb-4">
                  {/* Avatar */}
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-3xl border-2 border-green-200 shrink-0 overflow-hidden">
                    {c.profilePictureUrl
                      ? <img src={c.profilePictureUrl} alt={c.fullName} className="w-full h-full object-cover" />
                      : '👷'}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-black text-gray-900 text-lg leading-tight">{c.fullName}</h3>
                      {/* Save / Favourite */}
                      <button
                        onClick={() => toggleSave(c.contractorProfileId)}
                        className="text-2xl shrink-0 leading-none"
                        aria-label={saved.includes(c.contractorProfileId) ? 'Unsave' : 'Save'}
                      >
                        {saved.includes(c.contractorProfileId) ? '❤️' : '🤍'}
                      </button>
                    </div>
                    <p className="text-sm text-gray-500 font-medium flex items-center gap-1">
                      📍 {c.areaName}, {c.cityName}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <StarRating rating={c.averageRating} size="sm" showNumber />
                      <span className="text-xs text-gray-400">· {c.totalProjectsCompleted} projects</span>
                    </div>
                  </div>
                </div>

                {/* Chips row */}
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="bg-blue-100 text-blue-700 text-xs font-bold px-3 py-1 rounded-full">
                    {c.specializationType}
                  </span>
                  <span className="bg-gray-100 text-gray-600 text-xs font-bold px-3 py-1 rounded-full">
                    {c.yearsOfExperience} yr exp
                  </span>
                  <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full">
                    ₹{c.ratePerSquareFeet}/sqft
                  </span>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                    c.isAvailable ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-500'
                  }`}>
                    {c.isAvailable
                      ? (isHi ? '🟢 उपलब्ध' : '🟢 Available')
                      : (isHi ? '⚫ व्यस्त' : '⚫ Busy')}
                  </span>
                </div>

                {/* CTA */}
                <button
                  onClick={() => navigate(`/contractor/profile/${c.contractorProfileId}`)}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl text-sm transition"
                >
                  👁 {isHi ? 'प्रोफाइल देखें' : 'View Profile'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

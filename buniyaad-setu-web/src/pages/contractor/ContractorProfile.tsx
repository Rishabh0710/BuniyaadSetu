import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { contractorApi } from '../../services/api'
import StarRating from '../../components/StarRating'
import type { RootState } from '../../store'

// ============================================================
// Local types for contractor profile data
// ============================================================

interface ContractorReview {
  reviewerName: string
  rating: number
  text: string
  date: string
}

interface ContractorProfileData {
  userId: number
  fullName: string
  profilePictureUrl?: string
  location: string
  rating: number
  isAvailable: boolean
  totalProjects: number
  yearsExperience: number
  avgRatePerSqft: number
  specializations: string[]
  pastWorkPhotos: string[]
  reviews: ContractorReview[]
}

// Placeholder data used when API isn't ready
const PLACEHOLDER_PROFILE: ContractorProfileData = {
  userId: 1,
  fullName: 'Ramesh Kumar Mistri',
  location: 'Varanasi, UP',
  rating: 4.3,
  isAvailable: true,
  totalProjects: 42,
  yearsExperience: 12,
  avgRatePerSqft: 950,
  specializations: ['🏗️ Residential', '🧱 Commercial', '🎨 Painting'],
  pastWorkPhotos: [
    'https://placehold.co/200x200/e2e8f0/64748b?text=Work+1',
    'https://placehold.co/200x200/e2e8f0/64748b?text=Work+2',
    'https://placehold.co/200x200/e2e8f0/64748b?text=Work+3',
    'https://placehold.co/200x200/e2e8f0/64748b?text=Work+4',
    'https://placehold.co/200x200/e2e8f0/64748b?text=Work+5',
    'https://placehold.co/200x200/e2e8f0/64748b?text=Work+6',
  ],
  reviews: [
    { reviewerName: 'Suresh Sharma', rating: 5, text: 'बहुत अच्छा काम किया। समय पर पूरा किया।', date: '2024-11-10' },
    { reviewerName: 'Meena Devi', rating: 4, text: 'Good work, reasonable price. Recommended!', date: '2024-10-05' },
    { reviewerName: 'Ajay Singh', rating: 4, text: 'मटेरियल अच्छा लगाया, काम साफ था।', date: '2024-09-20' },
  ],
}

// ============================================================
// Skeleton
// ============================================================

function ProfileSkeleton() {
  return (
    <div className="animate-pulse space-y-4 p-4">
      <div className="flex flex-col items-center gap-3 pt-8">
        <div className="w-28 h-28 bg-gray-200 rounded-full" />
        <div className="h-5 w-40 bg-gray-200 rounded" />
        <div className="h-4 w-28 bg-gray-200 rounded" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-20 bg-gray-200 rounded-2xl" />
        ))}
      </div>
      <div className="h-32 bg-gray-200 rounded-2xl" />
    </div>
  )
}

// ============================================================
// Component
// ============================================================

export default function ContractorProfile() {
  const { i18n } = useTranslation()
  const isHi = i18n.language === 'hi'
  const { contractorId } = useParams<{ contractorId?: string }>()
  const navigate = useNavigate()
  const loggedInUser = useSelector((state: RootState) => state.auth.user)

  const [profile, setProfile] = useState<ContractorProfileData | null>(null)
  const [loading, setLoading] = useState(true)

  const resolvedId = contractorId
    ? parseInt(contractorId, 10)
    : loggedInUser?.userId ?? 1

  const isOwnProfile =
    !contractorId || (loggedInUser?.userId != null && loggedInUser.userId === resolvedId)

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true)
      try {
        const res = await contractorApi.getProfile(resolvedId)
        if (res.success && res.data) {
          setProfile(res.data as ContractorProfileData)
        } else {
          setProfile(PLACEHOLDER_PROFILE)
        }
      } catch {
        setProfile(PLACEHOLDER_PROFILE)
      } finally {
        setLoading(false)
      }
    }
    fetchProfile()
  }, [resolvedId])

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="bg-green-600 text-white p-4 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-2xl">←</button>
          <h1 className="text-xl font-bold">Profile</h1>
        </div>
        <ProfileSkeleton />
      </div>
    )
  }

  if (!profile) return null

  return (
    <div className="min-h-screen bg-white pb-24">
      {/* Header */}
      <div className="bg-green-600 text-white p-4 flex justify-between items-center sticky top-0 z-10 shadow">
        <button onClick={() => navigate(-1)} className="text-2xl font-bold">←</button>
        <h1 className="text-xl font-bold">
          {isOwnProfile ? (isHi ? 'मेरी प्रोफाइल' : 'My Profile') : (isHi ? 'ठेकेदार प्रोफाइल' : 'Contractor Profile')}
        </h1>
        {isOwnProfile ? (
          <button className="bg-white/20 px-3 py-1 rounded-xl text-sm font-bold">✏️ {isHi ? 'संपादित' : 'Edit'}</button>
        ) : (
          <div className="w-16" />
        )}
      </div>

      <div className="max-w-lg mx-auto px-4">
        {/* Profile card */}
        <div className="flex flex-col items-center pt-8 pb-6">
          <div className="w-28 h-28 rounded-full bg-gray-200 overflow-hidden border-4 border-green-500 shadow-lg mb-3">
            {profile.profilePictureUrl ? (
              <img src={profile.profilePictureUrl} alt={profile.fullName} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-5xl bg-green-100">👷</div>
            )}
          </div>

          <h2 className="text-2xl font-black text-gray-900 mb-1">{profile.fullName}</h2>
          <p className="text-gray-500 font-medium flex items-center gap-1 mb-2">
            <span>📍</span> {profile.location}
          </p>

          <div className="flex items-center gap-2 mb-3">
            <StarRating rating={profile.rating} size="md" showNumber />
          </div>

          <span
            className={`px-4 py-1 rounded-full font-bold text-sm ${
              profile.isAvailable
                ? 'bg-green-100 text-green-700'
                : 'bg-gray-200 text-gray-500'
            }`}
          >
            {profile.isAvailable ? (isHi ? '🟢 उपलब्ध' : '🟢 Available') : (isHi ? '⚫ अनुपलब्ध' : '⚫ Unavailable')}
          </span>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: isHi ? 'कुल प्रोजेक्ट' : 'Total Projects', value: String(profile.totalProjects), icon: '📁' },
            { label: isHi ? 'अनुभव' : 'Experience', value: `${profile.yearsExperience} ${isHi ? 'वर्ष' : 'yrs'}`, icon: '🏅' },
            { label: isHi ? 'रेट/वर्ग फुट' : 'Avg Rate/sqft', value: `₹${profile.avgRatePerSqft}`, icon: '💰' },
          ].map((s, i) => (
            <div key={i} className="bg-gray-50 rounded-2xl p-4 text-center border border-gray-200">
              <div className="text-2xl mb-1">{s.icon}</div>
              <p className="text-xl font-black text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500 font-medium mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Specializations */}
        <div className="mb-6">
          <h3 className="text-lg font-black text-gray-800 mb-3">{isHi ? 'विशेषज्ञता' : 'Specializations'}</h3>
          <div className="flex flex-wrap gap-2">
            {profile.specializations.map((spec, i) => (
              <span
                key={i}
                className="bg-blue-100 text-blue-800 px-3 py-1.5 rounded-full font-semibold text-sm"
              >
                {spec}
              </span>
            ))}
          </div>
        </div>

        {/* Past work gallery */}
        <div className="mb-6">
          <h3 className="text-lg font-black text-gray-800 mb-3">{isHi ? 'पिछले काम' : 'Past Work'}</h3>
          <div className="grid grid-cols-3 gap-2">
            {profile.pastWorkPhotos.map((url, i) => (
              <div key={i} className="aspect-square rounded-xl overflow-hidden bg-gray-100">
                <img src={url} alt={`Work ${i + 1}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        {/* Reviews */}
        <div className="mb-6">
          <h3 className="text-lg font-black text-gray-800 mb-3">
            {isHi ? 'समीक्षाएं' : 'Reviews'} ({profile.reviews.length})
          </h3>
          <div className="space-y-3">
            {profile.reviews.map((review, i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-bold text-gray-900">{review.reviewerName}</p>
                    <p className="text-xs text-gray-400">{review.date}</p>
                  </div>
                  <StarRating rating={review.rating} size="sm" />
                </div>
                <p className="text-gray-700 text-sm">{review.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { projectApi } from '../../services/api'
import StarRating from '../../components/StarRating'

interface BidDetail {
  bidId: number
  contractorName: string
  phoneNumber: string
  profilePictureUrl?: string
  quotedPricePerSquareFeet: number
  totalEstimatedCost: number
  bidType: string
  estimatedDurationDays: number
  bidDescription?: string
  status: string
  bidDate: string
  averageRating: number
  yearsOfExperience: number
  specializationType: string
}

interface ProjectWithBids {
  projectId: number
  projectTitle: string
  projectDescription?: string
  squareFeet: number
  projectType?: string
  budgetRange?: string
  estimatedDuration?: string
  status: string
  projectPhotos?: string
  voiceNoteUrl?: string
  homeownerName: string
  phoneNumber: string
  areaName: string
  cityName: string
  bids: BidDetail[]
}

const PLACEHOLDER: ProjectWithBids = {
  projectId: 1,
  projectTitle: 'नया घर निर्माण — Shivpur',
  projectDescription: '1200 sq ft का पक्का मकान बनाना है, 2 कमरे + किचन + बाथरूम।',
  squareFeet: 1200,
  projectType: 'house',
  budgetRange: '₹8,00,000 - ₹12,00,000',
  estimatedDuration: '5-6 महीने',
  status: 'Open',
  homeownerName: 'Suresh Sharma',
  phoneNumber: '9876543210',
  areaName: 'Shivpur',
  cityName: 'Varanasi',
  bids: [
    {
      bidId: 1,
      contractorName: 'Ramesh Mistri',
      phoneNumber: '9988776655',
      quotedPricePerSquareFeet: 950,
      totalEstimatedCost: 1140000,
      bidType: 'WithMaterial',
      estimatedDurationDays: 150,
      bidDescription: 'Quality work with ISI cement and branded bricks.',
      status: 'Pending',
      bidDate: '2025-01-10',
      averageRating: 4.5,
      yearsOfExperience: 12,
      specializationType: 'Residential',
    },
    {
      bidId: 2,
      contractorName: 'Ajay Construction',
      phoneNumber: '9876501234',
      quotedPricePerSquareFeet: 820,
      totalEstimatedCost: 984000,
      bidType: 'WithMaterial',
      estimatedDurationDays: 180,
      bidDescription: 'Experienced team, timely delivery guaranteed.',
      status: 'Pending',
      bidDate: '2025-01-11',
      averageRating: 4.1,
      yearsOfExperience: 8,
      specializationType: 'Residential',
    },
    {
      bidId: 3,
      contractorName: 'Deepak Labour Works',
      phoneNumber: '9765432100',
      quotedPricePerSquareFeet: 280,
      totalEstimatedCost: 336000,
      bidType: 'LabourOnly',
      estimatedDurationDays: 160,
      bidDescription: 'Skilled masons + labours. Owner provides material.',
      status: 'Pending',
      bidDate: '2025-01-12',
      averageRating: 3.9,
      yearsOfExperience: 5,
      specializationType: 'Labour',
    },
  ],
}

function formatCost(cost: number): string {
  if (cost >= 100000) return `₹${(cost / 100000).toFixed(1)}L`
  if (cost >= 1000) return `₹${(cost / 1000).toFixed(0)}K`
  return `₹${cost}`
}

export default function ProjectDetail() {
  const { projectId } = useParams<{ projectId: string }>()
  const navigate = useNavigate()
  const { i18n } = useTranslation()

  const [project, setProject] = useState<ProjectWithBids | null>(null)
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState('')
  const [photos, setPhotos] = useState<string[]>([])
  const [acceptingId, setAcceptingId] = useState<number | null>(null)

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const id = parseInt(projectId ?? '0', 10)
        const res = await projectApi.getProject(id)
        if (res.success && res.data) {
          const d = res.data as unknown as ProjectWithBids
          setProject(d)
          if (d.projectPhotos) {
            try { setPhotos(JSON.parse(d.projectPhotos)) } catch { /* ignore */ }
          }
        } else {
          setProject(PLACEHOLDER)
        }
      } catch {
        setProject(PLACEHOLDER)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [projectId])

  const handleAcceptBid = async (bidId: number) => {
    const id = parseInt(projectId ?? '0', 10)
    const name = project?.bids?.find((b) => b.bidId === bidId)?.contractorName ?? ''
    const sure = window.confirm(
      i18n.language === 'hi'
        ? `${name} की बोली स्वीकार करें? इसके बाद contract बन जाएगा।`
        : `Accept bid from ${name}? A contract will be created.`
    )
    if (!sure) return

    setAcceptingId(bidId)
    try {
      const res = await projectApi.acceptBid(id, bidId)
      if (res.success) {
        showToast(i18n.language === 'hi' ? '✅ बोली स्वीकार! Contract बन गया।' : '✅ Bid accepted! Contract created.')
        // refresh project to reflect new statuses
        const refreshed = await projectApi.getProject(id)
        if (refreshed.success && refreshed.data) {
          const d = refreshed.data as unknown as ProjectWithBids
          setProject(d)
          if (d.projectPhotos) {
            try { setPhotos(JSON.parse(d.projectPhotos)) } catch { /* ignore */ }
          }
        }
      } else {
        showToast(res.message || 'Failed to accept bid')
      }
    } catch {
      showToast(i18n.language === 'hi' ? 'सर्वर से कनेक्ट नहीं हो पाया' : 'Could not connect to server')
    } finally {
      setAcceptingId(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!project) return null

  const statusColor =
    project.status === 'Open' ? 'bg-cyan-100 text-cyan-700' :
    project.status === 'In Progress' ? 'bg-yellow-100 text-yellow-700' :
    'bg-green-100 text-green-700'

  const typeEmoji: Record<string, string> = {
    house: '🏡', room: '🧱', kitchen: '🍳', boundary: '🚧',
    paint: '🎨', plumbing: '🚰', tile: '🪨',
  }
  const emoji = typeEmoji[project.projectType ?? ''] ?? '🏗️'

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white px-6 py-3 rounded-2xl font-bold shadow-xl text-sm">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="bg-blue-600 text-white p-4 flex items-center gap-3 sticky top-0 z-10 shadow">
        <button onClick={() => navigate(-1)} className="text-2xl font-bold">←</button>
        <h1 className="flex-1 text-lg font-black leading-tight truncate">{project.projectTitle}</h1>
        <span className={`text-xs font-bold px-3 py-1 rounded-full ${statusColor}`}>{project.status}</span>
      </div>

      <div className="max-w-lg mx-auto px-4 mt-4 space-y-4">

        {/* Project info card */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
          <div className="flex gap-4 items-start mb-4">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-4xl border border-blue-100 shrink-0">
              {emoji}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-black text-gray-900 mb-1">{project.projectTitle}</h2>
              <p className="text-gray-500 text-sm font-medium flex items-center gap-1">
                📍 {project.areaName}, {project.cityName}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 rounded-xl p-3 border border-gray-200">
              <p className="text-xs text-gray-500 font-bold">{i18n.language === 'hi' ? 'साइज' : 'Size'}</p>
              <p className="text-lg font-black text-gray-900">{project.squareFeet} Sq ft</p>
            </div>
            {project.budgetRange && (
              <div className="bg-gray-50 rounded-xl p-3 border border-gray-200">
                <p className="text-xs text-gray-500 font-bold">{i18n.language === 'hi' ? 'बजट' : 'Budget'}</p>
                <p className="text-lg font-black text-gray-900">{project.budgetRange}</p>
              </div>
            )}
          </div>

          {project.projectDescription && (
            <p className="mt-3 text-gray-600 text-sm leading-relaxed">{project.projectDescription}</p>
          )}
        </div>

        {/* Voice note */}
        {project.voiceNoteUrl && (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-4">
            <p className="text-sm font-black text-green-700 mb-2">🔊 {i18n.language === 'hi' ? 'आवाज़ नोट' : 'Voice Note'}</p>
            <audio controls src={project.voiceNoteUrl} className="w-full h-10 rounded-xl" style={{ accentColor: '#128C7E' }} />
          </div>
        )}

        {/* Photo gallery */}
        {photos.length > 0 && (
          <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100">
            <h3 className="text-base font-black text-gray-800 mb-3">📸 {i18n.language === 'hi' ? 'साइट फोटो' : 'Site Photos'}</h3>
            <div className="grid grid-cols-3 gap-2">
              {photos.map((src, i) => (
                <div key={i} className="aspect-square rounded-xl overflow-hidden bg-gray-100">
                  <img src={src} alt={`Site ${i + 1}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bids section */}
        <div>
          <div className="flex items-center gap-3 mb-3">
            <h3 className="text-lg font-black text-gray-800">
              {i18n.language === 'hi' ? 'बोलियां मिलीं' : 'Bids Received'}
            </h3>
            <span className="bg-blue-100 text-blue-700 text-sm font-black px-3 py-0.5 rounded-full">
              {project.bids?.length ?? 0}
            </span>
          </div>

          {(!project.bids || project.bids.length === 0) ? (
            <div className="text-center py-10 text-gray-400">
              <div className="text-5xl mb-3">📋</div>
              <p className="font-bold">{i18n.language === 'hi' ? 'अभी कोई बोली नहीं आई।' : 'No bids yet.'}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {project.bids.map((bid) => (
                <div key={bid.bidId} className="bg-white rounded-3xl p-5 shadow-md border-2 border-gray-100">
                  {/* Contractor info */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-2xl shrink-0">
                      {bid.profilePictureUrl
                        ? <img src={bid.profilePictureUrl} alt={bid.contractorName} className="w-full h-full rounded-full object-cover" />
                        : '👷'}
                    </div>
                    <div className="flex-1">
                      <p className="font-black text-gray-900 text-base">{bid.contractorName}</p>
                      <div className="flex items-center gap-2">
                        <StarRating rating={bid.averageRating} size="sm" showNumber />
                        <span className="text-xs text-gray-400 font-medium">· {bid.yearsOfExperience} yr exp</span>
                      </div>
                    </div>
                    {/* Verification badge placeholder */}
                    {bid.averageRating >= 4 && (
                      <span className="text-blue-500 text-xl" title="Verified">✅</span>
                    )}
                  </div>

                  {/* Bid type badge */}
                  <div className="mb-3">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                      bid.bidType === 'WithMaterial' || bid.bidType === 'withMaterial'
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-purple-100 text-purple-700'
                    }`}>
                      {bid.bidType === 'WithMaterial' || bid.bidType === 'withMaterial'
                        ? '🧱 ' + (i18n.language === 'hi' ? 'मटेरियल सहित' : 'With Material')
                        : '💪 ' + (i18n.language === 'hi' ? 'सिर्फ लेबर' : 'Labour Only')}
                    </span>
                  </div>

                  {/* Cost breakdown */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-gray-50 rounded-xl p-3 border border-gray-200">
                      <p className="text-xs text-gray-500 font-bold">Rate / Sq ft</p>
                      <p className="text-xl font-black text-gray-900">₹{bid.quotedPricePerSquareFeet}</p>
                    </div>
                    <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
                      <p className="text-xs text-blue-500 font-bold">Total Cost</p>
                      <p className="text-xl font-black text-blue-700">{formatCost(bid.totalEstimatedCost)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-4 font-medium">
                    ⏱ {bid.estimatedDurationDays} {i18n.language === 'hi' ? 'दिन' : 'days'}
                  </div>

                  {bid.bidDescription && (
                    <p className="text-sm text-gray-600 mb-4 bg-gray-50 rounded-xl p-3">{bid.bidDescription}</p>
                  )}

                  {/* Action buttons */}
                  <div className="flex gap-3">
                    {bid.status === 'Pending' && project.status === 'Open' ? (
                      <button
                        onClick={() => handleAcceptBid(bid.bidId)}
                        disabled={acceptingId === bid.bidId}
                        className="flex-1 py-3 bg-green-500 hover:bg-green-600 text-white font-black rounded-2xl text-sm transition disabled:opacity-50"
                      >
                        {acceptingId === bid.bidId
                          ? (i18n.language === 'hi' ? '...' : '...')
                          : `✅ ${i18n.language === 'hi' ? 'बोली स्वीकार करें' : 'Accept Bid'}`}
                      </button>
                    ) : bid.status === 'Accepted' ? (
                      <div className="flex-1 py-3 bg-green-100 text-green-700 font-black rounded-2xl text-sm text-center">
                        ✅ {i18n.language === 'hi' ? 'चुनी गई बोली' : 'Accepted'}
                      </div>
                    ) : (
                      <div className="flex-1 py-3 bg-gray-100 text-gray-500 font-black rounded-2xl text-sm text-center">
                        {i18n.language === 'hi' ? 'बंद' : 'Closed'}
                      </div>
                    )}
                    <a
                      href={`tel:+91${bid.phoneNumber}`}
                      className="flex-1 py-3 bg-blue-100 hover:bg-blue-200 text-blue-700 font-black rounded-2xl text-sm text-center transition"
                    >
                      📞 {i18n.language === 'hi' ? 'कॉल करें' : 'Call'}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

interface Notification {
  id: number
  type: 'bid' | 'project' | 'payment' | 'message' | 'review'
  title: string
  titleHi: string
  message: string
  messageHi: string
  time: string
  isRead: boolean
}

const SAMPLE_NOTIFICATIONS: Notification[] = [
  {
    id: 1,
    type: 'bid',
    title: 'New Bid Received',
    titleHi: 'नई बोली मिली',
    message: 'Ramesh Mistri sent a bid of ₹950/sqft on your New House project.',
    messageHi: 'रमेश मिस्त्री ने आपके नए घर के प्रोजेक्ट पर ₹950/sqft की बोली दी।',
    time: '5 min ago',
    isRead: false,
  },
  {
    id: 2,
    type: 'project',
    title: 'Bid Accepted',
    titleHi: 'बोली स्वीकार हुई',
    message: 'Your bid on "Boundary Wall - Lanka" was accepted. Work starts Jan 20.',
    messageHi: 'आपकी बोली "चार दीवारी - लंका" पर स्वीकार हो गई। काम 20 जनवरी से शुरू।',
    time: '2 hrs ago',
    isRead: false,
  },
  {
    id: 3,
    type: 'payment',
    title: 'Payment Due',
    titleHi: 'भुगतान बाकी है',
    message: '₹25,000 milestone payment due for Foundation work.',
    messageHi: 'नींव के काम के लिए ₹25,000 का भुगतान बाकी है।',
    time: '1 day ago',
    isRead: true,
  },
  {
    id: 4,
    type: 'message',
    title: 'New Message',
    titleHi: 'नया संदेश',
    message: 'Ajay Construction sent you a message about the Kitchen project.',
    messageHi: 'अजय कंस्ट्रक्शन ने किचन प्रोजेक्ट के बारे में संदेश भेजा।',
    time: '2 days ago',
    isRead: true,
  },
  {
    id: 5,
    type: 'review',
    title: 'Review Received',
    titleHi: 'समीक्षा मिली',
    message: 'Suresh Sharma gave you 5 stars! "बहुत अच्छा काम किया।"',
    messageHi: 'सुरेश शर्मा ने आपको 5 स्टार दिए! "बहुत अच्छा काम किया।"',
    time: '3 days ago',
    isRead: true,
  },
  {
    id: 6,
    type: 'project',
    title: 'Project Completed',
    titleHi: 'प्रोजेक्ट पूरा हुआ',
    message: '"Bathroom Design" project marked as Completed.',
    messageHi: '"बाथरूम डिज़ाइन" प्रोजेक्ट पूरा हो गया।',
    time: '1 week ago',
    isRead: true,
  },
]

const typeIcon: Record<string, string> = {
  bid: '📋',
  project: '🏗️',
  payment: '💰',
  message: '💬',
  review: '⭐',
}

function timeAgo(time: string) { return time }

export default function NotificationsPage() {
  const navigate = useNavigate()
  const { i18n } = useTranslation()
  const isHi = i18n.language === 'hi'

  const [notifications, setNotifications] = useState<Notification[]>(SAMPLE_NOTIFICATIONS)

  const unreadCount = notifications.filter((n) => !n.isRead).length

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
  }

  const markOneRead = (id: number) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-2xl font-bold text-gray-700">←</button>
          <div>
            <h1 className="text-xl font-black text-gray-900">
              {isHi ? 'सूचनाएं' : 'Notifications'}
            </h1>
            {unreadCount > 0 && (
              <p className="text-xs text-gray-500 font-medium">
                {unreadCount} {isHi ? 'अपठित' : 'unread'}
              </p>
            )}
          </div>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="text-sm font-bold text-blue-600 hover:text-blue-800 transition"
          >
            {isHi ? 'सब पढ़ा' : 'Mark all read'}
          </button>
        )}
      </div>

      <div className="max-w-lg mx-auto px-4 mt-4">
        {notifications.length === 0 ? (
          <div className="text-center py-24 text-gray-400">
            <div className="text-7xl mb-4">🔔</div>
            <p className="text-xl font-bold">
              {isHi ? 'कोई सूचना नहीं' : 'No notifications yet'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <button
                key={n.id}
                onClick={() => markOneRead(n.id)}
                className={`w-full text-left rounded-2xl p-4 shadow-sm border-2 transition-all ${
                  n.isRead
                    ? 'bg-white border-gray-100'
                    : 'bg-blue-50 border-blue-200'
                }`}
              >
                <div className="flex gap-3 items-start">
                  {/* Icon */}
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl shrink-0 ${
                    n.isRead ? 'bg-gray-100' : 'bg-blue-100'
                  }`}>
                    {typeIcon[n.type]}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`font-black text-sm ${n.isRead ? 'text-gray-700' : 'text-blue-700'}`}>
                        {isHi ? n.titleHi : n.title}
                      </p>
                      {!n.isRead && (
                        <div className="w-2.5 h-2.5 bg-blue-500 rounded-full shrink-0" />
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-0.5 leading-relaxed">
                      {isHi ? n.messageHi : n.message}
                    </p>
                    <p className="text-xs text-gray-400 font-medium mt-1">{timeAgo(n.time)}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

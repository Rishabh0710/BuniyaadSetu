import { IconType } from 'react-icons'

interface ButtonProps {
  label: string
  icon?: IconType
  onClick?: () => void
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg' | 'xl'
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'outline'
  fullWidth?: boolean
  loading?: boolean
}

export default function Button({
  label,
  icon: Icon,
  onClick,
  disabled = false,
  size = 'lg',
  variant = 'primary',
  fullWidth = true,
  loading = false
}: ButtonProps) {
  const sizes = {
    sm: 'px-4 py-2 text-base',
    md: 'px-6 py-3 text-lg',
    lg: 'px-8 py-4 text-xl',
    xl: 'px-12 py-5 text-2xl'
  }

  const variants = {
    primary: 'bg-orange-500 hover:bg-orange-600 text-white',
    secondary: 'bg-blue-500 hover:bg-blue-600 text-white',
    success: 'bg-green-500 hover:bg-green-600 text-white',
    danger: 'bg-red-500 hover:bg-red-600 text-white',
    outline: 'border-4 border-gray-400 text-gray-700 hover:bg-gray-100'
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`
        ${sizes[size]}
        ${variants[variant]}
        ${fullWidth ? 'w-full' : ''}
        rounded-2xl
        font-bold
        flex items-center justify-center gap-4
        transition-all
        duration-200
        focus:outline-none focus:ring-4 focus:ring-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed
      `}
      aria-label={label}
    >
      {loading && <div className="animate-spin">⏳</div>}
      {Icon && !loading && <Icon size={32} />}
      <span className="font-bold">{label}</span>
    </button>
  )
}

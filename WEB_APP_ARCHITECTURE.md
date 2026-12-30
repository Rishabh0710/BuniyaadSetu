# 🌐 BUNIYAAD SETU - Web App Architecture

## 📋 Overview
Complete web application built for both:
- 👨‍💼 **Homeowners** (Land owners who want construction)
- 👷 **Contractors** (ठेकेदार - who do construction work)

---

## 🏗️ Web App Tech Stack

### Frontend
```
Framework:     React 18+ (with TypeScript)
Styling:       Tailwind CSS + custom components
State Mgmt:    Redux Toolkit
Routing:       React Router v6
API Calls:     Axios
Forms:         React Hook Form
Multi-lang:    i18next
UI Library:    Headless UI + Radix UI
Icons:         React Icons (large, clear)
Accessibility: WCAG 2.1 AA compliant
```

### Backend Integration
```
API Server:    ASP.NET Core (existing)
Authentication: JWT + Refresh tokens
Real-time:     WebSocket (SignalR)
```

---

## 📁 Web App Project Structure

```
buniyaad-setu-web/
│
├── public/
│   ├── locales/                           # i18n translations
│   │   ├── en/
│   │   ├── hi/                            # हिंदी
│   │   ├── mr/                            # मराठी
│   │   ├── gu/                            # ગુજરાતી
│   │   ├── ta/                            # தமிழ்
│   │   ├── te/                            # తెలుగు
│   │   ├── kn/                            # ಕನ್ನಡ
│   │   ├── bn/                            # বাংলা
│   │   └── pa/                            # ਪੰਜਾਬੀ
│   └── assets/
│       ├── images/
│       ├── icons/
│       └── flags/
│
├── src/
│   ├── index.css                          # Global styles
│   ├── main.tsx
│   ├── App.tsx
│   │
│   ├── config/
│   │   ├── api.config.ts
│   │   ├── auth.config.ts
│   │   └── constants.ts
│   │
│   ├── types/                             # TypeScript definitions
│   │   ├── user.types.ts
│   │   ├── project.types.ts
│   │   ├── bid.types.ts
│   │   └── common.types.ts
│   │
│   ├── api/                               # API services
│   │   ├── index.ts
│   │   ├── auth.api.ts
│   │   ├── projects.api.ts
│   │   ├── contractors.api.ts
│   │   ├── bids.api.ts
│   │   └── payments.api.ts
│   │
│   ├── store/                             # Redux state
│   │   ├── store.ts
│   │   ├── slices/
│   │   │   ├── authSlice.ts
│   │   │   ├── projectsSlice.ts
│   │   │   ├── bidsSlice.ts
│   │   │   ├── uiSlice.ts
│   │   │   └── languageSlice.ts
│   │   └── hooks.ts
│   │
│   ├── hooks/                             # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useApi.ts
│   │   ├── useLanguage.ts
│   │   ├── useNotification.ts
│   │   └── useWindowSize.ts
│   │
│   ├── components/                        # Reusable UI components
│   │   ├── common/
│   │   │   ├── Button.tsx                 # Large, accessible buttons
│   │   │   ├── Input.tsx                  # Simple inputs with labels
│   │   │   ├── Select.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── ErrorMessage.tsx
│   │   │   └── LanguageSwitcher.tsx
│   │   │
│   │   ├── forms/
│   │   │   ├── LoginForm.tsx              # Role-based login
│   │   │   ├── SignupForm.tsx
│   │   │   ├── ProjectForm.tsx
│   │   │   ├── BidForm.tsx
│   │   │   └── ContractorProfileForm.tsx
│   │   │
│   │   ├── cards/
│   │   │   ├── ProjectCard.tsx            # Large project cards
│   │   │   ├── BidCard.tsx
│   │   │   ├── ContractorCard.tsx
│   │   │   └── NotificationCard.tsx
│   │   │
│   │   └── modals/
│   │       ├── ConfirmDialog.tsx
│   │       ├── ProjectDetailsModal.tsx
│   │       └── BidDetailsModal.tsx
│   │
│   ├── pages/                             # Page components
│   │   ├── auth/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── SignupPage.tsx
│   │   │   ├── RoleSelectionPage.tsx      # Choose: Homeowner or Contractor
│   │   │   └── PhoneVerificationPage.tsx
│   │   │
│   │   ├── homeowner/
│   │   │   ├── Dashboard.tsx              # Homeowner dashboard
│   │   │   ├── CreateProject.tsx
│   │   │   ├── MyProjects.tsx
│   │   │   ├── BidsReceived.tsx
│   │   │   ├── ActiveProjects.tsx
│   │   │   ├── Payments.tsx
│   │   │   └── ProfilePage.tsx
│   │   │
│   │   ├── contractor/
│   │   │   ├── Dashboard.tsx              # Contractor dashboard
│   │   │   ├── BrowseProjects.tsx
│   │   │   ├── MyBids.tsx
│   │   │   ├── ActiveProjects.tsx
│   │   │   ├── Earnings.tsx
│   │   │   ├── Reviews.tsx
│   │   │   └── ProfilePage.tsx
│   │   │
│   │   ├── common/
│   │   │   ├── NotFound.tsx
│   │   │   ├── Unauthorized.tsx
│   │   │   ├── ChatPage.tsx
│   │   │   ├── NotificationsPage.tsx
│   │   │   └── HelpPage.tsx
│   │   │
│   │   └── admin/
│   │       ├── AdminDashboard.tsx
│   │       ├── Users.tsx
│   │       ├── Payments.tsx
│   │       └── Analytics.tsx
│   │
│   ├── routes/                            # Route definitions
│   │   ├── index.tsx
│   │   ├── PrivateRoute.tsx
│   │   └── RoleBasedRoute.tsx
│   │
│   ├── utils/                             # Utility functions
│   │   ├── validation.ts                  # Form validation
│   │   ├── formatting.ts                  # Format numbers, dates
│   │   ├── storage.ts                     # localStorage helper
│   │   ├── api-error.ts                   # Error handling
│   │   └── constants.ts
│   │
│   ├── i18n/                              # i18next configuration
│   │   ├── config.ts
│   │   └── resources.ts
│   │
│   ├── styles/                            # Global styles
│   │   ├── tailwind.config.js
│   │   └── globals.css
│   │
│   └── theme/                             # Color & typography
│       ├── colors.ts                      # Orange, blue, green, etc.
│       ├── typography.ts
│       └── accessibility.ts               # Large fonts, high contrast
│
├── .env.example
├── .env.local (git ignored)
├── package.json
├── tsconfig.json
├── vite.config.ts                         # Vite build config
├── tailwind.config.js
├── README.md
└── .gitignore
```

---

## 🎨 Color Scheme (Construction-themed)

### Primary Colors
```
Orange:        #FF9800 (Primary action, construction themed)
Dark Orange:   #F57C00 (Hover states)
Light Orange:  #FFE0B2 (Backgrounds)

Blue:          #2196F3 (Secondary, information)
Green:         #4CAF50 (Success, approved)
Red:           #F44336 (Error, rejected)
Gray:          #757575 (Text, dividers)
```

### Accessibility
- Large contrast ratios (WCAG AA compliant)
- Large fonts (16px+ for body text)
- Large buttons (48px minimum touch target)

---

## 📱 Responsive Breakpoints

```css
/* Mobile First */
xs: 320px   /* Small phones */
sm: 640px   /* Tablets */
md: 1024px  /* Laptops */
lg: 1280px  /* Large screens */
xl: 1920px  /* Ultra-wide */
```

---

## 🔐 Authentication Flow (Web)

### Step 1: Role Selection
```
User lands on app
  ↓
Choose: "I'm a Homeowner" or "I'm a Contractor"
  ↓
Proceed to signup/login
```

### Step 2: Phone Verification
```
Enter Phone Number
  ↓
Receive OTP (SMS)
  ↓
Verify OTP
  ↓
Enter Name & Email
  ↓
Set Password
  ↓
Logged In!
```

### Step 3: JWT Token Flow
```
Login successful
  ↓
Store JWT token in localStorage
  ↓
Store refresh token in httpOnly cookie
  ↓
All API calls include Authorization header
  ↓
On token expiry, use refresh token
```

---

## 🌍 Multi-Language Support (8 Languages)

### Supported Languages
1. **English** (en) - Default
2. **हिंदी** (hi) - Hindi
3. **मराठी** (mr) - Marathi
4. **ગુજરાતી** (gu) - Gujarati
5. **தமிழ்** (ta) - Tamil
6. **తెలుగు** (te) - Telugu
7. **ಕನ್ನಡ** (kn) - Kannada
8. **বাংলা** (bn) - Bengali
9. **ਪੰਜਾਬੀ** (pa) - Punjabi

### Translation Files Structure
```
public/locales/
└── en/
    └── translation.json (key-value pairs)
└── hi/
    └── translation.json
etc.
```

### Usage in Components
```tsx
import { useTranslation } from 'react-i18next';

export function MyComponent() {
  const { t, i18n } = useTranslation();
  
  return (
    <button>{t('common.submit')}</button>
  );
}
```

---

## 🎯 Key Features for Web App

### For Homeowners
- ✅ Create construction projects
- ✅ Browse nearby contractors
- ✅ View & compare bids
- ✅ Accept best bid
- ✅ Make payments
- ✅ Track project progress
- ✅ Chat with contractors
- ✅ Rate & review

### For Contractors
- ✅ Browse nearby projects
- ✅ Submit competitive bids
- ✅ Manage bids
- ✅ Track active projects
- ✅ Receive payments
- ✅ Chat with homeowners
- ✅ Build reputation (reviews)
- ✅ View earnings

### Admin
- ✅ User management
- ✅ Project verification
- ✅ Payment tracking
- ✅ Analytics dashboard
- ✅ Issue resolution

---

## 🎨 Simple UI/UX Design (Low-Literacy Friendly)

### Design Principles

#### 1. **LARGE BUTTONS**
- Minimum 48px height (touch-friendly)
- Large, clear text (18px+)
- Lots of padding
- High contrast

#### 2. **ICONS FIRST, TEXT SECOND**
```
🏠 My Projects
👷 Find Contractors
💰 Payments
📞 Chat
⭐ Reviews
```

#### 3. **MINIMAL TEXT**
- Short, simple sentences
- Clear headings
- Explain everything with icons
- One action per page

#### 4. **LARGE IMAGES**
- Visual cues for everything
- Photos of contractors
- Project images
- Step-by-step illustrations

#### 5. **VOICE SUPPORT**
- Read text aloud option
- Audio instructions
- Phone number dial directly

#### 6. **HIGH CONTRAST**
- Dark text on light background
- Large fonts (minimum 16px)
- Clear visual hierarchy

---

## 🔑 Component Examples

### Simple Button Component
```tsx
// components/common/Button.tsx
interface ButtonProps {
  label: string;
  onClick: () => void;
  icon?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary' | 'danger';
}

export function Button({
  label,
  onClick,
  icon,
  size = 'lg',
  variant = 'primary'
}: ButtonProps) {
  const sizeClass = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg'  // Large for accessibility
  }[size];

  const variantClass = {
    primary: 'bg-orange-500 text-white hover:bg-orange-600',
    secondary: 'bg-blue-500 text-white hover:bg-blue-600',
    danger: 'bg-red-500 text-white hover:bg-red-600'
  }[variant];

  return (
    <button
      onClick={onClick}
      className={`
        ${sizeClass}
        ${variantClass}
        rounded-lg
        font-bold
        flex items-center justify-center gap-3
        transition-all
        focus:outline-none focus:ring-4
      `}
      aria-label={label}
    >
      {icon && <span className="text-2xl">{icon}</span>}
      <span>{label}</span>
    </button>
  );
}
```

### Project Card (Large & Clear)
```tsx
// components/cards/ProjectCard.tsx
export function ProjectCard({ project }) {
  const { t } = useTranslation();

  return (
    <div className="bg-white rounded-xl p-6 mb-4 border-2 border-gray-200">
      {/* Large Title */}
      <h3 className="text-2xl font-bold mb-4">{project.title}</h3>
      
      {/* Key Info with Icons */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="flex items-center gap-3">
          <span className="text-3xl">📏</span>
          <div>
            <p className="text-sm text-gray-600">{t('project.area')}</p>
            <p className="text-xl font-bold">{project.squareFeet} sq.ft</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <span className="text-3xl">💰</span>
          <div>
            <p className="text-sm text-gray-600">{t('project.budget')}</p>
            <p className="text-xl font-bold">₹{project.budget}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-3xl">📍</span>
          <div>
            <p className="text-sm text-gray-600">{t('project.location')}</p>
            <p className="text-xl font-bold">{project.area}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-3xl">⏱️</span>
          <div>
            <p className="text-sm text-gray-600">{t('project.duration')}</p>
            <p className="text-xl font-bold">{project.duration}</p>
          </div>
        </div>
      </div>

      {/* Large Action Button */}
      <Button
        label={t('project.viewDetails')}
        onClick={() => handleViewDetails(project.id)}
        icon="👁️"
        size="lg"
        variant="primary"
      />
    </div>
  );
}
```

---

## 📊 Dashboard Layouts

### Homeowner Dashboard
```
┌─────────────────────────────────────────┐
│  Welcome, Rishabh! 👋                   │
├─────────────────────────────────────────┤
│                                          │
│  [🏠 My Projects]  [👷 Find Contractors]│
│  [💰 Payments]     [📞 Chat]            │
│  [⭐ Reviews]      [⚙️ Settings]        │
│                                          │
├─────────────────────────────────────────┤
│ Active Projects (3)                     │
│ ┌───────────────────────────────────┐  │
│ │ Project Name                  ✏️  │  │
│ │ 2000 sq.ft • ₹50,000-100,000    │  │
│ │ 4 Bids Received                 │  │
│ │ [View Details] [View Bids]      │  │
│ └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

### Contractor Dashboard
```
┌─────────────────────────────────────────┐
│  Welcome, Rajesh! 👋                    │
├─────────────────────────────────────────┤
│                                          │
│  [👷 My Profile]   [📋 Browse Projects] │
│  [📤 My Bids]      [✅ Active Projects] │
│  [💰 Earnings]     [⭐ Reviews]         │
│                                          │
├─────────────────────────────────────────┤
│ Pending Bids (2)  | Active Projects (1) │
│ ┌───────────────────────────────────┐  │
│ │ Project: House Construction       │  │
│ │ Area: 2000 sq.ft • Location: Area │  │
│ │ Your Bid: ₹25/sq.ft = ₹50,000    │  │
│ │ Status: ⏳ Waiting                │  │
│ │ [Cancel Bid] [Edit Bid]          │  │
│ └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

---

## 🔄 API Integration Points

### Base URL
```
http://localhost:5000/api/
or
https://your-backend-url/api/
```

### Key Endpoints for Web
```
POST   /auth/login          → JWT token
POST   /auth/register       → New account
GET    /projects/search     → Browse projects
POST   /projects            → Create project
GET    /contractors/nearby  → Find contractors
POST   /bids/submit         → Submit bid
GET    /bids/project/{id}   → View bids
PUT    /bids/{id}/accept    → Accept bid
GET    /messages            → Chat history
POST   /payments/initiate   → Process payment
```

---

## 🚀 Development Steps

### Phase 1: Setup & Authentication
1. [ ] Setup React + TypeScript project
2. [ ] Configure Tailwind CSS
3. [ ] Setup i18n (multi-language)
4. [ ] Create role-based login
5. [ ] Implement phone verification

### Phase 2: Core Features
1. [ ] Create project page (Homeowner)
2. [ ] Browse projects page (Contractor)
3. [ ] Submit bid page (Contractor)
4. [ ] View bids page (Homeowner)
5. [ ] Accept bid page (Homeowner)

### Phase 3: Advanced Features
1. [ ] Chat system
2. [ ] Payment integration
3. [ ] Reviews & ratings
4. [ ] User profiles
5. [ ] Notifications

### Phase 4: Polish
1. [ ] Add dark mode support
2. [ ] Optimize performance
3. [ ] Add animations
4. [ ] Mobile responsiveness
5. [ ] Accessibility testing

---

## 📦 Installation & Setup

```bash
# Create React project
npm create vite@latest buniyaad-setu-web -- --template react-ts

# Install dependencies
cd buniyaad-setu-web
npm install

# Install additional packages
npm install -D tailwindcss postcss autoprefixer
npm install react-router-dom axios react-hook-form
npm install -D redux @reduxjs/toolkit react-redux
npm install i18next react-i18next i18next-browser-languagedetector
npm install react-icons

# Initialize Tailwind
npx tailwindcss init -p

# Start development server
npm run dev
```

---

## 🎯 Next Steps

1. Create this entire folder structure
2. Setup React + Tailwind
3. Configure i18n with all 8 languages
4. Build authentication pages
5. Create role-based dashboards
6. Connect to backend API

---

This is your **complete web app blueprint**! All files are ready to create. 🚀


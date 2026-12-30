# 🏗️ Buniyaad Setu - Web App

## Quick Start

### Installation

```bash
cd buniyaad-setu-web
npm install
```

### Development Server

```bash
npm run dev
```

The app will open at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

## Features

✅ Role-based authentication (Homeowner vs Contractor)
✅ Multi-language support (Hindi + English)
✅ Simple, accessible UI
✅ Homeowner Dashboard
✅ Contractor Dashboard
✅ Large buttons for low-literacy users
✅ Mobile-first responsive design

## Project Structure

```
src/
├── components/       # Reusable UI components
│   └── common/      # Common components (Button, Input, etc.)
├── pages/           # Page components
│   ├── auth/        # Authentication pages
│   ├── homeowner/   # Homeowner dashboard
│   └── contractor/  # Contractor dashboard
├── config/          # Configuration (i18n, etc.)
├── locales/         # Translation files
├── App.tsx          # Main app component
└── main.tsx         # Entry point
```

## Available Routes

- `/` - Role Selection
- `/login` - Login Page
- `/homeowner/dashboard` - Homeowner Dashboard
- `/contractor/dashboard` - Contractor Dashboard

## Languages

- English (en)
- Hindi (hi)

## Technologies

- React 18
- TypeScript
- Tailwind CSS
- React Router
- i18next (translations)
- React Hook Form
- Redux Toolkit (ready to integrate)

## Demo Credentials

### Homeowner
- Phone: 9876543210
- Password: password123

### Contractor
- Phone: 9876543211
- Password: password123

## Features Demo

### Current Demo:
- ✅ Role Selection Screen
- ✅ Login Page
- ✅ Homeowner Dashboard
- ✅ Contractor Dashboard
- ✅ Multi-language Support
- ✅ Large, accessible buttons

### Coming Soon:
- Project creation and browsing
- Bid submission and management
- Chat system
- Payment integration
- Admin dashboard

## Accessibility

- WCAG 2.1 AA compliant
- Large buttons (56px+)
- High contrast colors
- Icon-first design
- Keyboard navigation support

## Performance

- Vite for fast development
- Code splitting ready
- Tailwind CSS for optimized styles
- TypeScript for type safety

## Development Notes

- All components use TypeScript
- Tailwind CSS for styling
- i18next for translations
- React Router for navigation
- Responsive design mobile-first

## Browser Support

- Chrome/Chromium (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT

# 🏗️ BUNIYAAD SETU - Construction Marketplace Platform

## 📋 Project Overview

**Buniyaad Setu** (बुनियाद सेतु - Foundation Bridge) is a revolutionary local construction marketplace platform that connects **Homeowners** with **Contractors** in their area.

### Problem Statement
Traditional construction project hiring in India is fragmented:
- Homeowners have to go house-to-house asking contractors for quotes
- Contractors don't know what construction projects are happening nearby
- No standardized platform for local area-based construction work
- Price negotiation is inefficient and time-consuming

### Solution
A **mobile-first marketplace** where:
- **Homeowners** post their construction projects (house, apartment, office) with area (sq.ft) and budget
- **Contractors** see nearby projects in their area and submit competitive bids
- Both parties connect directly with transparent pricing
- Payments are handled through the platform
- Reviews and ratings build contractor credibility

---

## 🎯 Target Users

### Homeowners
- Want to build/renovate their home
- Looking for trusted contractors in their locality
- Want to compare quotes from multiple contractors
- Prefer transparent, negotiated pricing

### Contractors (ठेकेदार)
- Small to medium-sized contractors
- Operating in specific geographic areas
- Want consistent project leads
- Want to build reputation through reviews

---

## 🏗️ System Architecture

### Three-Tier Architecture

```
┌─────────────────────────────────────────────────────┐
│              PRESENTATION LAYER                      │
│  ┌─────────────────────────────────────────────┐    │
│  │ Android App (Jetpack Compose)               │    │
│  │ Web App (React/Vue)                          │    │
│  │ Admin Dashboard                              │    │
│  └─────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────┘
                        ↕ (REST APIs)
┌─────────────────────────────────────────────────────┐
│              APPLICATION LAYER                       │
│  ┌─────────────────────────────────────────────┐    │
│  │ ASP.NET Core 8.0 Backend                     │    │
│  │ • Controllers                                │    │
│  │ • Services (Business Logic)                  │    │
│  │ • Repositories (Data Access)                 │    │
│  │ • Authentication & Authorization             │    │
│  └─────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────┘
                        ↕ (Database)
┌─────────────────────────────────────────────────────┐
│              DATA LAYER                              │
│  ┌─────────────────────────────────────────────┐    │
│  │ SQL Server Database                          │    │
│  │ • Users                                      │    │
│  │ • Projects                                   │    │
│  │ • Bids                                       │    │
│  │ • Contracts                                  │    │
│  │ • Payments                                   │    │
│  │ • Messages & Notifications                   │    │
│  └─────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────┘
```

---

## 🗄️ Database Schema

### Core Tables

#### 1. **Users** - Stores both homeowners and contractors
```sql
- UserId (PK)
- FullName
- Email (UNIQUE)
- PhoneNumber
- UserType (Homeowner | Contractor)
- ProfilePictureUrl
- Bio
- IsVerified
- CreatedDate
```

#### 2. **Locations** - Geographic areas
```sql
- LocationId (PK)
- CityName
- AreaName
- Latitude, Longitude
- PostalCode
- State
```

#### 3. **ContractorProfiles** - Extended contractor info
```sql
- ContractorProfileId (PK)
- UserId (FK)
- SpecializationType
- YearsOfExperience
- LocationId (FK)
- ServiceRadius (km)
- RatePerSquareFeet
- AverageRating
- TotalProjectsCompleted
- IsAvailable
```

#### 4. **HomeownerProjects** - Projects posted by homeowners
```sql
- ProjectId (PK)
- UserId (FK) - Homeowner
- ProjectTitle
- ProjectDescription
- LocationId (FK)
- SquareFeet
- ProjectType (House | Apartment | Office | etc)
- BudgetRange
- EstimatedDuration
- ProjectPhotos (JSON)
- Status (Open | In Progress | Completed | Closed)
- Latitude, Longitude
```

#### 5. **ContractorBids** - Quotes from contractors
```sql
- BidId (PK)
- ProjectId (FK)
- ContractorProfileId (FK)
- QuotedPricePerSquareFeet
- TotalEstimatedCost
- EstimatedDurationDays
- BidDescription
- CompletionDeadline
- Status (Pending | Accepted | Rejected | Completed)
```

#### 6. **Contracts** - Accepted agreements
```sql
- ContractId (PK)
- BidId (FK)
- ProjectId (FK)
- StartDate, ExpectedEndDate
- ContractAmount
- ContractStatus (Active | Completed | Terminated)
- TermsAndConditions
```

#### 7. **Payments** - Payment tracking
```sql
- PaymentId (PK)
- ContractId (FK)
- PaymentAmount
- PaymentPercentage
- MilestoneDescription (Foundation | Walls | Roofing | etc)
- MilestonePercentage
- PaymentStatus (Pending | Completed | Failed)
- TransactionId
```

#### 8. **Reviews** - Ratings and reviews
```sql
- ReviewId (PK)
- ContractId (FK)
- ContractorProfileId (FK)
- Rating (0-5)
- ReviewText
- IsAnonymous
```

#### 9. **Messages** - Direct chat between users
```sql
- MessageId (PK)
- SenderId (FK)
- ReceiverId (FK)
- ProjectId (FK)
- MessageContent
- AttachmentUrl
- IsRead
```

#### 10. **Notifications** - In-app notifications
```sql
- NotificationId (PK)
- UserId (FK)
- NotificationType (Project | Bid | Payment | Message)
- NotificationMessage
- IsRead
```

---

## 📱 Platform Components

### 1. **Android Mobile App** (Primary)
- **Purpose**: Main platform for contractors and homeowners
- **Focus**: Offline-first, minimal data usage
- **Tech**: Kotlin, Jetpack Compose, Room DB, Retrofit
- **Key Features**:
  - Location-based project discovery
  - One-click bid submission
  - Real-time notifications
  - In-app chat
  - Integrated payment

### 2. **Web Application** (Secondary)
- **Purpose**: Admin dashboard and detailed management
- **Tech**: React/Vue.js
- **Key Features**:
  - Analytics dashboard
  - User management
  - Project tracking
  - Payment reconciliation

### 3. **Backend API** (ASP.NET Core)
- **RESTful API** with proper error handling
- **JWT Authentication**
- **Rate limiting**
- **Logging and monitoring**

---

## 🔌 API Endpoints

### Authentication
```
POST   /api/auth/register          - Register new user
POST   /api/auth/login             - User login
POST   /api/auth/refresh-token     - Refresh JWT
POST   /api/auth/logout            - Logout
```

### Projects
```
POST   /api/projects               - Create project (Homeowner)
GET    /api/projects/search        - Search projects (with filters)
GET    /api/projects/{id}          - Get project details
PUT    /api/projects/{id}          - Update project
DELETE /api/projects/{id}          - Delete project
```

### Contractors
```
GET    /api/contractors/nearby     - Get nearby contractors
GET    /api/contractors/{id}       - Get contractor profile
PUT    /api/contractors/{id}       - Update contractor profile
GET    /api/contractors/{id}/reviews - Get contractor reviews
```

### Bids
```
POST   /api/bids/submit            - Submit bid (Contractor)
GET    /api/bids/project/{id}      - Get bids for project
PUT    /api/bids/{id}/accept       - Accept bid (Homeowner)
```

### Contracts
```
GET    /api/contracts/{id}         - Get contract details
PUT    /api/contracts/{id}         - Update contract
```

### Payments
```
POST   /api/payments/initiate      - Initiate payment
POST   /api/payments/verify        - Verify payment
GET    /api/payments/contract/{id} - Get payments for contract
```

### Messages
```
GET    /api/messages/{userId}      - Get user conversations
POST   /api/messages/send          - Send message
PUT    /api/messages/{id}/read     - Mark message as read
```

### Notifications
```
GET    /api/notifications          - Get user notifications
PUT    /api/notifications/{id}/read - Mark notification as read
```

---

## 🔐 Security Features

1. **Authentication**: JWT tokens with refresh mechanism
2. **Authorization**: Role-based access control (Homeowner, Contractor)
3. **Data Validation**: Input validation on all endpoints
4. **Encryption**: Passwords hashed with bcrypt
5. **HTTPS**: All API calls over HTTPS
6. **Rate Limiting**: Prevent API abuse
7. **CORS**: Configured for web app domains
8. **SQL Injection Prevention**: Parameterized queries

---

## 💳 Payment Integration

**Supported Gateways**:
- Razorpay (Primary for India)
- PhonePe (UPI)
- Google Pay (UPI)

**Payment Flow**:
1. Homeowner initiates payment
2. Backend creates payment order
3. User completes payment on phone
4. Gateway returns status
5. Backend records payment in database
6. Send notifications to both parties

---

## 📊 Key Features

### Phase 1 (MVP)
- [x] User registration (Homeowner/Contractor)
- [x] Location-based project discovery
- [x] Create projects (Homeowner)
- [x] Submit bids (Contractor)
- [x] Accept bids
- [x] Contractor profiles with ratings
- [x] Basic notifications
- [x] Contract management

### Phase 2
- [ ] In-app messaging/Chat
- [ ] Payment integration (Razorpay)
- [ ] Milestone-based payments
- [ ] Reviews and ratings system
- [ ] Favorites/Saved contractors
- [ ] Project image uploads
- [ ] Progress tracking

### Phase 3
- [ ] Advanced search filters
- [ ] Contractor verification
- [ ] Video call integration
- [ ] Push notifications (FCM)
- [ ] Offline mode (Room DB)
- [ ] Analytics dashboard

---

## 🚀 Deployment

### Development Environment
```bash
# Database
SQL Server (Local or Azure)

# Backend
Visual Studio / VS Code
ASP.NET Core 8.0

# Android
Android Studio
SDK 28+

# Web
Node.js + npm/yarn
```

### Production Environment
```
Backend: Azure App Service / AWS ECS
Database: Azure SQL / AWS RDS
Storage: Azure Blob / AWS S3
CDN: Azure CDN / CloudFlare
```

---

## 📊 Database Setup Instructions

### 1. Using SQL Server Management Studio

```sql
-- Connect to SQL Server
-- Run: DatabaseSchema.sql
```

### 2. Using Connection String
```
Server=RISHABHSHUKLA1;
Database=SeniovelleDB;
Trusted_Connection=True;
TrustServerCertificate=True;
MultipleActiveResultSets=true
```

### 3. Verify Tables Created
```sql
SELECT * FROM INFORMATION_SCHEMA.TABLES 
WHERE TABLE_SCHEMA = 'dbo' 
AND TABLE_NAME LIKE '%'
```

---

## 🎯 Next Steps

### For Backend Development
1. ✅ Create API Models (`ApiModels.cs`)
2. ✅ Create Database Schema (`DatabaseSchema.sql`)
3. ⏭️ Implement Services (Business Logic)
4. ⏭️ Implement Repositories (Data Access)
5. ⏭️ Create Controllers with full logic
6. ⏭️ Add Authentication (JWT)
7. ⏭️ Add validation and error handling
8. ⏭️ Unit tests

### For Android Development
1. Create project structure
2. Setup Retrofit API clients
3. Setup Room database
4. Create authentication screens
5. Build home/search screens
6. Implement bid submission
7. Add notifications
8. Testing & optimization

### For Web Development
1. Setup React/Vue project
2. Create authentication flows
3. Build admin dashboard
4. Analytics pages
5. User management

---

## 📞 Support & Documentation

- **Database Documentation**: See `DatabaseSchema.sql`
- **API Documentation**: Swagger/OpenAPI endpoints
- **Android Structure**: See `ANDROID_PROTOTYPE_STRUCTURE.md`

---

## ✨ Key Differentiators

1. **Local-first**: Focus on neighborhood/area level projects
2. **Simple UX**: Built for average Indian contractors
3. **No fancy features**: Just connect + bid + pay
4. **Offline support**: Core functionality works offline
5. **Low data usage**: Optimized for 2G/3G
6. **Transparent pricing**: Per square feet rates

---

## 📝 License

[Your License Here]

---

## 👥 Team

- **Project Lead**: Rishabh Shukla
- **Status**: In Development

---

## 🎉 Let's Build!

This is an amazing opportunity to revolutionize how construction projects are managed in India. Let's create something that makes life easier for thousands of contractors and homeowners!

**Started**: September 2026
**Target Launch**: December 2026


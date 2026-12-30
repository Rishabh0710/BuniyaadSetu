# 🏗️ BUNIYAAD SETU - Android App Prototype Structure

## Project Overview
**Buniyaad Setu** - A local construction marketplace connecting Homeowners with Contractors

### Tech Stack (Recommended)
- **Language**: Kotlin (Modern Android)
- **Architecture**: MVVM + Clean Architecture
- **UI Framework**: Jetpack Compose (Modern UI) or XML layouts
- **Database**: Room (Local SQLite)
- **Networking**: Retrofit + OkHttp
- **Authentication**: JWT Tokens
- **Maps**: Google Maps API (for location-based search)
- **State Management**: ViewModel + LiveData

---

## 📱 Android App Structure

```
BuniyaadSetAndroid/
│
├── app/
│   ├── src/main/
│   │   ├── java/com/buniyaadsetu/
│   │   │   ├── MainActivity.kt
│   │   │   ├── di/                          # Dependency Injection (Hilt)
│   │   │   │   ├── NetworkModule.kt
│   │   │   │   └── RepositoryModule.kt
│   │   │   │
│   │   │   ├── data/
│   │   │   │   ├── api/                     # Retrofit APIs
│   │   │   │   │   ├── ApiService.kt
│   │   │   │   │   ├── AuthService.kt
│   │   │   │   │   ├── ProjectService.kt
│   │   │   │   │   └── ContractorService.kt
│   │   │   │   │
│   │   │   │   ├── database/                # Room Database
│   │   │   │   │   ├── AppDatabase.kt
│   │   │   │   │   ├── UserDao.kt
│   │   │   │   │   ├── ProjectDao.kt
│   │   │   │   │   └── entities/
│   │   │   │   │       ├── UserEntity.kt
│   │   │   │   │       ├── ProjectEntity.kt
│   │   │   │   │       └── BidEntity.kt
│   │   │   │   │
│   │   │   │   ├── models/                  # Data Models
│   │   │   │   │   ├── User.kt
│   │   │   │   │   ├── Project.kt
│   │   │   │   │   ├── Bid.kt
│   │   │   │   │   ├── Contractor.kt
│   │   │   │   │   └── Location.kt
│   │   │   │   │
│   │   │   │   └── repositories/            # Data Repositories
│   │   │   │       ├── AuthRepository.kt
│   │   │   │       ├── ProjectRepository.kt
│   │   │   │       ├── ContractorRepository.kt
│   │   │   │       └── LocationRepository.kt
│   │   │   │
│   │   │   ├── domain/                      # Business Logic
│   │   │   │   ├── usecases/
│   │   │   │   │   ├── LoginUseCase.kt
│   │   │   │   │   ├── RegisterUseCase.kt
│   │   │   │   │   ├── CreateProjectUseCase.kt
│   │   │   │   │   ├── SearchContractorsUseCase.kt
│   │   │   │   │   └── SubmitBidUseCase.kt
│   │   │   │   │
│   │   │   │   └── models/
│   │   │   │       └── (Domain models if different from DTO)
│   │   │   │
│   │   │   ├── presentation/                # UI Layer (MVVM)
│   │   │   │   ├── viewmodels/
│   │   │   │   │   ├── AuthViewModel.kt
│   │   │   │   │   ├── HomeViewModel.kt
│   │   │   │   │   ├── ProjectViewModel.kt
│   │   │   │   │   └── ContractorViewModel.kt
│   │   │   │   │
│   │   │   │   ├── screens/
│   │   │   │   │   ├── auth/
│   │   │   │   │   │   ├── LoginScreen.kt
│   │   │   │   │   │   ├── RegisterScreen.kt
│   │   │   │   │   │   └── RoleSelectionScreen.kt
│   │   │   │   │   │
│   │   │   │   │   ├── homeowner/
│   │   │   │   │   │   ├── HomeownerHomeScreen.kt
│   │   │   │   │   │   ├── CreateProjectScreen.kt
│   │   │   │   │   │   ├── ProjectDetailsScreen.kt
│   │   │   │   │   │   ├── BidsReceivedScreen.kt
│   │   │   │   │   │   └── ContractorProfileScreen.kt
│   │   │   │   │   │
│   │   │   │   │   ├── contractor/
│   │   │   │   │   │   ├── ContractorHomeScreen.kt
│   │   │   │   │   │   ├── AvailableProjectsScreen.kt
│   │   │   │   │   │   ├── SubmitBidScreen.kt
│   │   │   │   │   │   ├── MyBidsScreen.kt
│   │   │   │   │   │   ├── ActiveProjectsScreen.kt
│   │   │   │   │   │   ├── ContractorProfileScreen.kt
│   │   │   │   │   │   └── EarningsScreen.kt
│   │   │   │   │   │
│   │   │   │   │   ├── common/
│   │   │   │   │   │   ├── ChatScreen.kt
│   │   │   │   │   │   ├── ReviewScreen.kt
│   │   │   │   │   │   ├── NotificationsScreen.kt
│   │   │   │   │   │   ├── MapScreen.kt
│   │   │   │   │   │   └── ProfileScreen.kt
│   │   │   │   │
│   │   │   │   ├── components/              # Reusable UI Components
│   │   │   │   │   ├── ProjectCard.kt
│   │   │   │   │   ├── BidCard.kt
│   │   │   │   │   ├── ContractorCard.kt
│   │   │   │   │   ├── RatingBar.kt
│   │   │   │   │   └── BottomNavigationBar.kt
│   │   │   │   │
│   │   │   │   ├── navigation/
│   │   │   │   │   ├── HomeownerNavGraph.kt
│   │   │   │   │   ├── ContractorNavGraph.kt
│   │   │   │   │   └── RootNavGraph.kt
│   │   │   │   │
│   │   │   │   └── theme/
│   │   │   │       ├── Color.kt
│   │   │   │       ├── Type.kt
│   │   │   │       └── Theme.kt
│   │   │   │
│   │   │   ├── utils/
│   │   │   │   ├── Constants.kt
│   │   │   │   ├── SharedPreferencesHelper.kt
│   │   │   │   ├── DateUtils.kt
│   │   │   │   ├── ValidationUtils.kt
│   │   │   │   └── Extensions.kt
│   │   │   │
│   │   │   └── BuniyaadSetApplication.kt
│   │   │
│   │   └── res/
│   │       ├── drawable/
│   │       ├── values/
│   │       │   ├── colors.xml
│   │       │   ├── strings.xml
│   │       │   └── themes.xml
│   │       └── layout/
│   │
│   ├── build.gradle.kts                     # App build config
│   ├── proguard-rules.pro
│   └── AndroidManifest.xml
│
├── build.gradle.kts                         # Project build config
├── settings.gradle.kts
└── README.md
```

---

## 🔑 Key Features to Implement

### Phase 1 (MVP)
1. ✅ User Registration & Login (Homeowner/Contractor)
2. ✅ Location-based search for projects/contractors
3. ✅ Create project (Homeowner)
4. ✅ Search nearby projects (Contractor)
5. ✅ Submit bids (Contractor)
6. ✅ View bids (Homeowner)
7. ✅ Accept bid & create contract
8. ✅ Basic notifications
9. ✅ Contractor profile with ratings

### Phase 2
1. Chat messaging between users
2. Payment integration (Razorpay/PhonePe)
3. Milestone-based payments
4. Reviews & ratings
5. Favorites/Saved contractors

### Phase 3
1. Advanced filters (rating, experience, price range)
2. Image uploads for projects
3. Progress tracking on projects
4. Push notifications
5. Offline capability

---

## 📱 User Flows

### Homeowner Flow
```
Login → Select Role (Homeowner) → Home Screen 
  → Create Project (Area, Budget, Type)
  → View Bids from Contractors
  → Select Contractor & Accept Bid
  → Payment
  → Track Progress
  → Rate & Review
```

### Contractor Flow
```
Login → Select Role (Contractor) 
  → Setup Profile (Rate/Sq.Ft, Experience, Specialty)
  → Home Screen (Browse Projects)
  → Search by Location
  → View Project Details
  → Submit Bid
  → Track Bids
  → Accepted Projects
  → Get Payment
  → Build Reputation (Reviews)
```

---

## 🎨 UI/UX Guidelines

### Colors (Recommendation)
- **Primary**: #FF9800 (Orange - Construction themed)
- **Secondary**: #2196F3 (Blue)
- **Accent**: #4CAF50 (Green - Success)
- **Background**: #F5F5F5 (Light Gray)
- **Text**: #212121 (Dark)

### Typography
- **Headers**: Roboto Bold, 20-24sp
- **Subheaders**: Roboto Medium, 16-18sp
- **Body**: Roboto Regular, 14-16sp

### Layout Principles
- Bottom Navigation for main sections
- Card-based layouts
- Location-based icons
- Large touch targets (minimum 48dp)

---

## 🔗 API Integration Points

### Authentication
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/logout

### Projects
- POST /api/projects/create
- GET /api/projects/search
- GET /api/projects/{id}
- PUT /api/projects/{id}

### Contractors
- GET /api/contractors/nearby
- GET /api/contractors/{id}
- GET /api/contractors/{id}/reviews

### Bids
- POST /api/bids/submit
- GET /api/bids/project/{projectId}
- PUT /api/bids/{id}/accept

---

## 📦 Required Dependencies

```kotlin
// Kotlin & Coroutines
implementation("org.jetbrains.kotlin:kotlin-stdlib:1.8.10")
implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.7.0")
implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.7.0")

// Android
implementation("androidx.appcompat:appcompat:1.6.1")
implementation("androidx.core:core-ktx:1.10.0")
implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.6.0")

// Jetpack Compose
implementation("androidx.compose.ui:ui:1.5.0")
implementation("androidx.compose.material3:material3:1.0.0")
implementation("androidx.compose.foundation:foundation:1.5.0")

// Navigation
implementation("androidx.navigation:navigation-compose:2.6.0")

// Room Database
implementation("androidx.room:room-runtime:2.5.2")
kapt("androidx.room:room-compiler:2.5.2")
implementation("androidx.room:room-ktx:2.5.2")

// Retrofit
implementation("com.squareup.retrofit2:retrofit:2.9.0")
implementation("com.squareup.retrofit2:converter-gson:2.9.0")
implementation("com.squareup.okhttp3:okhttp:4.10.0")
implementation("com.squareup.okhttp3:logging-interceptor:4.10.0")

// Hilt Dependency Injection
implementation("com.google.dagger:hilt-android:2.46")
kapt("com.google.dagger:hilt-compiler:2.46")

// Google Maps
implementation("com.google.android.gms:play-services-maps:18.1.0")
implementation("com.google.android.gms:play-services-location:21.0.1")

// Image Loading (Coil or Glide)
implementation("io.coil-kt:coil-compose:2.3.0")

// Logging
implementation("com.jakewharton.timber:timber:5.0.1")

// Testing
testImplementation("junit:junit:4.13.2")
androidTestImplementation("androidx.test.espresso:espresso-core:3.5.1")
```

---

## 🚀 Development Steps

1. **Setup Project Structure** - Create the folder hierarchy
2. **Setup Network Layer** - Retrofit API clients
3. **Setup Database** - Room entities and DAOs
4. **Setup Authentication** - Login/Register screens
5. **Build Navigation** - Nav graphs and composables
6. **Implement Homeowner Flow** - Create project, view bids
7. **Implement Contractor Flow** - Browse projects, submit bids
8. **Add Payment Integration** - In-app payments
9. **Add Chat & Notifications** - Real-time messaging
10. **Polish UI/UX** - Design refinements

---

## 📝 Notes

- Use **Kotlin** exclusively (modern language)
- Follow **MVVM + Clean Architecture** pattern
- Use **Jetpack Compose** for modern UI (optional, can use XML)
- Implement **offline-first** approach with Room DB
- Handle **location permissions** properly
- Implement **proper error handling** and loading states
- Add **validation** for user inputs
- Follow **Google Play Store guidelines**


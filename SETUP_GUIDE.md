# 🚀 BUNIYAAD SETU - Setup & Development Guide

## 📋 Prerequisites

Before starting, make sure you have:

- **SQL Server 2019+** installed
- **Visual Studio 2022** (for C#/.NET development)
- **Android Studio 2023+** (for mobile development)
- **.NET SDK 8.0+**
- **Git** configured
- **Postman** or **Insomnia** (for API testing)

---

## 💾 Database Setup

### Step 1: Execute Database Schema

1. Open **SQL Server Management Studio**
2. Connect to your SQL Server instance
3. Open the file: `DatabaseSchema.sql`
4. Execute the entire script

```sql
-- The script will:
-- ✓ Create all 11 tables
-- ✓ Create 12 stored procedures
-- ✓ Create indexes for performance
-- ✓ Insert sample locations data
```

### Step 2: Verify Database Creation

Run this query in SSMS:

```sql
USE SeniovelleDB;

-- Check all tables
SELECT * FROM INFORMATION_SCHEMA.TABLES 
WHERE TABLE_SCHEMA = 'dbo';

-- Should show ~11 tables:
-- Users, Locations, ContractorProfiles, HomeownerProjects,
-- ContractorBids, Contracts, Payments, Reviews, 
-- Notifications, Messages, Favorites
```

### Step 3: Check Stored Procedures

```sql
-- View all stored procedures
SELECT * FROM INFORMATION_SCHEMA.ROUTINES 
WHERE ROUTINE_TYPE = 'PROCEDURE' 
AND ROUTINE_SCHEMA = 'dbo';
```

### Step 4: Insert Sample Data (Optional)

The schema includes sample locations. To add more:

```sql
INSERT INTO Locations (CityName, AreaName, Latitude, Longitude, PostalCode, State) 
VALUES 
('Bangalore', 'Koramangala', 12.9352, 77.6245, '560034', 'Karnataka'),
('Pune', 'Hinjewadi', 18.5912, 73.7999, '411057', 'Maharashtra'),
('Hyderabad', 'Hitech City', 17.3850, 78.5123, '500081', 'Telangana');
```

---

## 🎯 Backend Development Setup

### Step 1: Update Connection String

Edit `appsettings.Development.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=RISHABHSHUKLA1;Database=SeniovelleDB;Trusted_Connection=True;TrustServerCertificate=True;MultipleActiveResultSets=true"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information"
    }
  }
}
```

### Step 2: Install NuGet Packages

Open **Package Manager Console** and run:

```powershell
# Core
Install-Package Microsoft.EntityFrameworkCore
Install-Package Microsoft.EntityFrameworkCore.SqlServer -Version 8.0.0

# Authentication
Install-Package Microsoft.AspNetCore.Authentication.JwtBearer
Install-Package System.IdentityModel.Tokens.Jwt

# Validation
Install-Package FluentValidation
Install-Package FluentValidation.DependencyInjectionExtensions

# Logging
Install-Package Serilog.AspNetCore

# API Documentation
Install-Package Swashbuckle.AspNetCore

# Mapping
Install-Package AutoMapper
Install-Package AutoMapper.Extensions.Microsoft.DependencyInjection

# Password Hashing
Install-Package BCrypt.Net-Next

# Testing
Install-Package xunit
Install-Package Moq
```

### Step 3: Create DbContext

Create `Data/BuniyaadContext.cs`:

```csharp
using Microsoft.EntityFrameworkCore;
using BuniyaadSetu.Models;

namespace BuniyaadSetu.Data
{
    public class BuniyaadContext : DbContext
    {
        public BuniyaadContext(DbContextOptions<BuniyaadContext> options) : base(options)
        {
        }

        // DbSets will be added here for each table
        // DbSet<User> Users { get; set; }
        // DbSet<Project> Projects { get; set; }
        // etc.

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            // Configure relationships here
        }
    }
}
```

### Step 4: Configure Services in Program.cs

```csharp
// Add to Program.cs

// Database
builder.Services.AddDbContext<BuniyaadContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Authentication
var jwtSettings = builder.Configuration.GetSection("JwtSettings");
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtSettings["Issuer"],
            ValidAudience = jwtSettings["Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings["SecretKey"]))
        };
    });

// Swagger
builder.Services.AddSwaggerGen();

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", builder =>
    {
        builder.AllowAnyOrigin()
               .AllowAnyMethod()
               .AllowAnyHeader();
    });
});

// Add this to app pipeline:
app.UseCors("AllowAll");
app.UseAuthentication();
app.UseAuthorization();
app.UseSwagger();
app.UseSwaggerUI();
```

### Step 5: Add JWT Settings to appsettings.json

```json
{
  "JwtSettings": {
    "SecretKey": "your-super-secret-key-at-least-32-characters-long!!!",
    "Issuer": "BuniyaadSetu",
    "Audience": "BuniyaadSetuUsers",
    "ExpirationMinutes": 60
  }
}
```

### Step 6: Run Backend

```bash
cd BuniyaadSetu
dotnet run
```

The API will be available at: `https://localhost:7001`
Swagger UI: `https://localhost:7001/swagger/index.html`

---

## 📱 Android Development Setup

### Step 1: Create New Project

Open **Android Studio** → Create New Project:
- **Template**: Empty Activity (Kotlin)
- **Package Name**: `com.buniyaadsetu`
- **Minimum SDK**: 28 (Android 9.0)
- **Language**: Kotlin

### Step 2: Create Project Structure

```bash
mkdir -p src/main/java/com/buniyaadsetu/{
    di,
    data/{api,database,models,repositories},
    domain/{usecases,models},
    presentation/{viewmodels,screens/{auth,homeowner,contractor,common},components,navigation,theme},
    utils
}
```

### Step 3: Update build.gradle

```gradle
plugins {
    id 'com.android.application'
    id 'kotlin-android'
    id 'com.google.dagger.hilt.android'
    id 'kotlin-kapt'
}

android {
    compileSdk 34
    
    defaultConfig {
        applicationId "com.buniyaadsetu"
        minSdk 28
        targetSdk 34
        versionCode 1
        versionName "1.0.0"
    }

    buildFeatures {
        compose true
    }

    composeOptions {
        kotlinCompilerExtensionVersion "1.5.0"
    }
}

dependencies {
    // Kotlin & Coroutines
    implementation "org.jetbrains.kotlin:kotlin-stdlib:1.8.10"
    implementation "org.jetbrains.kotlinx:kotlinx-coroutines-android:1.7.0"

    // Jetpack
    implementation "androidx.appcompat:appcompat:1.6.1"
    implementation "androidx.core:core-ktx:1.10.0"
    implementation "androidx.lifecycle:lifecycle-runtime-ktx:2.6.0"

    // Jetpack Compose
    implementation "androidx.compose.ui:ui:1.5.0"
    implementation "androidx.compose.material3:material3:1.0.0"
    implementation "androidx.compose.foundation:foundation:1.5.0"

    // Navigation
    implementation "androidx.navigation:navigation-compose:2.6.0"

    // Room Database
    implementation "androidx.room:room-runtime:2.5.2"
    kapt "androidx.room:room-compiler:2.5.2"

    // Retrofit
    implementation "com.squareup.retrofit2:retrofit:2.9.0"
    implementation "com.squareup.retrofit2:converter-gson:2.9.0"

    // Hilt
    implementation "com.google.dagger:hilt-android:2.46"
    kapt "com.google.dagger:hilt-compiler:2.46"
    implementation "androidx.hilt:hilt-navigation-compose:1.0.0"

    // Google Maps
    implementation "com.google.android.gms:play-services-maps:18.1.0"

    // Image Loading
    implementation "io.coil-kt:coil-compose:2.3.0"

    // Testing
    testImplementation "junit:junit:4.13.2"
    androidTestImplementation "androidx.test.espresso:espresso-core:3.5.1"
}
```

### Step 4: Create API Service Interface

Create `data/api/ApiService.kt`:

```kotlin
interface ApiService {
    @POST("api/auth/register")
    suspend fun register(@Body request: RegisterRequest): Response<AuthResponse>

    @POST("api/auth/login")
    suspend fun login(@Body request: LoginRequest): Response<AuthResponse>

    @GET("api/projects/search")
    suspend fun searchProjects(
        @Query("locationId") locationId: Int?,
        @Query("projectType") projectType: String?
    ): Response<List<HomeownerProjectDto>>

    @POST("api/bids/submit")
    suspend fun submitBid(@Body request: SubmitBidRequest): Response<ApiResponse<Int>>

    @GET("api/contractors/nearby")
    suspend fun getNearbyContractors(
        @Query("locationId") locationId: Int,
        @Query("maxDistance") maxDistance: Int = 20
    ): Response<List<ContractorProfileDto>>
}
```

### Step 5: Setup Retrofit Client

Create `di/NetworkModule.kt`:

```kotlin
@Module
@InstallIn(SingletonComponent::class)
object NetworkModule {

    @Provides
    @Singleton
    fun provideRetrofit(): Retrofit {
        return Retrofit.Builder()
            .baseUrl("https://localhost:7001/")
            .addConverterFactory(GsonConverterFactory.create())
            .build()
    }

    @Provides
    @Singleton
    fun provideApiService(retrofit: Retrofit): ApiService {
        return retrofit.create(ApiService::class.java)
    }
}
```

### Step 6: Run Android App

```bash
# In Android Studio
# Tools → Device Manager → Create/Select Emulator → Run
```

---

## 🧪 Testing API Endpoints

### Using Postman

1. Import API endpoints
2. Create environment variable: `base_url = https://localhost:7001`
3. Test endpoints:

```
POST /api/auth/register
Body: {
  "fullName": "Rishabh Shukla",
  "email": "rishabh@example.com",
  "phoneNumber": "9876543210",
  "password": "password123",
  "userType": "Homeowner"
}

Response: {
  "success": true,
  "message": "User registered successfully",
  "token": "eyJhbGc...",
  "user": { ... }
}
```

---

## 📦 Project Structure Summary

```
BuniyaadSetu/
├── BuniyaadSetu/
│   ├── Controllers/
│   ├── Models/
│   ├── Services/
│   ├── Data/
│   ├── appsettings.json
│   └── Program.cs
├── DatabaseSchema.sql
├── README_BUNIYAAD_SETU.md
├── ANDROID_PROTOTYPE_STRUCTURE.md
└── SETUP_GUIDE.md (this file)
```

---

## 🔍 Troubleshooting

### Database Connection Issues

```csharp
// Check connection string format
"Server=COMPUTERNAME;Database=DatabaseName;Trusted_Connection=True;"

// If using SQL Auth instead of Windows Auth:
"Server=server_ip;Database=DatabaseName;User Id=sa;Password=your_password;"
```

### JWT Token Issues

- Ensure `SecretKey` is at least 32 characters
- Check token expiration time
- Verify token format in Authorization header: `Bearer {token}`

### Android API Connection

- Use `10.0.2.2` instead of `localhost` in Android emulator
- For real device, use your machine's actual IP address

---

## ✅ Deployment Checklist

- [ ] Database created and verified
- [ ] Connection string updated
- [ ] JWT secret key configured
- [ ] CORS policies set
- [ ] API tests passing
- [ ] Android app connects to backend
- [ ] Error handling implemented
- [ ] Logging configured
- [ ] Security headers added
- [ ] Rate limiting enabled

---

## 📞 Support

For issues, check:
1. `DatabaseSchema.sql` for DB creation
2. Connection string in `appsettings.json`
3. JWT settings configured
4. CORS enabled for your client origins

**Happy Coding! 🚀**


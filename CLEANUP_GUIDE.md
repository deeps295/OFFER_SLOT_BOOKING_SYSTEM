# Cleanup & Optimization Guide

## Quick Cleanup (Safe to Execute Now)

### Step 1: Remove Build Artifacts

Delete these directories to free up ~150MB+ of space:

```powershell
# From: backend\SmartBooking.API\
Remove-Item -Recurse -Force bin
Remove-Item -Recurse -Force obj
```

Or on Linux/Mac:
```bash
cd backend/SmartBooking.API
rm -rf bin obj
```

### Step 2: Verify .gitignore Files

Run:
```bash
git status
```

**Verify that the following directories are now ignored:**
- `backend/SmartBooking.API/bin/`
- `backend/SmartBooking.API/obj/`
- `frontend/node_modules/` (if exists)
- `frontend/dist/` (if exists)

✅ These files are already created at:
- `.gitignore` (root)
- `backend/SmartBooking.API/.gitignore`
- `backend/SmartBooking.API/.dockerignore`
- `frontend/.gitignore`

---

## Configuration Improvements (Recommended for Production)

### Step 3: Secure JWT Configuration

**Current Issue:** Secrets are stored in `appsettings.json` (committed to repo)

**Solution:** Use environment variables

1. **Update Program.cs** to read from environment:
```csharp
var jwtKey = Environment.GetEnvironmentVariable("JWT_KEY") 
    ?? builder.Configuration["Jwt:Key"] 
    ?? "SmartBookingSuperSecretSecurityKey123!!!";
```

2. **Docker Environment:** Already correctly uses environment variables in `docker-compose.yml`

3. **Local Development:** Create `appsettings.Development.json` (add to `.gitignore`)
```json
{
  "Jwt": {
    "Key": "DevSecretKey12345"
  },
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Database=smartbooking_db;Username=postgres;Password=postgres"
  }
}
```

### Step 4: Frontend Environment Configuration

**Current:** API URL hardcoded in `api.ts`

**Improvement:** Use Vite environment files

1. **Create `frontend/.env.development`:**
```
VITE_API_BASE_URL=http://localhost:5242
```

2. **Create `frontend/.env.production`:**
```
VITE_API_BASE_URL=https://api.yourdomain.com
```

3. **Update `api.ts`:**
```typescript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5242';
```

4. **Add to `.gitignore`:**
```
.env
.env.local
.env.*.local
```

---

## Security Improvements (High Priority)

### Step 5: Upgrade Password Hashing

**Current:** SHA256 (vulnerable)
**Recommended:** bcrypt or Argon2

**For .NET:**

1. **Install NuGet package:**
```bash
cd backend/SmartBooking.API
dotnet add package BCrypt.Net-Next
```

2. **Update `AuthService.cs`:**
```csharp
using BCrypt.Net;

private static string HashPassword(string password)
{
    return BCrypt.Net.BCrypt.HashPassword(password, workFactor: 12);
}

// In LoginAsync, replace line:
// if (user.PasswordHash != hashedInput) return null;
// With:
if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
    return null;
```

3. **Update seed data in `DbInitializer.cs`:**
```csharp
PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123"),
```

---

## Data Seeding Improvements

### Step 6: Make Seeding Optional (For Production)

**Current:** Always seeds on startup

**Recommendation:** Add configuration toggle

1. **Update `appsettings.json`:**
```json
{
  "Database": {
    "Seed": true
  }
}
```

2. **Update `Program.cs`:**
```csharp
var shouldSeed = builder.Configuration.GetValue<bool>("Database:Seed", true);
if (shouldSeed && app.Environment.IsDevelopment())
{
    using (var scope = app.Services.CreateScope())
    {
        var services = scope.ServiceProvider;
        try
        {
            var context = services.GetRequiredService<ApplicationDbContext>();
            DbInitializer.Initialize(context);
        }
        catch (Exception ex)
        {
            var logger = services.GetRequiredService<ILogger<Program>>();
            logger.LogError(ex, "An error occurred while seeding the database.");
        }
    }
}
```

---

## Code Organization Improvements (Optional)

### Step 7: Extract Mock Data (Frontend)

**Current:** Mock data hardcoded in `api.ts` (500+ lines)

**Improvement:** Extract to separate file

1. **Create `frontend/src/services/mockData.ts`:**
```typescript
export const defaultBusiness = { /* ... */ };
export const defaultOffers = [ /* ... */ ];
export const defaultSlots = [ /* ... */ ];
export const defaultBookings = [ /* ... */ ];
```

2. **Update `api.ts`:**
```typescript
import { defaultBusiness, defaultOffers, defaultSlots, defaultBookings } from './mockData';
```

### Step 8: Add Request Logging

**Update `Middleware/ExceptionHandlingMiddleware.cs`:**

Add before `await _next(context);`:
```csharp
_logger.LogInformation("HTTP {Method} {Path} started", context.Request.Method, context.Request.Path);
```

---

## Verification Checklist

After completing above steps:

- [ ] Run `git status` - No `bin/`, `obj/`, `node_modules/` showing
- [ ] Run `dotnet clean && dotnet build` - Succeeds without warnings
- [ ] Run `npm install && npm run build` - Succeeds without errors
- [ ] Test login: Admin login still works after config changes
- [ ] API returns JWT tokens with correct claims
- [ ] Frontend stores token in localStorage

---

## File Size Reduction Summary

| Action | Space Saved |
|--------|------------|
| Delete `bin/` + `obj/` | ~150MB |
| Compress mock data (optional) | ~10KB |
| **Total** | **~150MB** |

---

## Migration to Production Checklist

- [ ] Enable `.gitignore` - commit changes
- [ ] Update password hashing to bcrypt
- [ ] Move all secrets to environment variables
- [ ] Set `Database:Seed = false` in production
- [ ] Disable Swagger in production (remove `|| true` from Program.cs)
- [ ] Update `appsettings.Production.json`
- [ ] Test with production database
- [ ] Set up CI/CD pipeline
- [ ] Enable HTTPS only
- [ ] Add CORS restrictions to specific domains
- [ ] Implement rate limiting
- [ ] Add request/response logging


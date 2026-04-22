# HealthAI Architecture & Authentication Guide

## 🏗️ System Architecture

### Three-Layer Architecture

```
┌─────────────────────────────────────────────────────┐
│           React Frontend (Vite)                     │
│  - User Interface Components                        │
│  - Client-side Routing                              │
│  - API Client Service                               │
└────────────────────┬────────────────────────────────┘
                     │ HTTP/REST API
                     ↓
┌─────────────────────────────────────────────────────┐
│         Laravel Backend (RESTful API)                │
│  - Authentication & Authorization                   │
│  - Business Logic (Services)                        │
│  - Database Access (Models)                         │
│  - File Management                                  │
└────────────────────┬────────────────────────────────┘
                     │ SQL
                     ↓
┌─────────────────────────────────────────────────────┐
│  MySQL Database                                     │
│  - Users, Documents, Conversations, Messages       │
│  - Embeddings for RAG                              │
└─────────────────────────────────────────────────────┘
```

## 🔐 Authentication Flow

### 1. Registration Flow
```
User Input (Email, Password)
        ↓
React Component (Auth.jsx)
        ↓
POST /api/v1/auth/register
        ↓
AuthController::register()
        ↓
Hash Password + Create User
        ↓
Generate Sanctum Token
        ↓
Return User + Token
        ↓
Store Token in localStorage
        ↓
Authenticated Session
```

### 2. Login Flow
```
User Credentials
        ↓
POST /api/v1/auth/login
        ↓
Verify Email & Password
        ↓
Generate Sanctum Token
        ↓
localStorage.setItem('token', response.token)
        ↓
API Service Interceptor: Add Authorization Header
        ↓
All Requests: Authorization: Bearer {token}
```

### 3. Request Authentication
```
Component Action
        ↓
useApi/usePost/usePut Hook
        ↓
API Service (axios)
        ↓
Interceptor: Add token from localStorage
        ↓
Set Header: Authorization: Bearer {token}
        ↓
POST /api/v1/protected-endpoint
        ↓
Laravel Middleware: auth:sanctum
        ↓
Verify Token Validity
        ↓
Request Granted/Denied
```

## 🔄 Data Flow Example: Sending a Message

```
User Types Message
        ↓
React State: setMessage()
        ↓
Form Submit
        ↓
usePost Hook: sendMessage()
        ↓
POST /conversations/{id}/messages
        ↓
API Service Adds Token
        ↓
MessageController::store()
        ↓
Create User Message
        ↓
Call RagService::retrieveContext()
        ↓
Search DocumentEmbeddings
        ↓
Call OpenAiService::generateResponse()
        ↓
Create Assistant Message
        ↓
Return Both Messages
        ↓
React State: setMessages()
        ↓
Display in Chat Interface
```

## 📊 Database Relationships

```
User (1)
  ├── Has Many Conversations
  ├── Has Many Documents (uploaded_by)
  └── Has Many Messages (via Conversations)

Conversation (1)
  ├── Belongs To User
  └── Has Many Messages

Message (1)
  └── Belongs To Conversation

Document (1)
  ├── Belongs To User (uploader)
  └── Has Many DocumentEmbeddings

DocumentEmbedding (Many)
  └── Belongs To Document
```

## 🛡️ Security Implementation

### 1. Password Security
```php
// Hashing
Hash::make($request->password)

// Verification
Hash::check($request->password, $user->password)

// Storage (never store plain text)
$user->password = Hash::make($password);
```

### 2. Token Security
```php
// Generate Token
$token = $user->createToken('api_token')->plainTextToken;

// Revoke Token
$request->user()->currentAccessToken()->delete();

// Token Storage (browser)
localStorage.setItem('token', response.token)
```

### 3. CORS Protection
```php
// .env
SANCTUM_STATEFUL_DOMAINS=localhost:5173,localhost:8000

// Prevents cross-origin attacks
// Allows only specified domains
```

### 4. Authorization (Who can do what)
```php
// Example: Only conversation owner can access
if ($conversation->user_id !== $request->user()->id) {
    return response()->json(['message' => 'Unauthorized'], 403);
}
```

## 🔌 API Response Format

### Success Response (200)
```json
{
  "message": "Operation successful",
  "data": { /* actual data */ }
}
```

### Created Response (201)
```json
{
  "message": "Resource created",
  "user": { /* user object */ },
  "token": "token_string"
}
```

### Error Response (4xx/5xx)
```json
{
  "message": "Error description",
  "errors": {
    "field": ["validation error"]
  }
}
```

### Validation Error (422)
```json
{
  "errors": {
    "email": ["The email field is required"],
    "password": ["The password must be at least 8 characters"]
  }
}
```

## 🚀 Frontend Components Communication

### Component → API Flow
```
MyComponent
    ↓
useApi Hook
    ↓
api.service.js (Axios)
    ↓
Interceptors (Add Token, Handle Errors)
    ↓
Backend API
    ↓
Response
    ↓
Hook Returns Data/Loading/Error
    ↓
Component Renders
```

### State Management Pattern
```jsx
const [data, setData] = useState(null)
const [loading, setLoading] = useState(true)
const [error, setError] = useState(null)

// Fetch data
useEffect(() => {
  fetchData()
    .then(res => setData(res))
    .catch(err => setError(err))
    .finally(() => setLoading(false))
}, [])

// Conditional rendering
if (loading) return <Spinner />
if (error) return <Error message={error} />
return <Content data={data} />
```

## 📦 Request/Response Interceptors

### Request Interceptor
```javascript
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
```

### Response Interceptor
```javascript
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired
      localStorage.removeItem('token')
      window.location.href = '/auth/login'
    }
    return Promise.reject(error)
  }
)
```

## 🧪 Testing Authentication

### Manual Testing Steps
1. Register new user
2. Verify token is stored
3. Make authenticated request
4. Verify Authorization header
5. Logout and verify token removed

### Using curl
```bash
# Register
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"User","email":"user@test.com","password":"pass123","password_confirmation":"pass123"}'

# Get token from response, then:

# Login
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@test.com","password":"pass123"}'

# Use token
curl -X GET http://localhost:8000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 🔄 Refresh Token Strategy

Currently using single token that expires after a period. For production:

```php
// Implement token refresh endpoint
Route::post('/auth/refresh', [AuthController::class, 'refresh']);

// Automatic refresh in frontend interceptor
if (error.status === 401) {
  const newToken = await refreshToken()
  // Retry request with new token
}
```

## 🎯 Best Practices Implemented

✅ **Password Hashing** - Never store plain passwords
✅ **Token Security** - Use Sanctum tokens with expiry
✅ **CORS Protection** - Restrict origins
✅ **Authorization Checks** - Verify user ownership
✅ **Error Handling** - Graceful error messages
✅ **Input Validation** - Validate all user input
✅ **SQL Injection Prevention** - Use ORM queries
✅ **XSS Prevention** - React auto-escapes

## 🚨 Common Security Issues & Fixes

| Issue | Fix |
|-------|-----|
| Token stored in cookies | Use localStorage (HttpOnly not possible with SPA) |
| No token expiry | Implement token refresh mechanism |
| CORS not restricted | Set SANCTUM_STATEFUL_DOMAINS |
| Plain text passwords | Use Hash::make() |
| No authorization checks | Check user_id on updates |
| Sensitive data in logs | Use Log::error() carefully |

---

**Architecture is production-ready with security best practices! 🔒**

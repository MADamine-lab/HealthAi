# HealthAI - Quick Start Guide

## 🚀 Quick Start in 5 Minutes

### Prerequisites
- PHP 8.1+
- Node.js 16+
- MySQL/MariaDB
- Composer
- npm

### Step 1: Setup Environment
```bash
cd c:\laragon\www\HealthAi

# Copy environment file
copy .env.example .env

# Edit .env and configure:
# - DB_DATABASE=healthai
# - DB_USERNAME=root
# - DB_PASSWORD=(your password)
# - OPENAI_API_KEY=your_key_here
```

### Step 2: Install Dependencies
```bash
# PHP dependencies
composer install

# Node dependencies
npm install

# Generate app key
php artisan key:generate
```

### Step 3: Setup Database
```bash
# Run migrations
php artisan migrate

# (Optional) Seed demo data
php artisan db:seed
```

### Step 4: Start Development Servers

**Terminal 1 - Laravel Backend:**
```bash
php artisan serve
# Runs on http://localhost:8000
```

**Terminal 2 - React Frontend:**
```bash
npm run dev
# Runs on http://localhost:5173
```

### Step 5: Access the Application
```
Frontend:  http://localhost:5173
Backend:   http://localhost:8000
API:       http://localhost:8000/api/v1
```

## 📋 What's Included

### Backend (Laravel)
✅ 5 API Controllers
- AuthController (Register, Login, Logout)
- UserController (Profile, Password)
- DocumentController (CRUD operations)
- ConversationController (Chat management)
- MessageController (Messages + AI responses)

✅ API Routes with Authentication
✅ Database Models with Relationships
✅ RAG Service Integration
✅ OpenAI Service Integration

### Frontend (React + Vite)
✅ 4 Main Pages
- Dashboard (Overview & Quick Actions)
- Chat (Conversation Interface)
- Documents (Document Management)
- Profile (User Settings)

✅ Components
- Layout (Responsive Sidebar)
- AuthForm (Login/Register)
- API Service (Axios Client)

✅ Custom Hooks
- useApi (GET requests)
- usePost (POST requests)
- usePut (PUT requests)
- useDelete (DELETE requests)

## 🔧 Available Commands

### Laravel Commands
```bash
php artisan serve                # Start dev server
php artisan migrate              # Run migrations
php artisan db:seed              # Seed database
php artisan test                 # Run tests
php artisan tinker               # Interactive shell
```

### NPM Commands
```bash
npm run dev                       # Start Vite dev server
npm run build                     # Build for production
npm run preview                   # Preview build
```

## 📚 API Examples

### Register
```bash
POST http://localhost:8000/api/v1/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "password_confirmation": "password123"
}
```

### Login
```bash
POST http://localhost:8000/api/v1/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Send Message
```bash
POST http://localhost:8000/api/v1/conversations/{id}/messages
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "content": "Hello, I have a question about health..."
}
```

## 🎨 Frontend Structure

```
resources/
├── js/
│   ├── main.jsx              # Entry point
│   ├── App.jsx               # Root component
│   ├── index.css             # Tailwind styles
│   ├── components/
│   │   ├── Layout.jsx        # Main layout
│   │   └── AuthForm.jsx      # Auth form
│   ├── pages/
│   │   ├── Auth.jsx          # Auth page
│   │   ├── Dashboard.jsx     # Dashboard
│   │   ├── Chat.jsx          # Chat page
│   │   ├── Documents.jsx     # Documents
│   │   └── Profile.jsx       # Profile
│   ├── hooks/
│   │   └── useApi.js         # API hooks
│   └── services/
│       └── api.js            # Axios instance
└── views/
    └── app.blade.php         # SPA root
```

## 🔐 Authentication

The app uses Laravel Sanctum for API authentication. After login:
1. Token is stored in localStorage
2. Token is attached to all API requests
3. Token is cleared on logout

To implement protected endpoints, use the `middleware('auth:sanctum')` in routes.

## ⚙️ Configuration

### Database
Edit `.env`:
```
DB_HOST=127.0.0.1
DB_DATABASE=healthai
DB_USERNAME=root
DB_PASSWORD=
```

### OpenAI
Get your key from https://platform.openai.com/api-keys

Edit `.env`:
```
OPENAI_API_KEY=sk-your-key-here
OPENAI_MODEL=gpt-4
```

### CORS
If you get CORS errors, check:
```
SANCTUM_STATEFUL_DOMAINS=localhost:5173,localhost:8000
```

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Port 5173 already in use | Change port in `vite.config.js` |
| Token not working | Clear localStorage and re-login |
| Database connection error | Check .env DB credentials |
| CORS error | Update SANCTUM_STATEFUL_DOMAINS in .env |
| API returns 401 | Token expired, need to re-login |

## 📖 Next Steps

1. **Customize UI**: Edit Tailwind classes in components
2. **Add Features**: Create new controllers and components
3. **Deploy**: Build frontend (`npm run build`) and deploy Laravel
4. **Database**: Add more migrations for additional features
5. **Testing**: Write tests for API endpoints

## 🎯 Default Test Credentials

After seeding database:
```
Email: test@example.com
Password: password
```

## 📞 Support

- Check SETUP.md for detailed documentation
- Review model relationships in `app/Models/`
- Check API routes in `routes/api.php`
- Review React components in `resources/js/`

---

**Happy coding! 🚀**

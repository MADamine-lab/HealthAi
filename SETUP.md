# HealthAI - Complete Setup Guide

HealthAI is an AI-powered health assistant built with Laravel backend and React Vite frontend, featuring RAG (Retrieval-Augmented Generation) capabilities with OpenAI integration.

## Project Structure

```
HealthAi/
├── app/
│   ├── Http/Controllers/          # API Controllers
│   │   ├── AuthController.php      # Authentication (register, login, logout)
│   │   ├── UserController.php      # User profile management
│   │   ├── DocumentController.php  # Medical documents CRUD
│   │   ├── ConversationController.php # Chat conversations
│   │   └── MessageController.php   # Messages & AI responses
│   ├── Models/                     # Database models
│   │   ├── User.php
│   │   ├── Document.php
│   │   ├── DocumentEmbedding.php
│   │   ├── Conversation.php
│   │   └── Message.php
│   └── Services/                   # Business logic
│       ├── OpenAiService.php       # OpenAI integration
│       └── RagService.php          # RAG implementation
├── resources/
│   ├── js/                         # React frontend
│   │   ├── main.jsx                # React entry point
│   │   ├── App.jsx                 # Main app component
│   │   ├── components/             # Reusable components
│   │   ├── pages/                  # Page components
│   │   ├── hooks/                  # Custom React hooks
│   │   └── services/               # API client
│   └── views/                      # Blade templates
│       └── app.blade.php           # SPA root template
├── routes/
│   ├── api.php                     # API routes
│   └── web.php                     # Web routes
├── database/
│   └── migrations/                 # Database migrations
└── storage/                        # File storage
```

## Installation Steps

### 1. Backend Setup

```bash
# Navigate to project
cd c:\laragon\www\HealthAi

# Install PHP dependencies
composer install

# Create environment file
copy .env.example .env

# Configure database in .env
# Set DB_CONNECTION, DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME, DB_PASSWORD

# Generate app key
php artisan key:generate

# Run migrations
php artisan migrate

# Set up OpenAI API (add to .env)
OPENAI_API_KEY=your_openai_key_here
```

### 2. Frontend Setup

```bash
# Install Node dependencies
npm install

# Start Vite development server (in another terminal)
npm run dev

# Build for production
npm run build
```

### 3. Laravel Setup

```bash
# Start Laravel development server
php artisan serve

# Access the application
# Frontend: http://localhost:5173
# Backend API: http://localhost:8000/api/v1
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/logout` - Logout (requires auth)
- `GET /api/v1/auth/me` - Get current user (requires auth)

### User Profile
- `GET /api/v1/users/profile` - Get user profile
- `PUT /api/v1/users/profile` - Update profile
- `POST /api/v1/users/change-password` - Change password

### Documents
- `GET /api/v1/documents` - List documents (with search & filter)
- `POST /api/v1/documents` - Upload document
- `GET /api/v1/documents/{id}` - Get document
- `PUT /api/v1/documents/{id}` - Update document
- `DELETE /api/v1/documents/{id}` - Delete document

### Conversations
- `GET /api/v1/conversations` - List user conversations
- `POST /api/v1/conversations` - Create conversation
- `GET /api/v1/conversations/{id}` - Get conversation with messages
- `PUT /api/v1/conversations/{id}` - Update conversation
- `DELETE /api/v1/conversations/{id}` - Delete conversation
- `POST /api/v1/conversations/{id}/archive` - Archive conversation

### Messages
- `GET /api/v1/conversations/{id}/messages` - List messages
- `POST /api/v1/conversations/{id}/messages` - Send message (AI responds automatically)
- `GET /api/v1/conversations/{id}/messages/{msgId}` - Get message
- `DELETE /api/v1/conversations/{id}/messages/{msgId}` - Delete message

## Features

### 1. Authentication
- User registration and login with JWT tokens
- Sanctum authentication for API security
- Password hashing and secure storage

### 2. RAG System
- Document indexing with embeddings
- Semantic search capabilities
- Context-aware AI responses

### 3. Chat Interface
- Real-time conversations with AI
- Message history
- Automatic conversation titles

### 4. Document Management
- Upload and manage medical documents
- Document categorization
- Search across documents
- Full-text search capabilities

### 5. User Profiles
- Manage personal health information
- Medical history tracking
- Password management

## Frontend Components

### Pages
- **Dashboard** - Overview, quick actions, stats
- **Chat** - Conversation interface with AI
- **Documents** - Document management & search
- **Profile** - User profile & settings

### Components
- **Layout** - Sidebar navigation, responsive design
- **AuthForm** - Login/register form
- **API Service** - Axios instance with interceptors

### Hooks
- `useApi` - Fetch data
- `usePost` - Send POST requests
- `usePut` - Send PUT requests
- `useDelete` - Send DELETE requests

## Database Schema

### Users Table
- id, name, email, password
- role, date_of_birth, gender
- phone, medical_history
- timestamps

### Documents Table
- id, title, content, source
- category, language
- uploaded_by (foreign key to users)
- is_active
- timestamps

### Document Embeddings Table
- id, document_id
- chunk_text, chunk_index
- embedding (JSON), token_count
- timestamps

### Conversations Table
- id, user_id
- title, status
- timestamps

### Messages Table
- id, conversation_id
- role (user/assistant)
- content, sources (JSON)
- tokens_used
- timestamps

## Environment Variables

```env
APP_NAME=HealthAI
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=healthai
DB_USERNAME=root
DB_PASSWORD=

OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-4

SANCTUM_STATEFUL_DOMAINS=localhost:5173,localhost:8000
SESSION_DOMAIN=localhost
```

## Development Workflow

### Start Development
```bash
# Terminal 1: Laravel backend
php artisan serve

# Terminal 2: React frontend
npm run dev

# Terminal 3: (Optional) Watch for changes
php artisan tinker
```

### Testing

```bash
# Run tests
php artisan test

# Run specific test
php artisan test tests/Feature/AuthTest.php
```

## Troubleshooting

### CORS Issues
Ensure `SANCTUM_STATEFUL_DOMAINS` is correctly set in `.env`

### API Token Missing
Check localStorage for token: `localStorage.getItem('token')`

### Vite Port Conflict
Change Vite port in `vite.config.js` if 5173 is in use

### Database Connection
Verify database credentials in `.env` and MySQL is running

## Performance Optimization

- Document embeddings are cached
- Message pagination (50 items per page)
- Lazy loading of React components
- Tailwind CSS for minimal CSS

## Security Features

- Laravel Sanctum for API authentication
- Password hashing with bcrypt
- CORS protection
- SQL injection prevention with ORM
- XSS protection with React

## Future Enhancements

- [ ] Real-time updates with WebSockets
- [ ] File upload with file storage
- [ ] Advanced document processing
- [ ] Medical data encryption
- [ ] Multi-language support
- [ ] Analytics dashboard
- [ ] Doctor/patient roles
- [ ] Appointment scheduling

## Support & Documentation

- Laravel: https://laravel.com/docs
- React: https://react.dev
- Vite: https://vitejs.dev
- OpenAI: https://platform.openai.com/docs

## License

All rights reserved © 2024

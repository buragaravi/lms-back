# Code Reviewer Backend

AI-Powered Local Code-Reviewer Backend API

## Features

- ✅ User authentication (JWT)
- ✅ Task management
- ✅ Code submission and review
- ✅ AI-powered code review via Ollama + CodeLlama
- ✅ Multi-strategy plagiarism detection
- ✅ Scoring engine with XP calculation
- ✅ Gamification (XP, levels, badges)
- ✅ Modular, reusable architecture

## Tech Stack

- **Runtime**: Node.js (>=18)
- **Framework**: Express.js
- **Database**: MongoDB (with Mongoose)
- **Authentication**: JWT
- **Validation**: Joi
- **LLM**: Ollama + CodeLlama

## Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration files
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Express middleware
│   ├── models/          # Mongoose schemas
│   ├── repositories/    # Data access layer
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── utils/           # Helper functions
│   └── server.js        # Entry point
├── logs/                # Log files
├── .env                 # Environment variables
└── package.json
```

## Setup

### Prerequisites

- Node.js >= 18
- MongoDB (local or Docker)
- Ollama installed with CodeLlama model pulled

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start MongoDB**
   ```bash
   # Local MongoDB
   mongod

   # Or using Docker
   docker run -d -p 27017:27017 --name mongodb mongo
   ```

4. **Start Ollama**
   ```bash
   ollama serve
   # In another terminal
   ollama pull codellama
   ```

5. **Run the server**
   ```bash
   # Development
   npm run dev

   # Production
   npm start
   ```

## Environment Variables

See `.env.example` for all available environment variables.

Key variables:
- `PORT`: Server port (default: 5000)
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: Secret for JWT tokens
- `OLLAMA_URL`: Ollama server URL (default: http://localhost:11434)
- `OLLAMA_MODEL`: Model name (default: codellama)

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Tasks
- `GET /api/tasks` - Get all tasks (with filters)
- `GET /api/tasks/:id` - Get single task
- `POST /api/tasks` - Create task (admin)
- `PUT /api/tasks/:id` - Update task (admin)
- `DELETE /api/tasks/:id` - Delete task (admin)

### Submissions
- `POST /api/submissions` - Submit code for review
- `GET /api/submissions` - Get user's submissions
- `GET /api/submissions/:id` - Get submission with review

### Users
- `GET /api/users/:id/progress` - Get user progress
- `GET /api/users/leaderboard` - Get leaderboard

## Architecture

The backend follows a **layered architecture**:

1. **Routes** → Define endpoints
2. **Controllers** → Handle requests/responses
3. **Services** → Business logic
4. **Repositories** → Data access
5. **Models** → Database schemas

### Repository Pattern

All data access goes through repositories, making it:
- Easy to test (mock repositories)
- Database-agnostic (can switch databases)
- Reusable across projects

### Service Layer

Business logic is separated into services:
- `ReviewService` - Orchestrates code review workflow
- `LLMService` - Handles Ollama communication
- `PlagiarismService` - Multi-strategy plagiarism detection
- `ScoringService` - Score calculation
- `XPService` - XP and level management

## Development

### Running in Development

```bash
npm run dev
```

Uses nodemon for auto-reload.

### Testing

```bash
npm test              # Run all tests
npm run test:unit     # Unit tests only
npm run test:integration  # Integration tests only
```

### Linting

```bash
npm run lint          # Check for issues
npm run lint:fix      # Auto-fix issues
```

## Code Review Workflow

1. User submits code → `POST /api/submissions`
2. Submission saved (status: 'reviewing')
3. Fingerprint created and stored
4. Plagiarism detection (fingerprint + AST + LLM)
5. LLM review generated via Ollama
6. Final score calculated
7. XP awarded to user
8. Submission updated with review

## Plagiarism Detection

Uses three strategies:
1. **Fingerprint matching** (50% weight) - Exact hash matches
2. **AST similarity** (30% weight) - Structural comparison
3. **LLM semantic** (20% weight) - Semantic comparison

## Scoring

Final score formula:
```
final = (quality * 0.4) + (readability * 0.2) + 
        (cleanliness * 0.2) + (optimization * 0.2) - 
        plagiarismPenalty
```

XP multipliers:
- >= 90: 1.2x
- 75-89: 1.0x
- 60-74: 0.7x
- < 60: 0.3x

## Logging

Logs are written to:
- Console (development)
- `logs/combined.log` (all logs)
- `logs/error.log` (errors only)

## Security

- JWT authentication
- Password hashing (bcrypt)
- Input validation (Joi)
- Rate limiting
- Helmet security headers
- CORS configuration

## Error Handling

Centralized error handling:
- Validation errors → 400
- Authentication errors → 401
- Authorization errors → 403
- Not found → 404
- Server errors → 500

## Future Enhancements

- [ ] WebSocket for real-time updates
- [ ] Redis caching
- [ ] Queue system for async reviews
- [ ] More language support
- [ ] RAG for context-aware reviews
- [ ] Docker containerization

## License

MIT


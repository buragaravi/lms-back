# Quick Fix: JWT_SECRET Error

## 🔴 Error
```
secretOrPrivateKey must have a value
```

## ✅ Solution

### Step 1: Create `.env` file

Create a file named `.env` in the `backend/` directory.

### Step 2: Copy this content (with generated JWT_SECRET):

```env
# Server Configuration
PORT=7000
NODE_ENV=development

# MongoDB Configuration
MONGO_URI=mongodb://localhost:27017/code-reviewer

# JWT Configuration (REQUIRED!)
JWT_SECRET=8da4b5a436dbaa49df64b409824657c496233bfe696e0f43068916a509ac323d
JWT_EXPIRES_IN=24h

# Ollama Configuration
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=codellama

# CORS Configuration
CORS_ORIGIN=http://localhost:3001

# Logging
LOG_LEVEL=info
LOG_FILE=logs/app.log

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Scoring Configuration
SCORING_WEIGHTS_QUALITY=0.4
SCORING_WEIGHTS_READABILITY=0.2
SCORING_WEIGHTS_CLEANLINESS=0.2
SCORING_WEIGHTS_OPTIMIZATION=0.2
PLAGIARISM_PENALTY_MAX=30

# XP Configuration
XP_MULTIPLIER_EXCELLENT=1.2
XP_MULTIPLIER_GOOD=1.0
XP_MULTIPLIER_AVERAGE=0.7
XP_MULTIPLIER_POOR=0.3

# Plagiarism Detection
PLAGIARISM_FINGERPRINT_WEIGHT=0.5
PLAGIARISM_AST_WEIGHT=0.3
PLAGIARISM_LLM_WEIGHT=0.2
PLAGIARISM_THRESHOLD_SUSPICIOUS=20
PLAGIARISM_THRESHOLD_LIKELY=50
```

### Step 3: Restart the server

```bash
# Stop the current server (Ctrl+C)
# Then restart:
npm run dev
```

---

## ✅ What Was Fixed

1. ✅ Added JWT_SECRET validation in auth controller
2. ✅ Added environment variable check on server startup
3. ✅ Generated secure JWT_SECRET for you
4. ✅ Updated CORS_ORIGIN to port 3001

---

## 🎯 After Fix

The server will:
- ✅ Validate JWT_SECRET on startup
- ✅ Show clear error if missing
- ✅ Generate tokens successfully
- ✅ Work with frontend on port 3001

**Create the `.env` file and restart the server!** 🚀


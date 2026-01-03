# Environment Variables Setup

## ⚠️ IMPORTANT: JWT_SECRET Error Fix

The error `secretOrPrivateKey must have a value` occurs because the `.env` file is missing or `JWT_SECRET` is not set.

## ✅ Solution

### Step 1: Create `.env` file in `backend/` directory

Create a file named `.env` in the `backend` folder with the following content:

```env
# Server Configuration
PORT=7000
NODE_ENV=development

# MongoDB Configuration
MONGO_URI=mongodb://localhost:27017/code-reviewer

# JWT Configuration (REQUIRED - Change this to a secure random string!)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-min-32-chars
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

### Step 2: Generate a Secure JWT_SECRET

**Option 1: Use Node.js to generate a random secret**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Option 2: Use online generator**
- Visit: https://generate-secret.vercel.app/32
- Copy the generated secret
- Replace `JWT_SECRET` value in `.env`

**Option 3: Use a strong password**
- At least 32 characters
- Mix of letters, numbers, and symbols
- Example: `MySuperSecretJWTKey2024!@#$%^&*()_+`

### Step 3: Restart the Server

After creating the `.env` file, restart your backend server:

```bash
cd backend
npm run dev
```

---

## ✅ Verification

The server will now:
1. ✅ Check for required environment variables on startup
2. ✅ Show clear error if JWT_SECRET is missing
3. ✅ Validate JWT_SECRET length (warns if < 32 chars)
4. ✅ Generate tokens successfully

---

## 🔒 Security Note

**IMPORTANT:** 
- Never commit `.env` file to git (it's in .gitignore)
- Use a strong, random JWT_SECRET in production
- Change the default JWT_SECRET before deploying
- Keep JWT_SECRET secret and secure

---

## 📝 Quick Fix Command

If you want to quickly generate and set JWT_SECRET:

**Windows PowerShell:**
```powershell
# Generate secret
$secret = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | % {[char]$_})
Write-Host "JWT_SECRET=$secret"
```

**Or use Node.js:**
```bash
node -e "console.log('JWT_SECRET=' + require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output and add it to your `.env` file.

---

**After creating the `.env` file, restart the server and the error will be resolved!** ✅


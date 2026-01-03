# Port Configuration Fix

## Issue: ERR_UNSAFE_PORT on Port 6000

Chrome and other browsers block certain ports for security reasons. Port 6000 is one of these **unsafe ports**.

## ✅ Solution

The default port has been changed from **6000** to **5000** in `server.js`.

## Safe Ports to Use

Common safe ports for development:
- ✅ **3000** - Common for React/Next.js frontend
- ✅ **5000** - Common for Express backend (now default)
- ✅ **8000** - Alternative backend port
- ✅ **3001, 3002, etc.** - Additional frontend ports
- ✅ **5001, 5002, etc.** - Additional backend ports

## Unsafe Ports (Blocked by Chrome)

These ports are blocked and will cause `ERR_UNSAFE_PORT`:
- ❌ 6000
- ❌ 6001
- ❌ 6002
- ❌ And many others (see Chrome's blocked port list)

## How to Fix

### Option 1: Use Default Port (5000)

The server now defaults to port **5000**. Just restart:

```bash
npm run dev
```

Then access: `http://localhost:5000/health`

### Option 2: Set Custom Port in .env

If you want a different port, create/update `.env`:

```bash
# backend/.env
PORT=5000
```

Or use any other safe port:
```bash
PORT=8000
```

### Option 3: Use Environment Variable

```bash
# Linux/Mac
PORT=5000 npm run dev

# Windows PowerShell
$env:PORT=5000; npm run dev

# Windows CMD
set PORT=5000 && npm run dev
```

## Verify Port is Correct

1. Check `server.js` line 74:
   ```javascript
   const PORT = process.env.PORT || 5000; // Should be 5000, not 6000
   ```

2. Check your `.env` file (if exists):
   ```bash
   PORT=5000  # Should be 5000 or another safe port
   ```

3. Restart the server:
   ```bash
   npm run dev
   ```

4. Test the health endpoint:
   ```bash
   curl http://localhost:5000/health
   # Or open in browser: http://localhost:5000/health
   ```

## Expected Response

When working correctly, you should see:

```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "uptime": 123.456
}
```

## Troubleshooting

### Still Getting ERR_UNSAFE_PORT?

1. **Check if .env file exists** and has `PORT=6000`:
   ```bash
   # Remove or change it
   PORT=5000
   ```

2. **Check if port is already in use**:
   ```bash
   # Linux/Mac
   lsof -i :5000
   
   # Windows
   netstat -ano | findstr :5000
   ```

3. **Try a different port**:
   ```bash
   PORT=8000 npm run dev
   ```

4. **Clear browser cache** and try again

## Port Configuration Summary

| File | Location | Current Value |
|------|----------|--------------|
| `server.js` | Line 74 | `5000` (default) |
| `.env.example` | `PORT=` | `5000` |
| Your `.env` | `PORT=` | Should be `5000` or safe port |

## Next Steps

1. ✅ Port changed to 5000 in `server.js`
2. ✅ `.env.example` created with correct port
3. 🔄 **You need to**: Restart your server
4. 🔄 **You need to**: Check/create `.env` file if you have one

---

**The server should now work on port 5000!** 🎉


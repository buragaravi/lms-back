# API Documentation
## Code Reviewer Backend API

Complete API documentation for the AI-Powered Code Reviewer backend.

**Base URL:** `http://localhost:7000/api`

**Swagger UI:** `http://localhost:7000/api-docs`

---

## Table of Contents

1. [Authentication](#authentication)
2. [Tasks](#tasks)
3. [Submissions](#submissions)
4. [Users](#users)
5. [Health Check](#health-check)
6. [Error Responses](#error-responses)
7. [Authentication](#authentication-header)

---

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### Register User

**POST** `/api/auth/register`

Register a new user account.

**Request Body:**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "username": "johndoe",
      "email": "john@example.com",
      "role": "student",
      "xp": 0,
      "level": 1
    }
  }
}
```

**Error Responses:**
- `400` - Validation error
- `409` - User already exists

---

### Login User

**POST** `/api/auth/login`

Login with username/email and password.

**Request Body:**
```json
{
  "usernameOrEmail": "johndoe",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "username": "johndoe",
      "email": "john@example.com",
      "role": "student",
      "xp": 1500,
      "level": 2,
      "badges": ["first-submission"]
    }
  }
}
```

**Error Responses:**
- `401` - Invalid credentials

---

### Get Current User

**GET** `/api/auth/me`

Get current authenticated user profile.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "username": "johndoe",
      "email": "john@example.com",
      "role": "student",
      "xp": 1500,
      "level": 2,
      "badges": ["first-submission"],
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

---

## Tasks Endpoints

### Get All Tasks

**GET** `/api/tasks`

Get list of all tasks with optional filters.

**Query Parameters:**
- `language` (optional) - Filter by language (javascript, python, java, etc.)
- `difficulty` (optional) - Filter by difficulty (easy, medium, hard)
- `page` (optional) - Page number (default: 1)
- `limit` (optional) - Items per page (default: 10)

**Example:**
```
GET /api/tasks?language=javascript&difficulty=easy&page=1&limit=10
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "tasks": [
      {
        "id": "507f1f77bcf86cd799439011",
        "title": "Reverse a String",
        "description": "Write a function to reverse a string",
        "language": "javascript",
        "difficulty": "easy",
        "starterCode": "function reverseString(str) { }",
        "testCases": [
          {
            "input": "hello",
            "expectedOutput": "olleh"
          }
        ],
        "xpReward": 100
      }
    ],
    "pagination": {
      "total": 50,
      "page": 1,
      "pages": 5,
      "limit": 10
    }
  }
}
```

---

### Get Single Task

**GET** `/api/tasks/:id`

Get a single task by ID.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "task": {
      "id": "507f1f77bcf86cd799439011",
      "title": "Reverse a String",
      "description": "Write a function to reverse a string",
      "language": "javascript",
      "difficulty": "easy",
      "starterCode": "function reverseString(str) { }",
      "testCases": [
        {
          "input": "hello",
          "expectedOutput": "olleh"
        }
      ],
      "xpReward": 100
    }
  }
}
```

**Error Responses:**
- `404` - Task not found

---

### Create Task (Admin Only)

**POST** `/api/tasks`

Create a new task. Requires admin role.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "title": "Reverse a String",
  "description": "Write a function to reverse a string",
  "language": "javascript",
  "difficulty": "easy",
  "starterCode": "function reverseString(str) { }",
  "testCases": [
    {
      "input": "hello",
      "expectedOutput": "olleh"
    }
  ],
  "xpReward": 100
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "task": {
      "id": "507f1f77bcf86cd799439011",
      "title": "Reverse a String",
      ...
    }
  }
}
```

**Error Responses:**
- `400` - Validation error
- `401` - Unauthorized
- `403` - Admin access required

---

### Update Task (Admin Only)

**PUT** `/api/tasks/:id`

Update an existing task. Requires admin role.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:** Same as Create Task

**Response (200):**
```json
{
  "success": true,
  "message": "Task updated successfully",
  "data": {
    "task": { ... }
  }
}
```

---

### Delete Task (Admin Only)

**DELETE** `/api/tasks/:id`

Delete a task. Requires admin role.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

---

## Submissions Endpoints

### Submit Code for Review

**POST** `/api/submissions`

Submit code for AI-powered review. This endpoint:
1. Saves the submission
2. Creates a fingerprint for plagiarism detection
3. Checks for plagiarism
4. Generates LLM review
5. Calculates final score
6. Awards XP to user

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "taskId": "507f1f77bcf86cd799439011",
  "code": "function reverseString(str) {\n  return str.split(\"\").reverse().join(\"\");\n}",
  "language": "javascript"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Code submitted and reviewed successfully",
  "data": {
    "submission": {
      "id": "507f1f77bcf86cd799439011",
      "userId": "507f1f77bcf86cd799439012",
      "taskId": "507f1f77bcf86cd799439011",
      "code": "function reverseString(str) {...}",
      "language": "javascript",
      "status": "completed",
      "finalScore": 95,
      "xpEarned": 120
    },
    "review": {
      "score": 95,
      "breakdown": {
        "readability": 98,
        "optimization": 90,
        "cleanliness": 95,
        "logic": 97
      },
      "improvements": ["Use descriptive variable names"],
      "mistakes": [],
      "bestPractices": ["Use const for variables not reassigned"],
      "explanation": "Excellent implementation with minor improvements recommended."
    },
    "plagiarism": {
      "score": 0,
      "matches": [],
      "status": "clean"
    },
    "finalScore": 95,
    "xpEarned": 120
  }
}
```

**Error Responses:**
- `400` - Validation error
- `401` - Unauthorized

---

### Get User's Submissions

**GET** `/api/submissions`

Get all submissions for the current user.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `taskId` (optional) - Filter by task ID

**Response (200):**
```json
{
  "success": true,
  "data": {
    "submissions": [
      {
        "id": "507f1f77bcf86cd799439011",
        "taskId": {
          "id": "507f1f77bcf86cd799439011",
          "title": "Reverse a String",
          "difficulty": "easy",
          "language": "javascript"
        },
        "finalScore": 95,
        "xpEarned": 120,
        "status": "completed",
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ]
  }
}
```

---

### Get Single Submission

**GET** `/api/submissions/:id`

Get a single submission with full review details.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "submission": {
      "id": "507f1f77bcf86cd799439011",
      "userId": "507f1f77bcf86cd799439012",
      "taskId": "507f1f77bcf86cd799439011",
      "code": "function reverseString(str) {...}",
      "language": "javascript",
      "review": {
        "score": 95,
        "breakdown": { ... },
        "improvements": [...],
        "mistakes": [...],
        "bestPractices": [...],
        "explanation": "..."
      },
      "plagiarism": {
        "score": 0,
        "matches": []
      },
      "finalScore": 95,
      "xpEarned": 120,
      "status": "completed"
    }
  }
}
```

**Error Responses:**
- `403` - Access denied (not your submission)
- `404` - Submission not found

---

## Users Endpoints

### Get User Progress

**GET** `/api/users/:id/progress`

Get user progress including XP, level, badges, and statistics.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "username": "johndoe",
      "email": "john@example.com",
      "xp": 1500,
      "level": 2,
      "badges": ["first-submission", "perfect-score"]
    },
    "progress": {
      "currentXP": 1500,
      "currentLevel": 2,
      "xpInCurrentLevel": 500,
      "xpNeeded": 1000,
      "progress": 50
    },
    "statistics": {
      "total": 10,
      "completed": 8,
      "pending": 2,
      "averageScore": 85
    }
  }
}
```

**Error Responses:**
- `403` - Access denied (can only view your own progress unless admin)

---

### Get Leaderboard

**GET** `/api/users/leaderboard`

Get top users by XP. Public endpoint.

**Query Parameters:**
- `limit` (optional) - Number of users to return (default: 10)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "leaderboard": [
      {
        "rank": 1,
        "username": "alice",
        "xp": 5000,
        "level": 5,
        "badges": ["expert", "perfect-score"]
      },
      {
        "rank": 2,
        "username": "bob",
        "xp": 3500,
        "level": 4,
        "badges": ["advanced"]
      }
    ]
  }
}
```

---

## Health Check

### Health Check

**GET** `/health`

Check if the server is running.

**Response (200):**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "uptime": 123.456
}
```

---

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "message": "Error message",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

### HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate resource)
- `500` - Internal Server Error

---

## Authentication Header

For protected endpoints, include the JWT token in the Authorization header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Getting a Token

1. Register a new user: `POST /api/auth/register`
2. Or login: `POST /api/auth/login`
3. Copy the `token` from the response
4. Use it in subsequent requests

### Token Expiration

Tokens expire after 24 hours (configurable via `JWT_EXPIRES_IN`). When expired, you'll receive a `401 Unauthorized` response. Simply login again to get a new token.

---

## Rate Limiting

API endpoints are rate-limited:
- **Limit:** 100 requests per 15 minutes per IP
- **Window:** 15 minutes
- **Response:** `429 Too Many Requests` when exceeded

---

## Swagger UI

Interactive API documentation is available at:

**http://localhost:7000/api-docs**

Features:
- ✅ Try out endpoints directly
- ✅ See request/response schemas
- ✅ Test authentication
- ✅ View examples
- ✅ Download OpenAPI spec

---

## Example Workflow

### 1. Register User
```bash
POST /api/auth/register
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123"
}
```

### 2. Get Tasks
```bash
GET /api/tasks?language=javascript&difficulty=easy
```

### 3. Submit Code
```bash
POST /api/submissions
Authorization: Bearer <token>
{
  "taskId": "...",
  "code": "function reverseString(str) {...}",
  "language": "javascript"
}
```

### 4. Check Progress
```bash
GET /api/users/:id/progress
Authorization: Bearer <token>
```

---

## Support

For issues or questions:
- Check Swagger UI: `http://localhost:7000/api-docs`
- Review error messages in responses
- Check server logs in `backend/logs/`

---

**Last Updated:** 2024-01-01


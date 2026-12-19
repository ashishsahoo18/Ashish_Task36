# Task 36 — JWT Authentication (MERN Stack)

A full-stack JSON Web Token (JWT) authentication application built with **Express.js**, **Node.js**, **bcryptjs**, **jsonwebtoken**, and **React (Vite)**. Users can register, log in to receive a 1-hour signed JWT, access a protected API endpoint using a `Bearer` token, and log out cleanly.

> **Important Note on Persistence:** Per the assignment specification, registered users are stored in an **in-memory JavaScript array** (`users` in `backend/controllers/authController.js`) rather than MongoDB or a SQL database. Restarting or redeploying the backend server clears all registered users.

---

## Features

- **User Registration (`POST /register`)**: Validates required fields, enforces minimum password length, prevents duplicate usernames (`409 Conflict`), and hashes passwords with `bcryptjs` before storing them in memory.
- **User Login (`POST /login`)**: Verifies credentials against hashed passwords with `bcryptjs.compare` and issues a signed JWT expiring in `1h`.
- **Protected Route (`GET /protected`)**: Guarded by dedicated Express middleware (`middleware/auth.js`) that parses `Authorization: Bearer <token>`, returns `401` when missing/malformed and `403` when invalid or expired, and returns a personalized welcome message on success.
- **Responsive React UI**: Clean card-based interface with registration, login, live session status indicator, `localStorage` JWT persistence, protected route verification, loading spinners, inline validation, error/success banners, and immediate logout cleanup.
- **CORS & Health Check**: Configurable origin allowlist via `CLIENT_URL` and a `GET /` health-check endpoint.

---

## Technologies Used

### Backend
- Node.js & Express.js (`express`)
- JSON Web Tokens (`jsonwebtoken`)
- Password Hashing (`bcryptjs`)
- Cross-Origin Resource Sharing (`cors`)
- Environment Variables (`dotenv`)
- Development Auto-Reload (`nodemon`)

### Frontend
- React 18 (`react`, `react-dom`)
- Vite (`vite`, `@vitejs/plugin-react`)
- Fetch API & Browser `localStorage`
- Modern Responsive CSS3

---

## Folder Structure

```text
Task36_JWT_Auth/
├── backend/
│   ├── controllers/
│   │   └── authController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   └── authRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.jsx
│   │   │   ├── Protected.jsx
│   │   │   └── Register.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── docs/
│   ├── live-ui-authenticated.png
│   ├── ui-authenticated.png
│   └── ui-mobile.png
├── .gitignore
└── README.md
```

---

## Installation & Local Setup

### 1. Backend Installation

```bash
cd Task36_JWT_Auth/backend
npm install
```

Create a `.env` file in `backend/` (using `.env.example` as a template):

```env
PORT=4000
JWT_SECRET=replace_with_a_strong_random_secret
CLIENT_URL=http://localhost:5173
```

### 2. Frontend Installation

```bash
cd Task36_JWT_Auth/frontend
npm install
```

Create a `.env` file in `frontend/` (using `.env.example` as a template):

```env
VITE_API_URL=http://localhost:4000
```

---

## Running Both Applications Locally

Open two terminals:

**Terminal 1 — Start Backend (port 4000):**

```bash
cd Task36_JWT_Auth/backend
npm run dev
# or for production mode:
npm start
```

**Terminal 2 — Start Frontend (port 5173):**

```bash
cd Task36_JWT_Auth/frontend
npm run dev
```

Then open `http://localhost:5173` in your browser.

---

## Environment Variable Reference

### Backend (`backend/.env`)

| Variable | Description | Example |
| :--- | :--- | :--- |
| `PORT` | Port the Express server listens on | `4000` |
| `JWT_SECRET` | Secret key used to sign and verify JWTs (never commit!) | `<random-hex-secret>` |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS (comma-separated supported) | `http://localhost:5173` |

### Frontend (`frontend/.env`)

| Variable | Description | Example |
| :--- | :--- | :--- |
| `VITE_API_URL` | Base URL of the Express JWT backend | `http://localhost:4000` |

---

## API Documentation

### 1. Health Check
- **Method & Endpoint:** `GET /`
- **Response (`200 OK`):**
```json
{
  "success": true,
  "status": "ok",
  "message": "Task 36 JWT Authentication API is running.",
  "endpoints": {
    "health": "GET /",
    "register": "POST /register",
    "login": "POST /login",
    "protected": "GET /protected"
  }
}
```

### 2. Register User
- **Method & Endpoint:** `POST /register`
- **Request Body:**
```json
{
  "username": "ashish",
  "password": "password123"
}
```
- **Responses:**
  - `201 Created`:
    ```json
    {
      "success": true,
      "message": "User registered successfully.",
      "user": {
        "id": 1,
        "username": "ashish",
        "createdAt": "2026-12-19T14:25:00.000Z"
      }
    }
    ```
  - `400 Bad Request`: Missing or invalid fields, or password shorter than 6 characters.
  - `409 Conflict`: Username is already registered.

### 3. Login User
- **Method & Endpoint:** `POST /login`
- **Request Body:**
```json
{
  "username": "ashish",
  "password": "password123"
}
```
- **Responses:**
  - `200 OK`:
    ```json
    {
      "success": true,
      "message": "Login successful.",
      "token": "<signed_jwt>",
      "expiresIn": "1h",
      "user": {
        "id": 1,
        "username": "ashish"
      }
    }
    ```
  - `400 Bad Request`: Missing username or password.
  - `401 Unauthorized`: Incorrect username or password.

### 4. Access Protected Route
- **Method & Endpoint:** `GET /protected`
- **Headers:**
  `Authorization: Bearer <token>`
- **Responses:**
  - `200 OK`:
    ```json
    {
      "success": true,
      "message": "Welcome, ashish! You have successfully accessed the protected route.",
      "user": {
        "id": 1,
        "username": "ashish"
      },
      "accessedAt": "2026-12-19T14:26:00.000Z"
    }
    ```
  - `401 Unauthorized`: `Authorization` header missing or malformed (`Bearer <token>` expected).
  - `403 Forbidden`: Token is invalid or expired.

---

## JWT Authentication Workflow

1. **Register**: Client submits `username` and `password` to `POST /register`. Backend hashes the password with `bcryptjs` (`genSalt(10)` + `hash`) and pushes the user object (`id`, `username`, `passwordHash`, `createdAt`) into the in-memory `users` array.
2. **Login**: Client submits credentials to `POST /login`. Backend verifies the password via `bcryptjs.compare`, signs a JWT containing `{ id, username }` with `JWT_SECRET` and `{ expiresIn: '1h' }`, and returns the token.
3. **Token Storage**: Frontend stores the returned token in `localStorage` (`jwt_token`) and updates the UI to the authenticated state.
4. **Authorized Request**: Clicking **Access Protected Route** reads the token from `localStorage` and sends `GET /protected` with `Authorization: Bearer <token>`. `middleware/auth.js` verifies the signature and expiration using `jwt.verify` and attaches `req.user` before returning the welcome message.
5. **Logout**: Clicking **Logout** removes `jwt_token` and `auth_username` from `localStorage`, resets React auth state, clears protected-route content, and displays a logout confirmation banner.

---

## Security & Validation Details

- Passwords are never stored in plain text; only `bcryptjs` salted hashes are stored in memory.
- JWTs are signed server-side with `JWT_SECRET` and expire after 1 hour (`expiresIn: '1h'`).
- `JWT_SECRET` is never exposed in frontend code or committed to Git (`.env` is excluded via `.gitignore`).
- Missing or malformed `Authorization` headers return `401`, while tampered or expired JWTs return `403`.
- Express JSON syntax errors and disallowed CORS origins are handled cleanly without crashing the server.
- Note: This assignment uses in-memory storage and `localStorage` for demonstration purposes rather than persistent database + `HttpOnly` cookie session management.

---

## Deployment Instructions (Render & Vercel)

### Backend on Render
1. Create a new **Web Service** on [Render](https://render.com) connected to the GitHub repository.
2. Set **Root Directory** to `backend`.
3. Set **Build Command** to `npm install`.
4. Set **Start Command** to `npm start`.
5. Add Environment Variables:
   - `JWT_SECRET`: `<strong-random-secret>`
   - `CLIENT_URL`: `<your-vercel-frontend-url>` (e.g. `https://your-app.vercel.app`)
   - `NODE_ENV`: `production`

### Frontend on Vercel
1. Import the GitHub repository on [Vercel](https://vercel.com).
2. Set **Framework Preset** to `Vite` and **Root Directory** to `frontend`.
3. Add Environment Variable:
   - `VITE_API_URL`: `<your-render-backend-url>` (e.g. `https://your-backend.onrender.com`)
4. Deploy, then ensure `CLIENT_URL` on Render matches the deployed Vercel URL.

---

## Live Deployment URLs

- **Frontend (Vercel):** https://ashish-task36-jwt-auth.vercel.app
- **Backend (Render):** https://ashish-task36-jwt-auth.onrender.com
- **Backend Health Check:** https://ashish-task36-jwt-auth.onrender.com/
- **GitHub Repository:** https://github.com/ashishsahoo18/Ashish_Task36

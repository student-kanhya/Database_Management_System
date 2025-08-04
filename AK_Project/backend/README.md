# DMS Backend

## Setup Instructions

### 1. Clone the repository and navigate to the backend folder

```
cd backend
```

### 2. Install dependencies

```
npm install
```

### 3. Create a `.env` file

Copy `.env.example` to `.env` and fill in the required values (MongoDB URI, Cloudinary URL, JWT secret).

### 4. Start the server

- For development (with auto-reload):
  ```
npm run dev
  ```
- For production:
  ```
npm start
  ```

The backend will run on port 5000 by default.

---

## Environment Variables

- `MONGODB_URI`: Your MongoDB Atlas connection string
- `CLOUDINARY_URL`: Your Cloudinary environment variable
- `JWT_SECRET`: Secret for JWT authentication

---

## API Endpoints

- `POST /api/auth/signup` — Register a new user
- `POST /api/auth/login` — Login and get JWT token
- `POST /api/documents/upload` — Upload a document (authenticated, multipart/form-data, field: `file`)
- `GET /api/documents/` — List user documents (authenticated)

---

## For Mac Users
All commands above work the same on macOS. Use `export` to set environment variables if needed.

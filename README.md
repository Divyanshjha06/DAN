# DAN

DAN is a full-stack education app. Users upload a syllabus PDF, extract topics, generate notes, quizzes, flashcards, tutor answers, progress insights, and YouTube study links.

## Tech Stack

- React, Vite, Tailwind CSS, Redux Toolkit, React Router, Axios
- Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, Multer, pdf-parse
- NVIDIA API service layer with local fallback content
- Optional ChromaDB-backed retrieval for syllabus context
- Optional YouTube Data API integration

## Local Setup

1. Install dependencies:

```bash
npm run install:all
```

2. Create environment files:

```bash
copy .env.example server\.env
copy .env.example client\.env
```

3. Update `server/.env` with at least:

```bash
MONGODB_URI=mongodb://127.0.0.1:27017/studyai
JWT_SECRET=replace-with-a-long-random-secret
NVIDIA_API_KEY=your-nvidia-api-key
```

If `NVIDIA_API_KEY` is empty, DAN still works with local fallback notes and quizzes.

4. For Google login, create an OAuth 2.0 Web Client and set:

```bash
GOOGLE_CLIENT_ID=your-google-web-client-id
VITE_GOOGLE_CLIENT_ID=your-google-web-client-id
```

Add `http://localhost:5173` and `http://127.0.0.1:5173` as authorized JavaScript origins.

5. Run the app:

```bash
npm run dev
```

Frontend: `http://127.0.0.1:5173`

Backend: `http://localhost:5000`

## Deployment

This repo includes `render.yaml` for a single Render web service. The backend serves the built React app from `client/dist` in production.

Required production variables:

```bash
NODE_ENV=production
CLIENT_URL=https://your-render-or-frontend-origin
MONGODB_URI=your-production-mongodb-connection-string
JWT_SECRET=replace-with-a-long-random-secret
GOOGLE_CLIENT_ID=your-google-web-client-id
VITE_GOOGLE_CLIENT_ID=your-google-web-client-id
VITE_API_URL=/api
NVIDIA_API_KEY=your-nvidia-api-key
```

Optional variables:

```bash
JWT_EXPIRES_IN=7d
NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1
NVIDIA_MODEL=meta/llama-3.1-8b-instruct
NVIDIA_TIMEOUT_MS=45000
YOUTUBE_API_KEY=your-youtube-api-key
CHROMA_URL=https://your-chromadb-host
UPLOAD_DIR=uploads
```

Deploy checks:

- `npm run build --prefix client` should pass.
- `node -e "import('./src/app.js')"` from `server/` should pass.
- `GET /health` should return `{"ok":true,"name":"DAN API"}`.

## API Overview

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/google`
- `GET /api/auth/me`
- `POST /api/syllabus/upload`
- `GET /api/syllabus`
- `GET /api/syllabus/:id`
- `POST /api/content/generate`
- `GET /api/content/topic/:topic`
- `POST /api/quiz/generate`
- `POST /api/quiz/:id/submit`
- `POST /api/chat`
- `GET /api/progress`
- `PATCH /api/progress/topic`

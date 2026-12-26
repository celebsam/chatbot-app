# Chatbot App

A full-stack AI chatbot application (**Celebsam**) built with [Next.js](https://nextjs.org) (App Router, React, TypeScript, Tailwind CSS) and a Python [Flask](https://flask.palletsprojects.com/) backend powered by the Groq API.

## Tech Stack

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, `react-markdown`
- **Backend:** Python 3, Flask, OpenAI SDK (configured for Groq), `tiktoken`, `python-dotenv`

## Prerequisites

- [Node.js](https://nodejs.org/) (v20+ recommended)
- [Python 3](https://www.python.org/)
- A [Groq API key](https://console.groq.com/)

## Getting Started

1. **Install JavaScript dependencies:**

   ```bash
   npm install
   ```

2. **Install Python dependencies:**

   ```bash
   py -3 -m pip install -r requirements.txt
   ```

   *(On macOS/Linux, use `python3 -m pip install -r requirements.txt`.)*

3. **Configure environment variables:**

   Copy `.env.example` to `.env` and set your API key:

   ```bash
   cp .env.example .env
   ```

   | Variable | Description | Default |
   | --- | --- | --- |
   | `GROQ_API_KEY` | Your Groq API key (required) | — |
   | `FLASK_API_URL` | URL of the Flask backend | `http://127.0.0.1:5000` |

4. **Run the development servers:**

   ```bash
   npm run dev
   ```

   This starts both the Next.js frontend (`http://localhost:3000`) and the Flask API (`http://127.0.0.1:5000`) concurrently.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run Next.js and Flask development servers together |
| `npm run dev:web` | Run only the Next.js development server |
| `npm run dev:api` | Run only the Flask API (`python api/chat.py`) |
| `npm run build` | Create an optimized Next.js production build |
| `npm run start` | Start the Next.js production server |
| `npm run lint` | Run ESLint |

## Project Structure

```text
├── api/
│   └── chat.py            # Flask API endpoint (/api/chat)
├── app/
│   ├── api/chat/route.ts  # Next.js API route proxying to Flask
│   └── page.tsx           # Chat UI
├── .env.example           # Environment variable template
├── next.config.ts         # Next.js configuration
├── package.json           # Node.js dependencies and scripts
└── requirements.txt       # Python dependencies
```

## Deployment on Vercel

1. Push your repository to GitHub, GitLab, or Bitbucket and import it into [Vercel](https://vercel.com/new).
2. Add `GROQ_API_KEY` in **Project Settings → Environment Variables**.
3. **Backend routing:** `app/api/chat/route.ts` proxies requests to `FLASK_API_URL` (defaulting to `http://127.0.0.1:5000`). For production on Vercel, either:
   - Deploy `api/chat.py` to a Python host (e.g., Render, Railway, or Fly.io) and set `FLASK_API_URL` in Vercel's Environment Variables, **or**
   - Remove `app/api/chat/route.ts` so Vercel serves `api/chat.py` directly as a Python Serverless Function.

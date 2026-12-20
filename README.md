# Customer Support Chatbot

An AI-powered customer support chatbot built with the MERN stack and OpenRouter API.

## 🚀 Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, Axios, Framer Motion
- **Backend:** Node.js, Express.js, MongoDB (Mongoose)
- **AI Integration:** OpenRouter API

---

## 📁 Project Structure

```text
customer-support-chatbot/
├── client/          # Frontend React + Vite application
│   ├── src/
│   │   ├── apis/    # Axios configuration & API requests
│   │   ├── assets/  # Images & SVGs
│   │   └── ...
│   └── vite.config.js
└── server/          # Backend Express server & API routes
    ├── config/      # DB connection & AI system prompts
    ├── controllers/ # Request handlers
    ├── models/      # Mongoose schemas
    ├── routes/      # Express routes
    └── services/    # OpenRouter API integration
```

---

## ⚙️ Getting Started

### 1. Prerequisites

- Node.js (v18+)
- MongoDB instance (local or Atlas)
- OpenRouter API key

### 2. Environment Variables

Create a `.env` file in the `server` directory with the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=meta-llama/llama-3.3-70b-instruct:free
```

### 3. Installation & Running

#### **Backend Server**
```bash
cd server
npm install
npm run dev
```

#### **Frontend Client**
```bash
cd client
npm install
npm run dev
```

The app will be available at `http://localhost:5173` (Frontend) and proxies `/api` requests to `http://localhost:5000` (Backend).

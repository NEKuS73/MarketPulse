# MarketPulse — AI-Powered Analytics Assistant for Marketplace Sellers

MarketPulse is an intelligent SaaS platform designed for small and medium-sized sellers on Turkish marketplaces (starting with Trendyol). The system automatically collects data, analyzes it using a Large Language Model (LLM), and provides actionable business recommendations in plain language

## 🎓 Academic Context

This project was developed as a Graduation Project for the **Software Engineering Department** at **İstanbul Nişantaşı University** (Fall 2026)

- **Advisor:** Dr. Sibel BORAN
- **Team:**
  - Nikita Kuznetsov — Backend & AI
  - Ilias Evloev — Database & Testing
  - Burak Yıldızbaş — Frontend & UX/UI

## 💡 The Problem & Our Solution

**The Problem:** Sellers on marketplaces spend hours analyzing sales, stock, and finances manually. Data is scattered across different reports, and small sellers cannot afford to hire a professional analyst

**Our Solution:** An AI-powered assistant that collects data automatically. Sellers can ask questions in plain language (English, Russian, or Turkish) and receive clear, actionable recommendations — like what to restock or where sales dropped — instead of a complex spreadsheet

## 🚀 Key Features

- **ReAct AI Assistant:** A custom-built ReAct (Reasoning and Acting) agent that dynamically selects the right tools (`get_sales`, `get_stocks`, `get_returns`, `get_finance`) to answer user queries
- **Interactive Dashboard:** Real-time visualizations of revenue, return rates, and top products using Recharts
- **Multi-user Support:** Secure JWT-based authentication, role-based access control (Admin/User), and isolated chat histories
- **Admin Panel:** A dedicated dashboard for administrators to manage registered users and monitor platform growth
- **Data Accumulation:** Solves the "short API history" problem (1-3 months) by automatically accumulating data into our own PostgreSQL database over time
- **Multi-language Support:** The AI agent automatically detects and responds in the language of the user's query (RU/EN/TR)

## 🧰 Tech Stack

- **Backend:** Go (Golang), standard `net/http`, JWT for auth, Bcrypt for hashing
- **Frontend:** React.js, Vite, Tailwind CSS, Recharts, React Router
- **Database:** PostgreSQL
- **AI Integration:** NVIDIA Nemotron (via OpenRouter API)
- **Infrastructure:** Docker, Docker Compose, Nginx

## 🏗️ System Architecture

- **Adapter Pattern:** The marketplace data layer is built using the Adapter pattern. Currently, it uses a Mock implementation for Trendyol, allowing seamless switching to the real Trendyol Partner API in the future without changing the core business logic
- **Layered Architecture:** Clear separation between the HTTP handlers, the AI Agent, the Database layer, and the Frontend

## ⚙️ Prerequisites

Before you begin, ensure you have:

1. **Docker Desktop** installed and running on your machine
2. **OpenRouter API Key** (Free) to use the AI features. Get one at (https://openrouter.ai/keys)

## 📦 Quick Start (One-Command Setup)

1. **Clone the repository:**

   ```bash
   git clone https://github.com/NEKuS73/MarketPulse.git
   cd MarketPulse
   ```

2. **Configure environment variables:**
   Copy the example file to create your own `.env` file:

   ```bash
   cp .env.example .env
   ```

   Open the `.env` file and paste your OpenRouter API key:

   ```env
   OPENROUTER_API_KEY=sk-or-v1-your_key_here
   ```

3. **Launch the application:**

   ```bash
   docker compose up -d --build
   ```

4. **Access the platform:**
   - **Frontend:** Open [http://localhost:5173](http://localhost:5173) in your browser
   - **Admin Credentials:**
     - Username: `admin`
     - Password: `admin123`

_(To stop the application and keep the data, run `docker compose down`. To completely wipe the database, run `docker compose down -v`)._

### Note for reviewers

- `node_modules/` and `.env` are intentionally not included in this archive.
- `node_modules/` is generated automatically by Docker during `docker compose up --build`
  (or by running `npm install` inside `frontend/`).
- `.env` contains secret API keys and must be created locally:
  copy `.env.example` to `.env` and insert your OpenRouter API key.

## 📂 Project Structure

```
MarketPulse/
├── cmd/
│ └── server/
│ └── main.go # Go entry point & HTTP server setup
├── internal/ # Go internal packages
│ ├── agent/ # Go ReAct agent & LLM tools
│ ├── auth/ # JWT & security logic
│ ├── config/ # Environment variables loader
│ ├── database/ # PostgreSQL connection & migrations
│ ├── llm/ # OpenRouter / NVIDIA Nemotron integration
│ └── trendyol/ # Mock API for Trendyol data
├── frontend/ # React application
│ ├── public/ # Static assets (favicon, logo)
│ ├── src/
│ │ ├── assets/ # Images and icons
│ │ ├── components/ # Reusable UI (Navbar, Footer)
│ │ ├── context/ # AuthContext for state management
│ │ └── pages/ # Pages (Home, Dashboard, Chat, Admin, Auth)
│ ├── Dockerfile # Frontend Docker build
│ └── nginx.conf # Nginx config for SPA routing
├── .env.example # Environment variables template
├── .gitignore # Git ignore file
├── docker-compose.yml # Docker orchestration (DB + Backend + Frontend)
├── Dockerfile # Go backend Docker build
├── go.mod
└── go.sum
```

## 🛡️ Risk Management & Challenges Addressed

- **LLM Hallucinations:** Mitigated through strict prompt engineering, data validation, and fallback logic
- **Trendyol API Historical Data Limit:** Mitigated by daily accumulation into our PostgreSQL database
- **Third-party Dependencies:** Mitigated by the Adapter pattern and Mock servers, ensuring the app works even if external APIs are down

## 📄 License

This project is developed for academic purposes. Free to use for non-commercial and educational tasks

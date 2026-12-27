# 🛍️ ShopGenius AI

**An AI-Powered Smart Shopping Platform**

ShopGenius AI is a full-stack e-commerce application that helps users discover products, explore categories, and get personalized shopping assistance through an AI-powered chatbot.

## 🌐 Live Demo

[Visit ShopGenius AI](https://shopgenius-ai-two.vercel.app)

## ✨ Features

- User Registration and Login
- Secure JWT Authentication
- AI-Powered Shopping Assistant
- Product Search and Filtering
- Category-Based Product Browsing
- Product Sorting by Price
- Product Details Page
- Admin Dashboard
- Add, Edit and Delete Products
- PostgreSQL Database Integration
- Redis-Based API Rate Limiting

## 🛠️ Tech Stack

**Frontend**
- Next.js
- React.js
- TypeScript
- Tailwind CSS

**Backend**
- FastAPI
- Python
- REST APIs

**Database**
- PostgreSQL
- Prisma ORM
- Neon

**AI Integration**
- Google Gemini API

**Security and Deployment**
- JWT Authentication
- Upstash Redis
- Vercel (Frontend Hosting)
- Render (AI Backend Hosting)

## 🏗️ Project Architecture

- Next.js handles the frontend and application APIs.
- Prisma connects the application with PostgreSQL.
- Neon provides cloud database hosting.
- FastAPI handles AI-powered chat requests.
- Gemini API generates AI responses.
- Upstash Redis provides rate limiting.

## 🚀 Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Ameeksha22/shopgenius-ai.git
cd shopgenius-ai
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file and configure the required environment variables.

```env
DATABASE_URL=your_database_url
JWT_SECRET=your_jwt_secret
AI_SERVICE_URL=your_ai_service_url
AI_SERVICE_SECRET=your_ai_service_secret
UPSTASH_REDIS_REST_URL=your_redis_url
UPSTASH_REDIS_REST_TOKEN=your_redis_token
```

Run the frontend:

```bash
npm run dev
```

### 3. AI Backend Setup

Open another terminal:

```bash
cd ai-service
python -m venv .venv
```

Activate the virtual environment and install dependencies:

```bash
pip install -r requirements.txt
```

Configure the required environment variables, including your Gemini API key and service secrets.

Run the FastAPI server:

```bash
uvicorn main:app --reload
```

## 🔐 Security

- JWT-based authentication
- API request validation
- Redis-based rate limiting
- Secure environment variable management

## 👩‍💻 Developer

**Ameeksha Jakar**

B.Tech – Computer Science and Engineering

GitHub: [Ameeksha22](https://github.com/Ameeksha22)

---

⭐ If you find this project interesting, consider giving it a star!

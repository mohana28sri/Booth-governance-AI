# AI-Driven Governance Platform

A full-stack web application for AI-driven governance with voter data management, booth-level demographics, and intelligent analytics.

## 🏗️ Architecture

- **Frontend**: React 18 + Vite + TailwindCSS + shadcn/ui
- **Backend**: Node.js + Express
- **Database**: PostgreSQL (Supabase) + Neo4j
- **AI Service**: Python + FastAPI
- **Authentication**: Supabase Auth / JWT

## 📋 Features

- ✅ Admin authentication and authorization
- ✅ CSV upload for voter data (12 core fields + dynamic columns)
- ✅ Booth-level demographic analysis
- ✅ Interactive dashboard with statistics
- ✅ Knowledge graph relationships (Neo4j)
- ✅ AI-powered insights
- ✅ Mobile-responsive UI

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Python 3.10+
- Git
- Supabase account (PostgreSQL)
- Neo4j Aura account (Graph Database)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd "Booth governance AI"
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env and backend/.env with your Supabase and Neo4j Aura credentials
   ```

3. **Start the services**

#### Backend (Node.js)
```bash
cd backend
npm install
npm start
```

#### Frontend (React)
```bash
cd frontend
npm install
npm run dev
```

#### AI Service (Python)
```bash
cd ai-service
python -m venv venv
# Windows:
.\venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

### Access the application
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- AI Service: http://localhost:8000

#### Backend Setup
```bash
cd backend
npm install
npm run dev
```

#### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

#### AI Service Setup
```bash
cd ai-service
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

## 📊 CSV Data Format

The system supports a flexible CSV schema with 12 core fields:

- `voter_id` - Unique voter identifier
- `name` - Voter name
- `age` - Voter age
- `gender` - Voter gender
- `occupation` - Voter occupation
- `income` - Voter income level
- `booth_id` - Booth identifier
- `address` - Voter address
- `constituency` - Constituency name
- `education` - Education level
- `phone` - Contact phone number
- `key_issue` - Primary concern/issue

**Dynamic Columns**: Any additional columns in your CSV will be automatically detected and stored for analysis.

## 🔐 Default Admin Credentials

- **Email**: admin@governance.local
- **Password**: Admin@123

⚠️ **Change these credentials immediately in production!**

## 📁 Project Structure

```
Booth governance AI/
├── frontend/           # React application
├── backend/            # Node.js API server
├── ai-service/         # Python AI microservice
├── database/           # Database schemas and migrations
├── uploads/            # File upload directory
└── README.md
```



### Building for Production

```bash
# Frontend
cd frontend
npm run build

# Backend (uses Node.js directly)
cd backend
npm start

# AI Service
cd ai-service
uvicorn main:app --host 0.0.0.0 --port 8000
```

## 📚 API Documentation

Once the backend is running, visit:
- Swagger UI: http://localhost:5000/api-docs
- AI Service Docs: http://localhost:8000/docs




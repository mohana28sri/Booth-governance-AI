# 🗳️ Booth Governance AI — Complete Project Documentation

> **AI-Driven Booth Governance & Election Intelligence Platform**
> A full-stack web application for AI-powered voter data management, constituency-level analytics, predictive election simulation, and intelligent governance insights.

---

## 📋 Table of Contents

1. [What Is This Platform?](#what-is-this-platform)
2. [Key Features](#key-features)
3. [System Architecture](#system-architecture)
4. [Technology Stack](#technology-stack)
5. [Application Screens](#application-screens)
6. [AI Capabilities](#ai-capabilities)
7. [CSV Data Format](#csv-data-format)
8. [Database Schema](#database-schema)
9. [Project Structure](#project-structure)
10. [Installation & Setup](#installation--setup)
11. [Environment Variables](#environment-variables)
12. [API Reference](#api-reference)
13. [Default Credentials](#default-credentials)
14. [Deployment](#deployment)

---

## 🧠 What Is This Platform?

**Booth Governance AI** is an intelligent, data-driven administration tool built for election campaign management teams. It empowers political strategists and governance administrators to:

- **Upload and manage voter data** from CSV files across multiple booths and constituencies.
- **Visualize demographic breakdowns** (age groups, gender splits, key issues) at the booth level.
- **Ask AI questions** about the electorate using the built-in **GovAI Assistant Chatbot**.
- **Simulate election outcomes** through the **"What-If" Election Simulator** — adjust campaign levers like Youth Engagement or Economic Reform and see predicted vote share changes in real-time.
- **Identify high-risk booths** on an interactive **Geo-Spatial Risk Map**, with color-coded risk levels and detailed recommendations.

The platform uses **PostgreSQL (Supabase)** for relational voter data, **Neo4j (Aura)** for graph-based relationship analysis, a **Node.js + Express** backend, a **Python + FastAPI** AI microservice, and a modern **React + TailwindCSS** frontend.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 🔐 **Admin Authentication** | JWT-based login with bcrypt password hashing. Secure admin portal. |
| 📤 **CSV Voter Data Upload** | Upload bulk voter CSVs with 12 core fields + unlimited dynamic columns. |
| 📊 **Dashboard Overview** | Live charts for age distribution, gender split, top booths by voter count, and key voter issues. |
| 🗺️ **Booth Statistics** | Drill-down per-booth demographics with expandable rows and age-group bar charts. |
| 👥 **Voter List** | Searchable, filterable, and paginated table of all voter records. |
| 🤖 **GovAI Chatbot** | AI assistant accessible from any dashboard page. Ask questions about demographics, risks, and predictions. |
| ⚡ **Election Simulator** | Interactive sliders for 4 campaign dimensions with live chart updates powered by the AI prediction engine. |
| 🗾 **Geo-Spatial Risk Map** | Visual constituency map with colored booth markers (🔴 High / 🟡 Medium / 🟢 Safe) and AI-driven recommendations. |
| 📱 **Mobile Responsive** | Fully adaptive design with hamburger menu and optimized layouts for all screen sizes. |
| 💎 **Premium UI** | Glassmorphism cards, smooth animations, modern dark theme. |

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     User's Browser                       │
│                  React 18 + Vite + TailwindCSS           │
│         (Port 5173 in development)                       │
└─────────────────────────┬───────────────────────────────┘
                           │ REST API calls
                           ▼
┌─────────────────────────────────────────────────────────┐
│                  Node.js + Express Backend                │
│         (Port 5000)                                      │
│  Routes: /api/auth, /api/voters, /api/booths, /api/ai   │
└───────────┬──────────────────────────┬──────────────────┘
            │                          │
         SQL queries              Graph queries
            │                          │
            ▼                          ▼
┌──────────────────────┐   ┌──────────────────────────────┐
│  PostgreSQL          │   │  Neo4j Aura (Graph DB)        │
│  (Supabase Cloud)    │   │  Voter relationships &         │
│  Primary data store  │   │  constituency networks         │
└──────────────────────┘   └──────────────────────────────┘

            │
            ▼
┌─────────────────────────────────────────────────────────┐
│               Python + FastAPI AI Service                │
│         (Port 8000)                                      │
│  Endpoints: /api/analyze/batch, /api/insights/voters,   │
│             /api/predictions/booth/{id}                  │
└─────────────────────────────────────────────────────────┘
```

---

## 💻 Technology Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 18.2.0 | UI component library |
| Vite | 5.1.0 | Build tool & dev server |
| TailwindCSS | 3.4.1 | Utility-first styling |
| Recharts | 2.10.4 | Data visualization charts |
| React Router DOM | 6.22.0 | Client-side routing |
| Lucide React | 0.316.0 | Icon system |
| Axios | 1.6.5 | HTTP client |
| @supabase/supabase-js | 2.39.3 | Supabase client |

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Node.js | 18+ | JavaScript runtime |
| Express | 4.18.2 | HTTP server framework |
| PostgreSQL (`pg`) | 8.11.3 | Database driver |
| Multer | 1.4.5-lts | CSV file upload handling |
| csv-parser | 3.0.0 | Streaming CSV parsing |
| bcrypt | 5.1.1 | Password hashing |
| jsonwebtoken | 9.0.2 | JWT authentication |
| Nodemon | 3.0.3 | Auto-restart on file change |
| uuid | 13.0.0 | UUID generation |
| neo4j-driver | 5.16.0 | Neo4j graph database driver |

### AI Service
| Technology | Version | Purpose |
|---|---|---|
| Python | 3.10+ | Runtime |
| FastAPI | 0.109.0 | REST API framework |
| scikit-learn | 1.4.0 | Machine learning models |
| pandas | 2.1.4 | Data manipulation |
| numpy | 1.26.3 | Numerical computing |
| pydantic | 2.5.3 | Data validation |
| uvicorn | 0.27.0 | ASGI server |

### Databases
| Database | Hosting | Purpose |
|---|---|---|
| PostgreSQL | Supabase (Cloud) | Primary voter data, upload records, admin users |
| Neo4j | Aura (Cloud) | Voter relationship graphs, constituency network analysis |

---

## 📱 Application Screens

### 1. Login Page (`/login`)
- Secure form with admin email and password
- JWT token issued on successful login and stored in `localStorage`
- Default demo credentials available for development

### 2. Dashboard Overview (`/overview`)
- **4 Stat Cards**: Total Voters, Active Booths, Constituencies, Avg. Voter Age
- **Age Distribution Bar Chart**: Breaks down voters into 5 age cohorts (18–25, 26–35, 36–45, 46–60, 60+)
- **Gender Split Pie Chart**: Male/Female ratio visualization
- **Top Booths by Voter Count**: Horizontal bar chart
- **Key Issues Bar Chart**: What voters care about most (Infrastructure, Education, Economy, etc.)
- **Recent Uploads Table**: History of CSV upload batches with status and success rates

### 3. Upload Data (`/upload`)
- Drag-and-drop or click-to-select CSV file upload
- Real-time upload progress indicator
- Validation feedback for malformed CSV rows
- After upload, AI analysis is automatically triggered

### 4. Booth Statistics (`/booths`)
- List of all registered booths
- Click to expand any booth for detailed demographic breakdown:
  - Total voter count, male/female split, average age
  - Age cohort bar chart

### 5. Voter List (`/voters`)
- Full paginated table of all voter records
- Searchable and filterable by name, booth, constituency
- Displays all 12 core voter fields

### 6. ⚡ AI Simulator (`/simulator`) *(New!)*
- **4 interactive sliders**: Youth Engagement, Rural Outreach, Economic Reform, Healthcare Focus (range: -50% to +50%)
- **Live bar chart**: Compares baseline vs simulated vote shares for Incumbent, Challenger A, Challenger B, Others
- **AI Insight Card**: Dynamic textual insight that changes based on simulation results
- Backend-powered predictions via `/api/ai/simulate` with local fallback

### 7. 🗾 Geo-Spatial Map (`/map`) *(New!)*
- **Interactive SVG map** of constituencies with colored booth markers
  - 🔴 Red = High Risk (competitive or losing)
  - 🟡 Amber = Medium Risk (narrow margin)
  - 🟢 Green = Safe (comfortable lead)
- Click any booth marker to reveal detailed info panel:
  - Current predicted lead (Incumbent vs Challenger)
  - Win margin estimate
  - AI-powered recommendations for that specific booth

### 8. 🤖 GovAI Chatbot *(New! — Available on All Pages)*
- Floating chat button (bottom-right corner) accessible from any dashboard page
- Ask natural language questions about the electorate
- Smart intent detection for questions about:
  - At-risk booths
  - Youth voter trends
  - Simulation/prediction scenarios
  - Upload data statistics
- Animated typing indicator, message bubbles, smooth UX

---

## 🤖 AI Capabilities

### GovAI Assistant
The chatbot understands governance-specific queries using keyword intent matching and returns contextually relevant responses. Sample queries:

```
"Which booth is most at risk?"
"Tell me about youth voter trends"
"Simulate what happens if we increase rural outreach"
"Give me a summary of the uploaded data"
```

### Election Simulator Engine
The simulation API (`POST /api/ai/simulate`) uses weighted coefficients:

| Variable | Impact Coefficient |
|---|---|
| Youth Engagement | 0.18% vote change per 1% input |
| Rural Outreach | 0.12% vote change per 1% input |
| Economic Reform | 0.22% vote change per 1% input |
| Healthcare Focus | 0.08% vote change per 1% input |

### Batch Analysis
After each CSV upload, the backend calls `/api/analyze/batch` on the Python AI service to run demographic clustering and booth-risk scoring.

---

## 📄 CSV Data Format

The platform accepts CSVs with the following **12 core fields**. Additional columns are automatically detected and stored.

```csv
voter_id,name,age,gender,occupation,income,booth_id,address,constituency,education,phone,key_issue
V001,Rajesh Kumar,34,Male,Farmer,Low,BOOTH001,"123 Main St",North District 1,Secondary,9876543210,Agriculture
V002,Priya Sharma,28,Female,Teacher,Middle,BOOTH001,"456 College Rd",North District 1,Graduate,9876543211,Education
```

| Field | Type | Description |
|---|---|---|
| `voter_id` | String | Unique voter identifier |
| `name` | String | Full name |
| `age` | Number | Age in years |
| `gender` | String | Male/Female/Other |
| `occupation` | String | Type of employment |
| `income` | String | Income bracket (Low/Middle/High) |
| `booth_id` | String | Polling booth identifier |
| `address` | String | Residential address |
| `constituency` | String | Constituency name |
| `education` | String | Education level |
| `phone` | String | Contact number |
| `key_issue` | String | Primary concern (Agriculture/Education/Healthcare etc.) |

---

## 🗄️ Database Schema

### PostgreSQL (Supabase)

**`admin_users`**
```sql
id UUID PRIMARY KEY
email VARCHAR UNIQUE NOT NULL
password_hash VARCHAR NOT NULL
full_name VARCHAR
created_at TIMESTAMP
```

**`upload_batches`**
```sql
id UUID PRIMARY KEY
filename VARCHAR NOT NULL
total_records INTEGER
successful_records INTEGER
failed_records INTEGER
status VARCHAR -- 'processing', 'completed', 'failed'
uploaded_by UUID REFERENCES admin_users(id)
created_at TIMESTAMP
```

**`voters`**
```sql
id UUID PRIMARY KEY
voter_id VARCHAR UNIQUE
name VARCHAR
age INTEGER
gender VARCHAR
occupation VARCHAR
income VARCHAR
booth_id VARCHAR
address TEXT
constituency_name VARCHAR
education VARCHAR
phone VARCHAR
key_issue VARCHAR
batch_id UUID REFERENCES upload_batches(id)
additional_data JSONB -- Dynamic CSV columns
created_at TIMESTAMP
```

**`booth_summaries`**
```sql
booth_id VARCHAR PRIMARY KEY
booth_name VARCHAR
constituency_name VARCHAR
actual_voter_count INTEGER
```

---

## 📁 Project Structure

```
Booth-governance-AI/
├── frontend/                   # React application (Vite)
│   ├── src/
│   │   ├── components/
│   │   │   └── GovAIChatbot.jsx    ← AI Chat Widget
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── DashboardLayout.jsx  ← Sidebar + Layout
│   │   │   ├── Overview.jsx         ← Dashboard home
│   │   │   ├── UploadData.jsx       ← CSV upload
│   │   │   ├── BoothStats.jsx       ← Booth drill-down
│   │   │   ├── VoterList.jsx        ← Voter records
│   │   │   ├── Simulator.jsx        ← AI What-If Simulator
│   │   │   └── Map.jsx              ← Geo-Spatial Risk Map
│   │   ├── context/
│   │   │   └── AuthContext.jsx      ← JWT auth + user state
│   │   ├── lib/
│   │   │   └── api.js               ← Axios base client
│   │   ├── App.jsx                  ← Router setup
│   │   └── index.css                ← TailwindCSS + custom styles
│   └── package.json
│
├── backend/                    # Node.js + Express API
│   └── src/
│       ├── config/
│       │   ├── database.js          ← PostgreSQL pool config
│       │   └── neo4j.js             ← Neo4j driver config
│       ├── controllers/
│       │   ├── authController.js    ← Login/register logic
│       │   ├── voterController.js   ← CSV upload + voter CRUD
│       │   ├── boothController.js   ← Booth statistics
│       │   └── aiController.js      ← Chatbot + Simulator AI
│       ├── routes/
│       │   ├── auth.routes.js
│       │   ├── voter.routes.js
│       │   ├── booth.routes.js
│       │   └── ai.routes.js         ← /api/ai/chat, /api/ai/simulate
│       ├── middleware/
│       │   ├── auth.js              ← JWT verification
│       │   └── upload.js            ← Multer file handler
│       └── server.js               ← Express app entry point
│
├── ai-service/                 # Python FastAPI microservice
│   ├── app/
│   │   ├── routes/              ← FastAPI route definitions
│   │   └── services/            ← ML model logic
│   ├── main.py                  ← Service entry point
│   └── requirements.txt
│
├── database/                   # SQL schemas and migrations
├── package.json                ← Root monorepo config
└── README.md                   ← This document
```

---

## 🚀 Installation & Setup

### Prerequisites
- **Node.js** 18+
- **Python** 3.10+
- **npm** 9+
- **Supabase** account (PostgreSQL)
- **Neo4j Aura** account (Graph DB)

### Step 1: Clone the Repository
```bash
git clone <your-repo-url>
cd Booth-governance-AI
```

### Step 2: Configure Environment Variables

#### Backend (`backend/.env`)
```env
DATABASE_URL=postgresql://postgres:<password>@<host>:6543/postgres
NEO4J_URI=neo4j+s://<your-instance>.databases.neo4j.io
NEO4J_USER=neo4j
NEO4J_PASSWORD=<your-neo4j-password>
JWT_SECRET=your-strong-secret-key
JWT_EXPIRES_IN=7d
PORT=5000
NODE_ENV=development
AI_SERVICE_URL=http://localhost:8000
MAX_FILE_SIZE=10485760
UPLOAD_DIR=uploads
```

#### Frontend (`frontend/.env`)
```env
VITE_SUPABASE_URL=https://<your-project>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-key>
```

### Step 3: Install & Run All Services

#### Option A: Run All at Once (from root)
```bash
npm install
npm run dev
```

#### Option B: Run Each Service Separately

**Backend:**
```bash
cd backend
npm install
npm run dev
# Runs on http://localhost:5000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

**AI Service (Python):**
```bash
cd ai-service
python -m venv venv
# Windows:
.\venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
# Runs on http://localhost:8000
```

---

## 🔑 Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | Supabase PostgreSQL connection string |
| `NEO4J_URI` | ✅ | Neo4j Aura instance URI |
| `NEO4J_USER` | ✅ | Neo4j username |
| `NEO4J_PASSWORD` | ✅ | Neo4j password |
| `JWT_SECRET` | ✅ | Secret key for signing JWT tokens |
| `JWT_EXPIRES_IN` | ✅ | Token expiry (e.g., `7d`, `24h`) |
| `PORT` | ✅ | Backend server port (default: `5000`) |
| `AI_SERVICE_URL` | ✅ | URL of the Python AI service |
| `MAX_FILE_SIZE` | ✅ | Max upload file size in bytes |
| `VITE_SUPABASE_URL` | ✅ | Supabase project URL (frontend) |
| `VITE_SUPABASE_ANON_KEY` | ✅ | Supabase anonymous key (frontend) |

---

## 📡 API Reference

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Admin login, returns JWT token |
| `POST` | `/api/auth/register` | Register a new admin user |

### Voters
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/voters/upload` | Upload CSV file with voter data |
| `GET` | `/api/voters` | Get paginated voter list |
| `GET` | `/api/voters/:id` | Get a single voter by ID |

### Booths
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/booths` | Get all registered booths |
| `GET` | `/api/booths/dashboard/overview` | Get overview stats for dashboard |
| `GET` | `/api/booths/:id/statistics` | Get detailed stats for one booth |

### AI
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/ai/chat` | Send a message to GovAI Assistant |
| `POST` | `/api/ai/simulate` | Run a "What-If" election simulation |

---

## 🔐 Default Admin Credentials

> ⚠️ **These are development credentials only! Change them before any real-world use.**

| Field | Value |
|---|---|
| Email | `admin@governance.local` |
| Password | `Admin@123` |

---

## 🌐 Service URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000 |
| AI Service | http://localhost:8000 |
| AI Service Docs | http://localhost:8000/docs |

---

## 🚢 Deployment

### Frontend (Vercel / Netlify)
```bash
cd frontend
npm run build
# Deploy the `dist/` directory
```

### Backend (Railway / Render / EC2)
```bash
cd backend
npm start
# Ensure all environment variables are set in the hosting platform
```

### AI Service (Railway / EC2 / Google Cloud Run)
```bash
cd ai-service
uvicorn main:app --host 0.0.0.0 --port 8000
```

---

## 👥 Authors

Built for the **Booth Governance AI Hackathon**.

---

## 📜 License

MIT License — see `LICENSE` file for details.

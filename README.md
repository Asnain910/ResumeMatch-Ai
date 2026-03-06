# ⚡ ResumeMatch — Rule-Based Resume Parser & Job Matching System

A fully **rule-based** resume parsing and job matching system built with **Node.js** — **no LLMs, no AI APIs**. Uses regex, NLP heuristics, and a curated 400+ skill dictionary to extract structured information and compute match scores.

---

## Features

| Feature | Description |
|---|---|
| 📄 Resume Parsing | PDF, DOCX, and TXT support via `pdf-parse` & `mammoth` |
| 🎯 JD Parsing | Extracts required/optional skills, salary, experience, and role summary |
| 🧠 Skill Matching | 400+ skill dictionary with alias normalization (e.g. `nodejs` → `Node.js`) |
| 📊 Match Score | `(Matched Skills / Total JD Skills) × 100` |
| 🗄️ Storage | JSON file database via `lowdb` (no native builds required) |
| 🌐 REST API | Full CRUD API for resumes, JDs, and match results |
| 🖥️ UI | Premium dark glassmorphism React frontend |
| 🐳 Docker | One-command startup with `docker-compose` |

---

## Quick Start

### Option A — Run Locally

**Prerequisites:** Node.js 18+

```bash
# 1. Clone and enter the project
cd "hidani tech"

# 2. Start the backend
cd backend
npm install
npm start
# API running at http://localhost:3001

# 3. In a new terminal — start the frontend
cd frontend
npm install
npm run dev
# UI running at http://localhost:3000
```

### Option B — Docker (One Command)

```bash
docker-compose up --build
# Frontend: http://localhost:3000
# Backend API: http://localhost:3001
```

---

## API Reference

Base URL: `http://localhost:3001/api`

### Resume Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/resume/upload` | Upload resume (multipart, field: `resume`) |
| `GET`  | `/resume` | List all resumes |
| `GET`  | `/resume/:id` | Get resume by ID |

### Job Description Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/jd/add` | Add JD `{ text, jobId?, role? }` |
| `GET`  | `/jd` | List all JDs |
| `GET`  | `/jd/:jobId` | Get JD by job ID |

### Match Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/match` | Match `{ resumeId, jobId? }` — omit `jobId` to match all |
| `GET`  | `/match/:resumeId` | Get stored match results |

### Health Check

```bash
curl http://localhost:3001/api/health
```

---

## Example Usage (curl)

```bash
# 1. Upload a resume
curl -X POST http://localhost:3001/api/resume/upload \
  -F "resume=@sample_resume.txt"
# Returns: { "data": { "resumeId": 1, "name": "John Doe", ... } }

# 2. Add a JD
curl -X POST http://localhost:3001/api/jd/add \
  -H "Content-Type: application/json" \
  -d '{"jobId":"JD001","text":"We need 5+ years Java Spring Boot Docker Kubernetes..."}'

# 3. Run matching
curl -X POST http://localhost:3001/api/match \
  -H "Content-Type: application/json" \
  -d '{"resumeId":1}'
```

---

## Output JSON Format

```json
{
  "name": "John Doe",
  "salary": "$120,000 - $145,000/per year",
  "yearOfExperience": 5.5,
  "resumeSkills": ["Java", "Spring Boot", "Docker", "React"],
  "matchingJobs": [
    {
      "jobId": "JD001",
      "role": "Backend Developer",
      "aboutRole": "Responsible for backend development...",
      "skillsAnalysis": [
        { "skill": "Java",  "presentInResume": true  },
        { "skill": "Kafka", "presentInResume": false }
      ],
      "matchingScore": 75
    }
  ]
}
```

See [sample_output.json](./sample_output.json) for a full example.

---

## Project Structure

```
hidani tech/
├── backend/
│   ├── src/
│   │   ├── parsers/
│   │   │   ├── resumeParser.js     # PDF/DOCX/TXT parsing
│   │   │   └── jdParser.js         # JD section parsing
│   │   ├── utils/
│   │   │   ├── skillDictionary.js  # 400+ skills + alias map
│   │   │   └── skillMatcher.js     # Matching engine + score calc
│   │   ├── db/
│   │   │   └── database.js         # lowdb JSON-file storage
│   │   ├── routes/
│   │   │   └── api.js              # Express REST routes
│   │   ├── app.js
│   │   └── server.js
│   └── tests/                      # Jest unit tests
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── HomePage.jsx        # Resume upload (drag & drop)
│       │   ├── ResultsPage.jsx     # Match results with score rings
│       │   └── JobsPage.jsx        # JD management
│       └── components/
│           ├── ScoreRing.jsx       # Animated SVG score ring
│           └── Header.jsx
├── docker-compose.yml
└── sample_output.json
```

---

## Running Tests

```bash
cd backend
npm test
```

Tests cover:
- `resumeParser.test.js` — Name and experience extraction
- `jdParser.test.js` — Salary and experience extraction from all JD formats
- `skillMatcher.test.js` — Skill extraction and score calculation

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express |
| Parsing | `pdf-parse`, `mammoth`, `natural` |
| Matching | Custom regex + skill dictionary (no LLMs) |
| Storage | `lowdb` (JSON file, no native binaries) |
| Testing | Jest |
| Frontend | React 18, Vite, React Router |
| Docker | Docker Compose |

---

> ⚠️ **Strictly No LLMs**: This system uses only regex, rule-based heuristics, and a hand-curated skill dictionary. No OpenAI, Gemini, Claude, or any other AI API is used.

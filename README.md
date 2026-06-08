# 🚀 Career Intelligence Platform (MERN + Gemini AI)

A high-performance, enterprise-ready MERN stack application designed to parse resume PDFs, grade them using a custom weighted scoring engine, and generate professional feedback, missing skills lists, and keyword suggestions using Google Gemini AI.

Equipped with an interactive **AI Resume Builder**, **Job Description Matching**, **Cover Letter Generators**, **LinkedIn Profile Auditors**, **Version Comparisons**, and an **Interview Prep Coach**.

---

## 🗺️ System Architecture

The application is structured using a strict separation of concerns, isolating controllers, MongoDB schemas, JWT authentication filters, and rate-limiting middleware from parsing and generative AI services.

```mermaid
graph TD
    User([User React App]) -->|1. Upload PDF| AuthGuard{JWT Auth Guard}
    AuthGuard -->|Passes| UploadRoute[POST /api/resume/upload]
    UploadRoute -->|Multer| PDFExtract[PDF Text Extraction Service]
    PDFExtract -->|Clean text returned| User
    
    User -->|2. Request Analysis| AnalyzeRoute[POST /api/resume/analyze]
    AnalyzeRoute -->|Triggers| ScoreEngine[Weighted ATS Scoring Engine]
    AnalyzeRoute -->|Triggers| GeminiService[Gemini API Service]
    
    ScoreEngine -->|Sub-scores & Breakdown| Merger[Data Merger]
    GeminiService -->|JSON Gaps & Recommendations| Merger
    
    Merger -->|Save record| MongoDB[(MongoDB)]
    Merger -->|Return JSON details| User
    
    User -->|3. Access AI Toolkit| Toolkit[AI Career Toolkit]
    Toolkit -->|JD Matcher| JdRoute[POST /api/resume/jd-match]
    Toolkit -->|Resume Builder| DraftRoute[POST /api/resume/builder/save]
    Toolkit -->|LinkedIn Auditor| LinkedinRoute[POST /api/resume/linkedin/analyze]
    Toolkit -->|Cover Letter Generator| ClRoute[POST /api/resume/cover-letter/generate]
    Toolkit -->|Interview Prep Coach| IntRoute[POST /api/resume/interview/generate]
    Toolkit -->|Version Diff| CompareRoute[GET /api/resume/compare/:idA/:idB]
```

---

## 🛠️ Technology Stack

### Backend Services
* **Node.js & Express.js**: Application server framework.
* **MongoDB & Mongoose**: Document storage, schemas, validation, and compound indexes.
* **pdf-parse**: Fast text stream extraction from binary PDF buffers.
* **pdfkit & docx**: Document compilation engines for PDF and Word report downloads.
* **Multer**: Multi-part file upload parsing middleware.
* **Google Gemini API**: Advanced LLM semantic grading and recommendations (`gemini-1.5-flash`).
* **Helmet & CORS**: Network security headers and cross-origin controls.
* **Express Rate Limit**: Network abuse protection.
* **BcryptJS & JWT**: Secure password hashing and token-based state authorization.

### Frontend Dashboard
* **React (v18) & Vite**: High-performance component-based SPA client and hot-module compiler.
* **Tailwind CSS (v3)**: Utility-first styling engine with glassmorphic accents and animations.
* **Framer Motion**: Smooth dashboard transit and state entry animations.
* **Recharts**: Responsive SVG rating progress and dashboard analytics charts.
* **Axios**: Custom HTTP client instances with automatic JWT bearer token binding.
* **Lucide React**: Clean vector iconography.

---

## ⚡ Core Features Detailed

### 1. ATS Resume Parsing & Scoring Engine
Upload any standard PDF resume. The parser extracts clean text using `pdf-parse` and passes it through a **custom weighted scoring algorithm** combined with **Gemini AI semantic feedback**.

#### The ATS Scoring Algorithm (Weighted)
The total ATS score (0-100) is calculated based on five major parameters:

| Category | Weight | Evaluation Criteria |
| :--- | :--- | :--- |
| **Structure & Formatting** | `20%` | Scans for standard sections: Contact Info, Experience, Education, Skills, Summary, and Projects. |
| **Skill Coverage** | `30%` | Categorizes target role (Software, Management, Design, Marketing, Finance) and calculates matching technical and general skills. |
| **Industry Keywords** | `25%` | Checks density of role-specific terminology and standard professional indicators. |
| **Experience Quality** | `15%` | Detects work history date ranges, chronological metrics, and quantifiable impact symbols (e.g., `%` improvements, `$` budgets, numbers of users). |
| **Writing & Grammar** | `10%` | Verifies presence of professional action verbs (e.g., *Spearheaded, Optimized, Engineered*) and **deducts score** for excessive use of first-person pronouns (*I, me, my, we, our*). |

---

### 2. Job Description (JD) Matcher
Allows candidates to copy and paste a job description. The platform calculates:
* A **Semantic Match Score** (based on job requirements).
* **Matched Keywords**: Skills present in both the resume and JD.
* **Missing Keywords Gaps**: Identifies a list of at least 10 crucial technologies, tools, or concepts from the job description missing in the resume.
* **Actionable Improvements**: Concrete recommendations on how to rephrase bullet points to align with that specific position.

---

### 3. Interactive AI Resume Builder
Create and update your resume draft directly in the browser. 
* **State Sync**: Auto-saves current draft state to MongoDB.
* **AI Copilot**:
  * **Summary Generator**: Generates a professional bio based on current skills and experiences.
  * **Action Bullet Generator**: Turns a short phrase (e.g., *"improved database queries"*) into three high-impact, ATS-optimized, metric-driven achievements.
  * **Achievements Optimizer**: Enhances existing bullet points using professional action verbs.
* **Export Options**: Compiles and exports the draft into standard, clean, ATS-compliant formats:
  * Binary **PDF** via PDFKit.
  * Native **Word (.docx)** files via the `docx` library.

---

### 4. LinkedIn Profile Auditor
Analyze consistency between your resume and public LinkedIn profile text to prevent background check red flags.
* Computes a **Consistency Score** based on aligned job titles, company names, and dates.
* Detects **Branding Gaps** (e.g., resume highlights React while LinkedIn headline focuses on legacy systems).
* Generates a minimum of 5 tailored profile optimization steps.

---

### 5. AI Cover Letter Generator
Instantly generates a structured, high-impact, **3-paragraph cover letter**:
* **Paragraph 1**: Enthusiastic opener linking candidate profile to target company.
* **Paragraph 2**: Semantic connection showing how candidate skills directly solve problems described in the JD.
* **Paragraph 3**: Call to action requesting an interview and offering clear next steps.
* Letter is formatted cleanly and can be directly downloaded in **PDF** or Word (**DOCX**) format.

---

### 6. Mock Interview Prep Coach
Generates a list of 10-15 interview preparation questions customized to the target role, job description, and resume context.
* Splits questions into **Technical**, **Behavioral**, and **Resume-specific** categories.
* Includes **Difficulty Rankings** (Easy, Medium, Hard).
* Provides an **Answer Framework** (STAR method guidelines, key metrics, and points to hit).
* Highlights **Key Concepts** required to answer the question successfully.

---

### 7. Resume Version Comparison
Tracks candidate improvement over time. Compare two analyzed resume instances side-by-side:
* Tracks **ATS Score delta** (e.g., `+13` points increase).
* Lists specific skills/keywords added or removed.
* Displays side-by-side sub-score breakdowns (Structure, Skills, Keywords, Experience, Writing).

---

## 📁 Directory Structure

```
.
├── backend/                  # Node.js + Express backend
│   ├── src/
│   │   ├── config/           # DB connectivity (db.js), skill-role maps
│   │   ├── controllers/      # Route handler controllers (Auth, Builder, JD, etc.)
│   │   ├── middleware/       # Auth validation, upload controllers, rate-limiters
│   │   ├── models/           # Mongoose schemas (User, ResumeAnalysis, ResumeVersion, etc.)
│   │   ├── routes/           # Router groups (Auth, Resume endpoints)
│   │   ├── services/         # Core processing (Gemini, ATS Scoring, PDF extract, PDF/Docx compilation)
│   │   ├── utils/            # Shared JSON HTTP response standardizers
│   │   └── validators/       # Input models schema validations
│   ├── uploads/              # Temp upload target directory (auto-cleaned)
│   ├── package.json          # Server dependencies
│   ├── server.js             # HTTP listener entrypoint
│   └── test-phase3.js        # Mock-mode service test runner
│
└── frontend/                 # Vite + React SPA client
    ├── src/
    │   ├── components/
    │   │   ├── common/       # Global shell (Navbar, Loading Indicators, Auth Protectors)
    │   │   └── dashboard/    # Recharts metrics, Strengths/Weaknesses cards, Tag widgets
    │   ├── context/          # React Auth Session state manager
    │   ├── hooks/            # Global custom hooks (useAuth)
    │   ├── layouts/          # Dashboard framing and Auth forms layouts
    │   ├── pages/            # View components (Builder, Compare, LinkedIn, Cover Letter, Prep, JdMatch)
    │   ├── services/         # Axios API connection layer (api.js, authService, resumeService)
    │   ├── index.css         # Styling directives and custom Tailwind variables
    │   └── App.jsx           # Main routing & application configuration
    ├── index.html            # SPA mount page
    ├── nginx.conf            # Custom Nginx server configuration (SPA routing fallback)
    ├── package.json          # Frontend packages registry
    └── tailwind.config.js    # Design tokens, custom animations, gradients, colors
```

---

## ⚙️ Environment Configuration

To configure the application, create a `.env` file inside the `backend/` directory. You can copy the template provided:

```bash
cd backend
cp .env.template .env
```

Define the following environment variables:

| Variable | Description | Recommended/Default Value |
| :--- | :--- | :--- |
| `PORT` | Local network port for server listener | `5001` (avoids clashes with default systems) |
| `NODE_ENV` | Mode context configuration | `development` / `production` |
| `MONGODB_URI` | MongoDB connection URL | `mongodb://127.0.0.1:27017/resume-analyzer` |
| `JWT_SECRET` | Secret key used to sign JSON Web Tokens | *Provide a strong random secure string* |
| `JWT_EXPIRES_IN` | Token duration validity string | `7d` |
| `GEMINI_API_KEY` | Google AI Studio Developer API Key | *Your Gemini API Key (leaves empty for Mock Mode)* |

---

## 💡 Gemini Mock Mode (Developer Usability)

If `GEMINI_API_KEY` is not present in `.env` (or set to placeholder values), the backend **automatically falls back to Mock Mode**. 
* Rather than crashing, the server utilizes highly descriptive mock generators that mimic Gemini's analysis, schemas, and cover letters.
* Allows complete development testing of pages, exports, comparisons, DB saving, and charts without incurring API costs or requiring internet access.

---

## 🚀 Setup & Running Instructions (Local Development)

### Prerequisites
* **Node.js** v18.0.0 or higher.
* **MongoDB** community server running locally on default port `27017`, or a remote MongoDB Atlas connection string.

### 1. Initialize and Run Backend Server
From the project root:
```bash
cd backend
npm install
npm run dev
```
* Dependencies are fetched, and the server runs via `nodemon` on `http://localhost:5001`.
* Console output confirms MongoDB connection success and Gemini status.

### 2. Initialize and Run Frontend SPA
Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
* Vite starts the development server on `http://localhost:5173`.
* Access the web dashboard in your browser.

---

## 🖨️ Production Deployment & Dockerization

The project includes Docker files and an Nginx reverse proxy profile to compile and serve production artifacts.

### 1. Build and Orchestrate Stack
To run the complete production environment sandbox (MongoDB, Express server, and NGINX React server) with one command from the workspace root:

```bash
# Build images and boot up containers in background mode
docker-compose up -d --build
```

### 2. Container Mapping
Once orchestrated, the services are mapped as follows:
* **React Web App (Nginx Proxy)**: Available at `http://localhost` (Port 80)
* **Express backend API**: Bound to `http://localhost:5001`
* **MongoDB Instance**: Port `27017`

### 3. Shutdown Containers
```bash
docker-compose down
```

---

## 🔌 API Reference Guide

### User Authentication Routes
*All auth endpoints have standard rate limits of 10 requests per minute to prevent brute-force attacks.*

#### 1. Register User
`POST /api/auth/register`
* **Request Body**:
```json
{
  "name": "Alice Smith",
  "email": "alice@gmail.com",
  "password": "securepassword123"
}
```
* **Response (201 Created)**:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsIn...",
  "user": {
    "id": "660c1d...",
    "name": "Alice Smith",
    "email": "alice@gmail.com"
  }
}
```

#### 2. Log In User
`POST /api/auth/login`
* **Request Body**:
```json
{
  "email": "alice@gmail.com",
  "password": "securepassword123"
}
```
* **Response (200 OK)**:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsIn...",
  "user": {
    "id": "660c1d...",
    "name": "Alice Smith",
    "email": "alice@gmail.com"
  }
}
```

---

### Career Intelligence & Tooling Routes
*All requests require header: `Authorization: Bearer <JWT_TOKEN>`*

#### 1. Upload Resume PDF
`POST /api/resume/upload`
* **Request Content-Type**: `multipart/form-data`
* **File Key**: `resume` (Binary PDF file)
* **Response (200 OK)**:
```json
{
  "success": true,
  "text": "alice smith software engineer experience..."
}
```

#### 2. Analyze Resume Text
`POST /api/resume/analyze`
* **Request Body**:
```json
{
  "resumeText": "Alice Smith resume text here...",
  "targetRole": "Fullstack Developer"
}
```
* **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "_id": "660c2b...",
    "atsScore": 82,
    "breakdown": {
      "structure": 90,
      "skills": 80,
      "keywords": 85,
      "experience": 75,
      "writing": 80
    },
    "strengths": ["Strong presentation of credentials."],
    "weaknesses": ["Lacks quantifiable metrics in work descriptions."],
    "recommendations": ["Add percentages to experience descriptions."],
    "missingSkills": ["AWS Services", "Docker"],
    "keywords": ["React", "Express.js", "MongoDB"],
    "extractedText": "Alice Smith resume text here...",
    "createdAt": "2026-06-09T00:00:00Z"
  }
}
```

#### 3. Match Resume to Job Description
`POST /api/resume/jd-match`
* **Request Body**:
```json
{
  "resumeId": "660c2b...",
  "jdText": "Paste job requirements from company...",
  "targetRole": "Frontend React Engineer"
}
```
* **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "matchScore": 75,
    "matchedKeywords": ["REACT", "JAVASCRIPT"],
    "missingKeywords": ["TYPESCRIPT", "CI/CD PIPELINES", "AWS CLOUD INFRASTRUCTURE"],
    "strengths": ["Matches core technical framework stack."],
    "improvements": ["Highlight TypeScript projects in skills section."]
  }
}
```

#### 4. Auto-save Builder Draft
`POST /api/resume/builder/save`
* **Request Body**:
```json
{
  "title": "My React Resume",
  "personalInfo": {
    "name": "Alice Smith",
    "email": "alice@gmail.com",
    "phone": "1234567890",
    "location": "New York, NY"
  },
  "summary": "Experienced Fullstack Engineer...",
  "experience": [
    {
      "company": "Netflix",
      "role": "Software Engineer",
      "startDate": "2023",
      "endDate": "Present",
      "current": true,
      "description": ["Spearheaded API refactoring", "Optimized database index structures"]
    }
  ],
  "skills": ["React", "Node.js", "MongoDB", "Express.js"]
}
```

#### 5. Get Saved Builder Draft
`GET /api/resume/builder/draft`
* **Response (200 OK)**: Returns the saved `ResumeVersion` document matching candidate's `userId`.

#### 6. Export Builder Resume as DOCX / PDF
* `POST /api/resume/builder/export/pdf`
* `POST /api/resume/builder/export/docx`
* **Request Body**: Full structured resume schema (same as Builder Save)
* **Response**: Binary stream download of the compiled `.docx` or `.pdf` file.

#### 7. Audit LinkedIn profile
`POST /api/resume/linkedin/analyze`
* **Request Body**:
```json
{
  "resumeId": "660c2b...",
  "linkedinContent": "Paste LinkedIn profile text content...",
  "linkedinUrl": "https://linkedin.com/in/alicesmith"
}
```
* **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "linkedinScore": 88,
    "consistencyScore": 90,
    "recommendations": [
      "Optimize your LinkedIn headline to highlight your primary stack.",
      "Align employment dates on LinkedIn to match your resume exactly."
    ]
  }
}
```

#### 8. Generate Tailored Cover Letter
`POST /api/resume/cover-letter/generate`
* **Request Body**:
```json
{
  "resumeId": "660c2b...",
  "companyName": "Stripe",
  "candidateName": "Alice Smith",
  "jdText": "Job description specifications..."
}
```
* **Response (200 OK)**: Returns generated cover letter text, saved as record.
* File exports are available via:
  * `GET /api/resume/cover-letter/download/:id/pdf`
  * `GET /api/resume/cover-letter/download/:id/docx`

#### 9. Get Interview prep questions
`POST /api/resume/interview/generate`
* **Request Body**:
```json
{
  "resumeId": "660c2b...",
  "targetRole": "Frontend React Engineer",
  "jdText": "Optional JD constraints..."
}
```
* **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "technicalQuestions": [
      {
        "question": "Explain how you handle component state updates efficiently in React.",
        "difficulty": "Medium",
        "answerFramework": "Mention hook workflows, batching strategies, and profiling.",
        "keyConcepts": ["React Hooks", "State Batching"]
      }
    ],
    "behavioralQuestions": [
      {
        "question": "Tell me about a project merge conflict you resolved.",
        "difficulty": "Medium",
        "answerFramework": "Use STAR method. Emphasize team negotiation and standard formatting templates.",
        "keyConcepts": ["Collaboration", "Conflict Resolution"]
      }
    ],
    "resumeQuestions": []
  }
}
```

#### 10. Compare Resume Versions Side-by-Side
`GET /api/resume/compare/:idA/:idB`
* **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "atsImprovement": 13,
    "scores": {
      "versionA": 75,
      "versionB": 88
    },
    "breakdowns": {
      "versionA": { "structure": 80, "skills": 70, "keywords": 75, "experience": 70, "writing": 80 },
      "versionB": { "structure": 90, "skills": 85, "keywords": 90, "experience": 85, "writing": 90 }
    },
    "keywordsDiff": {
      "added": ["typescript", "aws"],
      "removed": []
    }
  }
}
```

---

## 🔒 Security Implementations

1. **HTTP Security Headers**: Implemented `helmet` globally to set HTTP headers protecting against scripting injections and clickjacking.
2. **CORS Configuration**: Restricts API calls to allowed localhost/production client domains.
3. **API Rate Limiter**: Limits requests targeting authentication endpoints (`/api/auth/`) and calculation-intensive endpoints (`/api/resume/analyze`, `/api/resume/jd-match`, etc.) to defend against script triggers.
4. **Credential Cryptography**: Automatically salts and hashes database passwords using `bcryptjs`.
5. **Route Guardians**: Restricts core endpoints to valid bearer JWT tokens parsed using Express request filters.
6. **Input Sanitization**: Rejects payloads containing structural abnormalities or invalid email layouts.
7. **Multer Clean-Disk Policy**: To maximize privacy, uploaded files parsed by Multer are held strictly in memory or written temporarily to the backend `/uploads` folder. The buffer text is immediately extracted, and the server issues a synchronous `fs.unlinkSync` to purge the physical file from the host machine before responding. **No candidate data resides permanently on server disks.**

---

## 🧪 Verification & Unit Testing

The repository contains a native, independent automated testing suite (`test-phase3.js`) to assert all operations without requiring external connections.

### Running the Test Suite
Ensure Node.js is installed, then run the commands from the project root:

```bash
cd backend
node src/test-phase3.js
```

The test runner will execute **7 verification routines** validating:
1. **JD Matching Service**: Match score computations and the 10-keyword minimum constraint.
2. **Resume Builder Service**: Summary generation, 3-bullet achievements, and action outlines.
3. **LinkedIn Auditor Service**: Consistency grading and profile audits.
4. **Cover Letter Service**: 3-paragraph format constraints.
5. **Interview prep questions**: Category division (technical, behavioral, resume).
6. **Comparison Engine**: Version score differentials and additions/removals tags.
7. **Document Compiler**: Structural compliance and valid binary buffer compilation.

Successful completion returns:
```text
=========================================
RUNNING PHASE 3 UNIT & INTEGRATION TESTS
=========================================
[PASS] JD Matching should run and parse match statistics
[PASS] Resume Builder Service should generate mock/AI summaries and bullet details
[PASS] LinkedIn Auditor Service should calculate consistency scoring
[PASS] Cover Letter Service should generate a structured 3-paragraph tailored cover letter
[PASS] Interview Questions Service should compile technical, behavioral, and resume questions
[PASS] Comparison Service should calculate ATS score improvements and diffs
[PASS] DOCX Report Service should compile programmatically valid Word files

=========================================
TESTS SUMMARY: 7 Passed, 0 Failed
=========================================
```

---

## 📄 License
This application is proprietary and confidential. Developed as an advanced career intelligence platform.
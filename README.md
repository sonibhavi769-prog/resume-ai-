# Career Intelligence Platform (Phase 3 Upgrade)

A high-performance career intelligence platform that parses resume PDFs, grades them using a custom weighted scoring engine, and generates professional feedback, missing skills list, and improvement suggestions using Google Gemini AI. Equipped with an AI Resume Builder, Job Description Matching, Cover Letter Generators, LinkedIn Profile Auditors, and Interview prep questions.

---

## System Architecture

The application is structured using a strict separation of concerns, separating routes, controllers, models, security middlewares, and specialized parsing and AI services.

```mermaid
graph TD
    User([User App]) -->|1. Upload PDF| AuthGuard{JWT Auth Filter}
    AuthGuard -->|Passes| UploadRoute[POST /api/resume/upload]
    UploadRoute -->|Multer| PDFExtract[PDF Text Extraction Service]
    PDFExtract -->|Clean text returned| User
    
    User -->|2. Request Analysis| AnalyzeRoute[POST /api/resume/analyze]
    AnalyzeRoute -->|Triggers| ScoreEngine[Weighted ATS Scoring Engine]
    AnalyzeRoute -->|Triggers| GeminiService[Gemini API Service]
    
    ScoreEngine -->|Sub-scores & Breakdown| Merger[Data Merger]
    GeminiService -->|JSON Feedback Gaps/Strengths| Merger
    
    Merger -->|Save record| MongoDB[(MongoDB)]
    Merger -->|Return JSON details| User
    
    User -->|3. Access Toolkit| Toolkit[AI Career Toolkit]
    Toolkit -->|JD Matcher| JdRoute[POST /api/resume/jd-match]
    Toolkit -->|Resume Builder| DraftRoute[POST /api/resume/builder/save]
    Toolkit -->|LinkedIn Auditor| LinkedinRoute[POST /api/resume/linkedin/analyze]
    Toolkit -->|Cover Letter Generator| ClRoute[POST /api/resume/cover-letter/generate]
    Toolkit -->|Interview Prep Coach| IntRoute[POST /api/resume/interview/generate]
    Toolkit -->|Version Diff| CompareRoute[GET /api/resume/compare/:idA/:idB]
```

---

## Technology Stack

### Backend
* **Node.js & Express.js**: Application server framework
* **MongoDB & Mongoose**: Object modeling and document storage
* **pdf-parse**: Text stream extraction from binary PDF buffers
* **pdfkit & docx**: Document compilation engines for PDF and Word reports
* **Multer**: Multi-part file upload parsing middleware
* **Google Gemini API**: Advanced LLM semantic grading and recommendations
* **Helmet & CORS**: Network security header controls
* **Express Rate Limit**: API abuse protection

### Frontend
* **React (v18)**: Component-based SPA architecture
* **Vite**: Ultra-fast hot-module replacement compiler
* **Tailwind CSS (v3)**: Utility-first CSS framework
* **Framer Motion**: Smooth dashboard transit animations
* **Recharts**: Responsive SVG rating progress and dashboard charts
* **Axios**: HTTP client with automatic JWT bearer binding
* **Lucide React**: Clean icons set

---

## Directory Structure

```
.
├── backend/                  # Node.js + Express backend
│   ├── src/
│   │   ├── config/           # Database configurations & skills map
│   │   ├── controllers/      # Route handler logic (No business logic in routes)
│   │   ├── middleware/       # Auth guards, upload, security, and rate limiters
│   │   ├── models/           # Mongoose Database schemas
│   │   ├── routes/           # REST API routes
│   │   ├── services/         # Parsing, docx compile, and Gemini integration
│   │   ├── utils/            # Shared response formatters
│   │   └── validators/       # Input validators
│   ├── uploads/              # Directory for temporary file processing (Cleared immediately)
│   ├── Dockerfile            # Production Dockerfile
│   ├── package.json          # Server dependencies
│   └── server.js             # Entry point
│
├── frontend/                 # React SPA frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/       # Global UI items (Navbar, loaders, guards)
│   │   │   └── dashboard/    # Results widgets (Score cards, breakdowns)
│   │   ├── context/          # Global Auth session management
│   │   ├── hooks/            # Shared hook controls (useAuth)
│   │   ├── layouts/          # Auth layouts and Dashboard wrappers
│   │   ├── pages/            # Builder, JdMatch, Interview, Compare views
│   │   ├── services/         # Axios wrapper calls to backend APIs
│   │   ├── index.css         # Styling system entry
│   │   └── App.jsx           # Routing configuration
│   ├── index.html            # Main HTML entry
│   ├── Dockerfile            # Production multi-stage Dockerfile
│   ├── nginx.conf            # Nginx config for static build + reverse proxy
│   ├── package.json          # UI dependencies
│   └── tailwind.config.js    # Design variables (accents, gradients, animations)
│
├── docker-compose.yml        # Multi-container local orchestration script
└── .github/workflows/        # CI/CD pipelines validation config
```

---

## Environment Configuration

Copy the template file inside `backend/` to create a `.env` file:

```bash
cd backend
cp .env.template .env
```

Define the variables:

| Variable | Description | Default |
| :--- | :--- | :--- |
| `PORT` | Local network port for server listener | `5001` |
| `NODE_ENV` | Environment context (development/production) | `development` |
| `MONGODB_URI` | MongoDB connection URL | `mongodb://127.0.0.1:27017/resume-analyzer` |
| `JWT_SECRET` | Signing seed for JSON Web Tokens | *Enter a secure random string* |
| `JWT_EXPIRES_IN` | Duration string for JWT session validity | `7d` |
| `GEMINI_API_KEY` | Google AI Studio API Key | *Enter your Gemini API Key* |

---

## Docker & Container Deployment

To orchestrate the complete production architecture locally (MongoDB, Node backend, NGINX frontend) in a sandbox, run the command below from the workspace root:

```bash
# Build and run containers in detached mode
docker-compose up -d --build
```
This boots up:
* **Frontend SPA & Proxy**: Exposed on `http://localhost` (Port 80)
* **Backend API**: Exposed on `http://localhost:5001`
* **MongoDB Instance**: Bound on `http://localhost:27017`

To shut down the sandbox environment:
```bash
docker-compose down
```

---

## Setup & Running Instructions (Local Development)

### Prerequisites
* **Node.js** (v18.0.0 or higher recommended)
* **MongoDB** (Ensure local service is running on default port `27017` or use an Atlas connection string)

### 1. Run the Backend
Open a terminal in the project root:

```bash
cd backend
npm install
npm run dev
```
The server will start on `http://localhost:5001`.

### 2. Run the Frontend
Open a separate terminal window:

```bash
cd frontend
npm install
npm run dev
```
The frontend will compile and run on `http://localhost:5173`.

---

## API Documentation

### Career Intelligence Endpoints
*All requests require headers: `Authorization: Bearer <JWT_TOKEN>`*

#### 1. Compare Job Description (`POST /api/resume/jd-match`)
Compare parsed resume text against pasted JD parameters.
* **Request**: `{ "resumeId": "...", "jdText": "...", "targetRole": "..." }`
* **Response**: Returns comparison stats, match score, strengths, and missing keywords list.

#### 2. Auto-save Resume Draft (`POST /api/resume/builder/save`)
Submit current resume builder draft state.
* **Request**: `{ "title": "...", "personalInfo": {...}, "summary": "...", "experience": [...], "skills": [...], "atsScore": 82 }`

#### 3. Fetch Resume Draft (`GET /api/resume/builder/draft`)
* **Response**: Returns the saved `ResumeVersion` document.

#### 4. Export Resume DOCX (`POST /api/resume/builder/export/docx`)
* **Request**: `{ "personalInfo": {...}, "summary": "...", ... }`
* **Response**: Binary `.docx` Word file stream.

#### 5. Analyze LinkedIn Auditor (`POST /api/resume/linkedin/analyze`)
Compare pasted profile content against resume details.
* **Request**: `{ "resumeId": "...", "linkedinContent": "...", "linkedinUrl": "..." }`
* **Response**: Returns consistent timelines grades, missing skillsets, and branding reviews.

#### 6. Tailor Cover Letter (`POST /api/resume/cover-letter/generate`)
* **Request**: `{ "resumeId": "...", "companyName": "...", "candidateName": "...", "jdText": "..." }`
* **Response**: Returns the structured letter pitch. Export files via:
  * `GET /api/resume/cover-letter/download/:id/pdf`
  * `GET /api/resume/cover-letter/download/:id/docx`

#### 7. Assemble Prep Questions (`POST /api/resume/interview/generate`)
* **Request**: `{ "resumeId": "...", "targetRole": "...", "jdText": "..." }`
* **Response**: Returns technical, behavioral, and resume questions with difficulty and guidelines frameworks.

#### 8. Compare Resume Versions (`GET /api/resume/compare/:idA/:idB`)
* **Response**: Returns relative difference markers, new/removed skills, and ATS scores side-by-side.

---

## Verification & Tests

A self-contained testing suite is included to assert all career services without live connectivity via mock generators.
To run the automated test suite:
```bash
cd backend
node src/test-phase3.js
```
The test suite executes 7 verification routines checking model logic, file formatting exports, score tracking differentials, and outline parameters.

---

## Security Practices Implemented
1. **HTTP Security Headers**: Using `helmet` to mitigate header vulnerabilities (cross-site scripting, clickjacking, etc.).
2. **CORS Restrictions**: Explicitly binding allowed frontend development origins.
3. **API Rate Limiting**: Safeguards API endpoints from brute-force attempts.
4. **Credential Hashing**: Uses `bcryptjs` to dynamically salt and hash passwords.
5. **Session Safety**: Protects routes using sign-validated JWT tokens.
6. **Input Validation**: Rejects malformed requests and validates password strength metrics in both frontend and backend.
7. **Clean Disks policy**: The Multer parser saves PDFs temporarily under `/uploads` and unlinks (deletes) them synchronously before returning text, ensuring no user data is stored on disk permanently.
#   r e s u m e - a i -  
 
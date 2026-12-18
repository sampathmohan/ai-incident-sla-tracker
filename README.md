# AegisOps — AI-Driven IT Incident & SLA Tracker

Enterprise full-stack IT operations command center combining **NLP incident triage**, **Random Forest SLA breach prediction**, **automated Tier-1 / Tier-2 engineer workload routing**, **stateless JWT RBAC**, and **live Power BI executive reporting**.

---

## Business Impact & Capabilities

- **Zero-Touch Triage & Severity Scoring**: Incoming incidents are automatically classified into Priority (`P1`–`P4`) and Operational Category (`DATABASE`, `NETWORK`, `GENERAL`) via Gemini (`gemini-2.5-flash`) with a deterministic keyword fallback engine when offline or unconfigured.
- **Proactive SLA Breach Prevention**: A trained Random Forest model (`sla_breach_model.pkl`) predicts SLA breach probability (`0–100%`) at ticket creation time, surfacing at-risk incidents before breaches occur.
- **Automated Tier-1 / Tier-2 Escalation**: `P1`, `P2`, or high-risk (`>= 70%` breach probability) tickets automatically escalate to lowest-workload **Tier 2 Senior Specialists** (`Vikram Rao`, `Ananya Verma`), while standard tickets balance across **Tier 1 Frontline Engineers**.
- **Enterprise RBAC & Executive BI**: Strict Spring Security JWT role separation (`USER` vs. `ENGINEER`), a dark-obsidian React command center (`:5173`), and read-only JSON analytics feeds (`/api/public/analytics/**`) powering Power BI Desktop.

---

## System Architecture

```mermaid
flowchart LR
    UI["React + Vite + Tailwind UI<br/>(frontend-react :5173)"] -->|"JWT Bearer Auth + REST"| API["Spring Boot + Spring Security<br/>(backend-spring :8080)"]
    API -->|"POST /predict<br/>(Title, Desc, Reassignments)"| ML["FastAPI AI Microservice<br/>(ai-service-python :8000)<br/>Gemini + Random Forest v1.6"]
    API -->|"Spring Data MongoDB"| DB[("MongoDB / Atlas<br/>incident_tracker")]
    PBI["Power BI Desktop<br/>(powerbi/sla_tracker_dashboard.pbix)"] -->|"GET /api/public/analytics/*"| API
```

---

## ML Model Training & Inference Metrics

Trained on the **UCI ServiceNow IT Incident Event Log** dataset (`incident_event_log.csv` excluded from Git due to file size; compiled artifact `ai-service-python/sla_breach_model.pkl` included):

| Metric / Spec | Value |
| --- | --- |
| **Dataset** | UCI ServiceNow IT Incident Event Log |
| **Model Algorithm** | `RandomForestClassifier` (`scikit-learn==1.6.1`) |
| **Overall Accuracy** | **80.10%** |
| **SLA Breach Recall** | **93.00%** |
| **Feature Vector** | `priority_num`, `category_code`, `reassignment_count`, `desc_length` |
| **Primary NLP Triage** | Gemini (`gemini-2.5-flash`, supports `AIzaSy` & Vertex Express `AQ.` keys) |
| **Offline Fallback** | Deterministic keyword rules (`DATABASE`, `NETWORK`, `GENERAL` / `P1`–`P4`) |

### SLA Policy Windows & Routing
- **P1 (Critical)**: `2h` SLA -> Auto-routed to **Tier 2**
- **P2 (High)**: `4h` SLA -> Auto-routed to **Tier 2**
- **P3 (Normal)**: `24h` SLA -> **Tier 1** (escalates to **Tier 2** if `breach_probability >= 0.70`)
- **P4 (Low)**: `72h` SLA -> **Tier 1** (escalates to **Tier 2** if `breach_probability >= 0.70`)

---

## Role-Based Access Control (RBAC) Matrix

| Endpoint / Capability | Public | `USER` (Employee) | `ENGINEER` (SRE / IT Ops) |
| --- | :---: | :---: | :---: |
| `POST /api/auth/login` · `POST /api/auth/register` | Allow | Allow | Allow |
| `GET /api/public/analytics/tickets` · `/engineers` | Allow | Allow | Allow |
| `POST /api/tickets` (Raise & AI-route ticket) | `401` | Allow | Allow |
| `GET /api/tickets` (View queue & live SLA timers) | `401` | Allow | Allow |
| `PUT /api/tickets/{id}/resolve` | `401` | `403 Forbidden` | Allow |
| `GET /api/engineers` (Workload & tier roster) | `401` | `403 Forbidden` | Allow |
| UI `/engineers` & `/analytics` routes | Redirect | Redirect `/dashboard` | Allow |

### Seeded Demo Accounts
- **SRE / IT Operations Engineer (`ENGINEER`)**: `admin@servicenow.local` / `Admin@123`
- **Enterprise Employee (`USER`)**: `user@servicenow.local` / `User@123`

---

## Local Setup Instructions

### Prerequisites
- **Python 3.13** (`ai-service-python/`)
- **Java 17+** (`21` LTS recommended) — uses bundled Maven wrapper `mvnw` / `mvnw.cmd`
- **Node.js 20+** & **npm** (`frontend-react/`)
- **MongoDB** (Atlas cluster or local `mongodb://localhost:27017`)

### 1. Configure Secrets (Never Commit Real Keys)
```powershell
# Python AI Service
Copy-Item ai-service-python\.env.example ai-service-python\.env
# Edit ai-service-python\.env and set GEMINI_API_KEY

# Spring Boot Backend
Copy-Item backend-spring\src\main\resources\application.properties.example backend-spring\src\main\resources\application.properties
# Edit application.properties with your MongoDB URI
```

### 2. Start Python AI Microservice (`:8000`)
```powershell
cd ai-service-python
python -m venv venv
.\venv\Scripts\pip install fastapi uvicorn joblib pandas scikit-learn==1.6.1 google-genai python-dotenv
.\venv\Scripts\uvicorn.exe main:app --reload --port 8000
```

### 3. Start Spring Boot Security & Routing Backend (`:8080`)
```powershell
cd backend-spring
.\mvnw.cmd spring-boot:run
```

### 4. Start React Command Center (`:5173`)
```powershell
cd frontend-react
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### 5. Power BI Executive Dashboard
1. Ensure `backend-spring` is running on `:8080`.
2. Open `powerbi/sla_tracker_dashboard.pbix` in Power BI Desktop (connected to `http://localhost:8080/api/public/analytics/tickets` and `/engineers`).
3. Apply or customize the dark theme via **View -> Themes -> Browse for themes** -> `powerbi/executive-dark-theme.json`.

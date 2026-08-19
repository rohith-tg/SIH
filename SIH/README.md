# 💧 JalRaksha AI

> **Smart Community Health Monitoring and Early Warning System for Water-Borne Diseases in Rural Northeast India**

JalRaksha AI is an AI-powered public health platform designed to prevent and detect water-borne disease outbreaks (Cholera, Typhoid, Diarrhea, Dysentery, Jaundice) across the 8 Northeastern states of India. It integrates sensor readings, community health reports, weather dynamics, and sanitation data into an explainable **0–100 Health-Risk Score**, with Leaflet-based geographic heatmap visualization, automatic early warning alerts, and an offline-first Health Worker → Doctor workflow.

---

## 🌟 Key Features

### 1. 🧠 AI Risk Engine
- Calculates a dynamic **0–100 Risk Score**:
  - 🟢 **0–24 LOW** (Routine surveillance)
  - 🟡 **25–49 MODERATE** (Increased testing frequency)
  - 🟠 **50–74 HIGH** (Deploy health staff & test sources)
  - 🔴 **75–100 CRITICAL** (Emergency intervention & boil-water advisory)
- **Multi-Factor Weighted Sub-scoring**:
  - 💧 **Water Quality (40 pts)**: pH, Turbidity (NTU), TDS (mg/L), Temperature (°C), Fecal Coliform (CFU/100ml)
  - 🤒 **Disease Reports (30 pts)**: Diarrhea, Vomiting, Fever, Cholera case clusters & duration
  - 🌧️ **Environmental & Weather (20 pts)**: Rainfall (mm/day), Flash floods, Inundation
  - 🚽 **Sanitation (10 pts)**: Latrine coverage, drainage quality, waste disposal
- **Explainable AI (XAI)**: Displays exactly why the score was generated with point-by-point factor contributions and targeted preventive directives.

### 2. 🗺️ Interactive Northeast India Risk Map (Leaflet + OSM)
- **3-Tier Interactive Layer Switcher**:
  - 🏙️ **City / District View**: Regional risk heatmaps across Assam, Meghalaya, Manipur, Nagaland, Tripura, Mizoram, Arunachal Pradesh, and Sikkim.
  - 🏘️ **Village View**: Granular village-level risk indicators and population vulnerability.
  - 💧 **Water Source View**: Safe vs. Contaminated wells, ponds, taps, boreholes, and rivers.
- **Filters & Sorting**: Filter by State, District, or Risk Level; Sort by Highest Risk, Lowest Risk, Most Cases, or Fast Rising.
- **Top 5 Critical & Top 5 Safe** location rankings on the map drawer.

### 3. 🚨 Early Warning & Anomaly Alerts
- Automatically triggers color-coded severity alerts whenever risk metrics spike.
- Recommends direct interventions (e.g. chlorine tablet distribution, pond closure, medical team dispatch).
- Acknowledge and Resolve triage states for health administrators.

### 4. 👩‍⚕️ Mobile-First Health Worker Reporting (with Offline Sync)
- Rapid symptom reporting for field workers even in remote areas with zero cell connectivity.
- Built-in `localStorage` offline queue that auto-syncs when Internet connection is restored.
- Captures symptoms, affected headcounts, severity, water source association, and notes.

### 5. 🩺 Doctor Consultation Workflow
- **Health Worker → Doctor Request → Doctor Review → Clinical Notes → Follow-up / Hospital Referral**.
- Doctors see village risk context, water contamination levels, and symptom clusters.
- Safety Guardrail: AI never diagnoses or prescribes; it provides risk intelligence to empower medical professionals.

### 6. 🎯 Live Demo Simulation Engine
- **"Simulate Risk Increase"** button triggers an end-to-end scripted 9-stage simulation:
  1. *Normal state* (Rongpur village baseline: 22/100)
  2. *Heavy rainfall detected* (95mm runoff)
  3. *Water quality drops* (Turbidity spikes to 42 NTU, TDS to 780 mg/L)
  4. *Disease reports incoming* (18 diarrhea, 12 vomiting cases)
  5. *AI detects outbreak pattern*
  6. *Risk jumps to 86/100 (CRITICAL)*
  7. *🔴 CRITICAL alert generated*
  8. *Health worker notified*
  9. *Doctor consultation initiated*

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS v3 |
| **Icons & UI** | Lucide React, Glassmorphism, Tailwind Cards |
| **Maps** | Leaflet, React-Leaflet, OpenStreetMap Tiles |
| **Charts** | Recharts (Line Charts, Pie/Donut Distribution) |
| **Backend** | Node.js, Express.js, TypeScript |
| **Database** | MongoDB + Mongoose ORM |
| **Authentication** | JWT (JSON Web Tokens) + Role-Based Access Control (RBAC) |
| **AI Risk Engine** | Algorithmic Multi-Factor Scoring & Anomaly Detection (TypeScript) |

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or v20+)
- MongoDB running locally on `mongodb://localhost:27017` (or MongoDB Atlas connection URI)

---

### Step 1: Start Backend

```bash
cd backend
npm install
npm run dev
```

> **Note on Seeding:** On first startup, the backend automatically seeds 20+ Northeast India states, cities, and villages, 24+ water sources, 30 days of risk assessment history, sample alerts, and test users.

Backend runs on: `http://localhost:5000`

---

### Step 2: Start Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: `http://localhost:5173`

---

## 👥 Demo User Credentials

The platform includes pre-configured credentials for all 5 user roles:

| Role | Email | Password |
|---|---|---|
| **Administrator** | `admin@jalraksha.gov.in` | `admin123` |
| **Medical Doctor** | `doctor@jalraksha.gov.in` | `doctor123` |
| **Field Health Worker** | `worker@jalraksha.gov.in` | `worker123` |
| **Village Authority** | `authority@jalraksha.gov.in` | `auth123` |
| **Community User** | `user@jalraksha.gov.in` | `user123` |

*(You can also click any demo role button on the Login page to autofill).*

---

## 📁 Project Architecture

```
SIH/
├── backend/
│   ├── src/
│   │   ├── ai/
│   │   │   └── riskEngine.ts       # 0-100 Risk engine & explainability logic
│   │   ├── data/
│   │   │   └── seed.ts             # NE India locations, sensors, history seed
│   │   ├── middleware/
│   │   │   └── auth.ts             # JWT auth & RBAC
│   │   ├── models/
│   │   │   ├── User.ts
│   │   │   ├── Location.ts
│   │   │   ├── WaterSource.ts
│   │   │   ├── HealthReport.ts
│   │   │   ├── RiskAssessment.ts
│   │   │   ├── Alert.ts
│   │   │   ├── Consultation.ts
│   │   │   └── Notification.ts
│   │   ├── routes/
│   │   │   ├── auth.ts
│   │   │   ├── locations.ts
│   │   │   ├── waterSources.ts
│   │   │   ├── healthReports.ts
│   │   │   ├── risk.ts
│   │   │   ├── alerts.ts
│   │   │   ├── consultations.ts
│   │   │   ├── dashboard.ts
│   │   │   └── simulate.ts
│   │   └── index.ts                # Server bootstrap & DB connection
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.tsx          # Sidebar, Navbar & Responsive wrapper
│   │   │   ├── RiskScoreBadge.tsx  # Gauge & Color badges
│   │   │   ├── AlertCard.tsx       # Severity triage card
│   │   │   └── SimulateButton.tsx  # Interactive live simulation progress bar
│   │   ├── context/
│   │   │   └── AuthContext.tsx     # Auth provider & state
│   │   ├── pages/
│   │   │   ├── Login.tsx           # Role login with autofill
│   │   │   ├── Dashboard.tsx       # Metrics, trends, distributions, rankings
│   │   │   ├── RiskMap.tsx         # Leaflet interactive map with layers
│   │   │   ├── Alerts.tsx          # Triage & early warning list
│   │   │   ├── Locations.tsx       # Administrative hierarchy & deep dive
│   │   │   ├── HealthReports.tsx   # Offline-first symptom reporting
│   │   │   ├── Consultations.tsx   # Doctor review & referral workflow
│   │   │   └── WaterSources.tsx    # Sensor log & quality monitor
│   │   ├── services/
│   │   │   └── api.ts              # Typed API service
│   │   ├── utils/
│   │   │   └── index.ts            # Risk color thresholds & helpers
│   │   ├── App.tsx                 # Protected routing
│   │   ├── main.tsx
│   │   └── index.css               # Tailwind & Leaflet styles
│   ├── index.html
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

---

## 🏆 Hackathon Demonstration Flow

1. **Sign In**: Login as Admin or Health Worker.
2. **Dashboard Overview**: View live stats, 7-day risk trajectory, water safety distribution, and Top 5 Highest vs Lowest risk locations.
3. **Interactive Map**: Navigate to **Risk Map**, toggle between *City/District View*, *Village View*, and *Water Sources*. Click markers to inspect pH, Turbidity, Coliform counts, and factor breakdown.
4. **Trigger Simulation**: Click **"Simulate Risk Increase"** on the Dashboard or simulation banner. Watch the real-time 9-step progression as Rongpur village transitions from green to deep red with an instant critical alert.
5. **Health Worker Reporting**: Go to **Health Reports**, simulate offline data entry, and test online automatic sync.
6. **Doctor Consultation**: Switch to **Consultations**, review symptoms from Rongpur, add clinical notes, schedule follow-ups, and initiate medical directives.

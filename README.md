# RailPulse AI — Intelligent Train Management System

A modern, responsive, AI-powered Train Management System frontend built with **React**, **Vite**, **Tailwind CSS**, **React Router**, and **Lucide React**.

Designed with a premium railway technology interface featuring a deep navy blue, crisp white, and electric blue palette, layered glassmorphism panels, live animated route telemetry, and smooth micro-interactions.

---

## Features & Pages

1. **Home Page (`/`)**
   - Premium hero section with an embedded live SVG network preview
   - Quick search bar (train number, name, destination, or origin/destination selector)
   - Real-time fleet KPI cards and featured moving trains
   - Unified module launcher grid and AI Copilot CTA

2. **Train Search (`/search`)**
   - Search by train number, train name, destination, or corridor
   - Origin/destination swap button, type filter chips, status filter, and sorting
   - Realistic loading skeleton states, simulated error/retry state, and empty states

3. **Live Train Tracking Dashboard (`/track`)**
   - Interactive stylized SVG railway route map with glowing corridors, junction nodes, hover tooltips, and animated moving train beacons
   - Play/Pause live telemetry heartbeat simulation, manual sync, and corridor filter
   - Selected train telemetry HUD (speed, next stop, ETA, cabin temperature, coaches, station progress timeline) and active advisory feed

4. **Train Schedule & Timetable (`/schedule`)**
   - Full arrival/departure timings, halt duration, platform, day, distance, and live delay offset
   - Filter between All Stops, Upcoming Only, and Major Junctions
   - Working **Export CSV** download and **Print** support

5. **Seat Availability (`/seats`)**
   - Multi-day date selector strip and passenger count selector
   - Class availability cards (`1A`, `2A`, `3A`, `EC`, `CC`, `SL`) with live fare calculation
   - Interactive visual coach seat map — click seats to select/reserve
   - Instant reservation preview modal with generated PNR

6. **AI Railway Assistant (`/assistant`)**
   - Context-aware chat interface powered directly by the app's live fleet state
   - Answers natural language queries for train status, delays, fastest trains, schedules, seat fares, route lookups, and fleet summaries
   - Renders embedded interactive train cards inside AI responses with direct links to Track, Schedule, and Seats
   - Starter prompt chips, typing indicator, export chat transcript, and clear history

7. **Admin Operations Dashboard (`/admin`)**
   - Fleet KPI stat cards (Managed Fleet, On-Time Performance, Average Load, Open Alerts)
   - Custom responsive SVG analytics charts (7-day punctuality trend, passenger volume, class revenue share)
   - Full CRUD train management: Add New Train modal, Edit Train modal, Delete confirmation modal, and inline quick actions (`On Time`, `+15m` delay)
   - Operational alerts queue with one-click Resolve and Reset Demo Data button
   - Changes made in Admin propagate instantaneously across all other pages and the AI Assistant

---

## Tech Stack

- **React 18** (`react`, `react-dom`)
- **Vite 5**
- **JavaScript (ES2022 / JSX)**
- **Tailwind CSS 3**
- **React Router DOM 6**
- **Lucide React**

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher (includes `npm`)

### Installation & Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Open the local URL printed by Vite (default: `http://localhost:5173`).

### Production Build

```bash
# Create an optimized production build
npm run build

# Preview the production build locally
npm run preview
```

---

## Project Structure

```text
src/
├── components/
│   ├── ErrorState.jsx        # Error & empty state card with retry CTA
│   ├── Footer.jsx            # Responsive railway footer
│   ├── Layout.jsx            # Persistent shell + floating AI Copilot button
│   ├── LoadingSpinner.jsx    # Loading spinner & card skeletons
│   ├── MiniCharts.jsx        # Custom responsive SVG area & bar charts
│   ├── Navbar.jsx            # Glass top navigation & mobile drawer
│   ├── RouteMap.jsx          # Interactive animated SVG railway network map
│   ├── StatCard.jsx          # Reusable KPI metric card
│   ├── StatusBadge.jsx       # Glowing train status pill
│   ├── ToastContainer.jsx    # Toast notification stack
│   └── TrainCard.jsx         # Interactive train status card
├── context/
│   └── RailContext.jsx       # Shared live fleet state, simulation loop & CRUD
├── data/
│   └── railData.js           # Realistic stations, corridors, trains, schedules & seats
├── pages/
│   ├── AdminDashboardPage.jsx
│   ├── AIAssistantPage.jsx
│   ├── HomePage.jsx
│   ├── LiveTrackingPage.jsx
│   ├── SchedulePage.jsx
│   ├── SeatAvailabilityPage.jsx
│   └── TrainSearchPage.jsx
├── utils/
│   └── aiAssistant.js        # Natural-language query engine over live fleet data
├── App.jsx                   # React Router route configuration
├── index.css                 # Tailwind directives & glassmorphism utilities
└── main.jsx                  # Application entry point
```

---

## Notes
- All train telemetry, schedules, seat maps, and alerts use realistic simulated sample data so the full application works out of the box with no external API keys or backend required.

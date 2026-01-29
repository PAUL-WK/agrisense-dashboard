

# Agri-Sense Dashboard Implementation Plan

## Overview
A precision agriculture platform for sugarcane farming management with two portals:
- **Institution Portal** (Desktop-first) - For mills/factories managing multiple farmers and parcels
- **Farmer Portal** (Mobile-first) - For individual farmers managing their fields

## Design System
- **Primary Colors**: Dark Green (#1B5E20) with green palette for healthy/success states
- **Semantic Colors**: Orange for warnings, Red for critical, Blue for info
- **Typography**: Inter font with clean, modern aesthetics
- **Style**: Rounded corners (16px), subtle shadows, white space, color-coded indicators

---

## Phase 1: Foundation & Authentication

### 1.1 Project Structure & Theming
- Set up folder structure (components, pages, services, stores, types)
- Configure Tailwind with SugarSense color palette (greens, warning orange, danger red)
- Create reusable UI components (KPICard, StatusBadge, DataTable, PageHeader)

### 1.2 Authentication System
- **Login Page** with branded design, email/password fields
- Connect to your Accounts API (`sugarcane-accounts.onrender.com`)
- JWT token management with refresh flow
- Role-based portal routing (FARMER → Farmer Portal, ADMIN/AGRONOMIST → Institution Portal)

### 1.3 Layout Components
- **Institution Layout**: Fixed 260px sidebar + top bar with organization name, notifications, user menu
- **Farmer Layout**: Top header bar + bottom navigation (mobile-first)
- Protected routes based on authentication

---

## Phase 2: Institution Portal

### 2.1 Dashboard Page
- **5 KPI Cards**: Contracted Farmers, Total Hectarage, Predicted Yield, At-Risk Contracts, Harvest Ready
- **Regional Overview Map**: Clustered markers showing farmer distribution by zone
- **Alert Summary Cards**: Critical (red), Warning (orange), Normal (green) counts
- **Charts**: Harvest Timeline (horizontal bar), Yield Distribution (bar chart by yield brackets)

### 2.2 Land Management - Parcels
- Stats cards row (Total Parcels, Area, Active, Under Contract, Alerts)
- Searchable/filterable data table with columns: Code, Name, Farmer, Area, County, Variety, Health, Actions
- Parcel detail slide-out panel with full info, map preview, analytics

### 2.3 Land Management - Farmers  
- Stats cards (Total Farmers, Active Contracts, Total Acreage, High Risk)
- Tabbed view (All, Active, Pending, Flagged)
- Data table with columns: Farmer info, Zone, Fields Count, Area, Health, Yield Est, Risk Level
- Farmer detail panel with profile, contact info, registered fields, action buttons
- Registration form with identity, contact, address, banking fields

### 2.4 Maps Page (OpenLayers)
- Maps list view with card grid showing created maps
- Create Map modal (name, description, basemaps, controls, privacy)
- Map Editor with layer panel, basemap switcher, zoom/pan controls
- Layer management (toggle visibility, add/remove layers)
- Connect to GIS Data Manager API for maps, layers, basemaps

### 2.5 Reports Page
- Season stats row (Total Yield, Hectares, Success Rate, Average ROI)
- Historical Yield chart (5-year comparison)
- Available reports grid (Season Summary, Input Usage, ROI Analysis)
- Custom report generation with date range and field selection

---

## Phase 3: Farmer Portal

### 3.1 Farmer Dashboard
- **4 KPI Cards**: Total Area, Predicted Yield, Active Alerts, Estimated Revenue
- **Farm Map Preview**: Interactive map with fields colored by health status
- **Recent Alerts Section**: Top 3-5 alerts with severity badges
- **Quick Actions Grid**: Register Field, Log Input, View Recommendations, Generate Report

### 3.2 My Fields Page
- Summary stats (Total Fields, Area, Avg Yield, Alerts)
- Field cards showing: name, size, variety, planting date, health score bar, predicted yield
- Field detail panel with analytics, soil info, intervention history

### 3.3 Maps Page
- Full-screen map focused on farmer's own fields
- Layer toggles (Health/NDVI, Moisture, Alerts, VRA)
- Tap field for quick stats popup

### 3.4 Alerts Page
- Filter tabs (All, Critical, Warning, Resolved)
- Alert stats summary chips
- Expandable alert cards with diagnosis, prescription, economic analysis
- Action buttons (Mark as Actioned, View on Map, Download Report)

---

## Phase 4: Shared Features & Integrations

### 4.1 API Services Layer
- **Accounts Service**: Auth, users, alerts (sugarcane-accounts.onrender.com)
- **GIS Service**: Maps, layers, basemaps (sugarcane-gis-data-manager.onrender.com)
- **AI Service**: Predictions, anomalies (sugarcane-ai-models.onrender.com)
- Axios interceptors for auth tokens and multi-tenant headers

### 4.2 Settings Page
- Profile settings (avatar, name, phone)
- Security settings (password change, 2FA toggle)
- Notification preferences (email, SMS, push toggles)
- System preferences (language: English/Swahili, timezone, units)

### 4.3 Recommendations Page
- Category filter tabs (All, Irrigation, Fertilizer, Pest Management, Harvesting)
- Recommendation cards with priority badges, affected fields, expected benefit
- Detail modal with scientific basis, step-by-step guide, cost-benefit analysis

---

## Technical Architecture

### Backend Connections
| Service | URL | Purpose |
|---------|-----|---------|
| Accounts | sugarcane-accounts.onrender.com | Authentication, Users, Alerts |
| GIS | sugarcane-gis-data-manager.onrender.com | Maps, Layers, Basemaps |
| AI | sugarcane-ai-models.onrender.com | Predictions, Anomalies, Recommendations |

### State Management
- Zustand stores for auth, farmers, parcels, maps, alerts, UI state
- React Query for server state and caching

### Key Libraries
- **Maps**: OpenLayers for GIS visualization
- **Charts**: Recharts for data visualization
- **Forms**: React Hook Form + Zod validation
- **Routing**: React Router v6 with role-based protected routes

---

## Deliverables Summary

1. **Branded login page** connected to your auth backend
2. **Institution portal** with sidebar navigation, dashboard, parcels, farmers, maps, reports
3. **Farmer portal** with bottom navigation, dashboard, fields, maps, alerts
4. **OpenLayers map integration** with layers, basemaps, and drawing tools
5. **Data tables** with search, filters, pagination, and detail panels
6. **Charts & visualizations** for yield trends, distributions, and timelines
7. **Full API integration** with all three backend services


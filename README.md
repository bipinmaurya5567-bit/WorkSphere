# 🌌 WorkSphere — Premium Dark Futuristic Workspace Navigator

WorkSphere is a state-of-the-art web application designed to help remote workers, students, and freelancers locate and navigate to the perfect workspaces (cafes, libraries, and coworking spots) nearby. Featuring a premium dark futuristic aesthetic with deep neon highlights, custom dynamic Leaflet maps, integrated live weather intelligence, database persistence, and an intelligent AI workspace recommendation agent.

---

## 🌟 Tech Stack & Infrastructure

- **Frontend Framework**: [Next.js (App Router)](https://nextjs.org/) & React with full TypeScript support.
- **Map & Routing Infrastructure**: [Leaflet.js](https://leafletjs.org/) for highly-interactive client-side maps, [OpenStreetMap Overpass API](https://wiki.openstreetmap.org/wiki/Overpass_API) for broad workspace searches, and [OSRM (Open Source Routing Machine)](http://project-osrm.org/) for drive/walk/cycle road routing.
- **Theme & Styles**: Custom Vanilla CSS featuring advanced glassmorphism filters, vivid glowing neon drop-shadows, and smooth transitions.
- **Authentication**: [Clerk](https://clerk.com/) for secure user sign-in and account management.
- **Database Backend**: [Supabase](https://supabase.com/) with Row Level Security (RLS) policies for user data protection.
- **Intelligent Assistant**: [Groq AI SDK](https://groq.com/) for lightning-fast workspace filtering and interactive context-aware suggestions.
- **Weather Forecast**: [OpenWeatherMap API](https://openweathermap.org/) providing instant climate insights and travel alerts.

---

## 🚀 Key Features & Subsystems

### 1. Native On-Map Directions & Road Routing
*   **Mode Selector Overlay**: A premium floating selector in the top-right map corner allowing users to switch dynamically between `🚗 Drive`, `🚶 Walk`, and `🚴 Cycle` travel profiles.
*   **Automatic Route Tracing**: Simply click any marker on the map to trigger pathfinding instantly from the user's coordinates.
*   **Mode-Specific Polylines**: Fully-rendered road path lines on the map drawn in profile-specific neon hues:
    *   *Driving*: Neon Cyan `#00D4FF` line (using OSRM `driving` profile)
    *   *Walking*: Glowing Emerald `#00FF88` line (using OSRM `foot` profile)
    *   *Cycling*: Bright Sunset Orange `#FF8E53` line (using OSRM `bike` profile)
*   **Bottom Metrics Info Bar**: An elegant, blur-glass bar at the bottom center displaying the *Venue Name*, *Estimated Time*, and *Actual Road Distance*, complete with a `Clear Route ✕` button.
*   **Manual Start Input Fallback**: If browser GPS coordinates are blocked/unsupported, a floating geocoding panel appears on the top-right allowing the user to search any custom starting address.

### 2. Intelligent AI Chat Assistant (Groq Cloud SDK)
*   Integrates a fully interactive chat console in the left sidebar where users can ask for venue suggestions based on noise level, amenities, or capacity.
*   Supports live **Auto-Filtering**: The AI automatically tags and isolates search results, showing only recommended locations directly on the map.
*   Equipped with a smart offline heuristic chat engine as a fallback for missing Groq credentials.

### 3. Smart & Resilient Venue Searching
*   **Overpass Broad Search**: Dynamically queries OpenStreetMap nodes, ways, and relations (`nwr`) to fetch coworking spaces, libraries, study rooms, bookshops, and internet cafes, resolving accurate central coordinates.
*   **Rural Search Auto-Redirection**: If search yields zero local results within a standard 5km range, the engine automatically broadens the radius to 10km. If still empty, it uses reverse-geocoding via Nominatim to redirect the map and search queries to the nearest major town or city center, presenting a warnings banner to the user.
*   **Mock Generator Failover**: Provides rich offline mock workspace assets when map APIs are unreachable, ensuring developers and users always experience a functional interface.

### 4. Database & User Customization
*   Full Supabase backend integration to save, fetch, and display personal user metadata:
    *   `favorites`: Save workspace cards with custom title and coordinate bindings.
    *   `search_history`: Tracks Nominatim search entries for quick retrieval.
    *   `ratings`: Log 1-to-5 star ratings for individual workspaces.
    *   `user_preferences`: Saves default radius constraints and active filters.

---

## 📁 Repository Structure

```filepath
worksphere/
├── app/
│   ├── api/
│   │   ├── chat/            # Groq AI endpoint and fallback chat stream engine
│   │   ├── favorites/       # Supabase bookmarks handler
│   │   ├── history/         # Search history persistence
│   │   ├── preferences/     # Default radius & categories preferences
│   │   ├── ratings/         # Star reviews database sync
│   │   └── weather/         # OpenWeatherMap integrations
│   ├── workspace/
│   │   └── page.tsx         # Main interactive dashboard container
│   ├── globals.css          # Core futuristic style rules & neon color tokens
│   └── layout.tsx           # Global Next.js wrapper and Clerk context
├── components/
│   ├── MapView.tsx          # Map rendering with routing overlays
│   ├── AIAssistant.tsx      # Intelligent workspace assistant tab
│   ├── DashboardView.tsx    # Glassmorphic user statistics panels
│   ├── VenueCard.tsx        # Dynamic list card (bookmark, stars, directions)
│   ├── WeatherWidget.tsx    # Weather suggest & warnings widget
│   └── SearchBar.tsx        # Dark glow geocoding search input
├── hooks/
│   ├── useGeolocation.ts    # Secure browser GPS access
│   ├── useRoute.ts          # OSRM pathfinding logic
│   └── useVenues.ts         # Overpass API searching and rural auto-redirection
├── lib/
│   ├── osrm.ts              # Driving/walking/cycling profile mappings
│   ├── overpass.ts          # OSM node, way, and relation queries
│   └── supabase.ts          # Client and admin Supabase connections
├── supabase-schema.sql      # Database initialization schema with Row Level Security
└── next.config.ts           # Next.js configurations
```

---

## 🎨 Theme & Aesthetic Guidelines

WorkSphere uses a premium **dark futuristic cyber-neon theme**:
- **Background**: Deep Space Black (`#0A0A0F`)
- **Cards & Backdrops**: Translucent Glass Slate (`#12121A` / `#1A1A2E`)
- **Primary Highlights**: Royal Purple (`#6C63FF`)
- **Secondary Neon**: Electric Cyan (`#00D4FF`)
- **Accent Highlight**: Vibrant Coral (`#FF6B6B`)
- **User Indicator**: Emerald Pulse (`#00FF88`)
- **Glow FX**: Utilizes `box-shadow: 0 0 15px rgba(108,99,255,0.4)` and smooth `backdrop-filter: blur(14px)` layers to make cards feel alive and highly premium.

---

## ⚙️ Getting Started & Setup

### 1. Environment Variables
Create a `.env.local` file in the root directory:
```env
# Clerk Authentication Configuration
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key

# Supabase API Configurations
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anonymous_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# External Third-Party APIs
GROQ_API_KEY=your_groq_cloud_sdk_key
NEXT_PUBLIC_OPENWEATHER_API_KEY=your_openweathermap_api_key
```

### 2. Database Initialization
Run the contents of [supabase-schema.sql](file:///c:/Users/Bipin%20Maurya/OneDrive/Documents/Advance-WorkSpace/worksphere/supabase-schema.sql) in your **Supabase SQL Editor** to create the required tables (`favorites`, `search_history`, `ratings`, `user_preferences`) and register their Row Level Security (RLS) policies.

### 3. Installation & Local Development
```bash
# Install NPM dependencies
npm install

# Run the live local dev server
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to experience the premium dark futuristic workspace helper!

---

## 🚀 Building & Production Compilation
To verify the TypeScript builds and bundle the static/dynamic content for cloud deployments:
```bash
# Run TypeScript compilation checks
npx tsc --noEmit

# Compile Next.js production bundle
npm run build
```

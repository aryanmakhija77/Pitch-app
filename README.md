# Pitch ⚽

> A sports and tech news app with a swipe feed and AI-generated summaries, built with React Native, Flask, and Databricks.

[![React Native](https://img.shields.io/badge/React_Native-0.81.5-61DAFB?logo=react)](https://reactnative.dev)
[![Expo](https://img.shields.io/badge/Expo-SDK_54-000020?logo=expo)](https://expo.dev)
[![Flask](https://img.shields.io/badge/Flask-3.0-000000?logo=flask)](https://flask.palletsprojects.com)
[![Railway](https://img.shields.io/badge/Deployed_on-Railway-0B0D0E?logo=railway)](https://railway.app)
[![Databricks](https://img.shields.io/badge/Pipeline-Databricks-FF3621?logo=databricks)](https://databricks.com)
[![Claude](https://img.shields.io/badge/AI-Claude_claude--sonnet--4--6-D4763B)](https://anthropic.com)

---

## Overview

Pitch is a mobile news reader for people who want to stay across sports and tech without reading full articles. Every story is distilled into a **60-word AI-generated summary** by Claude, displayed on a full-screen swipe card — think TikTok for news.

A Databricks pipeline runs every 12 hours to fetch fresh articles, generate summaries, and persist them to a Delta Lake table. A lightweight Flask API on Railway serves those articles to the app with a 1-hour in-memory cache. If Databricks is unreachable, the API falls back to calling NewsAPI and Claude directly.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                       DATABRICKS PIPELINE                       │
│                       (every 12 hours)                          │
│                                                                 │
│   NewsAPI.org ──► Notebook ──► Claude claude-sonnet-4-6 ──► Delta Lake  │
│   (raw articles)   (fetch)     (60-word summaries)    pitch.articles    │
└────────────────────────────────┬────────────────────────────────┘
                                 │  SQL Statement Execution API
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                      RAILWAY BACKEND                            │
│                    Flask + Gunicorn                             │
│                                                                 │
│   /articles?league=soccer   ◄──►  In-memory cache (1 hr TTL)   │
│   /articles/refresh              JSON fallback (/tmp)           │
│   /health                        NewsAPI+Claude fallback        │
└────────────────────────────────┬────────────────────────────────┘
                                 │  HTTPS REST
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                   REACT NATIVE APP (Expo)                       │
│                                                                 │
│   FeedScreen ──► vertical swipe feed (FlatList, pagingEnabled)  │
│   Filter bar ──► ⚽ Soccer  🎾 Tennis  🏎️ F1  🐯 Auburn  🤖 Tech │
│   NewsCard   ──► image · league badge · teams · headline        │
│                  60-word summary · save button                  │
│   SavedScreen ──► AsyncStorage persisted bookmarks             │
└─────────────────────────────────────────────────────────────────┘
```

### Data flow in detail

```
NewsAPI ──► raw article ──► Claude claude-sonnet-4-6 ──► 60-word summary
                                                     │
                                              Delta Lake
                                          pitch.articles table
                                                     │
                                         Databricks SQL API
                                                     │
                                         Railway Flask cache
                                                     │
                                         React Native app
                                                     │
                                        Full-screen swipe card
```

---

## Features

| Feature | Detail |
|---|---|
| **Swipe feed** | Full-screen vertical paging cards, TikTok-style |
| **AI summaries** | Every article summarised in exactly 60 words by Claude claude-sonnet-4-6 |
| **5 categories** | Soccer · Tennis · F1 · Auburn Sports · AI & Tech |
| **Save articles** | Bookmark any story; persists across app restarts via AsyncStorage |
| **Team / entity logos** | Coloured initials circles with brand-accurate colours for 40+ entities |
| **Smart fallback** | Backend degrades gracefully: Databricks → JSON cache → live NewsAPI+Claude |
| **Dark theme** | `#0a0a0a` background, `#00c853` green accents throughout |

---

## Tech Stack

### Mobile (React Native)

| Package | Version | Purpose |
|---|---|---|
| Expo | SDK 54 | Build toolchain & OTA updates |
| React Native | 0.81.5 | Core framework |
| React | 19.1.0 | UI library |
| @react-navigation/bottom-tabs | 6.x | Two-tab navigation |
| react-native-safe-area-context | 5.6 | Safe area insets |
| react-native-gesture-handler | 2.28 | Swipe gestures |
| @react-native-async-storage | 2.2 | Saved article persistence |
| @expo/vector-icons | bundled | Bookmark / grid icons |
| TypeScript | 5.9 | Type safety |

### Backend (Python)

| Package | Version | Purpose |
|---|---|---|
| Flask | 3.0 | Web framework |
| Gunicorn | 22 | WSGI server |
| requests | 2.32 | HTTP client (NewsAPI, Claude, Databricks) |
| anthropic | 0.28 | Claude API SDK |

### Infrastructure & Data

| Service | Role |
|---|---|
| **Railway** | Backend hosting — always-on Flask API with env var secrets |
| **Databricks** | Pipeline orchestration + Delta Lake storage |
| **Delta Lake** | `pitch.articles` table — category, title, summary, url, image, source, dates |
| **Databricks SQL** | Statement Execution API used to query the Delta table from Flask |
| **NewsAPI.org** | Source of raw article data (title, description, image URL) |
| **Anthropic Claude** | `claude-sonnet-4-6` — generates all 60-word article summaries |

---

## How It Works

### Step 1 — Databricks pipeline (every 12 hours)

A Databricks notebook scheduled as a Job:

1. For each of the 5 categories, queries NewsAPI with a targeted search string
2. Filters out articles without images or with `[Removed]` titles
3. Sends each article's title and description to `claude-sonnet-4-6` with the prompt:
   > *"Write a punchy, engaging news summary in EXACTLY 60 words. Use vivid language and active voice. Output ONLY the summary."*
4. Writes the results to the `pitch.articles` Delta Lake table with `MERGE INTO` to avoid duplicates

### Step 2 — Railway API serves the app

On each request to `GET /articles?league=soccer`:

1. Checks the in-memory cache — if fresh (< 1 hour old), returns immediately
2. If stale, queries Databricks via the SQL Statement Execution API:
   ```sql
   SELECT * FROM pitch.articles
   WHERE category = 'soccer'
   ORDER BY publishedAt DESC
   LIMIT 15
   ```
3. Polls the statement status until `SUCCEEDED` (handles cold warehouse start)
4. Maps the column-indexed result rows to the article JSON schema
5. Writes results to `/tmp/pitch_articles.json` as a local backup
6. If Databricks is unavailable, falls back to calling NewsAPI + Claude directly

### Step 3 — React Native app displays cards

1. `FeedScreen` fetches from the Railway backend on mount
2. Articles arrive pre-summarised — no per-card Claude call needed
3. A vertical `FlatList` with `pagingEnabled` snaps one card per screen
4. `onViewableItemsChanged` tracks the visible card to trigger lazy loading of the next page
5. Tapping the footer opens the full article URL in the device browser
6. Tapping the bookmark icon saves the article to AsyncStorage

---

## API Endpoints

Base URL: `https://pitch-api-production-e5cc.up.railway.app`

### `GET /health`

Returns service status and cache state.

```json
{
  "status": "ok",
  "articles": 15,
  "cache_age": 342,
  "fresh": true,
  "datasource": "databricks",
  "timestamp": "2026-05-24T14:22:01+00:00"
}
```

### `GET /articles`

Returns paginated articles for a category.

**Query parameters**

| Parameter | Type | Default | Description |
|---|---|---|---|
| `league` | string | `soccer` | Category key: `soccer` · `tennis` · `f1` · `auburn` · `tech` |
| `page` | integer | `1` | Page number |
| `per_page` | integer | `10` | Results per page (max 20) |

**Example**

```
GET /articles?league=f1&page=1&per_page=5
```

```json
{
  "status": "ok",
  "totalResults": 5,
  "page": 1,
  "articles": [
    {
      "id": "a3f9c12d8b01",
      "title": "Verstappen takes pole at Monaco Grand Prix",
      "summary": "Max Verstappen stormed to yet another pole position...",
      "url": "https://...",
      "urlToImage": "https://...",
      "publishedAt": "2026-05-24T10:00:00Z",
      "source": { "id": null, "name": "BBC Sport" },
      "league": "f1",
      "teams": ["Verstappen", "Ferrari"],
      "summaryLoading": false,
      "summaryError": false
    }
  ]
}
```

### `POST /articles/refresh`

Forces the cache to bypass the TTL and re-fetch from Databricks (or NewsAPI fallback).

```
POST /articles/refresh?league=tech
```

```json
{ "status": "ok", "count": 15 }
```

---

## Environment Variables

### React Native app (`pitch/.env`)

```env
# NewsAPI key — used only when EXPO_PUBLIC_BACKEND_URL is not set
EXPO_PUBLIC_NEWS_API_KEY=your_newsapi_key_here

# Anthropic key — used only when EXPO_PUBLIC_BACKEND_URL is not set
EXPO_PUBLIC_ANTHROPIC_API_KEY=sk-ant-...

# Railway backend URL — when set, the app calls this instead of APIs directly
EXPO_PUBLIC_BACKEND_URL=https://pitch-api-production-e5cc.up.railway.app
```

> **Security note:** `EXPO_PUBLIC_` variables are bundled into the app binary. With the backend URL set, the API keys are never needed in the mobile app and can be left blank.

### Railway backend (set in Railway dashboard → Variables)

```env
# Primary data source
DATABRICKS_HOST=https://dbc-b37bcbac-e739.cloud.databricks.com
DATABRICKS_TOKEN=dapi...
DATABRICKS_WAREHOUSE_ID=abc123...

# Fallback (used if Databricks is unreachable)
NEWS_API_KEY=your_newsapi_key_here
ANTHROPIC_API_KEY=sk-ant-...

# Optional tuning
CACHE_TTL=3600
JSON_PATH=/tmp/pitch_articles.json
```

### Databricks pipeline notebook

```python
NEWS_API_KEY    = dbutils.secrets.get("pitch", "news-api-key")
ANTHROPIC_KEY   = dbutils.secrets.get("pitch", "anthropic-api-key")
```

---

## Local Development

### Prerequisites

- Node.js 18+ and npm
- Python 3.11+
- Expo Go installed on your phone ([iOS](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))

### Run the mobile app

```bash
cd pitch

# Install dependencies
npm install --legacy-peer-deps

# Copy and fill in your keys
cp .env.example .env
# Edit .env — at minimum set EXPO_PUBLIC_BACKEND_URL or both API keys

# Start the dev server
npx expo start
```

Scan the QR code with Expo Go. The app hot-reloads on save.

### Run the backend locally

```bash
cd pitch-backend

# Create a virtual environment
python -m venv .venv
source .venv/bin/activate        # macOS / Linux
.venv\Scripts\Activate.ps1       # Windows PowerShell

# Install dependencies
pip install -r requirements.txt

# Set environment variables
$env:NEWS_API_KEY="your_key"
$env:ANTHROPIC_API_KEY="sk-ant-..."
$env:DATABRICKS_TOKEN="dapi..."       # optional — skips Databricks if not set
$env:DATABRICKS_WAREHOUSE_ID="..."    # optional

# Start the server
python main.py
# API available at http://localhost:8000
```

Test it:
```bash
curl http://localhost:8000/health
curl "http://localhost:8000/articles?league=soccer"
```

Then point the mobile app at the local server by setting:
```env
EXPO_PUBLIC_BACKEND_URL=http://192.168.x.x:8000   # your LAN IP, not localhost
```

---

## Deployment

### Railway (backend)

1. Install the Railway CLI: `npm install -g @railway/cli`
2. Log in: `railway login`
3. From `pitch-backend/`: `railway init` then `railway up`
4. Set all environment variables in the Railway dashboard under **Variables**
5. Redeploy after any change: `railway up`

The `app.yaml` tells Railway to start with Gunicorn:
```yaml
command:
  - gunicorn
  - --bind=0.0.0.0:8000
  - --timeout=120
  - --workers=1
  - main:app
```

### Databricks pipeline

1. Upload the pipeline notebook to your Databricks workspace under `/Workspace/Users/you/pitch-pipeline`
2. Go to **Workflows → Jobs → Create Job**
3. Set the task to run the notebook on a **Scheduled** trigger — every 12 hours
4. Attach a cluster (Community Edition: use the default shared cluster)
5. Store API keys via **Settings → Secrets**:
   ```bash
   databricks secrets create-scope pitch
   databricks secrets put-secret pitch news-api-key --string-value "..."
   databricks secrets put-secret pitch anthropic-api-key --string-value "..."
   ```
6. The job writes to `pitch.articles` — verify with:
   ```sql
   SELECT category, COUNT(*) FROM pitch.articles GROUP BY category
   ```

### Expo Go (mobile testing)

No build required — scan the QR code from `npx expo start` with the Expo Go app on your phone. Both devices must be on the same Wi-Fi network.

---

## Project Structure

```
pitch/                          # React Native app
├── App.tsx                     # Entry point — NavigationContainer + providers
├── app.json                    # Expo config
├── .env                        # API keys (git-ignored)
└── src/
    ├── components/
    │   ├── NewsCard.tsx         # Full-screen article card
    │   ├── TeamLogo.tsx         # Coloured initials circle
    │   └── LeagueBadge.tsx      # Category pill badge
    ├── screens/
    │   ├── FeedScreen.tsx       # Swipe feed + category filter bar
    │   └── SavedScreen.tsx      # Bookmarked articles
    ├── navigation/
    │   └── BottomTabNavigator.tsx
    ├── services/
    │   ├── newsApi.ts           # Backend → NewsAPI fallback
    │   └── claudeApi.ts         # On-device Claude (fallback only)
    ├── store/
    │   └── AppContext.tsx       # Saved articles + selected category state
    ├── utils/
    │   └── leagueDetector.ts    # Category detection + entity colours
    ├── constants/colors.ts
    └── types/index.ts

pitch-backend/                  # Flask API
├── main.py                     # All routes, Databricks query, cache logic
├── requirements.txt
└── app.yaml                    # Railway/Gunicorn boot command
```

---

## Future Improvements

### Short term
- **Push notifications** — alert users when a followed team or player is in the news
- **Search** — full-text search across cached articles
- **Article sharing** — native share sheet from the card footer
- **Offline mode** — serve the JSON cache when the network is unavailable

### App Store deployment
1. Run `npx expo build:android` / `npx expo build:ios` (or EAS Build)
2. Replace `EXPO_PUBLIC_` env vars with a proper secrets service (e.g. AWS Secrets Manager behind the backend) so no keys are shipped in the binary
3. Add a splash screen and app icon assets to `app.json`
4. Configure `expo-updates` for over-the-air updates post-launch

### Databricks paid tier
With a paid Databricks workspace (Premium or above):
- Enable **Databricks Apps** to host the Flask API inside the workspace — eliminating Railway entirely
- Use **Serverless SQL Warehouses** for sub-second cold-start query times (vs. ~30 s on Community Edition)
- Use **Unity Catalog** for fine-grained table access control
- Add **Delta Live Tables** for a declarative, auto-scaling pipeline instead of a scheduled notebook

### Content
- Add more categories: NBA, NFL, Cricket, MMA
- Source diversity: RSS feeds, X/Twitter firehose, official league APIs (football-data.org, Ergast F1 API)
- User-defined categories: let users pick their own topics

---

## License

MIT — see [LICENSE](LICENSE) for details.

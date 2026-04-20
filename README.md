# Food Playlist

**Food Playlist** is an AI-agent-first marketplace where your personal AI agent manages your family's food supply by curating a playlist of verified local producers. The agent discovers producers, negotiates recurring purchases, handles payment, and manages delivery — so you simply approve or intervene.

Unlike traditional food platforms built for human browsing and SEO, Food Playlist is engineered for machine-readable producer data: producers describe their practices in structured formats, and AI agents match those practices against consumer preferences to build and maintain personalized subscription playlists.

## Key Differentiator

The **agent layer** is what kills Google SEO. Producers don't need photoshoots and blog posts — they need machine-readable data about their practices. Every producer's registry entry includes structured practice data (how they raise animals, what inputs they use, certifications) that any AI agent can read and match against consumer preferences.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19 + Vite 7 + TypeScript + Tailwind CSS 4 |
| Backend | Python + FastAPI |
| Database | SQLite (MVP) / PostgreSQL (production) |
| Payments | Stripe Connect (marketplace mode) |
| Auth | JWT |

## Project Structure

```
food-playlist/
├── frontend/          # React + Vite + TypeScript app
│   ├── src/
│   │   ├── components/ # UI, layout, feature components
│   │   ├── pages/      # Route pages
│   │   ├── lib/        # API client, utilities
│   │   ├── hooks/      # React hooks
│   │   └── types/      # Shared TypeScript types
│   └── package.json
├── server/             # Python FastAPI backend
│   ├── app/
│   │   ├── main.py     # FastAPI app entry
│   │   ├── config.py   # Settings
│   │   ├── database.py # DB connection
│   │   ├── models/     # SQLAlchemy models
│   │   ├── schemas/    # Pydantic schemas
│   │   └── routers/    # API route handlers
│   └── requirements.txt
├── SPEC.md             # Full product specification
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+
- Python 3.11+
- npm or pnpm

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd server
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The frontend proxies `/api/*` requests to the backend at `http://127.0.0.1:8000`.

## Agent Integration

Any AI agent can discover producers via the public discovery feed:

```
GET /api/agents/producers?lat=38.6270&lng=-90.1994&radius=50
```

Consumer preference files are available at:

```
GET /api/consumers/me/preferences.json
```

Agents submit orders via:

```
POST /api/agents/orders
```

## Roadmap

- **MVP** — St. Louis, 10 producers, subscriptions only, per-order approval
- **v1** — Multi-city, expanded categories, agent preference matching, Stripe Connect payouts
- **v2** — Full agent autonomy, AI-to-AI negotiation, dynamic pricing

See [SPEC.md](./SPEC.md) for the full product specification.

## License

MIT

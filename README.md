# Linklytics — URL Shortener

A full-stack URL shortening platform built with **Spring Boot 3** and **React 19**. Users can register, shorten long URLs, share them, and track click analytics via an interactive dashboard.

---

## Tech Stack

### Backend
| Technology | Version | Role |
|---|---|---|
| Java | 23 | Language |
| Spring Boot | 3.5.3 | Application framework |
| Spring Security | 6.x | Authentication & authorization |
| Spring Data JPA / Hibernate | 6.x | ORM & database access |
| PostgreSQL (Neon) | — | Cloud-hosted relational DB |
| JJWT | 0.12.6 | JWT generation & validation |
| Lombok | — | Boilerplate reduction |
| Maven | 3.9 | Build tool |
| Docker | — | Containerization (multi-stage build) |

### Frontend
| Technology | Version | Role |
|---|---|---|
| React | 19.1.0 | UI framework |
| Vite | 7.0.4 | Build tool & dev server |
| React Router DOM | 7.7.1 | Client-side routing |
| TanStack React Query | 5.85.0 | Server state & data fetching |
| Axios | 1.11.0 | HTTP client |
| Tailwind CSS | 4.1.11 | Utility-first styling |
| Chart.js + react-chartjs-2 | 4.5.0 | Click analytics bar charts |
| Framer Motion | 12.23.11 | Animations |
| Material UI | 7.3.1 | Modal component |
| React Hook Form | 7.62.0 | Form validation |
| React Hot Toast | 2.5.2 | Notifications |

### Deployment
- **Backend**: Docker container deployed on Render.com
- **Frontend**: Vercel (SPA with rewrite rules)
- **Database**: Neon serverless PostgreSQL (AWS us-east-1)

---

## Features

- **User authentication** — Register/login with BCrypt-hashed passwords and 48-hour JWT sessions
- **URL shortening** — Generate unique 8-character alphanumeric short codes for any URL
- **One-click redirect** — Public `GET /{shortCode}` endpoint returns an HTTP 302 redirect
- **Click tracking** — Every redirect records a `ClickEvent` with a timestamp
- **Analytics dashboard** — Bar chart showing clicks over time (per URL or across all URLs)
- **Copy to clipboard** — Instantly copy the shortened link from the dashboard
- **Responsive UI** — Tailwind CSS with gradient design, works on mobile and desktop

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Browser (Vercel)                    │
│                                                         │
│  React SPA ──► /s/:code ──► window.location.href        │
└───────────────────────┬─────────────────────────────────┘
                        │ REST API (JWT Bearer token)
┌───────────────────────▼─────────────────────────────────┐
│              Spring Boot API (Render.com / Docker)       │
│                                                         │
│  /api/auth/**   ──► AuthController (public)             │
│  /api/urls/**   ──► UrlMappingController (secured)      │
│  /{shortCode}   ──► RedirectController (public, 302)    │
└───────────────────────┬─────────────────────────────────┘
                        │ JPA / JDBC
┌───────────────────────▼─────────────────────────────────┐
│           Neon PostgreSQL (serverless, AWS)              │
│                                                         │
│   users  ◄──── url_mappings ◄──── click_events          │
└─────────────────────────────────────────────────────────┘
```

---

## Project Structure

```
url_shortener/
├── url-shortener-sb/               # Spring Boot backend
│   ├── src/main/java/com/url/shortener/
│   │   ├── controller/             # REST controllers (Auth, UrlMapping, Redirect)
│   │   ├── dtos/                   # Request/response DTOs
│   │   ├── models/                 # JPA entities (User, UrlMapping, ClickEvent)
│   │   ├── repository/             # Spring Data JPA repositories
│   │   ├── security/               # WebSecurityConfig, JWT filter, JwtUtils
│   │   └── services/               # Business logic
│   ├── Dockerfile                  # Multi-stage Docker build (JDK 23 → JRE 23)
│   └── pom.xml
│
└── url-shortener-react/            # React frontend
    ├── src/
    │   ├── components/             # Reusable UI (Navbar, Card, Loader, TextField, etc.)
    │   ├── pages/                  # Route-level pages (Landing, Dashboard, Login, etc.)
    │   ├── context/                # React Context for JWT token state
    │   ├── hooks/                  # TanStack Query hooks (useFetchMyShortUrls, etc.)
    │   └── api/                    # Axios instance config
    ├── vercel.json                 # SPA rewrite rule for Vercel
    └── package.json
```

---

## Database Schema

```sql
-- users
id BIGSERIAL PRIMARY KEY,
username VARCHAR UNIQUE NOT NULL,
email VARCHAR UNIQUE NOT NULL,
password VARCHAR NOT NULL,          -- BCrypt
role VARCHAR NOT NULL               -- 'ROLE_USER'

-- url_mappings
id BIGSERIAL PRIMARY KEY,
short_url VARCHAR NOT NULL,         -- 8-char alphanumeric code
original_url VARCHAR NOT NULL,
click_count INT DEFAULT 0,
created_date TIMESTAMP,
user_id BIGINT REFERENCES users(id)

-- click_events
id BIGSERIAL PRIMARY KEY,
click_date TIMESTAMP,
url_mapping_id BIGINT REFERENCES url_mappings(id)
```

---

## API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/public/register` | Public | Create a new account |
| `POST` | `/api/auth/public/login` | Public | Returns a JWT token |
| `POST` | `/api/urls/shorten` | Bearer JWT | Shorten a URL |
| `GET` | `/api/urls/myurls` | Bearer JWT | List all user's URLs |
| `GET` | `/api/urls/analytics/{shortUrl}?startDate=&endDate=` | Bearer JWT | Click events for one URL |
| `GET` | `/api/urls/totalClicks?startDate=&endDate=` | Bearer JWT | Aggregated daily click totals |
| `GET` | `/{shortUrl}` | Public | 302 redirect to original URL |

---

## Getting Started

### Prerequisites
- Java 23+
- Node.js 20+
- PostgreSQL (or a Neon connection string)

### Backend

```bash
cd url-shortener-sb

# Set environment variables (or update application.properties)
export SPRING_DATASOURCE_URL=jdbc:postgresql://<host>/<db>?sslmode=require
export SPRING_DATASOURCE_USERNAME=<user>
export SPRING_DATASOURCE_PASSWORD=<password>
export JWT_SECRET=<128-char-hex-secret>
export FRONTEND_URL=http://localhost:5173

./mvnw spring-boot:run
# API available at http://localhost:8080
```

#### Using Docker

```bash
cd url-shortener-sb
docker build -t linklytics-api .
docker run -p 8080:8080 \
  -e SPRING_DATASOURCE_URL=... \
  -e SPRING_DATASOURCE_USERNAME=... \
  -e SPRING_DATASOURCE_PASSWORD=... \
  -e JWT_SECRET=... \
  -e FRONTEND_URL=http://localhost:5173 \
  linklytics-api
```

### Frontend

```bash
cd url-shortener-react

# Create .env
echo "VITE_BACKEND_URL=http://localhost:8080" > .env
echo "VITE_REACT_FRONT_END_URL=http://localhost:5173" >> .env

npm install
npm run dev
# App available at http://localhost:5173
```

---

## Security Notes

- Passwords are stored using **BCrypt** hashing
- All protected endpoints require a valid **JWT Bearer token**
- CORS is restricted to the configured frontend origin only
- JWT tokens expire after **48 hours**
- **Production tip:** Move DB credentials and JWT secret to environment variables or a secrets manager — never commit them to source control

---

## License

MIT

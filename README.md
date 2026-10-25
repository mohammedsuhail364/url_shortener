# Linklytics — URL Shortener

A full-stack URL shortening platform: a **Spring Boot 3** REST API and a **React 19** single-page app. Users register, shorten long URLs, share the short links, and watch click analytics on a dashboard.

Beyond being a working app, this repository is a study project for **distributed-systems thinking, SOLID and OOP**. Each of those sections below is written against the real code, and it says where the code follows a principle and where it does not yet. If you are reading this to learn, the "Gaps" subsections are the most useful part.

> **Architecture in one line:** a **distributed, service-oriented system** made of three independently deployed units (React SPA, Spring Boot REST API, managed PostgreSQL) on separate hosts. The API is layered and organised around clear service boundaries (auth, URL management, redirect, analytics), so it is **microservice-ready**. Section 3 covers the distributed-systems concepts it applies, and section 4 shows how those boundaries map onto separate microservices.

---

## Table of contents

1. [Tech stack](#1-tech-stack)
2. [Features and API](#2-features-and-api)
3. [Architecture and distributed-systems concepts](#3-architecture-and-distributed-systems-concepts)
4. [Evolving to microservices](#4-evolving-to-microservices)
5. [OOP concepts in this codebase](#5-oop-concepts-in-this-codebase)
6. [SOLID principles in this codebase](#6-solid-principles-in-this-codebase)
7. [Design patterns used](#7-design-patterns-used)
8. [Data model](#8-data-model)
9. [Project structure](#9-project-structure)
10. [Getting started](#10-getting-started)
11. [Security notes (read before deploying)](#11-security-notes-read-before-deploying)
12. [Known issues and improvement backlog](#12-known-issues-and-improvement-backlog)

---

## 1. Tech stack

| Layer | Technology | Role |
|---|---|---|
| Backend | Java 23, Spring Boot 3.5.3 | Application framework |
| | Spring Security 6 + JJWT 0.12 | Stateless JWT authentication, method-level authorization |
| | Spring Data JPA / Hibernate | ORM and repositories |
| | Lombok | Boilerplate reduction |
| | Maven (wrapper included) | Build |
| Database | PostgreSQL (Neon, serverless) | Persistence |
| Frontend | React 19, Vite 7, React Router 7 | SPA and routing |
| | TanStack React Query 5, Axios | Server-state and HTTP |
| | Tailwind CSS 4, Chart.js, Framer Motion | UI and charts |
| Delivery | Docker (multi-stage), Render / Vercel | Backend and frontend hosting |

---

## 2. Features and API

- Register / log in (BCrypt-hashed passwords, JWT valid for 48 hours)
- Shorten a URL to an 8-character alphanumeric code
- Public `GET /{shortUrl}` returns an HTTP 302 redirect and records a click
- Dashboard with clicks over time, per URL or across all of a user's URLs

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/public/register` | Public | Create an account (role is forced to `ROLE_USER` server-side) |
| POST | `/api/auth/public/login` | Public | Returns `{ "token": "<jwt>" }` |
| POST | `/api/urls/shorten` | Bearer JWT | Body `{ "originalUrl": "..." }` |
| GET | `/api/urls/myurls` | Bearer JWT | The caller's URLs |
| GET | `/api/urls/analytics/{shortUrl}?startDate=&endDate=` | Bearer JWT | Daily click counts for one URL (ISO local date-time) |
| GET | `/api/urls/totalClicks?startDate=&endDate=` | Bearer JWT | Daily click totals across all the caller's URLs (ISO date) |
| GET | `/{shortUrl}` | Public | 302 to the original URL, 404 if unknown |

---

## 3. Architecture and distributed-systems concepts

### 3.1 Current deployment topology

```
 ┌──────────────────┐   HTTPS + JWT    ┌─────────────────────────┐   JDBC/SSL   ┌────────────────────┐
 │  React SPA       │ ───────────────► │  Spring Boot API        │ ───────────► │ PostgreSQL (Neon)  │
 │  Vercel (CDN)    │ ◄─────────────── │  Render (Docker)        │ ◄─────────── │ managed, remote    │
 └──────────────────┘   JSON / 302     └─────────────────────────┘              └────────────────────┘
        3 independently deployed units, 3 different hosts, communicating only over the network
```

Inside the API the code is a classic **layered (N-tier) architecture**:

```
 Controller  ──►  Service  ──►  Repository  ──►  Entity / DB
 (HTTP, DTOs)   (business)     (persistence)     (JPA models)
        ▲
 Security filter chain (JwtAuthenticationFilter → authorization) sits in front of every request
```

### 3.2 Distributed-systems concepts that are genuinely present

| Concept | Where it shows up | Why it counts |
|---|---|---|
| **Client–server separation** | `url-shortener-react` vs `url-shortener-sb` | Frontend and API are built, versioned and deployed independently; the only contract is the REST API. |
| **Stateless services** | [JwtAuthenticationFilter.java](url-shortener-sb/src/main/java/com/url/shortener/security/jwt/JwtAuthenticationFilter.java), [JwtUtils.java](url-shortener-sb/src/main/java/com/url/shortener/security/jwt/JwtUtils.java) | No HTTP session. Identity travels in a signed token, so any API instance can serve any request. This is the property that makes **horizontal scaling** possible. |
| **Externalized state** | Neon PostgreSQL | The API holds no durable state, so instances are disposable and replaceable. |
| **Configuration outside the artifact** | `@Value("${jwt.secret}")`, `frontend.url`, `VITE_BACKEND_URL` | Same Docker image can run in dev, staging and prod ([12-factor](https://12factor.net) style config). |
| **Containerization** | [Dockerfile](url-shortener-sb/Dockerfile) (JDK build stage, JRE runtime stage) | Reproducible, small runtime image, deployable to any container platform. |
| **CORS as a trust boundary** | [WebConfig.java](url-shortener-sb/src/main/java/com/url/shortener/security/WebConfig.java) | Browser origin of the SPA is explicitly allow-listed, since the SPA and API live on different origins. |
| **Network partition awareness (client side)** | React Query: `staleTime`, `retry: false`, per-query error callbacks | The client treats the API as an unreliable remote and caches reads. |

### 3.3 Roadmap gaps toward a full microservice deployment

- **One deployable backend.** Auth, URL management, redirects and analytics are one process. A bug or traffic spike in one takes down all.
- **No service-to-service communication**, no message broker, no service discovery, no API gateway, no circuit breaker.
- **Single database, single schema.** There is no data partitioning, replication strategy or cache layer in the app.
- **No distributed tracing / metrics.** Logging is `System.out.println` and Spring Security debug logs.

These are the next steps on the path described in section 4.

### 3.4 Distributed-systems concerns to reason about in this app

These are good discussion or interview topics because the app already contains each of them in miniature:

| Concern | How it appears here | Current behaviour |
|---|---|---|
| **Read-heavy vs write-heavy paths** | Redirect (`GET /{shortUrl}`) is hit far more often than create | Both share one service and one DB. This is the main argument for splitting. |
| **Consistency of counters** | `clickCount` is read-modify-write in [UrlMappingService.getOriginalUrl](url-shortener-sb/src/main/java/com/url/shortener/services/UrlMappingService.java) | Racy with more than one instance: concurrent clicks can lose updates. Fix: atomic `UPDATE ... SET click_count = click_count + 1` or derive from `click_events`. |
| **ID generation / collisions** | `new Random()` over 62^8 codes, no uniqueness check or DB unique constraint | Collisions are astronomically rare, not impossible. In a multi-instance setup you need a DB unique constraint plus retry, or a distributed ID scheme (Snowflake, counter + base62). |
| **Idempotency** | `POST /shorten` creates a new row on every call | A retried request creates duplicates. Fix with an idempotency key or dedupe on (user, originalUrl). |
| **Caching** | Every redirect hits the DB | Redirect mappings are immutable, so they are ideal for a cache (Redis / CDN). |
| **Availability vs consistency** | Click recording is on the redirect's critical path | If analytics writes slow down, redirects slow down. Recording clicks asynchronously trades a little accuracy for availability. |

---

## 4. Evolving to microservices

If you want this repository to become a real microservice system, this is the decomposition that follows the code's existing seams (controllers and services already split along these lines):

```
                       ┌────────────────────┐
   Browser ──────────► │    API Gateway     │  routing, rate limiting, JWT verification
                       └──────┬───────┬─────┘
          ┌───────────────────┘       └─────────────────────┬──────────────────┐
          ▼                                                 ▼                  ▼
 ┌──────────────────┐   ┌─────────────────────┐   ┌────────────────────┐  ┌───────────────────┐
 │ Auth / User svc  │   │ URL Management svc  │   │ Redirect svc       │  │ Analytics svc     │
 │ register, login, │   │ create, list URLs   │   │ GET /{code} → 302  │  │ click aggregation │
 │ issues JWT       │   │                     │   │ (read-only, cached)│  │ + dashboard APIs  │
 └────────┬─────────┘   └─────────┬───────────┘   └─────────┬──────────┘  └─────────▲─────────┘
          │                       │ publishes UrlCreated    │ publishes ClickRecorded │
     users DB                urls DB ──────────────► cache (Redis)   ─────► message broker (Kafka/RabbitMQ)
                                                                                      │ consumed by
                                                                              clicks DB (analytics)
```

| Step | Change | Principle it teaches |
|---|---|---|
| 1 | Extract **Redirect** into its own service backed by Redis, falling back to the URL DB | Scale the hot read path independently |
| 2 | Redirect publishes a `ClickRecorded` event; **Analytics** consumes it | Event-driven architecture, eventual consistency, decoupling |
| 3 | Move user/auth into an **Auth service**; other services only verify the JWT | Single responsibility at service level, database-per-service |
| 4 | Add an **API gateway** (Spring Cloud Gateway) with rate limiting | Cross-cutting concerns at the edge |
| 5 | Add health checks, Micrometer metrics, OpenTelemetry tracing, centralized logs | Observability |
| 6 | Add resilience (timeouts, retries with backoff, circuit breakers via Resilience4j) | Fault tolerance |

Replacing `UrlMapping.user` (a JPA association to another service's data) with a plain `userId` is the first concrete code change on this path, since microservices cannot share entity relationships across databases.

---

## 5. OOP concepts in this codebase

| Concept | Example | Notes |
|---|---|---|
| **Encapsulation** | Entities like [UrlMapping](url-shortener-sb/src/main/java/com/url/shortener/models/UrlMapping.java) keep fields `private`; `JwtUtils.key()` is `private` and the secret never leaves the class | Lombok `@Data` generates the accessors. See gaps below. |
| **Abstraction** | Repositories are interfaces: `UrlMappingRepository`, `UserRepository`, `ClickEventRepository`. Callers see *what* (`findByShortUrl`), never *how* (SQL) | Spring Data generates the implementation at runtime. |
| **Inheritance** | `JwtAuthenticationFilter extends OncePerRequestFilter` (guarantees one execution per request); repositories extend `JpaRepository<T, ID>` | Used for framework extension points rather than for modelling the domain. |
| **Polymorphism (interface)** | `UserDetailsServiceImpl implements UserDetailsService`, `UserDetailsImpl implements UserDetails` | Spring Security works against the interface, so swapping the implementation requires no change in the framework. |
| **Polymorphism (runtime)** | `AuthenticationManager` calls `DaoAuthenticationProvider` through the `AuthenticationProvider` abstraction | Different providers (LDAP, OAuth) could be plugged in. |
| **Composition over inheritance** | `UrlMappingService` *has* two repositories; `UserService` *has* an encoder, repository, auth manager and JWT helper | Behaviour is assembled from collaborators. |
| **Association / aggregation** | `User 1─* UrlMapping 1─* ClickEvent` via `@ManyToOne` / `@OneToMany` | Domain relationships mapped to the database. |
| **DTO / separation of models** | `UrlMappingDTO`, `ClickEventDTO`, `LoginRequest`, `RegisterRequest` vs entities | The API contract is decoupled from the persistence model. |
| **Static factory** | `UserDetailsImpl.build(User)` | Named construction that hides the entity-to-principal mapping. |

**OOP gaps worth fixing (good exercises):**

- **Anemic domain model.** Entities are bags of getters and setters and all logic lives in services. Behaviour such as `UrlMapping.recordClick()` belongs on the entity.
- **Leaky encapsulation.** `@Data` exposes setters on everything, including `User.password` and `UrlMapping.clickCount`, and also generates `equals/hashCode/toString` over JPA relations (risk of recursion and lazy-loading problems). Prefer `@Getter` plus intention-revealing methods.
- **Entity returned across layers.** `UrlMappingService.getOriginalUrl` returns an entity to the controller; return a value object or the URL string instead.
- **Stringly-typed role.** `User.role` is a `String`. An `enum Role` is safer. (Also note the default is `"USER"` while registration sets `"ROLE_USER"`.)

---

## 6. SOLID principles in this codebase

### S — Single Responsibility

**Following it**
- Layers have one reason to change each: controllers do HTTP, services do business rules, repositories do queries.
- `JwtUtils` only deals with tokens. `WebConfig` only deals with CORS. `WebSecurityConfig` only wires security.
- DTOs are separate from entities.

**Violating it**
- `UrlMappingService` mixes four jobs: short-code generation, entity-to-DTO mapping, analytics aggregation, and redirect resolution *with a side effect* (incrementing counters and writing a click event inside a method named `getOriginalUrl`).
- `UrlMappingController` also parses dates, which is a presentation concern shared by two endpoints.

**Refactor:** extract `ShortCodeGenerator`, `UrlMappingMapper`, `AnalyticsService` and `ClickTrackingService`; rename the redirect method to `resolveAndRecordClick`.

### O — Open/Closed

**Following it**
- Spring Security is extended without modification: a custom filter is *added* with `addFilterBefore`, and `UserDetailsService` is *implemented* rather than patching the framework.
- Spring Data derives new queries from method names, so new queries are added without editing existing ones.

**Violating it**
- Short-code generation is hard-wired inside the service; changing the algorithm means editing `UrlMappingService`.

**Refactor:**
```java
public interface ShortCodeGenerator { String next(); }

@Component class RandomBase62Generator implements ShortCodeGenerator { /* current logic, using SecureRandom */ }
// later: CounterBase62Generator, HashBasedGenerator, ... with no change to UrlMappingService
```

### L — Liskov Substitution

**Following it**
- `UserDetailsImpl` honours the full `UserDetails` contract, so Spring Security can use it anywhere a `UserDetails` is expected.
- Any `UserDetailsService` implementation can replace `UserDetailsServiceImpl`, and the filter depends on the interface only.

**Watch out**
- `JwtUtils.validateToken` is declared to return `boolean` but never returns `false`: it wraps every failure in `RuntimeException`. A caller that trusts the signature ("true or false") is surprised by exceptions. The filter's catch-all papers over it. Either return `false` or declare and document a specific exception.
- `UserDetailsImpl.getAuthorities()` is overridden manually even though Lombok `@Data` already generates it, which is harmless but shows the contract is only implicitly understood.

### I — Interface Segregation

**Following it**
- Each repository exposes only the queries its aggregate needs. No fat "do everything" DAO.
- Small, purpose-specific DTOs (`LoginRequest` has only username and password).

**Violating it**
- `RegisterRequest` carries a `Set<String> role` that the controller ignores. This misleads API consumers into thinking they can choose a role.
- `JpaRepository` brings dozens of methods (delete, flush, batch) into code that needs two, so a narrower repository interface would fit better where write access should be impossible.

**Refactor:** remove `role` from `RegisterRequest`; for read paths, expose a small `UrlLookup { Optional<UrlMapping> findByShortUrl(String) }` port.

### D — Dependency Inversion

**Following it**
- Services depend on repository **interfaces**, not JDBC or Hibernate classes.
- `PasswordEncoder` and `AuthenticationManager` are injected as abstractions. `BCryptPasswordEncoder` is chosen in exactly one place (`WebSecurityConfig`), so it can be swapped without touching `UserService`.
- Spring's IoC container owns object creation.

**Violating it**
- `UrlMappingService` instantiates `new Random()` and calls `LocalDateTime.now()` directly. Both are hidden dependencies that make the code hard to test deterministically. Inject a `ShortCodeGenerator` and a `java.time.Clock`.
- Services are concrete classes with no interface, so controllers depend on implementations.
- **Field injection** (`@Autowired` on fields in `AuthController`, `JwtAuthenticationFilter`, `UserDetailsServiceImpl`) hides dependencies and blocks plain-Java testing. The rest of the project already uses constructor injection via Lombok `@AllArgsConstructor`, so the fix is to be consistent.
- Controllers are coupled to the `User` entity (`userService.findByUsername(principal.getName())`) instead of using the authenticated principal id.

---

## 7. Design patterns used

| Pattern | Where |
|---|---|
| Dependency Injection / IoC | Entire Spring application context |
| Repository | `*Repository` interfaces |
| DTO | `dtos` package |
| Chain of Responsibility | Spring Security filter chain; `JwtAuthenticationFilter` is one link |
| Template Method | `OncePerRequestFilter.doFilterInternal` |
| Strategy | `PasswordEncoder`, `AuthenticationProvider`, `UserDetailsService` |
| Builder | `Jwts.builder()` in token creation |
| Static Factory Method | `UserDetailsImpl.build` |
| Provider/Context (frontend) | `ContextProvider` in React shares the JWT token; custom hooks wrap React Query |

---

## 8. Data model

```
users (id PK, username UNIQUE, email UNIQUE, password [BCrypt], role)
  │ 1
  │
  │ *
url_mapping (id PK, short_url, original_url, click_count, created_date, user_id FK)
  │ 1
  │
  │ *
click_event (id PK, click_date, url_mapping_id FK)
```

Schema is generated by Hibernate (`ddl-auto=update`). There are no migration scripts (see backlog). `short_url` is not yet declared unique or indexed, although it is the lookup key for every redirect.

---

## 9. Project structure

```
url_shortener/
├── url-shortener-sb/                  # Spring Boot API
│   ├── Dockerfile                     # multi-stage: JDK 23 build → JRE 23 runtime
│   ├── pom.xml
│   └── src/main/java/com/url/shortener/
│       ├── controller/                # AuthController, UrlMappingController, RedirectController
│       ├── services/                  # UserService, UrlMappingService, UserDetails*(Security)
│       ├── repository/                # Spring Data JPA interfaces
│       ├── models/                    # JPA entities: User, UrlMapping, ClickEvent
│       ├── dtos/                      # Request/response objects
│       └── security/                  # WebSecurityConfig, WebConfig (CORS), jwt/
└── url-shortener-react/               # React SPA
    ├── vercel.json                    # SPA rewrite to index.html
    └── src/
        ├── components/                # Pages and UI (Dashboards/ holds the analytics views)
        ├── contextApi/Context.jsx     # JWT token state (sessionStorage)
        ├── hooks/useQuery.js          # React Query hooks for the API
        ├── api/api.js                 # Axios instance (VITE_BACKEND_URL)
        └── utils/                     # constants and helpers
```

---

## 10. Getting started

**Prerequisites:** Java 23, Node.js 20+, a PostgreSQL database (local or Neon).

### Backend

The datasource and JWT settings are read from `application.properties`. Spring Boot lets environment variables override any property, so you do not need to edit the file:

```bash
cd url-shortener-sb

export SPRING_DATASOURCE_URL="jdbc:postgresql://localhost:5432/linklytics"
export SPRING_DATASOURCE_USERNAME="postgres"
export SPRING_DATASOURCE_PASSWORD="<password>"
export JWT_SECRET="$(openssl rand -base64 64)"     # must be Base64, >= 256 bits
export JWT_EXPIRATION=172800000                    # 48h in ms
export FRONTEND_URL="http://localhost:5173"

./mvnw spring-boot:run                             # http://localhost:8080
```

With Docker:

```bash
cd url-shortener-sb
docker build -t linklytics-api .
docker run -p 8080:8080 \
  -e SPRING_DATASOURCE_URL -e SPRING_DATASOURCE_USERNAME -e SPRING_DATASOURCE_PASSWORD \
  -e JWT_SECRET -e JWT_EXPIRATION -e FRONTEND_URL \
  linklytics-api
```

### Frontend

```bash
cd url-shortener-react
cat > .env <<'EOF'
VITE_BACKEND_URL=http://localhost:8080
VITE_REACT_FRONT_END_URL=http://localhost:5173
EOF
npm install
npm run dev                                         # http://localhost:5173
```

### Try the API

```bash
curl -X POST localhost:8080/api/auth/public/register -H 'Content-Type: application/json' \
  -d '{"username":"demo","email":"demo@example.com","password":"demo1234"}'

TOKEN=$(curl -s -X POST localhost:8080/api/auth/public/login -H 'Content-Type: application/json' \
  -d '{"username":"demo","password":"demo1234"}' | jq -r .token)

curl -X POST localhost:8080/api/urls/shorten -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' -d '{"originalUrl":"https://example.com/a/very/long/path"}'

curl -i localhost:8080/<shortUrl>                   # expect 302 + Location header
```

---

## 11. Security notes (read before deploying)

**Credentials are committed to git.** `url-shortener-sb/src/main/resources/application.properties` is tracked and contains a real Neon database URL with username and password, and the JWT signing secret. Anyone with repository access, including its history, has them.

Do this before treating the project as deployable:

1. **Rotate** the Neon database password and the JWT secret now. Removing them from the file does not un-leak them from git history.
2. Replace the values in `application.properties` with placeholders such as `${SPRING_DATASOURCE_URL}` and `${JWT_SECRET}`, and supply real values through environment variables or a secrets manager (Render env vars locally, Vault or a cloud secret store in production).
3. Optionally purge history with `git filter-repo` or BFG, after rotating.

Other security observations:

- Passwords are BCrypt-hashed and the role is set server-side, so a client cannot self-assign a role through the registration endpoint.
- CSRF is disabled, which is acceptable here because auth uses a bearer header and no cookies.
- The JWT is kept in `sessionStorage`, which is readable by any XSS payload. It is the usual SPA trade-off; the stricter alternative is an `HttpOnly` cookie.
- `logging.level.org.springframework.security=DEBUG` and `System.out.println` of request paths should be removed for production.
- No input validation: `originalUrl` is not checked for scheme or length, and there is no rate limiting on login or redirect. An unvalidated redirect target enables phishing with `javascript:` or look-alike URLs, so allow only `http` and `https`.
- `GET /{shortUrl}` also matches single-segment paths such as `/favicon.ico`, which will hit the database. Consider a reserved-word list or a `/r/` prefix.

---

## 12. Known issues and improvement backlog

Ordered by value for learning and correctness.

| # | Item | Area |
|---|---|---|
| 1 | Rotate and externalize committed secrets (section 11) | Security |
| 2 | Add `UNIQUE` + index on `short_url`, retry on collision | Correctness / scale |
| 3 | Atomic click increment; make click recording async | Concurrency / availability |
| 4 | `@RestControllerAdvice` for errors: `getClickEventByDate` currently returns `null` (empty 200 body) for unknown URLs, and `validateToken` throws raw `RuntimeException` | Robustness |
| 5 | Authorization check on `/analytics/{shortUrl}`: it does not verify the URL belongs to the caller, so any logged-in user can read another user's click data | **Security (IDOR)** |
| 6 | Bean Validation (`@Valid`, `@NotBlank`, `@Pattern`) on request DTOs | Input safety |
| 7 | Extract `ShortCodeGenerator`, `Clock`; switch to constructor injection everywhere | SOLID |
| 8 | Flyway migrations instead of `ddl-auto=update` | Operations |
| 9 | Tests: only an empty context-load test exists. Add service unit tests (mock repositories) and `@WebMvcTest` slices | Quality |
| 10 | Frontend dashboard date range is hard-coded to 2024 in [useQuery.js](url-shortener-react/src/hooks/useQuery.js) | Bug |
| 11 | Redis cache for redirects; split Redirect and Analytics services (section 4) | Distributed systems |
| 12 | Actuator health endpoint, Micrometer metrics, structured logging | Observability |

---

## License

MIT

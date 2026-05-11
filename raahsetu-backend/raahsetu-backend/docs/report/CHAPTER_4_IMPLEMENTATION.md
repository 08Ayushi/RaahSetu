# CHAPTER 4: IMPLEMENTATION

**Deliverables in this folder**

- **`CHAPTER_4_IMPLEMENTATION.docx`** — generated Word document (re-run `python generate_chapter4_docx.py` after editing the `.md` if you use the script).
- **`CHAPTER_4_IMPLEMENTATION.md`** — same chapter in Markdown (editable source).

You can also open this `.md` in Microsoft Word, or use Pandoc: `pandoc CHAPTER_4_IMPLEMENTATION.md -o CHAPTER_4_IMPLEMENTATION.docx`

---

## Figure placeholders (insert images when final)

| ID | Suggested content |
|----|-------------------|
| **Figure 4.1** | High-level **system architecture** (React/Vite browser → Spring REST API → MySQL; optional: JWT arrow). |
| **Figure 4.2** | **Backend package diagram** (`controller`, `service`, `repository`, `entity`, `dto`, `config`, `security`, `exception`) or UML package sketch. |
| **Figure 4.3** | **Screenshot**: RaahSetu **frontend** running (e.g. Home or Routes page) with browser URL visible. |
| **Figure 4.4** | **Screenshot**: **Postman** (or similar) showing a successful API call and JSON body (e.g. `/api/auth/login` or `/api/search/...`). Hide secrets; blur token if needed. |

---

## 4.1 Tools and Technologies Used

**RaahSetu** is implemented as a **client–server** system: a **REST API** built with **Spring Boot** and a **single-page web UI** built with **React**. Persistent data is stored in **MySQL**. Authentication uses **JSON Web Tokens (JWT)** so the API remains **stateless**.

### Backend

| Category | Technology | Purpose |
|----------|------------|--------|
| Language | Java 11 | Core implementation language |
| Framework | Spring Boot 2.7.x | Application container, auto-configuration, embedded server |
| Build | Apache Maven | Dependencies and build lifecycle |
| Web | Spring Web | REST controllers, JSON request/response |
| Data | Spring Data JPA, Hibernate | ORM, repositories, mapping to relational schema |
| Database | MySQL (Connector/J) | Storage for users, routes, stops, route sequences, saved routes |
| Security | Spring Security | Authentication, authorization, password encoding |
| Tokens | JJWT (0.11.x) | Issue and validate JWT access tokens |
| Validation | Bean Validation | Request DTO validation |
| Utilities | Lombok | Less boilerplate on entities and services |

### Frontend

| Category | Technology | Purpose |
|----------|------------|--------|
| Library | React 18 | UI components and state |
| Tooling | Vite | Dev server and production bundling |
| Routing | React Router | Page navigation; protected routes |
| HTTP | Axios | Calling backend APIs |
| Maps | Leaflet, React-Leaflet | Stops and route geometry on a map |
| Styling | Tailwind CSS | Layout and responsive styling |
| Feedback | react-hot-toast | Non-blocking notifications |

### Supporting

- **Git** for version control  
- **IDE** (IntelliJ IDEA, VS Code/Cursor, etc.)  
- **API testing**: Postman, Thunder Client, or browser DevTools  

**Configuration:** Port, database URL, JWT secret, and token expiry are set in **`application.properties`**. Production deployments must use **strong secrets**, **HTTPS**, and must **not** commit real passwords or keys.

**Figure 4.1** — *[Insert system architecture diagram here.]*

---

## 4.2 Module Description

The project follows a **layered** structure: **controllers** → **services** → **repositories** → **entities**, with **DTOs** for API boundaries and **security** around JWT.

### Backend (`com.raahsetu`)

- **`RaahsetuApplication`** — Spring Boot entry point.  
- **`controller`** — REST endpoints: authentication, user profile and saved routes, routes and stops, search, journey planning; admin-related routes as implemented.  
- **`service`** — Business logic: registration/login, profile and saved routes, route/stop management, graph-based route search (`RouteFinderService`), ranked journey recommendations (`JourneyPlannerService`), etc.  
- **`repository`** — Spring Data JPA: `UserRepository`, `RouteRepository`, `StopRepository`, `RouteStopRepository`, `SavedRouteRepository`.  
- **`entity`** — JPA mappings: `User`, `Stop`, `Route`, `RouteStop`, `SavedRoute`; enums e.g. `TransportType`, `Role`, `Gender`.  
- **`dto`** — Request/response objects (login, register, profile, search, journey, route detail).  
- **`config`** — `SecurityConfig`, `ApplicationConfig` (security beans, password encoding).  
- **`security`** — `JwtService`, `JwtAuthFilter`, `UserDetailsServiceImpl`.  
- **`exception`** — `GlobalExceptionHandler` for consistent API errors.  

### Frontend (`src/`)

- **`pages/`** — Screens: Home, Login, Register, Profile, routes list/detail, stops/nearby, route finder, journey planner, admin pages.  
- **`components/`** — Navbar, Footer, ProtectedRoute, LoadingSpinner, etc.  
- **`context/`** — `AuthContext` for JWT/user state.  
- **`api/`** — Axios instance (base URL, auth headers).  

**Figure 4.2** — *[Insert backend package or module diagram here.]*

---

## 4.3 Code Explanation (Important Modules)

### 4.3.1 Application entry — `RaahsetuApplication`

The `@SpringBootApplication` class launches the embedded server and component scan; it is the executable entry for the backend JAR.

### 4.3.2 Security — `SecurityConfig`, `JwtAuthFilter`, `JwtService`

- **`SecurityConfig`** declares **public** URLs (e.g. auth, routes, stops, search, journey as configured), **`/api/user/**`** as authenticated, **`/api/admin/**`** as **ADMIN**, disables CSRF for JWT, configures **CORS**, **stateless** sessions, and inserts **`JwtAuthFilter`** before the username/password filter.  
- **`JwtAuthFilter`** reads the **Authorization: Bearer** header, validates the token, and populates the **SecurityContext**.  
- **`JwtService`** signs and parses JWTs using configured **secret** and **expiration**.

### 4.3.3 Authentication — `AuthService`

- **`register`** — Validates unique email/phone, normalizes email, **encodes** password, assigns **`Role.USER`**, saves **`User`**, returns **JWT** and profile summary in **`AuthResponse`**.  
- **`login`** — Uses **`AuthenticationManager`**; on success, issues **JWT**.

### 4.3.4 Route search — `RouteFinderService`

Builds a **directed graph** from consecutive **`RouteStop`** rows per route, runs **BFS** between two stop IDs, then builds **journey steps**, **map points**, interchange count, and estimated fare. Handles missing/invalid stops and disconnected graphs with explicit errors.

### 4.3.5 Journey planning — `JourneyPlannerService`

Uses a similar graph and gathers **multiple paths**, **scores** them with **`JourneyPlanRequest`** preferences, returns ranked **`JourneyRecommendation`** objects (e.g. top three).

### 4.3.6 Domain services — `RouteService`, `StopService`, `UserService`

Maintain routes/stops (including **`RouteStop`** ordering) and user profile, password, and **saved routes** linked to **`User`** and **`Stop`** entities.

### 4.3.7 API errors — `GlobalExceptionHandler`

Maps exceptions to consistent HTTP responses and message bodies.

### 4.3.8 Frontend

**`AuthContext`** and **`ProtectedRoute`** enforce login for private pages; **Axios** attaches the token; map pages consume coordinates returned by the API.

**Figure 4.3** — *[Insert screenshot: web UI (e.g. Home or Route Finder).]*

**Figure 4.4** — *[Insert screenshot: Postman or API client showing JSON response.]*

---

*End of Chapter 4 (draft). Align section numbering with your institute’s template.*

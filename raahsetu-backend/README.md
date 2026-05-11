# 🚌 Raahsetu — Smart Transit Recommendation System
### Backend API Documentation

> A hyperlocal public transport guide for Ahmedabad that helps new users navigate BRTS routes with step-by-step journey instructions, interactive maps, and smart route finding.

---

## 📋 Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Database Setup](#database-setup)
- [Environment Configuration](#environment-configuration)
- [API Reference](#api-reference)
- [Authentication](#authentication)
- [BFS Algorithm](#bfs-algorithm)
- [Module Overview](#module-overview)
- [Error Handling](#error-handling)
- [Testing with Postman](#testing-with-postman)

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Language | Java 11 |
| Framework | Spring Boot 2.7.18 |
| Security | Spring Security 5.7 + JWT (JJWT 0.11.5) |
| ORM | Spring Data JPA + Hibernate |
| Database | MySQL 8.x |
| Build Tool | Maven |
| Utilities | Lombok |

---

## 📁 Project Structure

```
raahsetu-backend/
├── pom.xml
└── src/
    └── main/
        ├── resources/
        │   └── application.properties
        └── java/com/raahsetu/
            │
            ├── RaahsetuApplication.java          ← Entry point
            │
            ├── enums/
            │   ├── Role.java                     ← USER, ADMIN
            │   └── TransportType.java            ← BRTS
            │
            ├── entity/                           ← JPA entities (DB tables)
            │   ├── User.java
            │   ├── Stop.java
            │   ├── Route.java
            │   ├── RouteStop.java
            │   └── SavedRoute.java
            │
            ├── repository/                       ← Spring Data JPA repos
            │   ├── UserRepository.java
            │   ├── StopRepository.java
            │   ├── RouteRepository.java
            │   ├── RouteStopRepository.java
            │   └── SavedRouteRepository.java
            │
            ├── dto/
            │   ├── ApiResponse.java              ← Generic response wrapper
            │   ├── request/                      ← Incoming request bodies
            │   │   ├── LoginRequest.java
            │   │   ├── RegisterRequest.java
            │   │   ├── StopRequest.java
            │   │   ├── RouteRequest.java
            │   │   ├── SearchRequest.java
            │   │   ├── SavedRouteRequest.java
            │   │   ├── UpdateProfileRequest.java
            │   │   └── ChangePasswordRequest.java
            │   └── response/                     ← Outgoing response bodies
            │       ├── AuthResponse.java
            │       ├── StopResponse.java
            │       ├── RouteResponse.java
            │       ├── RouteDetailResponse.java
            │       ├── SearchResponse.java
            │       ├── ProfileResponse.java
            │       └── SavedRouteResponse.java
            │
            ├── security/                         ← JWT + Spring Security
            │   ├── JwtService.java               ← Token generation & validation
            │   ├── JwtAuthFilter.java            ← Request interceptor
            │   └── UserDetailsServiceImpl.java   ← Load user from DB
            │
            ├── config/
            │   ├── ApplicationConfig.java        ← BCrypt, AuthManager beans
            │   └── SecurityConfig.java           ← Routes, CORS, session policy
            │
            ├── service/                          ← Business logic layer
            │   ├── AuthService.java
            │   ├── StopService.java
            │   ├── RouteService.java
            │   ├── RouteFinderService.java       ← BFS algorithm lives here
            │   ├── UserService.java
            │   ├── GraphEdge.java                ← BFS graph edge model
            │   └── BfsNode.java                  ← BFS queue node model
            │
            ├── controller/                       ← REST API layer
            │   ├── AuthController.java
            │   ├── StopController.java
            │   ├── RouteController.java
            │   ├── SearchController.java
            │   └── UserController.java
            │
            └── exception/
                └── GlobalExceptionHandler.java   ← Centralized error handling
```

---

## 🚀 Getting Started

### Prerequisites

- Java 11 (JDK)
- Maven 3.6+
- MySQL 8.x
- Postman (for testing)

### Steps to Run

**1. Clone / open the project in your IDE (IntelliJ recommended)**

**2. Create the database**
```sql
CREATE DATABASE raahsetu;
```

**3. Run the full schema SQL** (from the database setup section below)

**4. Configure `application.properties`**
```properties
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

**5. Run the application**
```bash
mvn clean install
mvn spring-boot:run
```

**6. Server starts at**
```
http://localhost:8080
```

---

## 🗄️ Database Setup

Run this SQL in order — sequence matters due to foreign keys.

```sql
CREATE DATABASE raahsetu;
USE raahsetu;

-- 1. Users
CREATE TABLE users (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    email      VARCHAR(150) NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    role       ENUM('USER','ADMIN') DEFAULT 'USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Stops
CREATE TABLE stops (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    stop_name  VARCHAR(150) NOT NULL,
    latitude   DECIMAL(9,6) NOT NULL,
    longitude  DECIMAL(9,6) NOT NULL,
    landmark   VARCHAR(200),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Routes
CREATE TABLE routes (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    route_number    VARCHAR(20) NOT NULL,
    route_name      VARCHAR(200) NOT NULL,
    transport_type  ENUM('AMTS','BRTS') NOT NULL,
    start_stop_id   BIGINT NOT NULL,
    end_stop_id     BIGINT NOT NULL,
    total_stops     INT DEFAULT 0,
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (start_stop_id) REFERENCES stops(id),
    FOREIGN KEY (end_stop_id)   REFERENCES stops(id)
);

-- 4. Route Stops (junction table)
CREATE TABLE route_stops (
    id                      BIGINT AUTO_INCREMENT PRIMARY KEY,
    route_id                BIGINT NOT NULL,
    stop_id                 BIGINT NOT NULL,
    stop_sequence           INT NOT NULL,
    distance_from_start_km  DECIMAL(6,2),
    FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE,
    FOREIGN KEY (stop_id)  REFERENCES stops(id),
    UNIQUE (route_id, stop_sequence)
);

-- 5. Saved Routes
CREATE TABLE saved_routes (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id        BIGINT NOT NULL,
    source_stop_id BIGINT NOT NULL,
    dest_stop_id   BIGINT NOT NULL,
    label          VARCHAR(100),
    saved_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)        REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (source_stop_id) REFERENCES stops(id),
    FOREIGN KEY (dest_stop_id)   REFERENCES stops(id)
);

-- 6. Fare Rules
CREATE TABLE fare_rules (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    transport_type  ENUM('AMTS','BRTS') NOT NULL,
    min_stops       INT NOT NULL,
    max_stops       INT NOT NULL,
    fare_amount     DECIMAL(6,2) NOT NULL
);

-- Seed fare rules
INSERT INTO fare_rules VALUES
(1,'BRTS',1,5,5.00),(2,'BRTS',6,15,10.00),(3,'BRTS',16,50,15.00),
(4,'AMTS',1,4,5.00),(5,'AMTS',5,10,8.00),(6,'AMTS',11,50,10.00);

-- Seed sample BRTS stops (Route 1U — ISCON to Naroda)
INSERT INTO stops (stop_name,latitude,longitude,landmark) VALUES
('ISCON Cross Road BRTS',23.046900,72.506000,'Near ISCON Mall'),
('Memnagar BRTS',23.051200,72.522100,'Near Memnagar Fire Station'),
('Gujarat University BRTS',23.036700,72.543300,'Opp Gujarat University'),
('Anjali BRTS',23.020000,72.569400,'Near Anjali Cinema'),
('Kalupur Railway BRTS',23.027200,72.597700,'Ahmedabad Railway Station'),
('RTO Circle BRTS',23.041400,72.608900,'Near RTO Office'),
('Naroda Terminus',23.081700,72.647200,'Naroda Bus Terminus');

-- Seed sample route
INSERT INTO routes (route_number,route_name,transport_type,start_stop_id,end_stop_id,total_stops)
VALUES ('1U','ISCON to Naroda','BRTS',1,7,7);

INSERT INTO route_stops (route_id,stop_id,stop_sequence) VALUES
(1,1,1),(1,2,2),(1,3,3),(1,4,4),(1,5,5),(1,6,6),(1,7,7);
```

### ⚠️ Important — Seed Insert Order

```
stops → routes → route_stops
Always insert in this order. Child tables must be last.
```

---

## ⚙️ Environment Configuration

```properties
# application.properties

# Server
server.port=8080

# MySQL
spring.datasource.url=jdbc:mysql://localhost:3306/raahsetu?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD_HERE
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect

# JWT
application.security.jwt.secret-key=404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970
application.security.jwt.expiration=86400000   # 24 hours
```

> **Never commit your real password or secret key to GitHub.** Use environment variables in production.

---

## 🔐 Authentication

Raahsetu uses **stateless JWT authentication**.

### How It Works

```
1. User registers or logs in
2. Server returns a JWT token (valid 24 hours)
3. Client sends token in every protected request header
4. JwtAuthFilter validates token on every request
5. SecurityContext is populated with user details
```

### Token Usage in Postman

```
Key   → Authorization
Value → Bearer eyJhbGciOiJIUzI1NiJ9.xxxxx
```

### Role-Based Access

| Role | Access |
|---|---|
| No token | Public endpoints only |
| USER token | Public + `/api/user/**` |
| ADMIN token | Public + `/api/user/**` + `/api/admin/**` |

### Creating an Admin User

```
Step 1 → POST /api/auth/register   (creates USER role by default)
Step 2 → UPDATE users SET role = 'ADMIN' WHERE email = 'your@email.com';
Step 3 → POST /api/auth/login      (get fresh token with ADMIN role)
```

---

## 🧠 BFS Algorithm — Route Finder

The core feature of Raahsetu uses **Breadth-First Search** to find the best path between any two stops.

### How It Works

```
Step 1 — buildGraph()
         Loads all route_stops from DB
         Connects consecutive stops as directed edges
         Adds reverse edges (buses run both ways)
         Result: Map<StopId, List<GraphEdge>>

Step 2 — bfs()
         Standard BFS traversal on the graph
         Guarantees shortest path (fewest stops)
         Tracks full edge path from source to destination

Step 3 — buildJourneySteps()
         Groups consecutive edges on same route → one "ride" segment
         Detects route changes → interchange points
         Generates human-readable instruction per segment

Step 4 — buildMapPoints()
         Collects lat/lng of all stops along the path
         Marks source, destination, interchange stops differently
         Used by frontend Leaflet map to draw the route

Step 5 — estimateFare()
         Counts stops per transport type
         Applies BRTS / AMTS fare slabs
         Returns approximate fare string
```

### Example Output

```json
{
  "sourceStopName": "ISCON Cross Road BRTS",
  "destinationStopName": "Naroda Terminus",
  "totalStops": 6,
  "totalInterchanges": 0,
  "estimatedFare": "₹10 (approx)",
  "steps": [
    {
      "stepNumber": 1,
      "instruction": "Board BRTS bus 1U at ISCON Cross Road BRTS → ride 6 stops → get off at Naroda Terminus. 🎯 You have reached your destination!",
      "routeNumber": "1U",
      "boardAt": "ISCON Cross Road BRTS",
      "alightAt": "Naroda Terminus",
      "stopsToRide": 6,
      "isInterchange": false
    }
  ],
  "mapPoints": [...]
}
```

---

## 📡 API Reference

### Base URL
```
http://localhost:8080
```

### Generic Response Format
Every API response follows this structure:
```json
{
  "success": true,
  "message": "Description of result",
  "data": { },
  "timestamp": "2026-04-10T12:00:00"
}
```

---

### 🔐 Auth Endpoints — `/api/auth`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | None | Register new user |
| POST | `/api/auth/login` | None | Login and get JWT token |

**Register**
```json
POST /api/auth/register
{
  "name": "Raj Patel",
  "email": "raj@example.com",
  "password": "raj12345"
}
```

**Login**
```json
POST /api/auth/login
{
  "email": "raj@example.com",
  "password": "raj12345"
}
```

---

### 🚏 Stop Endpoints — `/api/stops`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/stops` | None | Get all stops |
| GET | `/api/stops/{id}` | None | Get stop by ID |
| GET | `/api/stops/search?keyword=paldi` | None | Search stops by name |
| GET | `/api/stops/nearby?lat=23.03&lng=72.58&radius=1.5` | None | Nearby stops via GPS |
| POST | `/api/admin/stops` | ADMIN | Add new stop |
| PUT | `/api/admin/stops/{id}` | ADMIN | Update stop |
| DELETE | `/api/admin/stops/{id}` | ADMIN | Delete stop |

---

### 🚌 Route Endpoints — `/api/routes`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/routes` | None | All active routes |
| GET | `/api/routes?type=BRTS` | None | Filter by transport type |
| GET | `/api/routes/{id}` | None | Route detail with full stop list |
| GET | `/api/routes/number/1U` | None | Route by route number |
| GET | `/api/routes/by-stop/{stopId}` | None | All routes through a stop |
| GET | `/api/routes/search?keyword=naroda` | None | Search routes |
| POST | `/api/admin/routes` | ADMIN | Add new route with stops |
| PATCH | `/api/admin/routes/{id}/toggle` | ADMIN | Toggle active/inactive |
| DELETE | `/api/admin/routes/{id}` | ADMIN | Delete route |

**Add Route Body**
```json
POST /api/admin/routes
{
  "routeNumber": "1U",
  "routeName": "ISCON to Naroda",
  "transportType": "BRTS",
  "stops": [
    { "stopId": 1, "sequence": 1 },
    { "stopId": 2, "sequence": 2 },
    { "stopId": 3, "sequence": 3 }
  ]
}
```

---

### 🔍 Search Endpoint — `/api/search`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/search` | None | Find route with step-by-step directions |
| GET | `/api/search?from=1&to=7` | None | Same via query params |

```json
POST /api/search
{
  "sourceStopId": 1,
  "destinationStopId": 7
}
```

---

### 👤 User Endpoints — `/api/user`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/user/profile` | USER | Get profile info |
| PUT | `/api/user/profile` | USER | Update name |
| PUT | `/api/user/change-password` | USER | Change password |
| GET | `/api/user/saved-routes` | USER | Get all saved routes |
| POST | `/api/user/saved-routes` | USER | Save a route |
| DELETE | `/api/user/saved-routes/{id}` | USER | Delete saved route |

**Save Route Body**
```json
POST /api/user/saved-routes
{
  "sourceStopId": 1,
  "destStopId": 7,
  "label": "Home to College"
}
```

---

## ❌ Error Handling

All errors return the same `ApiResponse` structure with `success: false`.

| HTTP Status | Scenario |
|---|---|
| 400 | Validation failure, bad request body, duplicate data |
| 401 | Invalid or expired JWT token |
| 403 | Valid token but insufficient role (e.g. USER hitting ADMIN endpoint) |
| 404 | Stop / Route / User not found |
| 500 | Unexpected server error |

**Validation Error Example**
```json
{
  "success": false,
  "message": "Validation failed",
  "data": {
    "email": "Please provide a valid email",
    "password": "Password must be at least 6 characters"
  }
}
```

---

## 🧪 Testing with Postman

### Recommended Test Order

```
1. POST /api/auth/register          → create your user
2. UPDATE role to ADMIN in MySQL    → for admin testing
3. POST /api/auth/login             → get fresh JWT token
4. GET  /api/stops                  → verify seed data loaded
5. GET  /api/routes                 → verify route data
6. POST /api/search                 → test BFS route finder
7. POST /api/user/saved-routes      → save a route
8. GET  /api/user/profile           → view profile
9. POST /api/admin/stops            → add stop (ADMIN token)
10. POST /api/admin/routes          → add route (ADMIN token)
```

### Quick Common Errors

| Error | Fix |
|---|---|
| 401 on login | Wrong password or user doesn't exist — register first |
| 403 on admin endpoints | Role is USER not ADMIN — UPDATE in DB and re-login |
| 403 with correct role | Token is stale — login again to get fresh token |
| `cannot find route` on /api/search | stops not linked via route_stops — check your seed data |
| snake_case not working | Use camelCase in JSON — `routeNumber` not `route_number` |

---

## 📦 Module Build Order

The backend was built module by module. If starting fresh, copy files in this order:

```
1. raahsetu-backend.zip      ← Auth module (base project)
2. raahsetu-stops-routes.zip ← Stops & Routes module
3. raahsetu-search.zip       ← Route Finder / BFS module
4. raahsetu-profile.zip      ← User Profile & Saved Routes module
```

---

## 👨‍💻 Developer

**Project:** Raahsetu — Final Year Project  
**Stack:** Java 11 · Spring Boot 2.7.18 · MySQL · JWT  
**Purpose:** Smart transit recommendation for Ahmedabad AMTS & BRTS

---

*Built with ❤️ for Ahmedabad's public transport riders*

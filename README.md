# 🚌 RaahSetu — Smart BRTS Route Recommender and Journey Planner

> A full-stack smart transit recommendation system for Ahmedabad BRTS that helps users search routes, find nearby stops, plan journeys, view map-based route details, and save frequently used routes.

---

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Database Setup](#database-setup)
- [Backend Configuration](#backend-configuration)
- [Frontend Configuration](#frontend-configuration)
- [How to Run the Project](#how-to-run-the-project)
- [Authentication and Roles](#authentication-and-roles)
- [API Reference](#api-reference)
- [Route Recommendation Logic](#route-recommendation-logic)
- [Frontend Pages](#frontend-pages)
- [Testing Guide](#testing-guide)
- [Common Issues and Fixes](#common-issues-and-fixes)
- [Recommended .gitignore](#recommended-gitignore)
- [Future Enhancements](#future-enhancements)
- [Developer](#developer)

---

## 📌 Project Overview

**RaahSetu** is a full-stack smart public transport guide built specifically for **Ahmedabad BRTS**. The project helps daily commuters, students, office-goers, visitors, and first-time BRTS users search for stops, explore routes, find nearby BRTS stations, and plan journeys between source and destination stops.

The application contains a **React + Vite frontend**, a **Spring Boot backend**, and a **MySQL database**. The backend exposes REST APIs for authentication, route management, stop management, route search, journey planning, saved routes, and user profile management. The frontend consumes these APIs and provides a clean user interface with route search, journey planning, interactive map support, login/register, profile, and admin management pages.

> This project is **BRTS-only**. It does not include AMTS, metro, railway, or mixed transport support in the current version.

---

## ✨ Features

### User Features

- User registration and login with JWT authentication
- Secure profile management
- Search BRTS stops and routes
- View all routes and route details
- View ordered stop sequence for each route
- Find nearby BRTS stops using browser geolocation
- Plan journey between source and destination stops
- View step-by-step journey instructions
- Save frequently used routes
- Access protected user pages after login

### Admin Features

- Admin dashboard
- Add, update, and delete BRTS stops
- Add, update, and delete BRTS routes
- Manage ordered route-stop sequences
- Enable or disable route status
- Role-based protection for admin pages and APIs

### System Features

- REST API-based frontend-backend communication
- JWT token handling using Axios interceptors
- Role-based routing in frontend
- Global unauthorized handling for expired/invalid tokens
- MySQL relational database with foreign keys
- Graph-based route search using stop and route-stop data
- Interactive map support using Leaflet and React Leaflet

---

## 🛠️ Tech Stack

### Frontend

| Layer | Technology |
|---|---|
| Library | React.js 18 |
| Build Tool | Vite |
| Routing | React Router DOM |
| API Calls | Axios |
| Styling | Tailwind CSS |
| Maps | Leaflet + React Leaflet |
| Notifications | React Hot Toast |

### Backend

| Layer | Technology |
|---|---|
| Language | Java 11 |
| Framework | Spring Boot 2.7.18 |
| Security | Spring Security + JWT |
| ORM | Spring Data JPA + Hibernate |
| Build Tool | Maven |
| Utilities | Lombok |
| API Testing | Postman |

### Database

| Layer | Technology |
|---|---|
| Database | MySQL 8.x |
| Tables | users, stops, routes, route_stops, saved_routes |

---

## 📁 Project Structure

```text
RaahSetu/
│
├── README.md
├── database/
│   └── raah.sql
│
├── raahsetu-frontend/
│   └── raahsetu-frontend/
│       ├── index.html
│       ├── package.json
│       ├── package-lock.json
│       ├── vite.config.js
│       ├── tailwind.config.js
│       ├── postcss.config.js
│       │
│       ├── public/
│       │   ├── raahsetu-logo.png
│       │   └── RaahSetu_white_logo-removebg-preview.png
│       │
│       └── src/
│           ├── api/
│           │   └── axiosInstance.js
│           │
│           ├── components/
│           │   ├── Footer.jsx
│           │   ├── LoadingSpinner.jsx
│           │   ├── Navbar.jsx
│           │   └── ProtectedRoute.jsx
│           │
│           ├── context/
│           │   └── AuthContext.jsx
│           │
│           ├── pages/
│           │   ├── Home.jsx
│           │   ├── Login.jsx
│           │   ├── Register.jsx
│           │   ├── RouteFinder.jsx
│           │   ├── JourneyPlanner.jsx
│           │   ├── RoutesList.jsx
│           │   ├── RouteDetail.jsx
│           │   ├── StopsList.jsx
│           │   ├── NearbyStops.jsx
│           │   ├── Profile.jsx
│           │   │
│           │   └── admin/
│           │       ├── AdminDashboard.jsx
│           │       ├── ManageRoutes.jsx
│           │       └── ManageStops.jsx
│           │
│           ├── utils/
│           │   └── authRedirect.js
│           │
│           ├── App.jsx
│           ├── main.jsx
│           └── index.css
│
└── raahsetu-backend/
    └── raahsetu-backend/
        ├── pom.xml
        └── src/
            └── main/
                ├── resources/
                │   └── application.properties
                │
                └── java/com/raahsetu/
                    ├── RaahsetuApplication.java
                    │
                    ├── config/
                    │   ├── ApplicationConfig.java
                    │   └── SecurityConfig.java
                    │
                    ├── controller/
                    │   ├── AuthController.java
                    │   ├── StopController.java
                    │   ├── RouteController.java
                    │   ├── SearchController.java
                    │   ├── JourneyPlannerController.java
                    │   └── UserController.java
                    │
                    ├── dto/
                    │   ├── ApiResponse.java
                    │   ├── request/
                    │   │   ├── LoginRequest.java
                    │   │   ├── RegisterRequest.java
                    │   │   ├── StopRequest.java
                    │   │   ├── RouteRequest.java
                    │   │   ├── SearchRequest.java
                    │   │   ├── JourneyPlanRequest.java
                    │   │   ├── SavedRouteRequest.java
                    │   │   ├── UpdateProfileRequest.java
                    │   │   └── ChangePasswordRequest.java
                    │   │
                    │   └── response/
                    │       ├── AuthResponse.java
                    │       ├── StopResponse.java
                    │       ├── RouteResponse.java
                    │       ├── RouteDetailResponse.java
                    │       ├── SearchResponse.java
                    │       ├── JourneyRecommendation.java
                    │       ├── ProfileResponse.java
                    │       └── SavedRouteResponse.java
                    │
                    ├── entity/
                    │   ├── User.java
                    │   ├── Stop.java
                    │   ├── Route.java
                    │   ├── RouteStop.java
                    │   └── SavedRoute.java
                    │
                    ├── enums/
                    │   ├── Role.java
                    │   └── Gender.java
                    │
                    ├── exception/
                    │   └── GlobalExceptionHandler.java
                    │
                    ├── repository/
                    │   ├── UserRepository.java
                    │   ├── StopRepository.java
                    │   ├── RouteRepository.java
                    │   ├── RouteStopRepository.java
                    │   └── SavedRouteRepository.java
                    │
                    ├── security/
                    │   ├── JwtService.java
                    │   ├── JwtAuthFilter.java
                    │   └── UserDetailsServiceImpl.java
                    │
                    └── service/
                        ├── AuthService.java
                        ├── StopService.java
                        ├── RouteService.java
                        ├── RouteFinderService.java
                        ├── JourneyPlannerService.java
                        ├── UserService.java
                        ├── GraphEdge.java
                        └── BfsNode.java
```

---

## 🗄️ Database Setup

This project uses MySQL. The provided SQL file should be kept inside the project like this:

```text
database/raahSetu.sql
```

The SQL file contains the required table structure for the project.

### Tables Included

```text
users
stops
routes
route_stops
saved_routes
```

### Step 1: Create Database

```sql
CREATE DATABASE raahsetu;
USE raahsetu;
```

### Step 2: Import SQL File

Using terminal:

```bash
mysql -u root -p raahsetu < database/raahSetu.sql
```

Or import `database/raahSetu.sql` manually using MySQL Workbench.

### Important Foreign Key Note

The SQL file contains foreign key relationships. For a fresh database, the recommended creation order is:

```text
1. users
2. stops
3. routes
4. route_stops
5. saved_routes
```

This order matters because:

- `routes` depends on `stops`
- `route_stops` depends on `routes` and `stops`
- `saved_routes` depends on `users` and `stops`

If MySQL gives a foreign key error while importing, use:

```sql
SET FOREIGN_KEY_CHECKS = 0;

-- import SQL statements here

SET FOREIGN_KEY_CHECKS = 1;
```

### Current Database Tables

#### `users`

Stores registered user details and login credentials.

| Column | Description |
|---|---|
| id | Primary key |
| name | User full name |
| email | Unique email address |
| password | Encrypted password |
| role | USER or ADMIN |
| created_at | Account creation timestamp |
| gender | User gender |
| phone | Unique phone number |

#### `stops`

Stores BRTS stop details.

| Column | Description |
|---|---|
| id | Primary key |
| stop_name | BRTS stop name |
| latitude | Stop latitude |
| longitude | Stop longitude |
| landmark | Nearby landmark |
| created_at | Stop creation timestamp |

#### `routes`

Stores BRTS route details.

| Column | Description |
|---|---|
| id | Primary key |
| route_number | Route number, for example `1U` |
| route_name | Route name |
| start_stop_id | Starting stop ID |
| end_stop_id | Ending stop ID |
| total_stops | Total number of stops |
| is_active | Active/inactive route status |
| created_at | Route creation timestamp |

#### `route_stops`

Stores the ordered stop sequence for every route.

| Column | Description |
|---|---|
| id | Primary key |
| route_id | Route ID |
| stop_id | Stop ID |
| stop_sequence | Stop order inside the route |
| distance_from_start_km | Distance from starting stop |

Important unique constraint:

```text
UNIQUE(route_id, stop_sequence)
```

#### `saved_routes`

Stores favourite or frequently used routes saved by users.

| Column | Description |
|---|---|
| id | Primary key |
| user_id | User ID |
| source_stop_id | Source stop ID |
| dest_stop_id | Destination stop ID |
| label | User-defined route label |
| saved_at | Saved timestamp |

---

## 🔐 Backend Configuration

Open the backend configuration file:

```text
raahsetu-backend/raahsetu-backend/src/main/resources/application.properties
```

Update it according to your local MySQL setup:

```properties
server.port=8080

spring.datasource.url=jdbc:mysql://localhost:3306/raahsetu?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD

application.security.jwt.secret-key=CHANGE_THIS_SECRET_KEY_FOR_PRODUCTION
application.security.jwt.expiration=86400000

```
---

## ▶️ How to Run the Project

Run the project in this order:

```text
1. Start MySQL
2. Create/import database
3. Start Spring Boot backend
4. Start React frontend
```

### 1. Clone the Repository

```bash
git clone "https://github.com/08Ayushi/RaahSetu.git"

cd RaahSetu
```
---

### 2. Run the Backend

Go to the backend folder:

```bash
cd raahsetu-backend/raahsetu-backend
```

Install dependencies and run:

```bash
mvn clean install
mvn spring-boot:run
```

Backend will run at:

```text
http://localhost:8080
```

---

### 3. Run the Frontend

Open a new terminal and go to the frontend folder:

```bash
cd raahsetu-frontend/raahsetu-frontend
```

Install dependencies:

```bash
npm install
```

Start development server:

```bash
npm run dev
```

Frontend will run at:

```text
http://localhost:5173
```

---

### 4. Production Build Commands

Frontend build:

```bash
cd raahsetu-frontend/raahsetu-frontend
npm run build
```

Backend build:

```bash
cd raahsetu-backend/raahsetu-backend
mvn clean package
```

---

## 🔐 Authentication and Roles

RaahSetu uses stateless JWT authentication.

### Authentication Flow

```text
1. User registers or logs in.
2. Backend validates the credentials.
3. Backend returns a JWT token.
4. Frontend stores the token in localStorage.
5. Axios interceptor attaches token to protected API requests.
6. Backend validates token through JwtAuthFilter.
7. User gets access based on assigned role.
```

### Authorization Header

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## 📡 API Reference

### Base URL

```text
http://localhost:8080
```
---

### Auth APIs

```http
POST /api/auth/register
POST /api/auth/login
```

### Stop APIs

```http
GET    /api/stops
GET    /api/stops/{id}
GET    /api/stops/search?keyword=paldi
GET    /api/stops/nearby?lat=23.03&lng=72.58&radius=1.5
POST   /api/admin/stops
PUT    /api/admin/stops/{id}
DELETE /api/admin/stops/{id}
```
---

### Route APIs

```http
GET    /api/routes
GET    /api/routes/{id}
GET    /api/routes/number/{routeNumber}
GET    /api/routes/by-stop/{stopId}
GET    /api/routes/search?keyword=naroda
POST   /api/admin/routes
PUT    /api/admin/routes/{id}
PATCH  /api/admin/routes/{id}/toggle
DELETE /api/admin/routes/{id}
```

---

### Route Search APIs

```http
POST /api/search
GET  /api/search?from=1&to=7
```

---

### Journey Planner API

```http
POST /api/journey/plan
```

---

### User APIs

```http
GET    /api/user/profile
PUT    /api/user/profile
PUT    /api/user/change-password
GET    /api/user/saved-routes
POST   /api/user/saved-routes
DELETE /api/user/saved-routes/{id}
```

---

## 👨‍💻 Developer

**Project:** RaahSetu — Smart BRTS Route Recommender and Journey Planner  
**Developer:** Ayushi Soni  
**Stack:** React.js · Vite · Tailwind CSS · Leaflet · Java 11 · Spring Boot · MySQL · JWT  
**Purpose:** Smart BRTS route search and journey planning for Ahmedabad commuters

---

## 📄 License

This project is created for academic and learning purposes. You can update this section with your preferred license if you plan to make it open source.

---

Built with ❤️ for Ahmedabad BRTS commuters.

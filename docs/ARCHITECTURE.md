# Simple CRM - System Architecture Document

## Table of Contents

1. [Overview](#overview)
2. [System Architecture](#system-architecture)
3. [Technology Stack](#technology-stack)
4. [Component Architecture](#component-architecture)
5. [Data Architecture](#data-architecture)
6. [API Architecture](#api-architecture)
7. [Authentication & Security](#authentication--security)
8. [Frontend Architecture](#frontend-architecture)
9. [Data Flow](#data-flow)
10. [Deployment Architecture](#deployment-architecture)
11. [Design Decisions](#design-decisions)

---

## Overview

Simple CRM is a lightweight, self-hosted Customer Relationship Management system designed for small teams and individuals. The system follows a modern full-stack JavaScript architecture with clear separation between the client and server layers.

### Key Characteristics

- **Self-hosted**: Runs entirely on user infrastructure
- **Lightweight**: Minimal dependencies, SQLite database
- **Monorepo**: Single repository containing both client and server
- **RESTful**: Standard REST API for all operations
- **Session-based Auth**: Secure cookie-based authentication

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Layer                             │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    React Application                     │    │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐    │    │
│  │  │  Pages  │  │Components│  │ Context │  │   API   │    │    │
│  │  └─────────┘  └─────────┘  └─────────┘  └─────────┘    │    │
│  └─────────────────────────────────────────────────────────┘    │
│                              │                                   │
│                              │ HTTP/REST                         │
│                              ▼                                   │
├─────────────────────────────────────────────────────────────────┤
│                         Server Layer                             │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                   Express.js Server                      │    │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐    │    │
│  │  │ Routes  │  │Middleware│  │Services │  │ Config  │    │    │
│  │  └─────────┘  └─────────┘  └─────────┘  └─────────┘    │    │
│  └─────────────────────────────────────────────────────────┘    │
│                              │                                   │
│                              │ Prisma ORM                        │
│                              ▼                                   │
├─────────────────────────────────────────────────────────────────┤
│                         Data Layer                               │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    SQLite Database                       │    │
│  │  ┌───────┐  ┌─────────┐  ┌─────────┐  ┌───────────┐    │    │
│  │  │ Users │  │Companies│  │Contacts │  │Interactions│    │    │
│  │  └───────┘  └─────────┘  └─────────┘  └───────────┘    │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

---

## Technology Stack

### Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.x | UI library |
| React Router | 6.x | Client-side routing |
| TailwindCSS | 3.x | Utility-first CSS framework |
| Vite | 5.x | Build tool and dev server |

### Backend

| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 18+ | Runtime environment |
| Express.js | 4.x | Web framework |
| Prisma | 5.x | ORM and database toolkit |
| SQLite | 3.x | Database |
| bcrypt | 5.x | Password hashing |
| express-session | 1.x | Session management |

### Development

| Technology | Purpose |
|------------|---------|
| Concurrently | Run multiple npm scripts |
| PostCSS | CSS processing |
| Autoprefixer | CSS vendor prefixes |

---

## Component Architecture

### Server Components

```
server/
├── src/
│   ├── index.js              # Application entry point
│   ├── config/
│   │   └── database.js       # Prisma client singleton
│   ├── middleware/
│   │   ├── auth.js           # Authentication middleware
│   │   └── validate.js       # Request validation
│   ├── routes/
│   │   ├── auth.js           # Authentication endpoints
│   │   ├── contacts.js       # Contact CRUD endpoints
│   │   ├── companies.js      # Company CRUD endpoints
│   │   └── interactions.js   # Interaction endpoints
│   └── services/
│       └── auth.js           # Password hashing utilities
└── prisma/
    ├── schema.prisma         # Database schema
    └── seed.js               # Sample data seeder
```

#### Component Responsibilities

| Component | Responsibility |
|-----------|----------------|
| `index.js` | Express app configuration, middleware setup, route mounting |
| `config/database.js` | Prisma client instantiation and export |
| `middleware/auth.js` | Session validation for protected routes |
| `middleware/validate.js` | Request body validation |
| `routes/*` | HTTP endpoint handlers, business logic |
| `services/auth.js` | Password hashing and comparison |

### Client Components

```
client/
└── src/
    ├── main.jsx              # Application entry point
    ├── App.jsx               # Root component with routing
    ├── api/
    │   └── index.js          # API client functions
    ├── context/
    │   └── AuthContext.jsx   # Authentication state management
    ├── components/
    │   ├── Layout.jsx        # Page layout wrapper
    │   ├── Navbar.jsx        # Navigation bar
    │   ├── Toast.jsx         # Notification system
    │   ├── ContactForm.jsx   # Contact create/edit form
    │   ├── ContactList.jsx   # Contact table display
    │   ├── CompanyForm.jsx   # Company create/edit form
    │   ├── CompanyList.jsx   # Company table display
    │   └── InteractionForm.jsx # Interaction logging form
    └── pages/
        ├── Login.jsx         # Login page
        ├── Register.jsx      # Registration page
        ├── Dashboard.jsx     # Dashboard with stats
        ├── Contacts.jsx      # Contact list page
        ├── ContactDetail.jsx # Contact detail page
        ├── Companies.jsx     # Company list page
        └── CompanyDetail.jsx # Company detail page
```

#### Component Hierarchy

```
App
├── PublicRoute
│   ├── Login
│   └── Register
└── ProtectedRoute
    └── Layout
        ├── Navbar
        ├── Toast
        └── Outlet
            ├── Dashboard
            ├── Contacts
            │   ├── ContactList
            │   └── ContactForm (modal)
            ├── ContactDetail
            │   ├── ContactForm (modal)
            │   └── InteractionForm (modal)
            ├── Companies
            │   ├── CompanyList
            │   └── CompanyForm (modal)
            └── CompanyDetail
                ├── CompanyForm (modal)
                └── InteractionForm (modal)
```

---

## Data Architecture

### Entity Relationship Diagram

```
┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│     User     │       │   Company    │       │   Contact    │
├──────────────┤       ├──────────────┤       ├──────────────┤
│ id (PK)      │──┐    │ id (PK)      │──┐    │ id (PK)      │
│ email        │  │    │ name         │  │    │ firstName    │
│ passwordHash │  │    │ industry     │  │    │ lastName     │
│ name         │  │    │ website      │  │    │ email        │
│ createdAt    │  │    │ address      │  │    │ phone        │
│ updatedAt    │  │    │ phone        │  │    │ jobTitle     │
└──────────────┘  │    │ notes        │  │    │ notes        │
                  │    │ createdAt    │  │    │ companyId(FK)│──┐
                  │    │ updatedAt    │  │    │ createdAt    │  │
                  │    │ createdById  │◄─┤    │ updatedAt    │  │
                  │    └──────────────┘  │    │ createdById  │◄─┤
                  │           │          │    └──────────────┘  │
                  │           │          │           │          │
                  │           ▼          │           ▼          │
                  │    ┌──────────────┐  │    ┌──────────────┐  │
                  │    │ Interaction  │  │    │   Company    │  │
                  │    ├──────────────┤  │    │  (relation)  │  │
                  │    │ id (PK)      │  │    └──────────────┘  │
                  │    │ type         │  │                      │
                  │    │ description  │  │                      │
                  │    │ date         │  │                      │
                  │    │ contactId(FK)│──┼──────────────────────┘
                  │    │ companyId(FK)│──┘
                  └───►│ createdById  │
                       │ createdAt    │
                       └──────────────┘
```

### Data Models

#### User
```prisma
model User {
  id           String   @id @default(uuid())
  email        String   @unique
  passwordHash String
  name         String
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}
```

#### Company
```prisma
model Company {
  id          String   @id @default(uuid())
  name        String
  industry    String?
  website     String?
  address     String?
  phone       String?
  notes       String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  createdById String   // FK to User
}
```

#### Contact
```prisma
model Contact {
  id          String   @id @default(uuid())
  firstName   String
  lastName    String
  email       String?
  phone       String?
  jobTitle    String?
  notes       String?
  companyId   String?  // FK to Company (optional)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  createdById String   // FK to User
}
```

#### Interaction
```prisma
model Interaction {
  id          String          @id @default(uuid())
  type        InteractionType // CALL, EMAIL, MEETING, NOTE
  description String
  date        DateTime
  contactId   String?         // FK to Contact (optional)
  companyId   String?         // FK to Company (optional)
  createdById String          // FK to User
  createdAt   DateTime        @default(now())
}
```

### Data Isolation

All data is isolated by user through the `createdById` foreign key. Every query filters by the authenticated user's ID to ensure users can only access their own data.

---

## API Architecture

### RESTful Design

The API follows REST conventions with resource-based URLs and standard HTTP methods.

### Endpoint Structure

```
/api
├── /auth
│   ├── POST   /register     # Create account
│   ├── POST   /login        # Authenticate
│   ├── POST   /logout       # End session
│   └── GET    /me           # Get current user
├── /contacts
│   ├── GET    /             # List contacts
│   ├── GET    /:id          # Get contact
│   ├── POST   /             # Create contact
│   ├── PUT    /:id          # Update contact
│   └── DELETE /:id          # Delete contact
├── /companies
│   ├── GET    /             # List companies
│   ├── GET    /:id          # Get company
│   ├── POST   /             # Create company
│   ├── PUT    /:id          # Update company
│   └── DELETE /:id          # Delete company
└── /interactions
    ├── GET    /             # List interactions
    ├── POST   /             # Create interaction
    └── DELETE /:id          # Delete interaction
```

### Request/Response Format

All requests and responses use JSON format.

#### List Response Structure
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

#### Error Response Structure
```json
{
  "error": "Error message description"
}
```

### Query Parameters

| Parameter | Endpoints | Description |
|-----------|-----------|-------------|
| `page` | GET /contacts, /companies | Page number (default: 1) |
| `limit` | GET /contacts, /companies | Items per page (default: 10) |
| `search` | GET /contacts, /companies | Search term |
| `companyId` | GET /contacts, /interactions | Filter by company |
| `contactId` | GET /interactions | Filter by contact |

---

## Authentication & Security

### Authentication Flow

```
┌────────┐                    ┌────────┐                    ┌────────┐
│ Client │                    │ Server │                    │Database│
└───┬────┘                    └───┬────┘                    └───┬────┘
    │                             │                             │
    │  POST /api/auth/login       │                             │
    │  {email, password}          │                             │
    │────────────────────────────►│                             │
    │                             │  Find user by email         │
    │                             │────────────────────────────►│
    │                             │◄────────────────────────────│
    │                             │                             │
    │                             │  bcrypt.compare(password)   │
    │                             │─────────┐                   │
    │                             │◄────────┘                   │
    │                             │                             │
    │                             │  Create session             │
    │                             │  req.session.userId = id    │
    │                             │                             │
    │  Set-Cookie: connect.sid   │                             │
    │  {user data}                │                             │
    │◄────────────────────────────│                             │
    │                             │                             │
    │  GET /api/contacts          │                             │
    │  Cookie: connect.sid        │                             │
    │────────────────────────────►│                             │
    │                             │  Validate session           │
    │                             │  requireAuth middleware     │
    │                             │                             │
    │                             │  Query with userId filter   │
    │                             │────────────────────────────►│
    │                             │◄────────────────────────────│
    │  {contacts data}            │                             │
    │◄────────────────────────────│                             │
```

### Security Measures

| Measure | Implementation |
|---------|----------------|
| Password Hashing | bcrypt with 10 salt rounds |
| Session Security | HTTP-only cookies, secure in production |
| Data Isolation | All queries filtered by userId |
| Input Validation | Server-side validation middleware |
| CORS | Configured for specific origin |

### Session Configuration

```javascript
{
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000  // 24 hours
  }
}
```

---

## Frontend Architecture

### State Management

The application uses React Context for global state (authentication) and local component state for UI state.

```
┌─────────────────────────────────────────────────┐
│                  AuthContext                     │
│  ┌───────────────────────────────────────────┐  │
│  │  State: { user, loading }                 │  │
│  │  Actions: login, register, logout         │  │
│  └───────────────────────────────────────────┘  │
└─────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────┐
│              Component Local State               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │ List Data│  │Form State│  │ UI State │      │
│  │ Pagination│ │ Validation│ │ Modals   │      │
│  └──────────┘  └──────────┘  └──────────┘      │
└─────────────────────────────────────────────────┘
```

### Routing Structure

```javascript
Routes
├── /login          → Login (public)
├── /register       → Register (public)
└── / (protected)
    ├── /           → Dashboard
    ├── /contacts   → Contacts list
    ├── /contacts/:id → Contact detail
    ├── /companies  → Companies list
    └── /companies/:id → Company detail
```

### API Client Pattern

The API client (`client/src/api/index.js`) provides a centralized interface for all server communication:

```javascript
// Base request function with error handling
async function request(endpoint, options) {
  const response = await fetch(`/api${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    ...options
  });

  if (!response.ok) {
    throw new Error(data.error);
  }

  return response.json();
}

// Resource-specific methods
export const contacts = {
  list: (params) => request(`/contacts?${params}`),
  get: (id) => request(`/contacts/${id}`),
  create: (data) => request('/contacts', { method: 'POST', body: data }),
  update: (id, data) => request(`/contacts/${id}`, { method: 'PUT', body: data }),
  delete: (id) => request(`/contacts/${id}`, { method: 'DELETE' })
};
```

---

## Data Flow

### Create Contact Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  User    │     │  React   │     │  Express │     │  SQLite  │
│ (Browser)│     │  Client  │     │  Server  │     │ Database │
└────┬─────┘     └────┬─────┘     └────┬─────┘     └────┬─────┘
     │                │                │                │
     │ Fill form      │                │                │
     │───────────────►│                │                │
     │                │                │                │
     │ Submit         │                │                │
     │───────────────►│                │                │
     │                │                │                │
     │                │ POST /api/contacts              │
     │                │ {firstName, lastName, ...}      │
     │                │───────────────►│                │
     │                │                │                │
     │                │                │ Validate       │
     │                │                │───┐            │
     │                │                │◄──┘            │
     │                │                │                │
     │                │                │ Check session  │
     │                │                │───┐            │
     │                │                │◄──┘            │
     │                │                │                │
     │                │                │ prisma.contact.create
     │                │                │───────────────►│
     │                │                │                │
     │                │                │ New contact    │
     │                │                │◄───────────────│
     │                │                │                │
     │                │ 201 Created    │                │
     │                │ {contact}      │                │
     │                │◄───────────────│                │
     │                │                │                │
     │                │ Update state   │                │
     │                │ Show toast     │                │
     │                │───┐            │                │
     │                │◄──┘            │                │
     │                │                │                │
     │ See new contact│                │                │
     │◄───────────────│                │                │
```

---

## Deployment Architecture

### Development Environment

```
┌─────────────────────────────────────────────────────────┐
│                    Developer Machine                     │
│                                                          │
│  ┌──────────────────┐      ┌──────────────────┐        │
│  │   Vite Dev       │      │   Express Dev    │        │
│  │   Server         │      │   Server         │        │
│  │   Port 5173      │─────►│   Port 3001      │        │
│  │                  │proxy │                  │        │
│  └──────────────────┘      └────────┬─────────┘        │
│                                     │                   │
│                            ┌────────▼─────────┐        │
│                            │   SQLite File    │        │
│                            │   dev.db         │        │
│                            └──────────────────┘        │
└─────────────────────────────────────────────────────────┘
```

### Production Deployment (Recommended)

```
┌─────────────────────────────────────────────────────────┐
│                    Production Server                     │
│                                                          │
│  ┌──────────────────────────────────────────────┐       │
│  │              Reverse Proxy (nginx)            │       │
│  │              Port 80/443                      │       │
│  └──────────────────┬───────────────────────────┘       │
│                     │                                    │
│         ┌───────────┴───────────┐                       │
│         │                       │                       │
│         ▼                       ▼                       │
│  ┌──────────────┐       ┌──────────────┐               │
│  │ Static Files │       │   Express    │               │
│  │ (React build)│       │   Server     │               │
│  │ /dist        │       │   Port 3001  │               │
│  └──────────────┘       └──────┬───────┘               │
│                                │                        │
│                        ┌───────▼────────┐              │
│                        │  SQLite File   │              │
│                        │  /data/crm.db  │              │
│                        └────────────────┘              │
└─────────────────────────────────────────────────────────┘
```

---

## Design Decisions

### Why SQLite?

| Consideration | SQLite Advantage |
|---------------|------------------|
| Self-hosted | No separate database server needed |
| Simplicity | Single file, zero configuration |
| Performance | Fast for small-medium datasets |
| Portability | Easy backup (copy file) |
| Development | Same database in dev and prod |

### Why Express Sessions vs JWT?

| Consideration | Session Advantage |
|---------------|-------------------|
| Security | Server-side session invalidation |
| Simplicity | No token refresh logic needed |
| State | Easy to store additional session data |
| Logout | Immediate session termination |

### Why Prisma?

| Consideration | Prisma Advantage |
|---------------|------------------|
| Type Safety | Generated types from schema |
| Migrations | Schema-driven database changes |
| Query Building | Intuitive, chainable API |
| Relations | Easy eager loading with `include` |

### Why React Context vs Redux?

| Consideration | Context Advantage |
|---------------|-------------------|
| Simplicity | No additional dependencies |
| Scope | Only auth state is truly global |
| Performance | Sufficient for this scale |
| Learning Curve | Easier to understand and maintain |

### Why TailwindCSS?

| Consideration | Tailwind Advantage |
|---------------|---------------------|
| Productivity | Rapid UI development |
| Consistency | Predefined design system |
| Bundle Size | Only used classes in production |
| Customization | Easy to extend or override |

---

## Future Considerations

### Potential Enhancements

1. **Database Migration**: PostgreSQL for larger deployments
2. **Authentication**: OAuth2/SSO integration
3. **Real-time**: WebSocket for live updates
4. **Search**: Full-text search with better indexing
5. **Export**: CSV/Excel data export
6. **API**: Rate limiting and API keys
7. **Audit**: Activity logging and history

### Scalability Path

```
Current (SQLite)     →     Medium (PostgreSQL)     →     Large (Distributed)
     │                           │                             │
Single server            Multiple app servers          Microservices
File-based DB            Managed database              Separate services
Session store            Redis sessions                Auth service
                         Load balancer                 API gateway
```

---

*Document Version: 1.0*
*Last Updated: January 2026*

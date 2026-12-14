# Event Ticket Booking System

A full-stack web application where users browse, search and book tickets for events, and admins manage those events. It was built as a Test-Driven Development (TDD) kata.

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [API reference](#api-reference)
- [Business rules](#business-rules)
- [Testing](#testing)
- [Design decisions](#design-decisions)
- [Known limitations](#known-limitations)
- [Troubleshooting](#troubleshooting)
- [Screenshots](#screenshots)
- [My AI Usage](#my-ai-usage)

## Features

**Users**
- Register, log in and log out
- View upcoming events
- Search by name, venue, category, date range and price range
- Book one or more tickets
- View their bookings and cancel them before the event starts

**Admins**
- Add, edit and delete events
- Add seats to an event

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React, TypeScript, Vite, React Router, Axios |
| Styling | HTML5, CSS3, Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB (Atlas) with Mongoose |
| Authentication | JSON Web Tokens, bcrypt |
| Validation | Zod |
| Testing | Jest and Supertest (backend), Vitest and React Testing Library (frontend) |

## How it works

```text
React app  ->  Express API  ->  MongoDB
```

A request on the backend flows through these layers:

```text
route -> middleware (auth, validation) -> controller -> service -> model
```

- **Routes** map URLs to handlers.
- **Middleware** checks the token, the user's role and the input.
- **Controllers** read the request and send the response.
- **Services** hold the business logic.
- **Models** define how data is stored.

## Project structure

```text
event-ticket-booking/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.ts                  # connects to MongoDB
│   │   ├── models/
│   │   │   ├── user.model.ts          # users and roles
│   │   │   ├── event.model.ts         # events, unique event code
│   │   │   └── booking.model.ts       # bookings and their status
│   │   ├── routes/
│   │   │   ├── auth.routes.ts         # register and login URLs
│   │   │   ├── event.routes.ts        # event and booking-creation URLs
│   │   │   └── booking.routes.ts      # my bookings and cancel URLs
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts     # auth requests and responses
│   │   │   ├── event.controller.ts    # event requests and responses
│   │   │   └── booking.controller.ts  # booking requests and responses
│   │   ├── services/
│   │   │   ├── auth.service.ts        # password hashing and tokens
│   │   │   ├── event.service.ts       # create, search, update, delete, seats
│   │   │   ├── booking.service.ts     # book, list and cancel
│   │   │   └── booking.rules.ts       # pure business rules
│   │   ├── validators/
│   │   │   ├── auth.schema.ts         # register and login input
│   │   │   ├── event.schema.ts        # event, search and seat input
│   │   │   └── booking.schema.ts      # ticket input
│   │   ├── middleware/
│   │   │   ├── authenticate.ts        # verifies the token
│   │   │   ├── requireAdmin.ts        # allows admins only
│   │   │   ├── validate.ts            # applies input schemas
│   │   │   └── errorHandler.ts        # sends errors as JSON
│   │   ├── errors/
│   │   │   └── AppError.ts            # error with an HTTP status
│   │   ├── scripts/
│   │   │   └── seedAdmin.ts           # creates the admin account
│   │   ├── app.ts                     # builds the Express app
│   │   └── server.ts                  # connects and starts the server
│   ├── tests/
│   │   ├── unit/                      # business rule tests
│   │   ├── integration/               # API tests
│   │   └── helpers/db.ts              # test database setup
│   ├── .env.example
│   ├── jest.config.js
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── client.ts              # Axios, token and session expiry
│   │   │   ├── auth.api.ts            # register and login calls
│   │   │   ├── events.api.ts          # event, search and admin calls
│   │   │   └── bookings.api.ts        # booking calls
│   │   ├── context/
│   │   │   └── AuthContext.tsx        # logged-in user state
│   │   ├── components/
│   │   │   ├── Navbar.tsx             # navigation and log out
│   │   │   ├── EventCard.tsx          # one event and its Book button
│   │   │   ├── SearchFilters.tsx      # search form
│   │   │   ├── BookingModal.tsx       # ticket count and total
│   │   │   └── EventForm.tsx          # add and edit event
│   │   ├── pages/
│   │   │   ├── AuthPage.tsx           # login and registration
│   │   │   ├── DashboardPage.tsx      # upcoming events and search
│   │   │   ├── MyBookingsPage.tsx     # bookings and cancel
│   │   │   └── AdminPage.tsx          # event management
│   │   ├── types/index.ts             # shared types
│   │   ├── utils/format.ts            # currency and error messages
│   │   ├── App.tsx                    # page routing and protection
│   │   ├── main.tsx                   # entry point
│   │   └── index.css                  # Tailwind import
│   ├── tests/                         # component and page tests
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
├── docs/                              # test reports and screenshots
├── prompts/                           # AI chat history
├── .gitignore
└── README.md
```

## Getting started

### Prerequisites

- Node.js 20.19+ or 22.12+
- Git
- A MongoDB replica set. A free MongoDB Atlas cluster works. A standalone local server does not, because the app uses transactions.

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd <repository-folder>
```

### 2. Set up the database (Atlas)

1. Create a free cluster.
2. Create a database user. The tests drop the test database, so the user needs permission to do that.
3. Add your IP address under Network Access.
4. Copy the connection string from **Connect > Drivers**.

### 3. Run the backend

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `.env` (see [Environment variables](#environment-variables)), then:

```bash
npm run seed:admin
npm run dev
```

The API runs at `http://localhost:5000`. Check `http://localhost:5000/api/health`.

### 4. Run the frontend

Open a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`. Register as a normal user, or log in with the admin email and password from the backend `.env`.

## Environment variables

### `backend/.env`

| Variable | Purpose | Example |
|---|---|---|
| `MONGODB_URI` | App database | `mongodb+srv://USER:PASSWORD@CLUSTER/event_booking` |
| `TEST_MONGODB_URI` | Test database, must contain `_test` | `mongodb+srv://USER:PASSWORD@CLUSTER/event_booking_test` |
| `PORT` | API port | `5000` |
| `JWT_SECRET` | Signs login tokens | a long random string |
| `ADMIN_EMAIL` | Admin login | `admin@example.com` |
| `ADMIN_PASSWORD` | Admin password | choose your own |
| `CLIENT_ORIGIN` | Frontend address allowed by CORS | `http://localhost:5173` |
| `DNS_SERVERS` | Optional, only if Atlas addresses fail to resolve | `8.8.8.8,1.1.1.1` |

### `frontend/.env`

| Variable | Purpose | Example |
|---|---|---|
| `VITE_API_URL` | Backend address | `http://localhost:5000/api` |

## API reference

All event and booking endpoints need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Body or query |
|---|---|---|---|
| POST | `/api/auth/register` | Public | `name`, `email`, `password` |
| POST | `/api/auth/login` | Public | `email`, `password` |
| GET | `/api/events` | User | |
| GET | `/api/events/search` | User | `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` |
| POST | `/api/events` | Admin | event fields |
| PUT | `/api/events/:id` | Admin | event fields except seats |
| DELETE | `/api/events/:id` | Admin | |
| POST | `/api/events/:id/add-seats` | Admin | `{ "seats": 50 }` |
| POST | `/api/events/:id/book` | User | `{ "tickets": 2 }` |
| GET | `/api/bookings/me` | User | |
| POST | `/api/bookings/:id/cancel` | Booking owner | |

Example event:

```json
{
  "code": "ROCK01",
  "name": "Rock Night",
  "venue": "City Hall",
  "category": "concert",
  "startsAt": "2030-01-01T18:00:00+05:30",
  "priceInPaise": 50000,
  "seatsAvailable": 100
}
```

Categories are `concert`, `conference`, `sports` and `theatre`. Errors are returned as `{ "message": "..." }`.

## Business rules

- Event codes are unique, ignoring letter case.
- Tickets must be a whole number, at least 1 and no more than the seats available.
- Events that have started cannot be booked.
- Each booking stores the user, event, tickets, total price, time and status.
- Only the owner can cancel a booking, only before the event starts and only once.
- Cancelling returns the tickets to the available seats.

## Testing

Run in each folder:

```bash
npm test
```

| Suite | Tests | Covers |
|---|---|---|
| Backend | 108 | business rules, API endpoints, access control, simultaneous requests |
| Frontend | 36 | forms, search, booking, cancellation, admin screens |

Backend tests delete the database named in `TEST_MONGODB_URI` as they run, so never point it at real data.

Reports: [backend](docs/backend-test-report.txt), [frontend](docs/frontend-test-report.txt)

The commit history shows the TDD cycle: a `test:` commit with failing tests, followed by the commit that makes them pass.

## Design decisions

- **Money in paise:** whole numbers avoid decimal rounding errors.
- **Transactions:** seats and bookings change together, which prevents overselling.
- **Seats on edit:** editing an event does not change seats, so an edit cannot overwrite recent bookings. Use "Add seats".
- **Deleting events:** an event with bookings cannot be deleted, to keep booking history.
- **Roles:** registration always creates a normal user. Admins are created by a script.

## Known limitations

- The login token is stored in `localStorage`, which is simple but exposed if the site has a script injection flaw.
- Tokens expire after one day and there are no refresh tokens.
- Event lists are not paginated.
- There is no payment step.

## Troubleshooting

| Error | Fix |
|---|---|
| `Transaction numbers are only allowed on a replica set member` | Use Atlas or configure a local replica set |
| `Could not connect to any servers` | Add your current IP in Atlas Network Access |
| `querySrv ECONNREFUSED` | Set `DNS_SERVERS=8.8.8.8,1.1.1.1` in `backend/.env` |

## Screenshots

### Login
![Login](docs/screenshots/login.png)

### Events
![Events](docs/screenshots/events.png)

### Booking
![Booking](docs/screenshots/booking.png)

### My bookings
![My bookings](docs/screenshots/my-bookings.png)

### Admin
![Admin](docs/screenshots/admin.png)

### Mobile
![Mobile](docs/screenshots/mobile.png)

## My AI Usage

**Tool:** Claude

**How I used it:**
- To understand the assessment and understanding the tech stack and folder structure.
- Claude wrote the tests, in step-by-step red and green stages.
- I added the code to the project, ran the tests, committed each stage and set up MongoDB Atlas.
- Claude helped me debug Mongoose and Jest compatibility, replica set and DNS errors.
- Claude drafted this README.

The full chat history is in the [prompts](prompts/) folder.

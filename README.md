# Event Ticket Booking System

A full-stack app to browse, search and book event tickets, with admin event management.

**Stack:** React, TypeScript, Tailwind, Express, MongoDB, JWT, Jest, Vitest

## Features
- Register and log in
- Search by name, venue, category, date and price
- Book and cancel tickets, without overselling
- Admins add, edit, delete events and add seats

## Setup
You need Node.js 20.19+ and a MongoDB replica set (Atlas works).

### Backend
```bash
cd backend
npm install
cp .env.example .env   # then fill in the values
npm run seed:admin
npm run dev
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open http://localhost:5173

## Tests
Run `npm test` in each folder. Backend tests delete the database in
`TEST_MONGODB_URI`, so use a separate one ending in `_test`.

Reports: [backend](docs/backend-test-report.txt), [frontend](docs/frontend-test-report.txt)

## Design decisions
- Prices are stored in paise to avoid rounding errors.
- Booking and cancellation use transactions.
- Events with bookings cannot be deleted, to keep history.
- Updating an event does not change its seats; use "Add seats".

## Screenshots
![Events](docs/screenshots/events.png)
![Booking](docs/screenshots/booking.png)
![My bookings](docs/screenshots/my-bookings.png)
![Admin](docs/screenshots/admin.png)
![Mobile](docs/screenshots/mobile.png)

## My AI Usage
**Tool:** Claude (add any others you used)

**How I used it:** Claude suggested the stack and folder structure, and wrote
most of the code and tests in step-by-step red/green stages. I added the code,
ran the tests, committed each stage and set up MongoDB Atlas. Claude helped me
debug Mongoose/Jest, replica set and DNS errors.

**Reflection:** (write 3 to 5 sentences: what helped, what went wrong, what you
learned and what you would do differently)
# EcoSwap — Sustainable College Campus Marketplace

EcoSwap is a full-stack web application where verified college students buy, sell, swap, and donate second-hand campus items using virtual **Eco Credits**, alongside a campus **Lost & Found** board and an **Admin Moderation Dashboard**.

## Tech Stack
- **Frontend:** React 18 (Vite), Tailwind CSS, React Router v6, Lucide Icons
- **Backend:** Node.js, Express, JWT (`httpOnly` cookies), `bcryptjs`, Multer
- **Database:** SQLite (`node:sqlite` built-in `DatabaseSync`, Node >= 22.5) with automatic schema initialization and startup seeding

## Folder Structure
```
.
├── package.json              # Root workspace scripts (dev, build, start, seed)
├── .env.example              # Configurable environment variables
├── server/
│   ├── package.json
│   └── src/
│       ├── index.js          # Express server + automatic seed on startup
│       ├── config.js         # Env config & college email domain validator
│       ├── db/
│       │   ├── index.js      # SQLite schema & connection
│       │   └── seed.js       # Idempotent database seeder
│       ├── middleware/auth.js
│       ├── routes/
│       │   ├── auth.js
│       │   ├── listings.js
│       │   ├── wishlist.js
│       │   ├── lostFound.js
│       │   ├── profile.js
│       │   └── admin.js
│       └── utils/upload.js
└── client/
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── api/client.js
        ├── context/
        ├── components/
        └── pages/
```

## Quick Start

```bash
npm install
npm run dev
```

- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:5000`
- The SQLite database (`server/data/ecoswap.sqlite`) is created and seeded automatically on first server startup.
- To manually re-seed/reset the database at any time:
  ```bash
  npm run seed -- --force
  ```

## Default Seeded Credentials

### Campus Student Portal (`/login/student`)
- **Student 1:** `ananya@mit.edu` / `Student@123` (430 Eco Credits)
- **Student 2:** `rohan@iitb.ac.in` / `Student@123` (570 Eco Credits)
- *New student registrations* with valid college domains (`.edu`, `.ac.in`, `.edu.in`, `.campus.edu`) start with **500 Eco Credits**. Non-college emails are rejected with `"Only college email addresses are allowed"`.

### Admin Login (`/login/admin`)
- **Username:** `admin`
- **Password:** `Admin@123`

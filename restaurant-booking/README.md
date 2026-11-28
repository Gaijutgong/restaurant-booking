# Restaurant Table Booking (React + PHP + MySQL)

## Features
- Register, login, logout (hashed passwords, PHP sessions)
- Search free tables by date, time and guests, then book
- Double booking blocked by a database UNIQUE key
- View and cancel your bookings
- Admin: see/cancel all bookings, add tables

## Requirements
PHP 8+ and MySQL/MariaDB (XAMPP has both), Node.js 18+

## Run
1. Start MySQL. In phpMyAdmin, import `database/schema.sql`.
2. If your MySQL password is not empty, edit `backend/config.php`.
3. Backend:  `cd backend` then `php -S localhost:8000`
   (XAMPP on Windows: `C:\xampp\php\php.exe -S localhost:8000`)
4. Frontend (second terminal): `cd frontend`, `npm install`, `npm run dev`
5. Open http://localhost:5173

## Make yourself admin
Register in the app, run this in phpMyAdmin, then log out and in again:

    UPDATE users SET role='admin' WHERE email='your@email.com';

## API (`/api?action=...`)
| Method | Action | Purpose |
|---|---|---|
| GET | me | current user and time slots |
| POST | register, login, logout | accounts |
| GET | availability&date&slot&guests | free tables |
| POST | book, cancel | manage bookings |
| GET | my_bookings, all_bookings (admin) | lists |
| POST | add_table (admin) | add a table |

## Database
users (1) → bookings (many) ← dining_tables (1)

## Note
This is set up for local development. For hosting, run `npm run build`
and configure your web server to send `/api` to `backend/index.php`.

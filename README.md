# FabriScan

FabriScan is a web-based clothing redistribution and chain-of-custody system. It tracks donated garments from community bins through collection, sorting, inventory, and distribution.

## Setup

### Backend
1. Copy `backend/.env.example` to `backend/.env`
2. Fill in `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `JWT_SECRET`
3. Apply the SQL in `database/schema.sql` to the Supabase project
4. Seed the admin account with `database/seeds.sql`

### Frontend
1. Copy `frontend/.env.example` to `frontend/.env.local`
2. Set `VITE_API_URL`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_ANON_KEY`

## Project Structure

- `frontend/` — React application source code
- `backend/` — Express server source code
- `database/` — SQL schema and seed files

## Notes

- Do not commit `.env` or `frontend/.env.local`
- Backend uses JWT authentication and Supabase Postgres
- Frontend uses Axios via `frontend/src/services/api.js`

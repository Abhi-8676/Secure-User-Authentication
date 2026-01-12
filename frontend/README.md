```markdown
# Frontend for Auth Service (Vite + React + Tailwind)

This frontend integrates with the previously created auth-service:
- Login / Register
- Email verification redirect page
- Forgot password / Reset password
- Protected Dashboard (requires access token)
- Uses httpOnly refresh cookie (set by server) + in-memory access token
- Axios interceptors automatically refresh access tokens when needed

Requirements
- Node 18+
- The auth-service running (default: http://localhost:4000)
- Copy example env vars and run

Quick start
1. Copy `.env.example` to `.env` and set:
   - VITE_API_URL=http://localhost:4000
   - VITE_CLIENT_URL=http://localhost:3000
2. Install:
   npm install
3. Run dev server:
   npm run dev
4. Open http://localhost:3000

Notes
- The backend should set `CLIENT_URL` to match this frontend's origin so verification/reset links redirect correctly.
- The refresh token cookie is httpOnly and automatically sent by the browser on same-site requests; the frontend must run on a matching origin or the backend must allow CORS credentials from the frontend origin.

What I implemented
- Vite + React + Tailwind scaffold
- AuthContext for in-memory access token + user state
- axios instance with automatic token attach + refresh logic
- Simple pages and components (with minimal framer-motion animation)

Next steps you may want
- Add form validation (zod / react-hook-form)
- Add better UI & animations
- Protect routes server-side and implement role-based UI
```
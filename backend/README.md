```markdown
# Auth Service (Scaffold)

This scaffold implements a secure user authentication microservice:
- Register, login (bcrypt), JWT access tokens, refresh tokens (rotating)
- httpOnly refresh cookie
- Protected route example

Requirements
- Node 18+
- MongoDB

Setup
1. Copy `.env.example` to `.env` and fill values.
2. Install:
   npm install
3. Start:
   npm run dev

Endpoints
- POST /api/auth/register { email, password, name }
- POST /api/auth/login { email, password } -> sets refresh cookie and returns access token
- POST /api/auth/refresh -> reads refresh cookie, rotates tokens, returns new access token
- POST /api/auth/logout -> revokes refresh token and clears cookie
- GET  /api/auth/me -> requires Authorization: Bearer <accessToken>

Notes & next work
- Add email verification & password reset
- Add refresh token reuse detection & session management
- Move secrets to a secret manager and use RS256 for JWT if distributed verification is needed
- Add tests (unit & integration) and Docker/Kubernetes manifests
```
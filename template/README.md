# {{project-name}}

A NoteLink API project built with Bun and ElysiaJS.

## Getting Started

Install dependencies:

```bash
bun install
```

Run the development server:

```bash
bun dev
```

## Authentication

`JWT_SECRET` in `.env` was generated for this project. Keep it private, and use a
different value in each environment (`openssl rand -base64 32`). The app will not
start if it is missing or shorter than 32 characters.

The `/users` routes need a token from `POST /api/v1/auth/login`, sent as
`Authorization: Bearer <token>`. Tokens expire after one hour.

Log in as `john@example.com` (admin) or `jane@example.com` (user) with the
`SEED_PASSWORD` that was generated in `.env`. Admins can manage all users, other
users only their own account. Replace the in-memory users in
`src/data/users.data.ts` with a database before going live.

## Project Structure

```
src/
├── index.ts          # Main application entry point
├── routes/           # API routes
├── handlers/         # Request handlers
└── config/           # Configuration files
```

## Documentation

Visit `http://localhost:8080/api-docs` to view the auto-generated API documentation.

## Learn More

- [NoteLink Documentation](https://github.com/dyna-coding/notelink-bun)
- [Bun Documentation](https://bun.sh/docs)
- [ElysiaJS Documentation](https://elysiajs.com)

# Structure

- React (via NextJS)
- TailwindCSS

# Create a .env.local file

Create a `.env.local` file in the `frontend/` directory with the following content:
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080

Create a `.env.production` file in the `frontend/` directory with the following content:
NEXT_PUBLIC_API_BASE_URL=http://backend:8080

# Running it

This assumes your root directory is `frontend/`.

```bash
npm install

npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

# Harbor Estates

A responsive React + Vite real-estate discovery website with an Express API and SQLite database.

## Run locally

```bash
npm install
npm run dev
```

This starts the Vite site and API together. The API creates `data/harbor-estates.sqlite` and seeds the Cape Town listings on first launch. Set `DATABASE_PATH` to store the SQLite file elsewhere, or `PORT` to change the API port. Vite proxies `/api` requests to port 3001 during development.

## API

- `GET /api/health` — API and database status.
- `GET /api/properties` — list/search properties. Optional query parameters: `q`, `type`, `minPrice`, `maxPrice`, and `minBeds`.
- `GET /api/properties/:id` — one property.
- `POST /api/enquiries` — saves `{ "name", "email", "phone", "message", "propertyId" }` after basic validation.

For a production single-server deployment, build the frontend with `npm run build`, then start the API with `NODE_ENV=production npm start`.

Properties and enquiries use SQLite. Agent dashboard metrics and displayed lead examples remain sample data. Email delivery, authentication, listing management, and a live map service are not configured.

# Changelog

All notable changes to the Easy Rent server will be documented in this file.

## [1.1.0] - 2026-12-01

### Added

- Vehicle listing search, filter, sort and pagination on `GET /api/v1/vehicles`:
  - `search` — case-insensitive match on vehicle name or registration number.
  - `type` — filter by vehicle type (e.g. `sedan`, `suv`, `truck`).
  - `availability_status` — filter by `available` or `unavailable`.
  - `min_price` / `max_price` — filter by daily rent price range.
  - `sort` — `price_asc`, `price_desc` or `newest` (default: `newest`).
  - `page` / `limit` — pagination, 20 results per page by default (max 100).
  - Responses now include a `meta` object with `total`, `page`, `limit` and `totalPages`.
- `VehicleListFilters` interface in `src/modules/vehicles/vehicle.service.ts` describing the listing options.

## [1.0.0] - Initial release

- JWT authentication (signup / signin, admin and customer roles).
- User management endpoints.
- Vehicle CRUD endpoints.
- Booking endpoints with status updates (returned / cancelled).

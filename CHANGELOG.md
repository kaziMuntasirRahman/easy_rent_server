# Changelog

All notable changes to the Easy Rent server will be documented in this file.

## [1.3.0] - 2026-12-30

### Fixed

- `GET /api/v1/bookings` no longer sends two responses when there are no
  bookings; it now returns once with `data: []`.
- `PUT /api/v1/bookings/:bookingId` now actually saves the new booking
  status (`cancelled` / `returned`) in the bookings table and returns the
  updated booking. Before, only the vehicle was freed and the booking
  stayed `active`.

### Added

- Booking date validation on `POST /api/v1/bookings`: invalid dates are
  rejected, and the rent end date must be after the start date, so a
  booking can no longer be created with a zero or negative total price.

## [1.2.0] - 2026-12-12

### Added

- `GET /health` endpoint returning `{ success, status: "ok", timestamp }`
  for uptime monitors and deployment probes.
- JSON `404` response for unknown routes, naming the method and path,
  instead of Express's default HTML error page.

### Fixed

- `GET /api/v1/vehicles/:vehicleId` now returns `404` with
  `success: false` when the vehicle does not exist (it previously
  returned `200` with `success: true`).
- Updating a vehicle that does not exist now returns `404` instead of
  crashing: the existence check tested the query result object (always
  truthy) instead of its `rowCount`.
- Partial vehicle updates now keep the existing `vehicle_name`; the
  fallback read a non-existent `name` field, which would have wiped it.
- Removed leftover debug `console.log` lines from vehicle deletion.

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

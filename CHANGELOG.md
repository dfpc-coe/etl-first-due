# CHANGELOG

## Emoji Cheatsheet
- :pencil2: doc updates
- :bug: when fixing a bug
- :rocket: when making general improvements
- :white_check_mark: when adding tests
- :arrow_up: when upgrading dependencies
- :tada: when adding new features

## Version History

### Pending Release

### v1.7.0 - 2026-12-25

- :bug: The host of `BaseURL` was exempted from the SSRF checks, so a Layer could be pointed at an internal address - the exemption is removed
- :rocket: Pass the tag name to the release workflow through the environment & add a `.dockerignore`
- :rocket: Use `EventSync` & `Geocoder` from `@tak-ps/etl` in place of the copies kept in `lib/events.ts` & `lib/geocode.ts`
- :rocket: Split `lib/cad.ts` - AVL device mapping moves to `lib/avl.ts`, coordinate & input parsing to `lib/geo.ts` and value coercion to `lib/values.ts`
- :rocket: Truncated pagination is logged as `not ok`

### v1.6.0 - 2026-11-22

- :tada: Add `MaxAgeHours` input (default `24`) - dispatches left open in CAD long after they were created are no longer written as Events

### v1.5.0 - 2026-11-17

- :arrow_up: Update Core Dependencies

### v1.4.0 - 2026-11-17

- :rocket: `DataType: CAD` writes active dispatches to CloudTAK Events with their `unit_codes` as Assignments instead of posting CoT markers - calls that leave the active feed are ended. Layers require the `event:*` & `assignment:*` permissions
- :tada: Geocode unlocated dispatches via the CloudTAK Search API when the layer has `search:read`, bounded by the new `BoundingBox` input
- :tada: Add `ExpireHours` input - `StaleMinutes` now only applies to `AVL` layers
- :arrow_up: Update `@tak-ps/etl` to 11.x - Output schemas are published as named schemas, as required by CloudTAK v14
- :arrow_up: Migrate to TS7 for blazing build times
- :arrow_up: Migrate off ESLint onto OXLint for blazing lint times
- :bug: Fix numerous small bugs in the codebase surfaced by OXLint

### v1.3.0

- :arrow_up: Update Core Dependencies

### v1.2.0

- :tada: Add `DataType` option to post either `CAD` active calls or `AVL` device locations from `GET /device-locations`
- :tada: Expose `device` as a named Output schema
- :rocket: Submit features through the layer CoT API so that layer styling is applied
- :rocket: Move feature mapping & Output schemas into `lib/features.ts` and value coercion into `lib/parse.ts`
- :arrow_up: Update Core Dependencies

### v1.1.0

- :tada: Expose `dispatch` as a named Output schema and submit active calls against it via the CloudTAK `/submit` API
- :rocket: Move First Due API calls - authentication, `Link` pagination & record validation - into the `lib/firstdue.ts` client, leaving control flow in `task.ts`
- :arrow_up: `@tak-ps/etl@^10.20.0`

### v1.0.0

- :tada: Initial Approach - poll `GET /get-units-by-dispatches?active_only=true` every 15 seconds and post active calls to the map
- :tada: Cache the Bearer token in the layer ephemeral store and re-authenticate once when it is rejected
- :tada: Follow `Link` header pagination, keeping `active_only=true` on every page
- :tada: Optional `EnrichDispatches` merges cross streets, radio channel & alarm level from `GET /dispatches`
- :tada: Optional `FallbackCoordinates` places calls without verified coordinates and flags them as `UNLOCATED`
- :white_check_mark: Unit tests for coordinate validation, Link pagination and feature mapping

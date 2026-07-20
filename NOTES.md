Bugs Found
==========
------------------------------------------
DEF-001 — Empty title accepted on create
------------------------------------------

Type: Input validation defect
Severity: Medium
Endpoint: POST /reminders
Test: tests/api/reminders/create.spec.ts — rejects a request with empty title

Steps to reproduce
1. Send POST /reminders with body:
   {
     "patientName": "Test User",
     "title": "",
     "dueDate": "2026-02-01T12:00:00.000Z"
   }

Expected
- HTTP 400
- Response body: { "errors": [ "...title..." ] }
- No reminder persisted

Actual
- HTTP 201
- Reminder created with "title": ""
- Record is stored and returned in list/get responses

----------------------------------------------------------
DEF-002 — Whitespace-only title accepted on create
----------------------------------------------------------
Type: Input validation defect
Severity: Medium
Endpoint: POST /reminders
Test: tests/api/reminders/create.spec.ts — rejects a request with whitespace-only title

Steps to reproduce
1. Send POST /reminders with body:
   {
     "patientName": "Test User",
     "title": "   ",
     "dueDate": "2026-02-01T12:00:00.000Z"
   }

Expected
- HTTP 400 with validation errors

Actual
- HTTP 201
- Reminder created with "title": "   " (spaces preserved)

-------------------------------------------------
DEF-003 — Complete on unknown id returns success
-------------------------------------------------
Type: Error handling / HTTP status defect
Severity: High
Endpoint: POST /reminders/{id}/complete
Test: tests/api/reminders/complete.spec.ts — returns 404 for a non-existing id

Steps to reproduce
1. Send POST /reminders/does-not-exist/complete (no body required)

Expected
- HTTP 404
- Response body: { "error": "Reminder not found" } (same pattern as GET /reminders/{id})

Actual
- HTTP 200
- Response body: {}

------------------------------------------
DEF-004 — Descending sort ignored on list
------------------------------------------
Type: Functional defect (query parameter not applied)
Severity: Medium
Endpoint: GET /reminders
Test: tests/api/reminders/list.spec.ts — sorts by createdAt descending, sorts by dueDate descending

Steps to reproduce
1. Send GET /reminders?sort=createdAt&order=desc&pageSize=20
2. Compare item order with GET /reminders?sort=createdAt&order=asc&pageSize=20
3. Repeat with sort=dueDate

Expected
- With order=desc, items sorted newest/latest first (reverse of ascending)
- With order=asc, items sorted oldest/earliest first

Actual
- Both order=asc and order=desc return the same ascending order
- The order query param is read but never used in the sort comparator

-----------------------------------------------------
DEF-005 — Invalid pagination values silently coerced
-----------------------------------------------------

Type: Input validation / API contract defect
Severity: Low
Endpoint: GET /reminders
Test: tests/api/reminders/list.spec.ts — rejects non-integer page and pageSize values

Steps to reproduce
1. Send GET /reminders?page=1.5&pageSize=2.2

Expected
- HTTP 400 with an error indicating invalid pagination parameters

Actual
- HTTP 200 with a normal paginated response
- Values are silently parsed via parseInt (e.g. 1.5 -> 1, 2.2 -> 2) and defaulted if invalid

----------------------------------------------------------
DEF-006 — total reflects page size, not full match count
----------------------------------------------------------
Type: Data contract / response field defect
Severity: High
Endpoint: GET /reminders
Test: tests/api/reminders/list.spec.ts — reports total as a full matching count across all pages

Steps to reproduce
1. Send GET /reminders?page=1&pageSize=5&status=Open
2. Note total in the response (e.g. 5)
3. Send GET /reminders?page=2&pageSize=10&status=Open
4. Note total again (e.g. 10)

Expected
- total = count of all reminders matching the filter across every page (e.g. 20 Open reminders)
- Same total on every page for the same filter, regardless of pageSize

Actual
- total equals the number of items on the current page only (pageItems.length)
- total changes when pageSize changes, even with the same filter


Summary
====================================================
DEF-001 | POST /reminders | Input validation | Medium
DEF-002 | POST /reminders | Input validation | Medium
DEF-003 | POST /reminders/{id}/complete | Error handling | High
DEF-004 | GET /reminders | Functional (sort) | Medium
DEF-005 | GET /reminders | Input validation | Low
DEF-006 | GET /reminders | Response contract | High

7 failing tests in the suite map to these 6 defects (DEF-001 and DEF-002 are separate cases of the same validation gap).

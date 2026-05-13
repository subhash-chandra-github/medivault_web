# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm start          # dev server at http://localhost:4200 (development build)
npm run build      # production build → dist/medivault-frontend/
npm test           # Karma/Jasmine unit tests (headless Chrome)
npm run watch      # rebuild on change (development mode)
```

Run a single test file by adding `--include` to the karma config or by temporarily marking specs with `fit`/`fdescribe`.

## Architecture

Angular 19 standalone-component SPA. There are no NgModules — every component, directive, and pipe uses `standalone: true`.

**Backend dependency**: `ReportService` calls a Spring Boot REST API at `http://localhost:8080/api/reports`. The frontend won't function without the backend running. Update `src/environments/environment.prod.ts` before deploying.

### Data flow

1. User uploads a PDF/image via drag-drop or file picker in `DashboardComponent`.
2. `ReportService.uploadReport()` POSTs to `/api/reports/upload` → returns `UploadResponse` with parsed `RecordDetail`.
3. The left sidebar renders `RecordSummary[]` (timeline/history) from `GET /api/reports`.
4. Selecting a record calls `GET /api/reports/:id` → populates the right-hand marker table.

### Key files

| File | Purpose |
|---|---|
| [src/app/models/medical.models.ts](src/app/models/medical.models.ts) | Shared TypeScript interfaces (`MedicalMarker`, `RecordSummary`, `RecordDetail`, `UploadResponse`) |
| [src/app/services/report.service.ts](src/app/services/report.service.ts) | All HTTP calls; `API_BASE` is hardcoded here (not from environment — fix if needed) |
| [src/app/components/dashboard/dashboard.component.ts](src/app/components/dashboard/dashboard.component.ts) | Entire UI state via Angular signals (`records`, `selected`, `uploading`, `error`, `success`, `dragOver`) |
| [src/app/components/dashboard/dashboard.component.html](src/app/components/dashboard/dashboard.component.html) | Dashboard template |

### Styling

Tailwind CSS (v3) + SCSS per component. Custom brand palette (blue scale) and fonts (`DM Sans`, `DM Serif Display`) are defined in [tailwind.config.js](tailwind.config.js). Global base styles are in [src/styles.css](src/styles.css).

Marker status colors are set programmatically in `statusValueClass()` in the dashboard component, not in CSS classes — keep this in mind when adjusting status indicators.

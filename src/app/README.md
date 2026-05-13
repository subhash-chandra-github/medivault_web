## Setup

### 1. Install Dependencies
```bash
cd medivault-frontend
npm install
```

### 2. Configure Tailwind
```bash
# If tailwind.config.js doesn't exist:
npx tailwindcss init
```

Add to `tailwind.config.js`:
```js
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  theme: { extend: {} },
  plugins: [],
}
```

Add to `src/styles.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### 3. Run Angular Dev Server
```bash
ng serve
# → http://localhost:4200
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/reports/upload` | Upload PDF/image → AI analysis → save |
| `GET`  | `/api/reports` | List all records (newest first) |
| `GET`  | `/api/reports/{id}` | Full detail with all markers |
| `DELETE` | `/api/reports/{id}` | Delete a record |

### Upload Request
```
Content-Type: multipart/form-data
Body: file = <PDF or image>
```

### Upload Response
```json
{
  "success": true,
  "message": "Report analysed and saved successfully.",
  "record": {
    "id": 42,
    "patientName": "Arjun Sharma",
    "reportDate": "2025-11-15",
    "reportType": "Complete Blood Count",
    "originalFilename": "CBC_Report.pdf",
    "createdAt": "2026-05-10T14:30:00",
    "markers": [
      {
        "id": 101,
        "markerName": "Hemoglobin",
        "value": "11.2",
        "unit": "g/dL",
        "refRange": "12.0 – 17.5",
        "status": "Abnormal",
        "note": "Slightly below normal; consider dietary iron evaluation."
      }
    ]
  }
}
```

---
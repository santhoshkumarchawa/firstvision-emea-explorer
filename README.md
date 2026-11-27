# FirstVision - EMEA | Visual API Workbench & Mainframe Explorer

An interactive web application to visually explore, understand, and simulate **Fiserv FirstVision - EMEA** (powered by **VisionPLUS®**).

## Features
- **Overview & VisionPLUS® Data Model**: Explains Customer (Name & Address), Account (Base Segment), Card (Embosser / PAN), and Plan Segments, plus interactive `currNod` minor-unit conversion and BasicISO `YYYYMMDD` validation rules.
- **21 Self-Servicing Journeys**: Interactive step-by-step API orchestrations across Customer (5), Account (10), and Card (6) journeys.
- **Tab-Wise Visual Banking Workbench**: Live interactive screens for Customer & Onboarding, Accounts & Plans, Cards & CBES Bitmap Controls, Transactions (`Transaction Inquiry v4`) & Payments, Loans/EPP/FPP, Loyalty & Offers, Statements & Collections, and Security/3DS/Fraud.
- **VisionPLUS® Mainframe & CICS Screen Impact**: Live 3270 green-screen preview and CRUD impact breakdown (`CREATE` / `UPDATE` / `DELETE` / `READ`) across all 349 APIs.
- **All 349 APIs Explorer & Simulator**: Searchable catalog with Required vs. Optional field inspection, HTTP `453` validation simulation, and client-side OpenAPI `.zip` hydration (`FirstVisionEMEA_prod_api_specs.zip`).

## Local Development
```bash
npm install
npm run dev
```

## Render Static Site Deployment
Includes [`render.yaml`](./render.yaml) configured for a Render Static Site (`npm install && npm run build`, publish `./dist`).

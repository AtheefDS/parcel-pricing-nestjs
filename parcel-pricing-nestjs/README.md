# Parcel Pricing System

Enter a parcel category, its weight in kilograms, and its packed dimensions in centimeters to get a delivery estimate in Sri Lankan rupees.

## Run locally

Use two terminals from the project root.

In the first terminal, run the NestJS API.

```powershell
cd backend
npm install
npm run start:dev
```

In the second terminal, run the React frontend.

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. To check that the API is running, open http://localhost:8080/api/parcels/test.

Set the backend port with `$env:PORT = '3000'` before starting NestJS if you need a different port. Copy `frontend/.env.example` to `frontend/.env`, update `VITE_API_URL` to match, and restart Vite.

## How the code works

1. [App.jsx](frontend/src/App.jsx) holds the form values and shows the estimate, loading state, or error. Browser inputs provide strings, so the submit handler converts the measurements to numbers before sending JSON.
2. [parcels.controller.ts](backend/src/parcels/parcels.controller.ts) handles the API routes. NestJS validates the request against [pricing-request.dto.ts](backend/src/parcels/dto/pricing-request.dto.ts) before the controller calculates a price. That keeps the validation rules consistent for every API caller.
3. [pricing.service.ts](backend/src/parcels/pricing.service.ts) applies the pricing rules. Keeping this logic in its own service lets the unit tests run the calculation without starting the server.
4. [validation.ts](backend/src/common/validation.ts) and [all-exceptions.filter.ts](backend/src/common/all-exceptions.filter.ts) turn validation failures and other errors into JSON the frontend can display.
5. React displays the returned total and each charge. [App.css](frontend/src/App.css) puts the form beside the estimate when there is room and stacks them on narrow screens.

## Pricing rules

- The base charge is Rs. 150 for Document, Rs. 250 for Normal, and Rs. 400 for Fragile.
- Volumetric weight is length × width × height ÷ 5,000. It accounts for the space a parcel takes up.
- Chargeable weight is the larger of the actual and volumetric weights, rounded up to the next whole kilogram when needed. Each chargeable kilogram costs Rs. 100.
- A parcel with any side longer than 50 cm gets one Rs. 250 surcharge.
- The total adds the base charge, weight charge, and any surcharge.

## API example

Send this JSON to `POST /api/parcels/calculate`.

```json
{ "category": "NORMAL", "weight": 2.5, "length": 70, "width": 30, "height": 20 }
```

The example parcel has a volumetric weight of 8.4 kg and is billed at 9 kg. Its total is Rs. 1,400.

```json
{
  "category": "NORMAL",
  "actualWeight": 2.5,
  "volumetricWeight": 8.4,
  "chargeableWeight": 9,
  "baseCharge": 250,
  "weightCharge": 900,
  "oversizedSurcharge": 250,
  "totalPrice": 1400
}
```

Invalid requests return HTTP 400 with field messages such as `{ "weight": "Weight must be greater than zero" }` or a general `error` message. Unexpected server errors return HTTP 500.

## What the setup files do

Standard JSON files use a format that does not support comments. Here is what the main settings mean.

| File | What it is for |
|---|---|
| `backend/package.json` | Lists the NestJS packages, the commands that start or build the API, and the Jest settings for unit tests. |
| `frontend/package.json` | Lists React and Vite, plus the commands that start, build, preview, and lint the frontend. |
| `package-lock.json` in each folder | Records the exact package versions npm resolved so another installation can use the same versions. npm manages these files. |
| `backend/nest-cli.json` | Tells NestJS to look in `src` and use `tsconfig.build.json` when it builds. The output folder is cleaned before each build so old files are cleared. |
| `backend/tsconfig.json` | Tells TypeScript how to check and compile the backend code. |
| `backend/tsconfig.build.json` | Reuses the backend TypeScript settings and skips tests and generated files during the build. |
| `backend/test/jest-e2e.json` | Tells Jest to run the API tests in Node and use `ts-jest` to read the TypeScript test files. |
| `frontend/.env.example` | Shows the API address the frontend expects. Copy it to `.env` to set a different address. |

## Checks

Run `npm test`, `npm run test:e2e`, and `npm run build` from `backend`. Run `npm run lint` and `npm run build` from `frontend`.

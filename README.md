# WildEdge

WildEdge is a conservation project that lets you compare DNA sequences of species and predict habitat suitability using a trained machine learning model. It has a FastAPI backend and a React frontend.

## What it does

- Compares two FASTA files and shows where the sequences match and where they differ
- Predicts habitat suitability from environmental data using a Random Forest model
- Shows featured species with their conservation status

## Tech used

- Backend: Python, FastAPI, scikit-learn, pandas
- Frontend: React, Vite
- Data: GBIF occurrence records and environmental data (CSV)

## Folder layout

```
WildEdge/
  backend/     FastAPI app, trained model, data scripts
  frontend/    React app
  data/
  docs/        methodology notes
```

## Running it locally

You need Python 3.12 or newer and Node.js.

Backend:

```
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

Frontend (in a second terminal):

```
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser. The backend must be running on port 8000 or the analysis tools will not work. API docs are at http://127.0.0.1:8000/docs.

## API

- `GET /api/health`
- `GET /api/dashboard`
- `POST /api/genome/compare`
- `POST /api/habitat/predict`

## Notes

The habitat model was saved with a newer scikit-learn version, so the backend needs Python 3.12 or higher. If the model fails to load, check your scikit-learn version against `requirements.txt`.

More details on the approach are in `docs/methodology.md`.

## Author
Udaybhan Thakur
Rakesh Doli
Harsh Girhe

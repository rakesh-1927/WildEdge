# WildEdge Starter Project

A beginner-friendly starter for the WildEdge conservation research platform.

## Requirements
- Node.js (LTS) and npm
- Python 3.10+ recommended
- VS Code

## Open in VS Code
1. Extract this folder.
2. VS Code → File → Open Folder → select `WildEdge`.

## Run the frontend
Open a terminal in VS Code:
```powershell
cd frontend
npm install
npm run dev
```
Open the local URL printed by Vite (usually http://localhost:5173).

## Run the backend (second terminal)
```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
uvicorn main:app --reload
```
If PowerShell blocks activation, use `.venv\Scripts\python.exe -m pip install -r requirements.txt` and `.venv\Scripts\python.exe -m uvicorn main:app --reload`.
Backend docs: http://127.0.0.1:8000/docs

## Important scientific note
The dashboard contains clearly labelled sample/interface data. It does not claim to contain verified species measurements. Genome comparison and population modelling are starter modules; replace sample data with validated datasets and documented methods before presenting scientific conclusions. The safety page is an evidence/benchmark review interface, not a gene-editing guide designer.

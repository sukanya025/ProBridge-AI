# ProBridge AI — starter codebase

A real React + FastAPI implementation of the ProBridge AI prototype, wired to call
the Gemini API for case understanding (with a rule-based fallback if no API key is set).

```
probridge/
  backend/     FastAPI service — /api/analyze calls Gemini and returns a structured case plan
  frontend/    React + Vite app — intake form, results panel
```

## 1. Backend setup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```

Open `.env` and paste your Gemini API key (get one free at
https://aistudio.google.com/apikey):

```
GEMINI_API_KEY=your_key_here
```

Run the API:

```bash
uvicorn main:app --reload --port 8000
```

Visit `http://localhost:8000/api/health` — it should report
`"gemini_configured": true` once your key is set. Without a key, the API still
works, just using the rule-based fallback instead of real Gemini reasoning.

## 2. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:5173`. The intake form posts to the backend's
`/api/analyze` endpoint and renders whatever case plan comes back.

If your backend runs on a different host/port, set `VITE_API_BASE` in a
`frontend/.env` file, e.g.:

```
VITE_API_BASE=http://localhost:8000
```

## 3. How the Gemini call works

`backend/services/gemini_service.py` sends the user's text (and any attached
files, e.g. a scanned Aadhaar or rental agreement) to Gemini with a system
instruction that asks for one structured JSON object back: intents, a case
summary, a step-by-step roadmap, a document checklist, suggested
professionals, pre-appointment questions, and a six-stage timeline. That JSON
is validated against the `CasePlan` Pydantic model in `backend/models.py`
before being returned to the frontend, so the UI never has to guess at the
shape of the response.

If the Gemini call fails (no key, network issue, malformed response), the
service falls back to simple keyword-matching rules so the app keeps working
end-to-end — useful for demos or offline development.

## 4. What's deliberately left as a next step

This is a working starter, not a production system. Natural next additions:

- **Auth**: wire Firebase Authentication so each case is tied to a real user.
- **Persistence**: save `CasePlan` results to Firestore/PostgreSQL instead of
  recomputing per request, and add a "my cases" view.
- **Document OCR**: for scanned images/PDFs, consider running OCR before
  sending to Gemini Vision for better accuracy on poor-quality scans.
- **Real professional directory**: replace the illustrative `professionals`
  list with a real lookup (e.g. Google Maps Places API) filtered by the
  suggested `role`.
- **Voice input**: integrate Gemini Live for the "speak your situation"
  flow described in the original spec.
- **Multilingual UI chrome**: the backend already accepts a `language` field
  and asks Gemini to respond in it; the frontend's static labels (buttons,
  headers) still need translation strings per language.

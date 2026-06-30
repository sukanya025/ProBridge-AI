"""
Wraps calls to the Gemini API for case analysis.

Why a fallback exists: this lets the app run (with degraded, rule-based
output) even if GEMINI_API_KEY isn't configured yet, which is useful while
wiring up the rest of the stack or running in environments without network
access to Google's API.
"""
import json
import os
import re
import uuid
from typing import List

from models import AnalyzeRequest, CasePlan, RoadmapStep, Professional, TimelineStage

GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")

SYSTEM_INSTRUCTION = """You are the reasoning engine behind ProBridge AI, a service that helps
ordinary people (including first-time users of legal, financial, healthcare or government
services) figure out which professional to consult, what documents they need, and what steps
to take -- before they ever talk to a professional.

Given a user's free-text description of their situation (and optionally attached documents),
you must respond with ONLY a single JSON object (no markdown fences, no commentary) matching
exactly this shape:

{
  "intents": [string, ...],                // short tags, e.g. "Property mutation"
  "summary": string,                        // 2-3 sentence case summary, written for a professional
  "steps": [
    {"title": string, "handled_by": string, "duration": string, "cost": string}, ...
  ],
  "documents": [string, ...],               // documents the user will need to gather
  "professionals": [
    {"name": string, "role": string, "eta": string}, ...   // plausible role/title, not a real person
  ],
  "questions": [string, ...],               // clarifying questions worth asking before the appointment
  "timeline": [
    {"label": string, "status": "done"|"current"|"upcoming"}, ...
    // always include these six stages in order:
    // Documents Uploaded, Verification, Appointment Scheduled, Application Submitted, Pending Approval, Completed
  ]
}

Rules:
- Use plain, non-legal language a first-time user can understand.
- Be specific to what the user wrote; don't give generic boilerplate advice.
- "professionals" should use generic role-based names (e.g. "Property Lawyer") not a fabricated
  real person's identity, since these are illustrative suggestions, not real directory listings.
- If the user's message is vague, set "intents" to ["Clarification needed"] and use "questions"
  to ask what's missing, while still returning a complete, validly-shaped JSON object.
- Respond in the language requested by the caller's "language" field when reasonably possible,
  but keep JSON keys in English.
"""


def _extract_json(raw_text: str) -> dict:
    """Gemini sometimes wraps JSON in ```json fences despite instructions; strip them."""
    cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw_text.strip(), flags=re.MULTILINE)
    return json.loads(cleaned)


def _build_case_plan(payload: dict, source: str) -> CasePlan:
    return CasePlan(
        case_id=f"PB-{uuid.uuid4().hex[:6].upper()}",
        intents=payload.get("intents", []),
        summary=payload.get("summary", ""),
        steps=[RoadmapStep(**s) for s in payload.get("steps", [])],
        documents=payload.get("documents", []),
        professionals=[Professional(**p) for p in payload.get("professionals", [])],
        questions=payload.get("questions", []),
        timeline=[TimelineStage(**t) for t in payload.get("timeline", [])],
        source=source,
    )


async def analyze_with_gemini(request: AnalyzeRequest) -> CasePlan:
    if not GEMINI_API_KEY:
        return _fallback_plan(request)

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=GEMINI_API_KEY)

        parts: List[types.Part] = [types.Part.from_text(
            text=f"Language: {request.language}\nUser situation:\n{request.text}"
        )]
        for f in request.files:
            if f.data_base64:
                import base64
                parts.append(types.Part.from_bytes(
                    data=base64.b64decode(f.data_base64),
                    mime_type=f.mime_type,
                ))

        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=[types.Content(role="user", parts=parts)],
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
                response_mime_type="application/json",
                temperature=0.4,
            ),
        )
        payload = _extract_json(response.text)
        return _build_case_plan(payload, source="gemini")

    except Exception as exc:  # noqa: BLE001 - we want any failure to degrade gracefully
        print(f"[gemini_service] Falling back to rule-based plan due to error: {exc}")
        return _fallback_plan(request)


# ---------------------------------------------------------------------------
# Rule-based fallback (mirrors the logic from the original frontend prototype)
# ---------------------------------------------------------------------------
_RULES = [
    {
        "match": lambda t: bool(re.search(r"pass(ed)? away|died|death|inherit|nominee|father", t, re.I))
        and bool(re.search(r"land|property|pension|bank", t, re.I)),
        "intents": ["Property mutation", "Bank account transfer", "Pension application"],
        "summary": "Client lost a parent and needs to formalize inheritance: transfer ancestral "
                   "land, update bank records, and secure survivor pension.",
        "steps": [
            {"title": "Collect identity & death documents", "handled_by": "You", "duration": "1-2 days", "cost": "Free-Rs.200"},
            {"title": "Visit Sub-Registrar Office", "handled_by": "You + Lawyer", "duration": "1 day to file", "cost": "Rs.500-2,000"},
            {"title": "Complete property mutation", "handled_by": "Land Records Advocate", "duration": "2-4 weeks", "cost": "Rs.1,500-5,000"},
            {"title": "Update bank nominee & accounts", "handled_by": "Bank Relationship Officer", "duration": "3-5 days", "cost": "Usually free"},
            {"title": "Apply for survivor pension", "handled_by": "Pension Office", "duration": "2-6 weeks", "cost": "Free"},
        ],
        "documents": ["Death certificate", "Aadhaar (all family members)", "Original property deed",
                      "Legal heir certificate", "Existing bank passbooks"],
        "professionals": [
            {"name": "Property Lawyer", "role": "Land documentation", "eta": "2-4 weeks"},
            {"name": "Bank Relationship Officer", "role": "Account transfer", "eta": "3-5 days"},
            {"name": "Pension Facilitation Office", "role": "Survivor pension", "eta": "2-6 weeks"},
        ],
        "questions": ["Is the property jointly owned or solely in the deceased's name?",
                      "Are there other legal heirs who need to consent?"],
    },
    {
        "match": lambda t: bool(re.search(r"bakery|startup|business|shop|store|gst", t, re.I)),
        "intents": ["Business registration", "GST registration", "Local trade license"],
        "summary": "Client is formalizing a small business and needs entity registration, GST, "
                   "and licensing before operating fully.",
        "steps": [
            {"title": "Register business entity", "handled_by": "Company Secretary", "duration": "1-2 weeks", "cost": "Rs.2,000-6,000"},
            {"title": "Apply for GST registration", "handled_by": "Chartered Accountant", "duration": "3-7 days", "cost": "Free-Rs.1,500"},
            {"title": "Obtain local trade license", "handled_by": "Municipal Office", "duration": "2-3 weeks", "cost": "Rs.1,000-3,000"},
        ],
        "documents": ["PAN card", "Aadhaar", "Address proof of premises", "Passport photographs"],
        "professionals": [
            {"name": "Company Secretary", "role": "Business registration", "eta": "1-2 weeks"},
            {"name": "Chartered Accountant", "role": "GST registration", "eta": "3-7 days"},
        ],
        "questions": ["Sole proprietorship or partnership?", "Owned or rented premises?"],
    },
]

_FALLBACK_TIMELINE = ["Documents Uploaded", "Verification", "Appointment Scheduled",
                       "Application Submitted", "Pending Approval", "Completed"]


def _fallback_plan(request: AnalyzeRequest) -> CasePlan:
    rule = next((r for r in _RULES if r["match"](request.text)), None)
    if rule is None:
        rule = {
            "intents": ["Clarification needed"],
            "summary": "The description needs more detail before a precise routing can be made.",
            "steps": [{"title": "Clarify the core problem", "handled_by": "You", "duration": "A few minutes", "cost": "Free"}],
            "documents": ["Government-issued ID"],
            "professionals": [{"name": "Citizen Service Desk", "role": "General routing", "eta": "Same day"}],
            "questions": ["Could you share more detail about the issue?"],
        }

    timeline = [
        TimelineStage(label=stage, status=("done" if i == 0 else "current" if i == 1 else "upcoming"))
        for i, stage in enumerate(_FALLBACK_TIMELINE)
    ]

    return CasePlan(
        case_id=f"PB-{uuid.uuid4().hex[:6].upper()}",
        intents=rule["intents"],
        summary=rule["summary"],
        steps=[RoadmapStep(**s) for s in rule["steps"]],
        documents=rule["documents"],
        professionals=[Professional(**p) for p in rule["professionals"]],
        questions=rule["questions"],
        timeline=timeline,
        source="fallback",
    )

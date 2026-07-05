from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from mail_fetcher import fetch_emails
from scanner.verdict_engine import scan_email
from preview.sanitizer import sanitize_html
from preview.extractor import extract_text
from preview.highlighter import highlight_text
import json

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5179", "http://localhost:5174", "http://localhost:5175"],
    allow_methods=["*"],
    allow_headers=["*"],
)

quarantine = {}

def unicode_response(data):
    return JSONResponse(
        content=json.loads(json.dumps(data, ensure_ascii=False))
    )

@app.get("/emails")
def get_emails(limit: int = Query(default=20, ge=1, le=100)):
    try:
        emails = fetch_emails(limit=limit)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    result = []
    for em in emails:
        scan_result = scan_email(em)
        em["scan"] = scan_result

        if scan_result["verdict"] == "blocked":
            quarantine[em["id"]] = em
        else:
            result.append(em)

    return unicode_response({
        "emails": result,
        "quarantine_count": len(quarantine)
    })

@app.get("/emails/{email_id}")
def get_email(email_id: str):
    try:
        emails = fetch_emails(limit=50)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    for em in emails:
        if em["id"] == email_id:
            safe_html = sanitize_html(em.get("body_html", ""))
            extracted_text = extract_text(safe_html)
            highlighted = highlight_text(extracted_text.lower())

            return unicode_response({
                **em,
                "safe_html": safe_html,
                "preview_text": extracted_text,
                "highlighted_text": highlighted
            })

    raise HTTPException(status_code=404, detail="Email not found")

@app.get("/quarantine")
def get_quarantine():
    return unicode_response({"emails": list(quarantine.values())})
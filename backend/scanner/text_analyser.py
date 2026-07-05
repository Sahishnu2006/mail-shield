import re

PHISHING_KEYWORDS = [
    "urgent", "verify your account", "bank", 
    "password", "click here", "limited time"
]

def analyze_text(email):
    text = (email.get("body_text") or "").lower()
    found = []

    for word in PHISHING_KEYWORDS:
        if word in text:
            found.append(word)

    return {
        "matches": found,
        "score": len(found)
    }
PHISH_WORDS = [
    "urgent", "verify", "password", "bank", "click", "limited"
]

def highlight_text(text):
    if not text:
        return ""

    highlighted = text

    for word in PHISH_WORDS:
        highlighted = highlighted.replace(
            word,
            f"[⚠️ {word.upper()}]"
        )

    return highlighted
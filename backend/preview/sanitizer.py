import bleach

ALLOWED_TAGS = [
    "p", "b", "i", "u", "br", "ul", "ol", "li", "span"
]

ALLOWED_ATTRS = {
    "span": ["style"]
}

def sanitize_html(html):
    if not html:
        return ""

    clean = bleach.clean(
        html,
        tags=ALLOWED_TAGS,
        attributes=ALLOWED_ATTRS,
        strip=True
    )

    # 🚫 Remove all links completely (important for safety)
    clean = clean.replace("<a", "<span").replace("</a>", "</span>")

    return clean
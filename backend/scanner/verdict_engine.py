from scanner.link_scanner import scan_links
from scanner.attachment_scanner import scan_attachments
from scanner.text_analyser import analyze_text

def scan_email(email):
    link_results = scan_links(email)
    attachment_results = scan_attachments(email)
    text_results = analyze_text(email)

    score = text_results["score"] + len(attachment_results)

    if score > 2:
        verdict = "blocked"
    else:
        verdict = "safe"

    return {
        "verdict": verdict,
        "score": score,
        "links": link_results,
        "attachments": attachment_results,
        "text": text_results
    }
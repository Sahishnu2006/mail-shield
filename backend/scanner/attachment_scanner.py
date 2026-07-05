def scan_attachments(email):
    suspicious = []

    for att in email.get("attachments", []):
        filename = att.get("filename", "").lower()

        if filename.endswith((".exe", ".bat", ".js")):
            suspicious.append({
                "file": filename,
                "reason": "executable file"
            })

    return suspicious
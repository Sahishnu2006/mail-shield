import imaplib
import email
from email.header import decode_header
from email.utils import parsedate_to_datetime
import os
from dotenv import load_dotenv

load_dotenv()

def get_imap_connection():
    mail = imaplib.IMAP4_SSL(os.getenv("EMAIL_HOST"), int(os.getenv("EMAIL_PORT")))
    mail.login(os.getenv("EMAIL_USER"), os.getenv("EMAIL_PASS"))
    return mail

def decode_mime_words(s):
    if not s:
        return ""
    decoded = decode_header(s)
    parts = []
    for part, enc in decoded:
        if isinstance(part, bytes):
            parts.append(part.decode(enc or "utf-8", errors="replace"))
        else:
            parts.append(str(part))
    return " ".join(parts)

def safe_str(value):
    if value is None:
        return ""
    if isinstance(value, bytes):
        return value.decode("utf-8", errors="replace")
    return str(value)

def fetch_emails(limit=20):
    mail = get_imap_connection()
    mail.select("INBOX")

    # Search ALL emails, sort by most recent
    _, message_ids = mail.search(None, "ALL")
    ids = message_ids[0].split()

    # Take the LAST `limit` IDs (most recent in IMAP)
    ids = ids[-limit:]

    # Reverse so newest is first
    ids = list(reversed(ids))

    emails = []
    for eid in ids:
        try:
            _, msg_data = mail.fetch(eid, "(RFC822)")
            raw = msg_data[0][1]
            msg = email.message_from_bytes(raw)

            subject = safe_str(decode_mime_words(msg.get("Subject", "(no subject)")))
            sender  = safe_str(decode_mime_words(msg.get("From", "")))
            date    = safe_str(msg.get("Date", ""))

            body_text = ""
            body_html = ""
            attachments = []

            if msg.is_multipart():
                for part in msg.walk():
                    ctype = part.get_content_type()
                    disp  = safe_str(part.get("Content-Disposition", ""))
                    if "attachment" in disp:
                        attachments.append({
                            "filename": safe_str(part.get_filename()),
                            "type": safe_str(ctype),
                            "size": len(part.get_payload(decode=True) or b"")
                        })
                    elif ctype == "text/plain" and not body_text:
                        payload = part.get_payload(decode=True)
                        if payload:
                            body_text = payload.decode("utf-8", errors="replace")
                    elif ctype == "text/html" and not body_html:
                        payload = part.get_payload(decode=True)
                        if payload:
                            body_html = payload.decode("utf-8", errors="replace")
            else:
                payload = msg.get_payload(decode=True)
                if payload:
                    body_text = payload.decode("utf-8", errors="replace")

            emails.append({
                "id": safe_str(eid),
                "subject": subject,
                "sender": sender,
                "date": date,
                "body_text": body_text,
                "body_html": body_html,
                "attachments": attachments,
            })

        except Exception as e:
            print(f"Skipping email {eid}: {e}")
            continue

    mail.logout()
    return emails
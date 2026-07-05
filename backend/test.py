from dotenv import load_dotenv
load_dotenv()
from mail_fetcher import fetch_emails
from scanner.verdict_engine import scan_email

emails = fetch_emails(5)
for em in emails:
    result = scan_email(em)
    print("ID:", em['id'])
    print("Subject:", em['subject'])
    print("Verdict:", result['verdict'])
    print("Score:", result['score'])
    print("Matches:", result['text']['matches'])
    print("---")
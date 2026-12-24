# MailShield

MailShield is a local-development email security dashboard. It connects to an IMAP mailbox, checks message text, URLs, and attachment filenames with lightweight rules, and separates messages classified as blocked into a quarantine view.

> **Important:** MailShield is a prototype, not a production email-security gateway. It does not execute or detonate attachments in a malware sandbox, and its login and Google sign-in screens are mock flows. Do not rely on its verdicts to protect a real mailbox.

## UI flow

1. **Sign in or sign up.** The current UI accepts any entered credentials; Google sign-in is also simulated. No account is created or authenticated by a server.
2. **Review the inbox.** The sidebar switches between Inbox and Quarantine. The message list shows sender, subject, a text preview, a threat badge, and an attachment count. Search filters by subject and sender.
3. **Inspect a message.** Select a message to open the analysis panel and attachment list. The analysis panel displays the rule-based risk summary, matched keywords, sender details, and extracted URLs.
4. **Review quarantine.** Messages classified as `blocked` are omitted from the inbox response and exposed in the Quarantine view. The current backend keeps this quarantine in process memory, so it is cleared when the backend restarts.

The message preview labeled “Pixel Screenshot” is currently a generated UI illustration; it is not a screenshot or rendered copy of the actual email. The Opened and Flagged folders, toolbar actions, and cache-clearing control are UI placeholders rather than persisted mailbox operations.

## Implementation and backend concepts

### Frontend

- React 18 and Vite application in `mail-shield/`.
- `App.jsx` switches between mock authentication pages and the three-pane mailbox interface.
- `MailList` requests email data from the local FastAPI service; `MailView`, `AnalysisPanel`, and `AttachmentMenu` present the selected message and scan metadata.
- UI authentication state is held only in React memory.

### Backend

- FastAPI service in `backend/main.py`; mailbox access is implemented with Python's standard-library IMAP client in `backend/mail_fetcher.py`.
- `GET /emails?limit=20` fetches recent messages, runs the scanners, returns non-blocked results, and stores blocked messages in the in-memory quarantine.
- `GET /emails/{email_id}` returns a sanitized message body and extracted preview text. HTML is cleaned with Bleach before extraction; the current frontend does not request this endpoint.
- `GET /quarantine` returns the process-local quarantine list.
- `scanner/text_analyser.py` looks for a short fixed list of phishing-related keywords. `scanner/link_scanner.py` extracts URLs from plain-text message bodies and, when configured, submits them to VirusTotal. `scanner/attachment_scanner.py` flags selected executable filename extensions; it does not inspect attachment contents.
- `scanner/verdict_engine.py` combines keyword matches and suspicious attachment counts. A score greater than 2 produces a `blocked` verdict; otherwise the message is `safe`. URL scan results are displayed but do not currently contribute to that verdict.

The scanner is heuristic and intentionally simple. A `safe` verdict is not a guarantee, and the UI's risk gauge is a presentation mapping rather than a calibrated probability or AI-generated assessment.

## Sandbox-first local setup

> **Read this before connecting an account.** The project has no configured Docker/container sandbox, no malware detonation engine, and no isolation boundary around the backend. A Python virtual environment only isolates Python packages; it does **not** isolate network access, mailbox contents, or malicious files. MailShield does not execute attachments, but it does connect to the configured mailbox and may send extracted URLs to VirusTotal.

For safe evaluation:

- Use a **dedicated disposable test mailbox** populated only with synthetic or non-sensitive messages. Do not connect a personal, production, or shared mailbox.
- Run the app in a disposable VM or a separately isolated development environment if you need containment. Restrict its network access to only the test IMAP server and any service you intentionally use. A local `venv` alone is not a security sandbox.
- Leave `VT_API_KEY` unset unless you have reviewed VirusTotal's terms and are comfortable disclosing submitted URLs to that service. Without the key, links are marked `no_api_key`; they are not checked.
- Never open links or run attachments from messages being analyzed. This application does not safely detonate or prove that files are harmless.
- Keep credentials in the ignored `backend/.env` file. Do not commit credentials or real mailbox data.

### Backend

Requires Python 3.9+ (uses built-in `list[...]` annotations).

```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # Windows PowerShell: .venv\Scripts\Activate.ps1
python -m pip install fastapi "uvicorn[standard]" python-dotenv bleach beautifulsoup4 requests
```

Create `backend/.env` for the **test mailbox**:

```dotenv
EMAIL_HOST=imap.example.test
EMAIL_PORT=993
EMAIL_USER=mailshield-test@example.test
EMAIL_PASS=replace-with-test-mailbox-password

# Optional. URL submissions go to VirusTotal when configured.
# VT_API_KEY=replace-with-your-virustotal-api-key
```

Start the API from the `backend/` directory:

```bash
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

The API is available at `http://127.0.0.1:8000`. Keep it bound to loopback for local development; do not expose this unauthenticated service to a public network.

### Frontend

In a second terminal:

```bash
cd mail-shield
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). The frontend calls the API at `http://127.0.0.1:8000`; the backend CORS allowlist currently includes local Vite ports 5173–5175 and 5179.

## Configuration and limitations

| Setting | Purpose |
| --- | --- |
| `EMAIL_HOST` | IMAP server hostname |
| `EMAIL_PORT` | IMAP TLS port, normally `993` |
| `EMAIL_USER` | Dedicated mailbox username |
| `EMAIL_PASS` | Dedicated mailbox password |
| `VT_API_KEY` | Optional VirusTotal API key for URL submission |

Mailbox data is fetched on request rather than stored in a database. Quarantine is in-memory and process-local; there is no persistence, user isolation, or authentication on the API. Configure a real authentication/authorization layer, durable storage, robust scanning, and proper network/file isolation before considering any production use.

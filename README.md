# MailShield

MailShield is a prototype email-security dashboard. It fetches messages from an
IMAP inbox, applies lightweight content and attachment checks, and separates
messages that meet its block threshold into a quarantine view.

## What it does

- Shows an inbox, quarantine, message search, threat indicators, and an analysis
  panel.
- Checks message text for a small set of phishing phrases, flags executable
  attachment extensions (`.exe`, `.bat`, `.js`), and can submit extracted
  `http(s)` URLs to VirusTotal when an API key is configured.
- Shows the scan score, matched phrases, extracted links, and attachment
  metadata.
- Provides a sanitized-content endpoint for email detail and a generated SVG
  email illustration in the current UI.

These are prototype checks, not a complete malware or phishing detection
service. A “safe” verdict only means the current rules did not cross the
prototype's block threshold.

## UI flow

1. The login and signup screens collect user input, then enter the dashboard.
   Authentication is currently simulated in browser state: any non-empty login
   credentials are accepted, and the Google buttons are placeholders.
2. The dashboard renders the sidebar, message list, and message detail view.
   The inbox list requests `GET /emails?limit=20`; quarantine requests
   `GET /quarantine`. Search filters the messages already loaded in the browser.
3. Selecting **Analyse** opens the selected message's analysis and attachments
   panels. The panels display the scan metadata returned with inbox messages.
4. The preview is a generated SVG illustration based on message metadata. It
   does not render the original email HTML. The current UI does not call
   `GET /emails/{email_id}`, the endpoint that returns sanitized HTML and
   extracted/highlighted text.

## Backend flow

1. `backend/main.py` exposes a FastAPI service on port `8000`. The frontend
   calls it directly at `http://127.0.0.1:8000`.
2. `mail_fetcher.py` connects to the configured IMAP server over TLS, reads the
   latest messages from `INBOX`, and extracts headers, text/HTML bodies, and
   attachment names, MIME types, and sizes.
3. `scanner/verdict_engine.py` combines text phrase matches and suspicious
   attachment extensions into a score. A score greater than `2` is marked
   `blocked`; the `/emails` route stores blocked messages in an in-memory
   quarantine dictionary and omits them from the inbox response.
4. URL checks are submitted to VirusTotal only when `VT_API_KEY` is set. The
   current integration reports submission status; it does not wait for or
   retrieve a VirusTotal verdict.
5. `GET /emails/{email_id}` sanitizes the HTML, extracts text, and produces a
   text-based highlight string. `GET /quarantine` returns the process-local
   quarantine contents.

## Safe preview boundary and sandbox rationale

Email is untrusted input: its HTML can contain deceptive links, tracking
content, or markup intended to exploit a renderer, and attachments may be
harmful. The safest default is not to execute or open that content just to
inspect it.

The current prototype applies that principle in two ways:

- The dashboard preview is generated locally as SVG from selected message
  fields; it does not load the message's original HTML or activate its links.
- The backend detail endpoint passes HTML through `bleach` with a small tag and
  attribute allowlist, strips other markup, and removes links before returning
  it. It then extracts text for inspection rather than executing it.

This boundary is intended to keep untrusted message content inert while still
letting a reviewer inspect its sender, subject, body text, links, and scan
signals. It is **not a full sandbox**: the project does not currently use a
container, virtual machine, isolated browser process, or attachment detonation
service. Sanitization is defense in depth, not a guarantee that arbitrary
content is harmless. In particular, the current sanitizer permits a `style`
attribute on `span`, and its endpoint is not yet wired into the UI. Do not use
this prototype as a production security boundary or open suspicious
attachments.

## Run locally

Requirements: Python 3.9+ and Node.js/npm.

1. Configure the IMAP mailbox for the backend in `backend/.env`:

   ```dotenv
   EMAIL_HOST=imap.example.com
   EMAIL_PORT=993
   EMAIL_USER=you@example.com
   EMAIL_PASS=your-mailbox-password
   VT_API_KEY=
   ```

   `VT_API_KEY` is optional. Use a dedicated test mailbox and keep `.env`
   credentials private; `.env` files are ignored by git.

2. In one terminal, install the Python packages and start the API:

   ```bash
   cd backend
   python -m pip install fastapi uvicorn python-dotenv requests bleach beautifulsoup4
   uvicorn main:app --reload --host 127.0.0.1 --port 8000
   ```

3. In another terminal, install the frontend packages and start Vite:

   ```bash
   cd mail-shield
   npm install
   npm run dev
   ```

   Open the local URL printed by Vite (by default, `http://localhost:5173`).

## API

| Method and path | Description |
| --- | --- |
| `GET /emails?limit=20` | Fetch and scan up to 100 recent inbox messages; blocked messages are excluded and placed in process-local quarantine. |
| `GET /emails/{email_id}` | Return one message with sanitized HTML, extracted text, and text-based highlighting. |
| `GET /quarantine` | Return messages quarantined since this backend process started. |

## Current limitations

- Login/signup and Google sign-in are UI-only simulations; there is no user
  database or session authentication.
- Quarantine is held in memory, is not persistent, and is shared by the
  backend process rather than scoped to a user.
- Threat detection is rule-based and limited to simple phrase and filename
  checks. URL submission is not a verdict, and attachment contents are not
  inspected.
- The dashboard's generated illustration and some controls are demonstrative;
  they do not provide a real email-client preview or mailbox actions.

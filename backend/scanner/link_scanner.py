import re
import requests
import os

VT_API_KEY = os.getenv("VT_API_KEY")

def extract_urls(text):
    return re.findall(r'https?://\S+', text or "")

def scan_url(url):
    if not VT_API_KEY:
        return {"url": url, "status": "no_api_key"}

    headers = {"x-apikey": VT_API_KEY}
    
    # Submit URL
    resp = requests.post(
        "https://www.virustotal.com/api/v3/urls",
        headers=headers,
        data={"url": url}
    )

    if resp.status_code != 200:
        return {"url": url, "status": "error"}

    return {"url": url, "status": "submitted"}

def scan_links(email):
    urls = extract_urls(email.get("body_text", ""))
    results = [scan_url(u) for u in urls]
    return results
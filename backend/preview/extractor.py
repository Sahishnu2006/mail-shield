from bs4 import BeautifulSoup

def extract_text(html):
    if not html:
        return ""

    soup = BeautifulSoup(html, "html.parser")
    return soup.get_text(separator="\n")
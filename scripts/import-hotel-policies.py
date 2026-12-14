"""Extract the hotel-supplied multilingual Word policies without rewriting them."""
import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

FILES = {
    "terms-of-service": "01_Terms_of_Service.docx",
    "cancellation-refund-policy": "02_Cancellation_Refund_Policy.docx",
    "privacy-policy": "03_Privacy_Policy.docx",
    "accommodation-payment-information": "05_Accommodation_Payment_Information.docx",
}
LANGUAGES = {"ENGLISH": "en", "РУССКИЙ": "ru", "ქართული": "ka"}
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"


def extract(path):
    with zipfile.ZipFile(path) as archive:
        root = ET.fromstring(archive.read("word/document.xml"))
    result = {}
    language = None
    for paragraph in root.iter(W + "p"):
        text = "".join(
            node.text or "" if node.tag == W + "t" else "\n"
            for node in paragraph.iter()
            if node.tag in (W + "t", W + "br", W + "cr")
        )
        for line in text.splitlines():
            line = line.strip()
            if not line:
                continue
            if line in LANGUAGES:
                language = LANGUAGES[line]
                result[language] = {"title": "", "paragraphs": []}
            elif language:
                if not result[language]["title"]:
                    result[language]["title"] = line
                elif re.search(r"\[(insert date|указать дату|მიუთითეთ თარიღი)\]", line):
                    # The hotel has not supplied an effective date; never invent it.
                    continue
                else:
                    result[language]["paragraphs"].append(line)
    if set(result) != {"en", "ru", "ka"}:
        raise ValueError(f"Missing language in {path}")
    return result


if __name__ == "__main__":
    source = Path(sys.argv[1])
    target = Path(__file__).resolve().parents[1] / "lib/hotel-policies.json"
    policies = {slug: extract(source / name) for slug, name in FILES.items()}
    target.write_text(json.dumps(policies, ensure_ascii=False, indent=2) + "\n")

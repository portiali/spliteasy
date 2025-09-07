from PIL import Image
from typing import List
import pytesseract
import io

def parse_receipt(image_bytes: bytes) -> str:
    image = Image.open(io.BytesIO(image_bytes))
    return pytesseract.image_to_string(image)
def extract_items_from_text(text: str) -> List[dict]:
    items = []
    lines = text.splitlines()
    for line in lines:
        parts = line.rsplit(' ', 1)
        if len(parts) == 2:
            name, price_str = parts
            try:
                price = float(price_str.replace('$', '').strip())
                items.append({"item_name": name.strip(), "item_price": price})
            except ValueError:
                continue
    return items
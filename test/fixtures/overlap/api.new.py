import json


def frond_summary(fronds):
    total = sum(f["height"] for f in fronds)
    count = len(fronds)
    if count == 0:
        return "no fronds"
    return f"{count} fronds, mean {total / count:.1f} cm"


class FernClient:
    def __init__(self, base_url):
        self.base_url = base_url
        self.retries = 3

    def fetch_fronds(self, plot):
        url = f"{self.base_url}/plots/{plot}/fronds"
        for attempt in range(self.retries):
            data = self._get(url)
            if data is not None:
                return data
            print(f"retry {attempt + 1} for {plot}")
        return []

    def _get(self, url):
        return None


def decode_frond(raw):
    data = json.loads(raw)
    name = data.get("name", "")
    height = float(data.get("height", 0))
    return {"name": name, "height": height}


def shortest(fronds):
    return min(fronds, key=lambda f: f["height"], default=None)

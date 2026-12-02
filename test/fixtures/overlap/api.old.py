import json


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
        return []

    def _get(self, url):
        return None


def parse_frond(raw):
    data = json.loads(raw)
    name = data.get("name", "")
    height = float(data.get("height", 0))
    return {"name": name, "height": height}


def frond_summary(fronds):
    total = sum(f["height"] for f in fronds)
    count = len(fronds)
    if count == 0:
        return "no fronds"
    return f"{count} fronds, mean {total / count:.1f} cm"


def tallest(fronds):
    best = None
    for f in fronds:
        if best is None or f["height"] > best["height"]:
            best = f
    return best

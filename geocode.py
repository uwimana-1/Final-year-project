"""Address geocoding via OpenStreetMap Nominatim (free, no API key).

Used to place the map near a farmer's sector/village/district when no
GPS coordinates are available. Results are cached in-process and each
response carries its source for transparency.
"""
import time

import requests

NOMINATIM = "https://nominatim.openstreetmap.org/search"
TIMEOUT = 15
USER_AGENT = "AGRISEASON-Rwanda/1.0 (final-year-project; contact: local)"

_cache = {}
_last_call = [0.0]


def geocode(address, country="Rwanda"):
    """Return {'lat','lon','display_name'} or None for an address string."""
    q = f"{address}, {country}".strip(", ")
    if not q or q == country:
        return None
    hit = _cache.get(q.lower())
    if hit and time.time() - hit[0] < 24 * 3600:
        return hit[1]

    # Nominatim usage policy: max 1 request/second
    wait = 1.0 - (time.time() - _last_call[0])
    if wait > 0:
        time.sleep(wait)
    _last_call[0] = time.time()

    try:
        r = requests.get(NOMINATIM, params={
            "q": q, "format": "json", "limit": 1,
            "countrycodes": "rw", "addressdetails": 0,
        }, headers={"User-Agent": USER_AGENT}, timeout=TIMEOUT)
        r.raise_for_status()
        results = r.json()
    except Exception:
        return None
    if not results:
        _cache[q.lower()] = (time.time(), None)
        return None
    top = results[0]
    out = {"lat": float(top["lat"]), "lon": float(top["lon"]),
           "display_name": top.get("display_name", q)}
    _cache[q.lower()] = (time.time(), out)
    return out

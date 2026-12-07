"""Weather service for AGRISEASON RWANDA.

Uses the Open-Meteo API (free, no API key required) for:
  - current conditions + 7-day forecast
  - ERA5 historical reanalysis (~5 days behind, used as "recent climate")

NASA POWER daily climatology is fetched lazily for long-term normals when
available; failures degrade gracefully so the UI can show partial data.

All responses carry provenance metadata (source, fetched_at, is_forecast
flags) so the UI can clearly distinguish forecasts from historical data.
"""
import time
from datetime import datetime, timedelta, timezone

import requests

OPEN_METEO = "https://api.open-meteo.com/v1/forecast"
ARCHIVE = "https://archive-api.open-meteo.com/v1/archive"
TIMEOUT = 15

# Simple in-process cache: {(kind, lat_rounded, lon_rounded): (timestamp, payload)}
_cache = {}
CACHE_TTL = {
    "forecast": 1800,      # 30 min
    "history": 6 * 3600,   # 6 h
    "climatology": 24 * 3600,
}


class WeatherUnavailable(Exception):
    pass


def _get(url, params):
    try:
        r = requests.get(url, params=params, timeout=TIMEOUT)
        r.raise_for_status()
        return r.json()
    except requests.RequestException as e:
        raise WeatherUnavailable(
            "Weather service is unreachable. Please check your internet "
            "connection and try again.") from e


def _cached(kind, lat, lon, fn):
    key = (kind, round(lat, 2), round(lon, 2))
    hit = _cache.get(key)
    if hit and time.time() - hit[0] < CACHE_TTL[kind]:
        return hit[1]
    data = fn()
    _cache[key] = (time.time(), data)
    return data


def _now_rwanda():
    return datetime.now(timezone(timedelta(hours=2)))


def get_weather(lat, lon):
    """Return current conditions + 7-day forecast with provenance."""
    def fetch():
        params = {
            "latitude": lat, "longitude": lon,
            "current": "temperature_2m,relative_humidity_2m,"
                       "apparent_temperature,precipitation,weather_code,"
                       "wind_speed_10m",
            "daily": "temperature_2m_max,temperature_2m_min,"
                     "precipitation_sum,precipitation_probability_max,"
                     "et0_fao_evapotranspiration",
            "timezone": "Africa/Kigali",
            "forecast_days": 7,
        }
        data = _get(OPEN_METEO, params)
        elevation = None
        try:
            elev = _get("https://api.open-meteo.com/v1/elevation",
                        {"latitude": lat, "longitude": lon})
            if elev.get("elevation"):
                elevation = elev["elevation"][0]
        except WeatherUnavailable:
            pass
        return {
            "source": "Open-Meteo (forecast model blend)",
            "fetched_at": _now_rwanda().isoformat(timespec="minutes"),
            "is_forecast": True,
            "location": {"lat": lat, "lon": lon, "elevation_m": elevation},
            "current": data.get("current", {}),
            "daily": data.get("daily", {}),
        }
    return _cached("forecast", lat, lon, fetch)


def get_recent_history(lat, lon, days=30):
    """Return recent observed (reanalysis) weather - NOT a forecast.

    Open-Meteo archive lags ~5 days; this is clearly labelled as historical.
    """
    end = (_now_rwanda() - timedelta(days=5)).date()
    start = end - timedelta(days=days)

    def fetch():
        params = {
            "latitude": lat, "longitude": lon,
            "start_date": start.isoformat(),
            "end_date": end.isoformat(),
            "daily": "temperature_2m_mean,temperature_2m_max,"
                     "temperature_2m_min,precipitation_sum,"
                     "et0_fao_evapotranspiration",
            "timezone": "Africa/Kigali",
        }
        data = _get(ARCHIVE, params)
        d = data.get("daily", {})
        rows = []
        for i, date in enumerate(d.get("time", [])):
            rows.append({
                "date": date,
                "tmean": _at(d["temperature_2m_mean"], i),
                "tmax": _at(d["temperature_2m_max"], i),
                "tmin": _at(d["temperature_2m_min"], i),
                "rain": _at(d["precipitation_sum"], i),
                "et0": _at(d.get("et0_fao_evapotranspiration"), i),
            })
        return {
            "source": "Open-Meteo ERA5 reanalysis (observed/reanalysis, "
                      "lags ~5 days - historical, not forecast)",
            "fetched_at": _now_rwanda().isoformat(timespec="minutes"),
            "is_forecast": False,
            "start": start.isoformat(), "end": end.isoformat(),
            "days": rows,
        }
    return _cached("history", lat, lon, fetch)


def _at(seq, i):
    return seq[i] if seq and i < len(seq) else None


def get_long_term_climatology(lat, lon):
    """Long-term monthly normals via NASA POWER (if reachable).

    Returns None when unavailable so callers can fall back to seasonal
    heuristics for Rwanda. Clearly labelled as climatology, not forecast.
    """
    def fetch():
        params = {
            "parameters": "PRECTOT,T2M,T2M_MAX,T2M_MIN",
            "community": "AG",
            "longitude": lon, "latitude": lat,
            "start": "20010101", "end": "20201231",
            "format": "JSON",
        }
        try:
            r = requests.get("https://power.larc.nasa.gov/api/temporal/climatology/point",
                             params=params, timeout=TIMEOUT)
            r.raise_for_status()
            payload = r.json()["properties"]["parameter"]
            monthly = {}
            for month in payload["PRECTOT"]:
                monthly[month] = {
                    "rain_mm": payload["PRECTOT"][month],
                    "tmean": payload["T2M"][month],
                    "tmax": payload["T2M_MAX"][month],
                    "tmin": payload["T2M_MIN"][month],
                }
            return {
                "source": "NASA POWER climatology 2001-2020 (long-term "
                          "monthly normals - climatology, not forecast)",
                "is_forecast": False,
                "monthly": monthly,
            }
        except Exception:
            return None
    return _cached("climatology", lat, lon, fetch)

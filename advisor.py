"""Agricultural season advisor and crop recommendation engine.

Combines:
  - live Open-Meteo forecast (next 7 days)         -> IS forecast
  - ERA5 recent reanalysis (last ~30 days)         -> IS historical/observed
  - NASA POWER monthly climatology 2001-2020       -> IS climatology (normals)
  - Rwanda bimodal rainfall seasonal model         -> ESTIMATED guidance

Every response clearly labels which parts are forecasts vs estimates so
farmers are never misled. Recommendations are advisory only.
"""
import json
import os
from datetime import datetime, timedelta, timezone

from weather import (get_weather, get_recent_history, get_long_term_climatology,
                     get_elevation, WeatherUnavailable)

DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")


def _load(name):
    with open(os.path.join(DATA_DIR, name), encoding="utf-8") as f:
        return json.load(f)


# Rwanda bimodal rainfall model (estimated seasonal guidance).
# Based on the well-known pattern: long rains Mar-May, short rains Oct-Dec,
# dry spells Jun-Sep and roughly Jan-Feb. Used ONLY when live climatology
# is unavailable; always labelled "estimated".
RWANDA_SEASON_MODEL = {
    # month: (season_name, typical daily rain mm, planting suitability 0-1)
    1:  ("Dry season (short dry spell)", 1.5, 0.25),
    2:  ("Dry-to-rains transition", 2.8, 0.55),
    3:  ("Long rainy season begins", 4.2, 0.85),
    4:  ("Long rainy season (peak)", 5.5, 0.95),
    5:  ("Long rainy season (late)", 4.0, 0.80),
    6:  ("Early dry season", 2.2, 0.45),
    7:  ("Dry season", 1.0, 0.20),
    8:  ("Dry season", 1.2, 0.20),
    9:  ("Short rains approach", 2.5, 0.55),
    10: ("Short rainy season begins", 4.0, 0.85),
    11: ("Short rainy season", 4.5, 0.90),
    12: ("Short rains / transition", 3.0, 0.60),
}

MONTH_NAMES = ["January", "February", "March", "April", "May", "June",
               "July", "August", "September", "October", "November",
               "December"]


def _rwanda_now():
    return datetime.now(timezone(timedelta(hours=2)))


def _summarize_history(hist):
    days = hist.get("days", [])
    if not days:
        return None
    rains = [d["rain"] for d in days if d.get("rain") is not None]
    tmeans = [d["tmean"] for d in days if d.get("tmean") is not None]
    wet = sum(1 for r in rains if r >= 1.0)
    return {
        "period_days": len(days),
        "avg_daily_rain_mm": round(sum(rains) / len(rains), 2) if rains else None,
        "total_rain_mm": round(sum(rains), 1) if rains else None,
        "rainy_days": wet,
        "avg_temp_c": round(sum(tmeans) / len(tmeans), 1) if tmeans else None,
    }


def _summarize_forecast(fore):
    daily = fore.get("daily", {})
    times = daily.get("time", [])
    rain = daily.get("precipitation_sum", [])
    tmax = daily.get("temperature_2m_max", [])
    tmin = daily.get("temperature_2m_min", [])
    prob = daily.get("precipitation_probability_max", [])
    rows = []
    for i, t in enumerate(times):
        rows.append({
            "date": t,
            "rain_mm": _at(rain, i),
            "tmax": _at(tmax, i),
            "tmin": _at(tmin, i),
            "rain_prob": _at(prob, i),
        })
    total_rain = sum(r for r in rain if r is not None)
    return {
        "period_days": len(rows),
        "forecast_rain_mm": round(total_rain, 1),
        "days": rows,
    }


def _at(seq, i):
    return seq[i] if seq and i < len(seq) else None


def _climatology_month(clim, month):
    if not clim:
        return None
    key = f"{month:02d}"
    return clim.get("monthly", {}).get(key)


def _season_phase(month, clim=None):
    """Return estimated season phase for the given month."""
    if clim:
        m = _climatology_month(clim, month)
        if m and m.get("rain_mm") is not None:
            r = m["rain_mm"]
            if r >= 100:
                phase = "Wet season"
            elif r >= 60:
                phase = "Moderate rains"
            elif r >= 30:
                phase = "Dry-to-wet transition"
            else:
                phase = "Dry season"
            return {"phase": phase, "basis": "climatology",
                    "normal_rain_mm": round(r, 1),
                    "normal_tmean": round(m.get("tmean", 0), 1)}
    name, daily_rain, suit = RWANDA_SEASON_MODEL[month]
    return {"phase": name, "basis": "estimated_model",
            "normal_rain_mm": round(daily_rain * 30.4, 1),
            "planting_suitability": suit}


def _drought_risk(hist_sum, fore_sum, clim_current):
    """Simple, explainable drought-risk heuristic.

    Combines recent observed rain, next-7-day forecast and the month's
    climatological normal. Returns level + human explanation.
    """
    factors = []
    score = 0  # 0 = low risk, higher = worse

    if hist_sum and hist_sum.get("avg_daily_rain_mm") is not None:
        avg = hist_sum["avg_daily_rain_mm"]
        if avg < 1.0:
            score += 2
            factors.append("Recent observed rainfall has been very low "
                           f"(avg {avg} mm/day over the last "
                           f"{hist_sum['period_days']} days).")
        elif avg < 2.5:
            score += 1
            factors.append("Recent rainfall is below typical needs for "
                           "most crops.")

    if fore_sum and fore_sum.get("forecast_rain_mm") is not None:
        if fore_sum["forecast_rain_mm"] < 10:
            score += 2
            factors.append(f"Forecast shows only "
                           f"{fore_sum['forecast_rain_mm']} mm rain in the "
                           "next 7 days.")
        elif fore_sum["forecast_rain_mm"] < 30:
            score += 1
            factors.append("Forecast rain in the next 7 days is modest.")

    if clim_current and clim_current.get("rain_mm") is not None:
        normal = clim_current["rain_mm"]
        if normal < 60:
            score += 1
            factors.append(f"This month is normally dry "
                           f"({normal} mm climatological normal).")

    if score >= 4:
        level = "high"
    elif score >= 2:
        level = "moderate"
    else:
        level = "low"
    return {"level": level, "score": score, "factors": factors}


def _planting_windows(month, crop=None):
    """Estimated planting windows around the bimodal rains."""
    # Rwanda: long-rains planting ~Feb-Mar; short-rains planting ~Aug-Sep.
    windows = [
        {"season": "Long rains (Mar-May)", "prepare": "Jan-Feb",
         "plant": "Feb-Mar", "harvest": "Jun-Jul"},
        {"season": "Short rains (Oct-Dec)", "prepare": "Aug-Sep",
         "plant": "Sep-Oct", "harvest": "Jan-Feb"},
    ]
    return windows


def season_advice(lat, lon):
    """Full seasonal advice payload for a location."""
    now = _rwanda_now()
    month = now.month
    out = {
        "generated_at": now.isoformat(timespec="minutes"),
        "location": {"lat": lat, "lon": lon},
        "disclaimer": ("Recommendations are advisory estimates based on "
                       "weather forecasts, recent observations and seasonal "
                       "climate patterns. They do not guarantee rainfall or "
                       "yields."),
    }

    errors = []
    fore = hist = clim = None
    try:
        fore = get_weather(lat, lon)
    except WeatherUnavailable as e:
        errors.append(str(e))
    try:
        hist = get_recent_history(lat, lon, days=30)
    except WeatherUnavailable as e:
        errors.append(str(e))
    try:
        clim = get_long_term_climatology(lat, lon)
    except Exception:
        clim = None

    hist_sum = _summarize_history(hist) if hist else None
    fore_sum = _summarize_forecast(fore) if fore else None
    clim_current = _climatology_month(clim, month) if clim else None

    phase = _season_phase(month, clim)
    risk = _drought_risk(hist_sum, fore_sum, clim_current)

    # Build alerts
    alerts = []
    if fore_sum:
        heavy = [d for d in fore_sum["days"]
                 if (d.get("rain_mm") or 0) >= 20]
        dry = [d for d in fore_sum["days"]
               if (d.get("rain_mm") or 0) < 1]
        for d in heavy:
            alerts.append({"type": "heavy_rain", "date": d["date"],
                           "message": f"Heavy rainfall expected "
                                      f"({d['rain_mm']} mm) - avoid field "
                                      "work and check drainage."})
        if len(dry) >= 5:
            alerts.append({"type": "dry_spell", "date": None,
                           "message": "Extended dry period forecast for "
                                      "most of the next 7 days."})
    if risk["level"] == "high":
        alerts.append({"type": "drought", "date": None,
                       "message": "High drought risk detected. Consider "
                                  "drought-tolerant crops and water-saving "
                                  "practices."})
    if phase.get("planting_suitability", 0) >= 0.8:
        alerts.append({"type": "planting", "date": None,
                       "message": "Current period is favourable for "
                                  "planting according to seasonal patterns."})

    out.update({
        "errors": errors,
        "current_phase": phase,
        "recent_observed": hist_sum,
        "forecast_7d": fore_sum,
        "drought_risk": risk,
        "alerts": alerts,
        "planting_windows": _planting_windows(month),
        "sources": {
            "forecast": fore.get("source") if fore else None,
            "history": hist.get("source") if hist else None,
            "climatology": clim.get("source") if clim else None,
            "season_model": "Estimated Rwanda bimodal rainfall model",
        },
        "fetched_at": {
            "forecast": fore.get("fetched_at") if fore else None,
            "history": hist.get("fetched_at") if hist else None,
        },
    })
    return out


# ---------------------------------------------------------------- crops

# Crop-specific guidance: irrigation demand, intercropping partners,
# market outlook and the months when planting is normally done in Rwanda.
CROP_NOTES = {
    "maize": {
        "irrigation": "Needed during flowering and grain-fill if rains fail",
        "intercrop": "Beans, soybeans, groundnuts",
        "market": "Stable demand - sold to traders and millers year-round",
        "plant_months": [2, 3, 9, 10],
    },
    "beans": {
        "irrigation": "Light - water stress at flowering causes flower drop",
        "intercrop": "Maize, sorghum, cassava",
        "market": "Very strong - daily demand in every market",
        "plant_months": [2, 3, 9, 10],
    },
    "irish_potato": {
        "irrigation": "High - needs steady moisture, wilts quickly in dry spells",
        "intercrop": "Beans, maize on ridges",
        "market": "High-value cash crop - good prices in urban markets",
        "plant_months": [2, 3, 8, 9],
    },
    "rice": {
        "irrigation": "Continuous standing water required - not rain-fed",
        "intercrop": "Fish in paddies; none in-field",
        "market": "Sold to millers and traders; needs irrigation scheme",
        "plant_months": [1, 2, 10, 11],
    },
    "wheat": {
        "irrigation": "Low - cool-season rain is usually enough",
        "intercrop": "Beans, field peas",
        "market": "Growing demand from bakeries; check local buyers first",
        "plant_months": [2, 3],
    },
    "cassava": {
        "irrigation": "None - among the most drought-tolerant crops",
        "intercrop": "Beans, groundnuts between rows",
        "market": "Staple - steady local demand, processing adds value",
        "plant_months": [3, 4, 10, 11],
    },
    "sweet_potato": {
        "irrigation": "Low - tolerates dry spells well",
        "intercrop": "Beans, maize",
        "market": "Staple plus vines as vegetable; local sales",
        "plant_months": [2, 3, 9, 10],
    },
    "tomato": {
        "irrigation": "Moderate-high - irregular watering causes blossom-end rot",
        "intercrop": "Onions, cabbage in separate beds",
        "market": "High-value but perishable - sell quickly",
        "plant_months": [2, 3, 8, 9],
    },
    "soybean": {
        "irrigation": "Light - drought at flowering reduces pod set",
        "intercrop": "Maize strips, cassava",
        "market": "Growing demand for feed and oil processors",
        "plant_months": [2, 3, 9, 10],
    },
    "sorghum": {
        "irrigation": "None - very drought-tolerant",
        "intercrop": "Groundnuts, beans",
        "market": "Local demand for flour, porridge and beer",
        "plant_months": [2, 3, 9, 10],
    },
    "finger_millet": {
        "irrigation": "None - thrives in dry areas",
        "intercrop": "Beans, cassava",
        "market": "Traditional staple - local and regional demand",
        "plant_months": [2, 3, 9, 10],
    },
    "banana": {
        "irrigation": "Moderate - mulch heavily to hold moisture",
        "intercrop": "Coffee, beans in early years",
        "market": "Year-round sales; 'imvugara' dessert bananas fetch good prices",
        "plant_months": [9, 10, 11],
    },
    "coffee": {
        "irrigation": "Low - rain-fed at 800-2000 m altitude",
        "intercrop": "Bananas as shade, beans",
        "market": "Export crop - contracts via cooperatives",
        "plant_months": [3, 4, 5],
    },
    "tea": {
        "irrigation": "Low - grown on misty high ridges",
        "intercrop": "None recommended once established",
        "market": "Sold through tea factories under contract",
        "plant_months": [3, 4, 5],
    },
    "onion": {
        "irrigation": "Moderate - steady moisture for bulb formation",
        "intercrop": "Cabbage, carrots in rotation",
        "market": "High-value - strong urban demand year-round",
        "plant_months": [2, 3, 8, 9],
    },
    "carrot": {
        "irrigation": "Moderate - dry soil causes woody, bitter roots",
        "intercrop": "Onions, cabbage in rotation",
        "market": "Good local demand; quick turnover",
        "plant_months": [2, 3, 8, 9],
    },
    "groundnut": {
        "irrigation": "Low - drought-tolerant legume",
        "intercrop": "Maize, sorghum, cassava",
        "market": "Local demand for seed, food and oil",
        "plant_months": [2, 3, 9, 10],
    },
}

CROP_MONTH_OFFSET = {
    # months before the rains when land prep should start (approx.)
    "maize": {"prep_months_before": 1, "growth_months": 4},
    "beans": {"prep_months_before": 1, "growth_months": 3},
    "irish_potato": {"prep_months_before": 1, "growth_months": 4},
    "rice": {"prep_months_before": 2, "growth_months": 5},
    "wheat": {"prep_months_before": 1, "growth_months": 4},
    "cassava": {"prep_months_before": 0, "growth_months": 12},
    "sweet_potato": {"prep_months_before": 0, "growth_months": 5},
    "tomato": {"prep_months_before": 1, "growth_months": 4},
    "soybean": {"prep_months_before": 1, "growth_months": 3},
    "sorghum": {"prep_months_before": 1, "growth_months": 4},
    "finger_millet": {"prep_months_before": 1, "growth_months": 4},
    "banana": {"prep_months_before": 0, "growth_months": 12},
    "coffee": {"prep_months_before": 1, "growth_months": 36},
    "tea": {"prep_months_before": 1, "growth_months": 48},
    "onion": {"prep_months_before": 1, "growth_months": 4},
    "carrot": {"prep_months_before": 1, "growth_months": 3},
    "groundnut": {"prep_months_before": 1, "growth_months": 4},
}


def crop_advice(crop_key, lat, lon, soil=""):
    crops = _load("crops.json")
    crop = next((c for c in crops["crops"] if c["key"] == crop_key), None)
    if not crop:
        return {"error": f"Unknown crop '{crop_key}'."}

    now = _rwanda_now()
    month = now.month
    clim = None
    try:
        clim = get_long_term_climatology(lat, lon)
    except Exception:
        pass
    clim_current = _climatology_month(clim, month) if clim else None
    phase = _season_phase(month, clim)

    req = crop["requirements"]
    score = 50
    reasons = []

    # Rainfall suitability
    normal_rain = (clim_current or {}).get("rain_mm")
    if normal_rain is not None:
        if req["rain_min_mm"] <= normal_rain <= req["rain_max_mm"]:
            score += 25
            reasons.append(f"Typical monthly rainfall ({normal_rain} mm) is "
                           "within this crop's needs.")
        elif normal_rain < req["rain_min_mm"]:
            score -= 20
            reasons.append("Rainfall is likely below this crop's minimum "
                           "needs - irrigation may be required.")
        else:
            score -= 10
            reasons.append("Rainfall may be excessive for this crop - "
                           "ensure drainage.")
    else:
        suit = phase.get("planting_suitability", 0.5)
        score += int(20 * suit)
        reasons.append("Rainfall assessed from estimated seasonal model "
                       "(climatology unavailable).")

    # Temperature suitability
    tmean = (clim_current or {}).get("tmean")
    if tmean is not None:
        if req["temp_min_c"] <= tmean <= req["temp_max_c"]:
            score += 20
            reasons.append(f"Average temperature ({tmean}°C) suits this crop.")
        else:
            score -= 15
            reasons.append("Temperature may be outside the ideal range for "
                           "this crop.")

    # Soil match (if provided)
    if soil and soil in crop.get("soils", []):
        score += 5
        reasons.append("Your soil type matches this crop's preference.")
    elif soil:
        reasons.append("Your selected soil type is not the crop's first "
                       "choice, but it can still be grown with care.")

    score = max(0, min(100, score))

    # Altitude suitability: compare site elevation to the crop's range
    altitude = crop.get("altitude_m", "")
    try:
        elev = get_elevation(lat, lon)
    except Exception:
        elev = None
    if elev is not None and altitude:
        rng = str(altitude).replace("<", "0-")
        parts = rng.split("-")
        try:
            amin, amax = float(parts[0]), float(parts[-1])
            if amin <= elev <= amax:
                score = min(100, score + 10)
                reasons.append(f"Your altitude ({elev:.0f} m) is inside this "
                               f"crop's preferred range ({altitude} m).")
            elif elev < amin:
                score = max(0, score - 10)
                reasons.append(f"Your site is lower ({elev:.0f} m) than this "
                               f"crop's preferred range ({altitude} m) - it may "
                               "struggle in the heat.")
            else:
                score = max(0, score - 10)
                reasons.append(f"Your site is higher ({elev:.0f} m) than this "
                               f"crop's preferred range ({altitude} m) - expect "
                               "cooler, wetter conditions.")
        except (ValueError, IndexError):
            pass

    # Crop-specific season fit: is now a normal planting month for this crop?
    notes = CROP_NOTES.get(crop_key, {})
    plant_months = notes.get("plant_months", [])
    season_fit = month in plant_months if plant_months else None
    if season_fit is True:
        score = min(100, score + 8)
        reasons.append(f"Now (month {month}) is within this crop's normal "
                       "planting period in Rwanda.")
    elif season_fit is False:
        score = max(0, score - 8)
        reasons.append("Now is outside this crop's usual planting months - "
                       "planting now is riskier.")

    if score >= 75:
        verdict = "Highly suitable now"
    elif score >= 55:
        verdict = "Suitable with care"
    elif score >= 35:
        verdict = "Possible but risky"
    else:
        verdict = "Not recommended now"

    # Planting calendar for this crop
    off = CROP_MONTH_OFFSET.get(crop_key, {})
    cal = build_crop_calendar(crop_key, now.month,
                              off.get("prep_months_before", 1),
                              off.get("growth_months", 4))

    return {
        "crop": crop["name"],
        "key": crop_key,
        "score": score,
        "verdict": verdict,
        "reasons": reasons,
        "requirements": req,
        "current_phase": phase,
        "planting_calendar": cal,
        "best_seasons": crop.get("best_seasons", []),
        "tips": crop.get("tips", []),
        "pests": crop.get("pests", ""),
        "fertilizer": crop.get("fertilizer", ""),
        "altitude_m": altitude,
        "elevation_m": elev,
        "notes": notes,
        "season_fit": season_fit,
        "disclaimer": ("This is an advisory recommendation based on "
                       "climatology and seasonal patterns, not a guarantee "
                       "of yield."),
        "sources": {
            "climatology": clim.get("source") if clim else None,
            "season_model": "Estimated Rwanda bimodal rainfall model",
        },
    }


def build_crop_calendar(crop_key, current_month, prep_before=1,
                        growth_months=4):
    """Build a generic 12-month activity calendar for a crop.

    Anchors on the next favourable planting window (Feb-Mar for long rains,
    Sep-Oct for short rains) relative to the current month.
    """
    # Candidate planting months
    candidates = [2, 3, 9, 10]  # Feb, Mar, Sep, Oct
    # pick next candidate >= current month, else wrap to next year Feb
    plant_month = next((m for m in candidates if m >= current_month),
                       candidates[0])
    wrap = plant_month < current_month

    def shift(m, delta):
        total = m - 1 + delta
        return (total % 12) + 1

    prep = shift(plant_month, -prep_before)
    harvest = shift(plant_month, growth_months)
    weed = shift(plant_month, max(1, growth_months // 2))
    fert = shift(plant_month, 1)

    return {
        "land_preparation": _month_label(prep),
        "planting": _month_label(plant_month) + (" (next year)" if wrap else ""),
        "fertilizer": _month_label(fert) + (" (next year)" if wrap and fert < plant_month else ""),
        "weeding": _month_label(weed) + (" (next year)" if wrap and weed < plant_month else ""),
        "harvest": _month_label(harvest) + (" (next year)" if wrap or harvest < plant_month else ""),
        "irrigation": "As needed - most critical in dry spells",
        "note": "Dates are estimates based on typical crop cycles; adjust "
                "to local conditions.",
    }


def _month_label(m):
    return MONTH_NAMES[m - 1]

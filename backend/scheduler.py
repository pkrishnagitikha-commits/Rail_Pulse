from typing import Dict, List, Tuple
import pandas as pd

from train_model import ALL_FEATURES

# Typical peak congestion profile across a 24-hour railway corridor
PEAK_MORNING_HOURS = {7, 8, 9}
PEAK_EVENING_HOURS = {17, 18, 19, 20}
OFF_PEAK_HOURS = {1, 2, 3, 4, 5, 11, 12, 13, 22, 23}


def classify_delay(delay_minutes: float) -> Tuple[str, str]:
    if delay_minutes < 10:
        return "On Time", "Low"
    if delay_minutes < 25:
        return "Slight Delay", "Medium"
    return "Delayed", "High"


def explain_factors(features: Dict) -> List[str]:
    factors: List[str] = []
    weather = features.get("weather")
    track = features.get("track_condition")
    congestion = int(features.get("congestion_level", 1))
    load_pct = int(features.get("passenger_load_pct", 0))
    halt = int(features.get("halt_minutes", 0))
    hour = int(features.get("departure_hour", 0))

    if weather in {"Fog", "Storm"}:
        factors.append(f"Severe weather ({weather}) reduces safe line speed and signal visibility.")
    elif weather == "Rain":
        factors.append("Wet track conditions (Rain) add braking margin delays.")

    if track == "Restricted":
        factors.append("Restricted track section imposes temporary speed limits.")
    elif track == "Maintenance":
        factors.append("Scheduled maintenance block increases crossing wait times.")

    if congestion >= 4:
        factors.append(f"High corridor congestion (level {congestion}/5).")
    if hour in PEAK_MORNING_HOURS or hour in PEAK_EVENING_HOURS:
        factors.append(f"Departure hour ({hour:02d}:00) falls in peak corridor traffic window.")
    if load_pct >= 90:
        factors.append(f"High passenger load ({load_pct}%) extends boarding dwell time.")
    if halt >= 30:
        factors.append(f"Long cumulative halts ({halt} min) raise cascading delay exposure.")

    if not factors:
        factors.append("Normal corridor operating conditions with low delay risk.")
    return factors


def shift_time_str(hhmm: str, shift_hours: int) -> str:
    try:
        h_str, m_str = hhmm.split(":")
        h = (int(h_str) + shift_hours) % 24
        return f"{h:02d}:{int(m_str):02d}"
    except Exception:
        return f"{(shift_hours) % 24:02d}:00"


def estimate_congestion_for_hour(base_congestion: int, target_hour: int) -> int:
    if target_hour in OFF_PEAK_HOURS:
        return max(1, base_congestion - 1)
    if target_hour in PEAK_MORNING_HOURS or target_hour in PEAK_EVENING_HOURS:
        return min(5, max(base_congestion, 3))
    return base_congestion


def predict_single(pipeline, features: Dict) -> float:
    row = pd.DataFrame([{col: features[col] for col in ALL_FEATURES}])
    pred = float(pipeline.predict(row)[0])
    return round(max(0.0, pred), 1)


def generate_schedule_suggestions(
    pipeline,
    base_features: Dict,
    current_departure: str,
    current_arrival: str,
    max_shift_hours: int = 3,
) -> dict:
    current_delay = predict_single(pipeline, base_features)
    current_status, _ = classify_delay(current_delay)
    base_hour = int(base_features["departure_hour"])
    base_halt = int(base_features["halt_minutes"])
    base_congestion = int(base_features["congestion_level"])

    candidates: List[dict] = []
    seen_shifts = set()

    for shift in range(-max_shift_hours, max_shift_hours + 1):
        if shift == 0 or shift in seen_shifts:
            continue
        seen_shifts.add(shift)

        target_hour = (base_hour + shift) % 24
        est_congestion = estimate_congestion_for_hour(base_congestion, target_hour)

        # Recommend modest halt trimming if delay is high and halts are long
        adjusted_halt = base_halt
        if current_delay >= 20 and base_halt >= 20:
            adjusted_halt = max(10, base_halt - 6)
        elif current_delay >= 12 and base_halt >= 15:
            adjusted_halt = max(8, base_halt - 3)

        alt_features = dict(base_features)
        alt_features["departure_hour"] = target_hour
        alt_features["congestion_level"] = est_congestion
        alt_features["halt_minutes"] = adjusted_halt

        alt_delay = predict_single(pipeline, alt_features)
        saved = round(max(0.0, current_delay - alt_delay), 1)

        candidates.append(
            {
                "departure_hour": target_hour,
                "suggested_departure": shift_time_str(current_departure, shift),
                "suggested_arrival": shift_time_str(current_arrival, shift),
                "shift_hours": shift,
                "adjusted_halt_minutes": adjusted_halt,
                "assumed_congestion_level": est_congestion,
                "predicted_delay_minutes": alt_delay,
                "estimated_delay_saved_minutes": saved,
            }
        )

    # Sort by lowest predicted delay, then smallest shift magnitude
    candidates.sort(key=lambda c: (c["predicted_delay_minutes"], abs(c["shift_hours"])))
    best = candidates[0]

    notes: List[str] = []
    if current_delay < 10:
        action = (
            f"Keep current schedule ({current_departure}) — predicted delay is only "
            f"{current_delay:.1f} min. Optional earlier/later slot saves {best['estimated_delay_saved_minutes']:.1f} min."
        )
    elif best["estimated_delay_saved_minutes"] >= 3:
        direction = "earlier" if best["shift_hours"] < 0 else "later"
        action = (
            f"Shift departure {abs(best['shift_hours'])}h {direction} to {best['suggested_departure']} "
            f"(est. {best['estimated_delay_saved_minutes']:.1f} min delay reduction, "
            f"from {current_delay:.1f}m down to {best['predicted_delay_minutes']:.1f}m)."
        )
    else:
        action = (
            f"Hold departure near {current_departure} and add a {int(round(current_delay / 5) * 5)}-min "
            "recovery buffer at intermediate junctions (shifting time alone yields limited gain)."
        )

    if best["adjusted_halt_minutes"] < base_halt:
        notes.append(
            f"Tighten cumulative halt allowance from {base_halt} min to {best['adjusted_halt_minutes']} min to absorb dwell slip."
        )
    if base_features["track_condition"] in {"Maintenance", "Restricted"}:
        notes.append(
            f"Coordinate with corridor control for priority clearance through '{base_features['track_condition']}' section."
        )
    if base_features["weather"] in {"Fog", "Storm"}:
        notes.append(
            f"Enable weather advisory speed profile for '{base_features['weather']}' conditions."
        )
    if not notes:
        notes.append("Standard headway spacing and signal green-wave coordination recommended.")

    return {
        "current_departure": current_departure,
        "current_arrival": current_arrival,
        "current_predicted_delay_minutes": current_delay,
        "current_status": current_status,
        "recommended_action": action,
        "recommended_option": best,
        "alternate_options": candidates[1:4],
        "operational_notes": notes,
    }

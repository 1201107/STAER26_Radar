POSITION_FIELDS = ("lat", "lon", "seen_pos")
# Below this age the local position is always used, so that an aircraft
# seen by both does not jump between the two sources
LOCAL_FRESH_SECONDS = 10


def position_age(plane, delay=0):
    if plane.get("lat") is None or plane.get("lon") is None:
        return float("inf")
    return (plane.get("seen_pos") or 0) + delay


def merge_aircraft(local, external):
    """Join both sources, one entry per ICAO address (hex).

    For an aircraft seen by both, the local receiver wins. The external
    position is only used when the local one is missing or old, and more
    recent. Missing fields are filled from the other source.
    """
    merged = {}
    for plane in external:
        key = plane["hex"].lower()
        merged[key] = {**plane, "hex": key, "source": "adsblol"}

    for plane in local:
        if not plane.get("hex"):
            continue
        key = plane["hex"].lower()
        other = merged.get(key)
        if other is None or other["source"] == "local":
            merged[key] = {**plane, "hex": key, "source": "local"}
            continue

        item = {**other, "hex": key, "source": "both"}
        item.update({k: v for k, v in plane.items()
                     if v not in (None, "") and k != "hex"})
        local_age = position_age(plane)
        newest = (plane if local_age <= LOCAL_FRESH_SECONDS
                  or local_age <= position_age(other) else other)
        for field in POSITION_FIELDS:
            item[field] = newest.get(field)
        merged[key] = item

    return list(merged.values())

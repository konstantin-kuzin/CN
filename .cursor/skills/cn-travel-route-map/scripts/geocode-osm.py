#!/usr/bin/env python3
"""OSM geocoding (Photon) and OSRM route generation for CN travel map."""

from __future__ import annotations

import argparse
import json
import sys
import time
import urllib.parse
import urllib.request

PHOTON = "https://photon.komoot.io/api/"
OSRM = "https://router.project-osrm.org/route/v1"
SHANGHAI_BIAS = (31.21, 121.44)
USER_AGENT = "CN-travel-map/1.0"


def parse_coord(s: str) -> tuple[float, float]:
    if "," in s:
        lat, lon = s.split(",", 1)
        return float(lat), float(lon)
    raise ValueError(f"Expected lat,lng, got: {s}")


def photon_search(query: str, lat: float, lon: float, limit: int = 5) -> list[dict]:
    params = urllib.parse.urlencode({"q": query, "lat": lat, "lon": lon, "limit": limit})
    req = urllib.request.Request(f"{PHOTON}?{params}", headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.load(resp)
    results = []
    for feat in data.get("features", []):
        p = feat["properties"]
        lng, lat_ = feat["geometry"]["coordinates"]
        results.append(
            {
                "name": p.get("name", ""),
                "street": p.get("street", ""),
                "city": p.get("city", ""),
                "lat": round(lat_, 5),
                "lng": round(lng, 5),
                "osm": f"{p.get('osm_type')}/{p.get('osm_id')}",
            }
        )
    return results


def osrm_route(profile: str, points: list[tuple[float, float]]) -> list[list[float]]:
    coords = ";".join(f"{lon},{lat}" for lat, lon in points)
    url = f"{OSRM}/{profile}/{coords}?overview=full&geometries=geojson"
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.load(resp)
    if data.get("code") != "Ok" or not data.get("routes"):
        raise RuntimeError(data.get("message", "OSRM route failed"))
    return [[round(c[1], 5), round(c[0], 5)] for c in data["routes"][0]["geometry"]["coordinates"]]


def write_path_file(path: str, var_name: str, points: list[list[float]], comment: str) -> None:
    body = f"// {comment}\nwindow.{var_name} = {json.dumps(points, separators=(',', ':'))};\n"
    with open(path, "w", encoding="utf-8") as f:
        f.write(body)
    print(f"Wrote {len(points)} points → {path} (window.{var_name})")


def main() -> int:
    parser = argparse.ArgumentParser(description="Geocode via Photon or build OSRM path")
    parser.add_argument("query", nargs="?", help="Search query (Chinese name)")
    parser.add_argument("--route", choices=["foot", "cycling"], help="Build OSRM route")
    parser.add_argument("--via", help="Extra via points lat,lng;lat,lng;...")
    parser.add_argument("--out", help="Output JS file for --route")
    parser.add_argument("--var", default="CUSTOM_PATH", help="window variable name for --out")
    parser.add_argument("--comment", default="Generated path", help="Comment in output JS")
    parser.add_argument("coords", nargs="*", help="Route waypoints as lat,lng")
    args = parser.parse_args()

    if args.route:
        points = [parse_coord(c) for c in args.coords]
        if not points:
            print("--route requires at least one lat,lng waypoint", file=sys.stderr)
            return 1
        if args.via and len(points) >= 2:
            extra = [parse_coord(v) for v in args.via.split(";") if v.strip()]
            points = [points[0], *extra, *points[1:]]
        path = osrm_route(args.route, points)
        if len(args.coords) >= 2:
            path[0] = [round(parse_coord(args.coords[0])[0], 5), round(parse_coord(args.coords[0])[1], 5)]
            path[-1] = [round(parse_coord(args.coords[-1])[0], 5), round(parse_coord(args.coords[-1])[1], 5)]
        if args.out:
            write_path_file(args.out, args.var, path, args.comment)
        else:
            print(json.dumps(path, separators=(",", ":")))
        return 0

    if not args.query:
        parser.print_help()
        return 1

    lat, lon = SHANGHAI_BIAS
    results = photon_search(args.query, lat, lon)
    if not results:
        print("No results", file=sys.stderr)
        return 1
    for i, r in enumerate(results, 1):
        street = f" {r['street']}" if r["street"] else ""
        city = f" ({r['city']})" if r["city"] else ""
        print(f"{i}. {r['name']}{street}{city} → {r['lat']}, {r['lng']} [{r['osm']}]")
    time.sleep(0.2)
    return 0


if __name__ == "__main__":
    sys.exit(main())

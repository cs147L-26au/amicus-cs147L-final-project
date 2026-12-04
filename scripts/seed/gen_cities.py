"""Builds 3 real cities per US county (largest first) from Census files.

Inputs (in data/): counties.json (TIGERweb, same county names the app shows),
sub.csv (2024 city population estimates by county), places_by_county.txt
(2020 places incl. CDPs, used when a county has fewer than 3 cities).
Outputs: data/cities.json and data/states.json
"""
import csv, json, re, sys, os
from collections import defaultdict

D = os.path.join(os.path.dirname(__file__), "data")

counties = [f["attributes"] for f in json.load(open(f"{D}/counties.json"))["features"]]
counties = [c for c in counties if c["STATE"] <= "56"]

FIXES = {
    "Nashville-Davidson": "Nashville", "Louisville/Jefferson County": "Louisville",
    "Lexington-Fayette": "Lexington", "Athens-Clarke County": "Athens",
    "Augusta-Richmond County": "Augusta", "Macon-Bibb County": "Macon",
    "Columbus city (balance)": "Columbus", "Urban Honolulu": "Honolulu",
    "Butte-Silver Bow": "Butte", "Anaconda-Deer Lodge County": "Anaconda",
    "Cusseta-Chattahoochee County": "Cusseta", "Georgetown-Quitman County": "Georgetown",
    "Echols County consolidated government": "Statenville",
    "Webster County unified government": "Preston",
    "Lynchburg, Moore County metropolitan government": "Lynchburg",
    "Hartsville/Trousdale County": "Hartsville",
    "San Buenaventura (Ventura)": "Ventura",
}
SUFFIX = re.compile(
    r"\s+(city and borough|city|town|village|borough|CDP|municipality|plantation|township|"
    r"metropolitan government|metro government|unified government|consolidated government|"
    r"urban county|corporation|comunidad|zona urbana|Borough|charter township)$"
)


def clean(name):
    name = name.replace(" (balance)", "").replace(" (pt.)", "").replace("\x1a", "").replace("?", "").strip()
    if name.startswith("Utqia"):
        return "Utqiagvik"
    m = re.search(r"\(([^)]+)\)", name)
    if m and not name.endswith("(balance)"):
        name = m.group(1)
    name = name.split(",")[0].strip()
    for _ in range(3):
        if name in FIXES:
            return FIXES[name]
        new = SUFFIX.sub("", name)
        if new == name:
            break
        name = new
    return FIXES.get(name, name)


NEW_ENGLAND = {"09", "23", "25", "33", "44", "50"}
pop_parts = defaultdict(list)  # (state, county) -> [(pop, name)]
state_pop, state_name = {}, {}
with open(f"{D}/sub.csv", encoding="latin-1") as fh:
    for r in csv.DictReader(fh):
        lvl, st, co = r["SUMLEV"], r["STATE"], r["COUNTY"]
        pop = int(r["POPESTIMATE2024"] or 0)
        if lvl == "040":
            state_pop[st] = pop
            state_name[st] = r["NAME"]
        if r["PLACE"] == "99990" or r["NAME"].startswith("Balance of"):
            continue
        if lvl == "157" or (lvl == "061" and st in NEW_ENGLAND and r["FUNCSTAT"] == "A"):
            if pop > 0:
                pid = r["PLACE"] if lvl == "157" else "c" + r["COUSUB"]
                pop_parts[(st, co)].append((pop, pid, clean(r["NAME"])))

cdps = defaultdict(list)
abbr = {}
with open(f"{D}/places_by_county.txt", encoding="latin-1") as fh:
    for r in csv.DictReader(fh, delimiter="|"):
        abbr[r["STATEFP"]] = r["STATE"]
        cdps[(r["STATEFP"], r["COUNTYFP"])].append((r["PLACEFP"], clean(r["PLACENAME"])))
abbr.setdefault("09", "CT")

# Greedy per state: biggest place-in-county first, each city used once per state
# (a city that spans counties goes to the county holding most of it).
chosen = defaultdict(list)
by_state = defaultdict(list)
for (st, co), parts in pop_parts.items():
    for pop, pid, name in parts:
        by_state[st].append((pop, co, pid, name))
for st, rows in by_state.items():
    used = set()
    for pop, co, pid, name in sorted(rows, reverse=True):
        names = [n for n, _ in chosen[(st, co)]]
        if pid in used or name in names or len(names) >= 3:
            continue
        used.add(pid)
        chosen[(st, co)].append((name, ""))
    by_state[st] = used

out, fallback = [], 0
for c in sorted(counties, key=lambda c: (state_name[c["STATE"]], c["NAME"])):
    key = (c["STATE"], c["COUNTY"])
    cities = list(chosen.get(key, []))
    used = by_state.get(c["STATE"], set())
    for pid, name in cdps.get(key, []):
        if len(cities) >= 3:
            break
        if name not in [n for n, _ in cities] and pid not in used:
            cities.append((name, ""))
            used.add(pid)
    # Counties with only one or two towns (San Francisco, Denver, rural
    # counties): extra groups meet in the main town on another side of it.
    main = cities[0][0] if cities else re.sub(r" (County|Parish|Borough|Census Area|Municipality|City and Borough)$", "", c["NAME"])
    for prefix in ["", "North", "South", "East"]:
        if len(cities) >= 3:
            break
        if (main, prefix) not in cities:
            fallback += 1
            cities.append((main, prefix))
    out.append({"state": state_name[c["STATE"]], "abbr": abbr[c["STATE"]],
                "county": c["NAME"], "cities": [list(x) for x in cities]})

states = sorted(
    {(state_name[c["STATE"]], abbr[c["STATE"]], state_pop[c["STATE"]]) for c in counties}
)
json.dump(out, open(f"{D}/cities.json", "w"), indent=0)
json.dump(states, open(f"{D}/states.json", "w"))
print(len(out), "counties,", len(states), "states,", fallback, "fallback slots", file=sys.stderr)
for c in out:
    if c["county"] in ("Santa Clara County", "Cook County", "Loving County", "Honolulu County", "Capitol Planning Region", "Richmond city", "Kalawao County"):
        print(c, file=sys.stderr)

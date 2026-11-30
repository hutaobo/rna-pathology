"""Fetch the pathologist annotation of one DeepSpaceDB sample and save it as annotation.json for a gallery page.

DeepSpaceDB (Kyoto University) serves the annotation of a sample as polygons in the coordinate frame of its cells
(Xenium micrometres). The polygons are saved unchanged apart from rounding to 0.1 um; nothing is re-registered here,
so the page must use the same Xenium coordinate frame (check the cell coordinate ranges before use).

Usage: python fetch_deepspacedb_annotation.py <DeepSpaceDB sample id, e.g. x14> <DeepSpace ID, e.g. DSIDX00554> <page dir>
"""
import datetime
import json
import sys
import urllib.request
from pathlib import Path

API = "https://genomics.virus.kyoto-u.ac.jp/deepspacedb/api/"
sample, dsid, out = sys.argv[1], sys.argv[2], Path(sys.argv[3])


def get(path):
    req = urllib.request.Request(API + path, headers={"User-Agent": "python-urllib"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.loads(r.read().decode("utf-8"))


legend, regions = get(f"annotation-legend/{sample}"), get(f"annotation-regions/{sample}")
labels = []
for item in legend["legend"]:
    rings = []
    for r in regions["regions"]:
        if r["label"] != item["label"]:
            continue
        ring = [round(v, 1) for xy in zip(r["polygon"]["x"], r["polygon"]["y"]) for v in xy]
        rings.append(ring)
    labels.append({"label": item["label"], "source_color": item["color"], "n_regions": len(rings), "rings": rings})
unknown = sorted({r["label"] for r in regions["regions"]} - {i["label"] for i in legend["legend"]})
if unknown:
    raise SystemExit(f"regions with a label that is not in the legend: {unknown}")
doc = {
    "source": "DeepSpaceDB",
    "deepspace_id": dsid,
    "sample_id": sample,
    "url": f"https://genomics.virus.kyoto-u.ac.jp/deepspacedb/spatial-viewer/{dsid}",
    "fetched": datetime.date.today().isoformat(),
    "grade": legend.get("grade"),
    "notes": legend.get("notes") or [],
    "labels": labels,
}
(out / "annotation.json").write_text(json.dumps(doc, separators=(",", ":")), encoding="utf-8")
print({l["label"]: (l["n_regions"], sum(len(r) for r in l["rings"]) // 2) for l in labels}, doc["notes"])

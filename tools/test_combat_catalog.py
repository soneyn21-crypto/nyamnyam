"""Validate a generated combat directory (python tools/test_combat_catalog.py DIR, no browser),
or, under unittest, generate a disposable one-seed catalog first (local Chromium, no network)."""
import json
import sys
import tempfile
import unittest
from pathlib import Path
from statistics import mean, median


def check(folder):
    units,enemies,stages=(json.loads((folder/(k+".json")).read_text(encoding="utf-8"))
        for k in ["UNIT_COMBAT_CATALOG","ENEMY_BOSS_CATALOG","STAGE_BALANCE_TABLE"])
    assert units["build"]==enemies["build"]==stages["build"]
    for name,mode in units["modes"].items():
        rows=mode["rows"]
        ids={r["id"] for r in rows}
        assert len(ids)==len(rows)
        assert all(r["interval"]>0 and r["range"]>0 and
                   abs(r["rawDps"]-r["attackPowerByGrade"][2]/r["interval"])<1e-6 for r in rows)
        assert all(i["id"] in ids for r in rows for i in r["need"])
        assert len(mode["pairs"])==12 and all(r["result"] in ids for r in mode["pairs"])
        print(name, len(rows), "unique ids and 12 guardian paths")
    assert all(h["uiDescription"] for h in units["heroes"])
    assert len(enemies["bosses"])==10
    enemy_ids={r["id"] for r in enemies["enemies"]}
    assert enemy_ids=={"normal","fast","split","child","armor","boss"}
    rows=stages["rows"]
    assert len(rows)==200 and len({(r["world"],r["level"],r["rule"]) for r in rows})==200
    # Preferred decks were retired (806ed5a): one cooking profile, same scored choices as the game.
    assert stages["profiles"]==["standard"]
    for r in rows:
        assert r["boss"]==enemies["bosses"][r["world"]-1]["name"]
        assert len(r["waves"])==5 and all(w and set(w)<=enemy_ids for w in r["waves"])
        assert r["warningAt"]<r["bossAt"]<150 and r["pulses"]==[150,162,174]
        assert r["waves"][4]["boss"]["count"]==1
        for sample in r["samples"].values():
            ts=sample["trials"]
            assert len(ts)==len(stages["seeds"])
            assert mean(t["won"] for t in ts)==sample["clearFraction"]
            assert all(0<=t["guardianOnBoard"]<=t["time"] and len(t["offers"])<=3 for t in ts)
    print(units["build"],"100 stages x 2 economies x 2 action intervals x",len(stages["seeds"]),"seeds")
    print("rule profile trials wins meanCooks summons meanFirst medianFirst latestFirst meanOnBoard")
    for rule in ["kill","fixed"]:
        for name in rows[0]["samples"]:
            trials=[t for r in rows if r["rule"]==rule for t in r["samples"][name]["trials"]]
            yes=[t for t in trials if t["guardianAt"] is not None]
            times=[t["guardianAt"] for t in yes]
            extra=[round(f(times),2) for f in (mean,median,max)] if times else ["-"]*3
            print(rule,name,len(trials),sum(t["won"] for t in trials),round(mean(t["cooks"] for t in trials),2),
                  len(times),*extra,round(mean(t["guardianOnBoard"] for t in yes),2) if yes else "-")


class CombatCatalogTest(unittest.TestCase):
    def test_one_seed_extraction(self):
        if __package__:
            from .combat_catalog import extract
        else:
            from combat_catalog import extract
        with tempfile.TemporaryDirectory() as out:
            extract(Path(out),[20261212])
            check(Path(out))


if __name__=="__main__":
    if len(sys.argv)==2:
        check(Path(sys.argv[1]))
    else:
        unittest.main()

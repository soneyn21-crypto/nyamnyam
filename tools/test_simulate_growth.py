"""Check simulation invariants on a small run, or on an existing JSON report."""
import json
import sys
from pathlib import Path

if __package__:
    from .simulate_growth import simulate
else:
    from simulate_growth import simulate


def validate(report):
    assumptions = report["assumptions"]
    games = report["games"]
    assert len(games) == 3 * assumptions["samplesPerStage"]
    assert sum(report["rankCounts"].values()) == sum(g["cooks"] for g in games)
    assert all(0 < g["time"] <= 210.1 and g["status"] in ("won", "lost") for g in games)
    assert all(sum(slot["ppm"]) == 1_000_000 for slot in report["odds"].values())
    assert {tuple(s[k] for k in ("minutes", "speed", "slot")) for s in report["projections"]} == {
        (m, speed, slot) for m in (15, 30, 60) for speed in (1, 2) for slot in ("me", "mom")
    }
    for scenario in report["projections"]:
        rows = scenario["means"]
        assert [row["day"] for row in rows] == [1, 7, 30]
        for row in rows:
            assert abs(140 + row["earned"] - row["spent"] - row["balance"]) < 0.02
            assert 0 <= row["guardiansSeen"] <= report["guardianCount"]
            assert 0 <= row["common"] + row["advanced"] + row["rare"] <= report["recipeCount"] + 0.02
            assert row["wins"] <= row["matches"]
            assert row["heroLevel"] <= 10 and row["highestCard"] <= 5
        for k in ("matches", "wins", "draws", "heroLevel", "upgrades", "guardiansSeen"):
            assert rows[0][k] <= rows[1][k] <= rows[2][k]
        for milestone in scenario["milestones"].values():
            assert (milestone["medianMinutes"] is None) == (2 * milestone["reached"] < assumptions["playersPerScenario"])


def test_growth():
    validate(simulate(samples=2, players=2))


if __name__ == "__main__":
    if len(sys.argv) == 2:
        validate(json.loads(Path(sys.argv[1]).read_text()))
    else:
        test_growth()
    print("Growth simulation checks passed")

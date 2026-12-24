"""Run the code that the sidebar writes, as a student would, and check the results.

The code comes from extension/src/__tests__/cases.ts; `jlpm test` writes it to
tests/generated/cases.json.
"""

import json
import sys
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import pytest
from IPython.core.interactiveshell import InteractiveShell

ROOT = Path(__file__).parents[2]
sys.path.insert(0, str(ROOT / "scripts"))
from make_data import store_sales  # noqa: E402

CASES = json.loads((ROOT / "tests/generated/cases.json").read_text())


def awkward():
    n = 12
    rng = np.random.default_rng(0)
    return pd.DataFrame(
        {
            "it's \"odd\"": rng.normal(size=n),
            "back\\slash": rng.normal(size=n),
            "class": ["a", "b", "c"] * 4,
            "año": [2024, 2025] * 6,
            "yes/no": [True, True, False, False] * 3,
            "when": pd.date_range("2026-01-01", periods=n),
            "empty": np.nan,
        }
    )


@pytest.fixture
def run(monkeypatch):
    monkeypatch.chdir(ROOT / "content")
    monkeypatch.setattr(plt, "show", lambda: None)
    plt.close("all")
    shell = InteractiveShell()
    shell.user_ns["awkward"] = awkward()

    def run_case(name):
        result = shell.run_cell(CASES[name]["code"])
        result.raise_error()
        return result.result, shell.user_ns

    run_case("read_csv")
    return run_case


@pytest.mark.parametrize("name", CASES)
def test_runs(run, name):
    run(name)


def test_dataset_matches_script():
    saved = pd.read_csv(ROOT / "content/data/store_sales.csv")
    pd.testing.assert_frame_equal(saved, store_sales())


def test_read_csv(run):
    head, ns = run("read_csv")
    assert ns["sales_data"].shape == (200, 5)
    assert len(head) == 5


def test_describe(run):
    table, _ = run("describe")
    assert table.loc["count", "ad spend"] == 191
    assert "región" not in table
    table, _ = run("describe_columns")
    assert list(table) == ["ad spend", "región"]
    assert table.loc["unique", "región"] == 3


def test_scatter(run):
    run("scatter_options")
    ax = plt.gca()
    assert ax.get_title() == 'Sales and "ads"'
    assert (ax.get_xlabel(), ax.get_ylabel()) == ("Advertising", "Sales")
    assert {t.get_text() for t in ax.get_legend().get_texts()} == {
        "Norte",
        "Centro",
        "Sur",
    }


def test_regression(run):
    _, ns = run("regression")
    data = ns["sales_data"].dropna(subset=["ad spend", "sales"])
    slope, intercept = np.polyfit(data["ad spend"], data["sales"], 1)
    params = ns["model"].params
    assert ns["model"].nobs == len(data) < 200
    assert params["Intercept"] == pytest.approx(intercept)
    assert params["Q('ad spend')"] == pytest.approx(slope)


def test_regression_recovers_the_simulated_effects(run):
    _, ns = run("regression_category")
    params = ns["model"].params
    assert params["Q('ad spend')"] == pytest.approx(1.4, abs=0.25)
    assert params["price"] == pytest.approx(-3, abs=1.2)
    assert {"C(región)[T.Norte]", "C(región)[T.Sur]"} < set(params.index)

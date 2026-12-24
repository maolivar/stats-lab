"""Regenerate the synthetic course datasets. Run: python scripts/make_data.py"""

from pathlib import Path

import numpy as np
import pandas as pd

DATA = Path(__file__).parent.parent / "content" / "data"
SEED = 2026


def store_sales() -> pd.DataFrame:
    """One row per store: advertising, price, region and monthly sales."""
    rng = np.random.default_rng(SEED)
    n = 200
    region = rng.choice(["Norte", "Centro", "Sur"], size=n, p=[0.3, 0.45, 0.25])
    ad_spend = rng.gamma(shape=4, scale=5, size=n)
    price = rng.normal(12, 1.5, size=n)
    region_effect = pd.Series(region).map({"Norte": 0, "Centro": 8, "Sur": -5})
    sales = 90 + 1.4 * ad_spend - 3 * price + region_effect + rng.normal(0, 8, n)
    df = pd.DataFrame(
        {
            "store_id": np.arange(1, n + 1),
            "región": region,
            "ad spend": ad_spend.round(1),
            "price": price.round(2),
            "sales": sales.round(1),
        }
    )
    df.loc[rng.choice(n, size=9, replace=False), "ad spend"] = np.nan
    df.loc[rng.choice(n, size=5, replace=False), "sales"] = np.nan
    return df


if __name__ == "__main__":
    DATA.mkdir(parents=True, exist_ok=True)
    store_sales().to_csv(DATA / "store_sales.csv", index=False, lineterminator="\n")

import argparse
import os
from typing import List

import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Evaluate trained bridge fee model")
    parser.add_argument(
        "--csv",
        type=str,
        default=os.path.join(os.path.dirname(__file__), "synthetic_bridge_fee_dataset_20k_with_tokens.csv"),
        help="Path to evaluation CSV",
    )
    parser.add_argument(
        "--model",
        type=str,
        default=os.path.join(os.path.dirname(__file__), "artifacts", "model.joblib"),
        help="Path to saved model artifact",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    bundle = joblib.load(args.model)
    pipeline = bundle["pipeline"]
    feature_columns: List[str] = bundle["feature_columns"]
    target = bundle["target"]

    df = pd.read_csv(args.csv)
    if target not in df.columns:
        raise ValueError(f"Target column '{target}' not found in CSV")

    # Global metrics on the whole dataset
    X = df[feature_columns]
    y = df[target]
    y_pred = pipeline.predict(X)

    mae = mean_absolute_error(y, y_pred)
    rmse = mean_squared_error(y, y_pred, squared=False)
    r2 = r2_score(y, y_pred)
    print({"MAE": mae, "RMSE": rmse, "R2": r2})

    # Per-route metrics (source_chain, destination_chain)
    route_cols = [c for c in ["source_chain", "destination_chain"] if c in df.columns]
    if route_cols:
        grouped = []
        for keys, g in df.groupby(route_cols):
            Xg = g[feature_columns]
            yg = g[target]
            yhatg = pipeline.predict(Xg)
            grouped.append(
                {
                    **({route_cols[0]: keys} if not isinstance(keys, tuple) else {route_cols[0]: keys[0], route_cols[1]: keys[1]}),
                    "count": len(g),
                    "MAE": mean_absolute_error(yg, yhatg),
                    "RMSE": mean_squared_error(yg, yhatg, squared=False),
                    "R2": r2_score(yg, yhatg) if len(g) > 1 else np.nan,
                }
            )
        per_route = pd.DataFrame(grouped).sort_values("MAE")
        print("Top routes by MAE (lower is better):")
        print(per_route.head(20).to_string(index=False))


if __name__ == "__main__":
    main()




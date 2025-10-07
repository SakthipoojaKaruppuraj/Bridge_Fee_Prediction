import argparse
import os
from datetime import datetime
from typing import List, Tuple

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import RandomizedSearchCV
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.ensemble import HistGradientBoostingRegressor


TARGET_COLUMN = "total_fee_usd"
TIMESTAMP_COLUMN = "timestamp"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Train bridge fee prediction model")
    parser.add_argument(
        "--csv",
        type=str,
        default=os.path.join(os.path.dirname(__file__), "synthetic_bridge_fee_dataset_20k_with_tokens.csv"),
        help="Path to training CSV",
    )
    parser.add_argument(
        "--artifact_dir",
        type=str,
        default=os.path.join(os.path.dirname(__file__), "artifacts"),
        help="Directory to store trained artifacts",
    )
    parser.add_argument(
        "--val_frac",
        type=float,
        default=0.2,
        help="Validation fraction taken from the tail in time order",
    )
    parser.add_argument(
        "--random_state",
        type=int,
        default=42,
        help="Random seed for model",
    )
    return parser.parse_args()


def load_data(csv_path: str) -> pd.DataFrame:
    df = pd.read_csv(csv_path)
    # Parse timestamp to datetime for sorting; keep original as string columns if needed downstream
    df["_dt"] = pd.to_datetime(df[TIMESTAMP_COLUMN], errors="coerce")
    df = df.sort_values("_dt").reset_index(drop=True)
    return df


def get_feature_columns(df: pd.DataFrame) -> Tuple[List[str], List[str]]:
    # Candidate categorical columns
    categorical_cols = [
        c
        for c in ["source_chain", "destination_chain", "bridge", "token"]
        if c in df.columns
    ]
    # Numeric feature candidates; exclude target, timestamp, ids and obvious leak columns
    exclude_cols = set(
        [
            TARGET_COLUMN,
            TIMESTAMP_COLUMN,
            "_dt",
            "tx_id",
            # Fee breakdown columns that directly include/compose the target can cause leakage
            "gas_cost_usd",
            "protocol_fee_usd",
            "fee_percent_of_amount",
            "total_fee_pct",
            # Drop amount-derived inputs per new requirement
            "amount_usd",
            "log_amount_usd",
        ]
    )
    # Keep numeric columns that are not excluded
    numeric_cols = [
        c
        for c in df.select_dtypes(include=[np.number]).columns
        if c not in exclude_cols
    ]
    # Some columns present in the provided dataset that are safe/useful
    preferred = [
        "amount_token",
        "gas_used",
        "gas_price_gwei",
        "native_price_usd",
        "protocol_fee_pct",
    ]
    numeric_cols = [c for c in preferred if c in numeric_cols] + [
        c for c in numeric_cols if c not in preferred
    ]
    return categorical_cols, numeric_cols


def time_based_split(df: pd.DataFrame, val_frac: float) -> Tuple[pd.DataFrame, pd.DataFrame]:
    n = len(df)
    val_size = max(1, int(n * val_frac))
    train_df = df.iloc[: n - val_size]
    val_df = df.iloc[n - val_size :]
    return train_df, val_df


def build_pipeline(categorical_cols: List[str], numeric_cols: List[str], random_state: int) -> Pipeline:
    categorical_transformer = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("onehot", OneHotEncoder(handle_unknown="ignore", min_frequency=10)),
        ]
    )
    numeric_transformer = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler(with_mean=True, with_std=True)),
        ]
    )
    preprocessor = ColumnTransformer(
        transformers=[
            ("cat", categorical_transformer, categorical_cols),
            ("num", numeric_transformer, numeric_cols),
        ]
    )
    model = HistGradientBoostingRegressor(
        random_state=random_state,
        max_depth=None,
        learning_rate=0.05,
        max_iter=500,
        l2_regularization=0.0,
        min_samples_leaf=20,
    )
    pipe = Pipeline(steps=[("preprocess", preprocessor), ("model", model)])
    return pipe


def tune_hyperparameters(pipe: Pipeline, X: pd.DataFrame, y: pd.Series, random_state: int) -> Pipeline:
    param_distributions = {
        "model__learning_rate": np.logspace(-2.5, -0.7, 20),
        "model__max_iter": [300, 400, 500, 700, 900],
        "model__max_depth": [None, 4, 6, 8, 10],
        "model__l2_regularization": np.logspace(-8, -2, 10),
        "model__min_samples_leaf": [10, 20, 40, 80],
    }
    search = RandomizedSearchCV(
        estimator=pipe,
        param_distributions=param_distributions,
        n_iter=40,
        cv=3,
        random_state=random_state,
        scoring="neg_mean_absolute_error",
        n_jobs=-1,
        verbose=1,
    )
    search.fit(X, y)
    return search.best_estimator_


def evaluate_model(name: str, y_true: np.ndarray, y_pred: np.ndarray) -> dict:
    mae = mean_absolute_error(y_true, y_pred)
    rmse = mean_squared_error(y_true, y_pred, squared=False)
    r2 = r2_score(y_true, y_pred)
    return {"split": name, "MAE": mae, "RMSE": rmse, "R2": r2}


def main() -> None:
    args = parse_args()
    os.makedirs(args.artifact_dir, exist_ok=True)
    df = load_data(args.csv)

    if TARGET_COLUMN not in df.columns:
        raise ValueError(f"Target column '{TARGET_COLUMN}' not found in CSV")

    categorical_cols, numeric_cols = get_feature_columns(df)
    feature_cols = categorical_cols + numeric_cols

    train_df, val_df = time_based_split(df, args.val_frac)
    X_train = train_df[feature_cols]
    y_train = train_df[TARGET_COLUMN]
    X_val = val_df[feature_cols]
    y_val = val_df[TARGET_COLUMN]

    pipe = build_pipeline(categorical_cols, numeric_cols, args.random_state)
    best_pipe = tune_hyperparameters(pipe, X_train, y_train, args.random_state)

    # Train final model on full training set
    best_pipe.fit(X_train, y_train)

    # Evaluate on train and validation
    train_pred = best_pipe.predict(X_train)
    val_pred = best_pipe.predict(X_val)
    train_metrics = evaluate_model("train", y_train.values, train_pred)
    val_metrics = evaluate_model("validation", y_val.values, val_pred)

    metrics_df = pd.DataFrame([train_metrics, val_metrics])
    metrics_path = os.path.join(args.artifact_dir, "metrics.csv")
    metrics_df.to_csv(metrics_path, index=False)

    # Persist model and metadata
    model_path = os.path.join(args.artifact_dir, "model.joblib")
    joblib.dump(
        {
            "pipeline": best_pipe,
            "feature_columns": feature_cols,
            "categorical_columns": categorical_cols,
            "numeric_columns": numeric_cols,
            "target": TARGET_COLUMN,
            "trained_at": datetime.utcnow().isoformat(),
            "metrics": {"train": train_metrics, "validation": val_metrics},
        },
        model_path,
    )

    print("Saved:")
    print(f"- Model: {model_path}")
    print(f"- Metrics: {metrics_path}")
    print("Validation metrics:")
    print(val_metrics)


if __name__ == "__main__":
    main()




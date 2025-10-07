import os
from typing import List, Tuple

import joblib
import numpy as np
import pandas as pd
import streamlit as st


BASE_DIR = os.path.dirname(__file__)
DEFAULT_MODEL_PATH = os.path.join(BASE_DIR, "artifacts", "model.joblib")
DEFAULT_CSV_PATH = os.path.join(BASE_DIR, "synthetic_bridge_fee_dataset_20k_with_tokens.csv")


@st.cache_resource(show_spinner=False)
def load_bundle(model_path: str):
    bundle = joblib.load(model_path)
    pipeline = bundle["pipeline"]
    feature_columns: List[str] = bundle["feature_columns"]
    categorical_columns: List[str] = bundle.get("categorical_columns", [])
    numeric_columns: List[str] = bundle.get("numeric_columns", [])
    target: str = bundle["target"]
    return pipeline, feature_columns, categorical_columns, numeric_columns, target


@st.cache_data(show_spinner=False)
def load_csv(csv_path: str) -> pd.DataFrame:
    return pd.read_csv(csv_path)


def build_feature_row(feature_columns: List[str], user_input: dict, numeric_columns: List[str]) -> pd.DataFrame:
    data = {c: np.nan for c in feature_columns}
    for key in ["source_chain", "destination_chain", "token", "bridge"]:
        if key in data:
            data[key] = user_input.get(key)
    return pd.DataFrame([data], columns=feature_columns)


def candidate_bridges(df: pd.DataFrame, source: str | None, destination: str | None, token: str | None) -> List[str]:
    subset = df
    if "source_chain" in df.columns and source:
        subset = subset[subset["source_chain"] == source]
    if "destination_chain" in df.columns and destination:
        subset = subset[subset["destination_chain"] == destination]
    if "token" in df.columns and token:
        subset = subset[subset["token"] == token]
    bridges: List[str] = []
    if "bridge" in subset.columns:
        bridges = sorted(subset["bridge"].dropna().unique().tolist())
    if not bridges and "bridge" in df.columns:
        bridges = sorted(df["bridge"].dropna().unique().tolist())
    return bridges


def predict_for_bridges(pipeline, base_row: pd.DataFrame, bridge_names: List[str]) -> pd.DataFrame:
    rows = []
    for b in bridge_names:
        row = base_row.copy()
        if "bridge" in row.columns:
            row.loc[row.index[0], "bridge"] = b
        yhat = float(pipeline.predict(row)[0])
        rows.append({"bridge": b, "predicted_total_fee_usd": yhat})
    df_preds = pd.DataFrame(rows).sort_values("predicted_total_fee_usd").reset_index(drop=True)
    return df_preds


def main() -> None:
    st.set_page_config(page_title="Bridge Fee Prediction", page_icon="🔮", layout="centered")
    st.title("Bridge Fee Prediction")
    st.caption("Predict and compare bridge fees given route and token.")

    with st.sidebar:
        st.header("Configuration")
        model_path = st.text_input("Model path", value=DEFAULT_MODEL_PATH)
        csv_path = st.text_input("Dataset CSV", value=DEFAULT_CSV_PATH)
        top_k = st.slider("Top-K cheapest bridges", min_value=1, max_value=25, value=10)

    try:
        pipeline, feature_columns, categorical_columns, numeric_columns, target = load_bundle(model_path)
        df = load_csv(csv_path)
    except Exception as e:
        st.error(f"Failed to load model or CSV: {e}")
        return

    # Build select options
    source_options = sorted(df["source_chain"].dropna().unique().tolist()) if "source_chain" in df.columns else []
    dest_options = sorted(df["destination_chain"].dropna().unique().tolist()) if "destination_chain" in df.columns else []
    token_options = sorted(df["token"].dropna().unique().tolist()) if "token" in df.columns else []

    col1, col2 = st.columns(2)
    with col1:
        source_chain = st.selectbox("Source chain", options=source_options, index=0 if source_options else None)
    with col2:
        destination_chain = st.selectbox("Destination chain", options=dest_options, index=0 if dest_options else None)
    token = st.selectbox("Token", options=token_options, index=0 if token_options else None)

    # Candidate bridges for the selected route/token
    bridges = candidate_bridges(df, source_chain, destination_chain, token)
    preferred_index = 0 if bridges else None
    preferred_bridge = st.selectbox("Preferred bridge", options=bridges, index=preferred_index, placeholder="Select a bridge")

    # Action button
    predict_clicked = st.button("Predict fees", type="primary")

    if predict_clicked:
        missing = [k for k, v in {"source_chain": source_chain, "destination_chain": destination_chain, "token": token, "bridge": preferred_bridge}.items() if not v]
        if missing:
            st.warning(f"Please select: {', '.join(missing)}")
            return

        user_input = {
            "source_chain": source_chain,
            "destination_chain": destination_chain,
            "token": token,
            "bridge": preferred_bridge,
        }
        base_row = build_feature_row(feature_columns, user_input, numeric_columns)

        # Ensure preferred bridge is included
        candidate = bridges[:] if bridges else []
        if preferred_bridge and preferred_bridge not in candidate:
            candidate.append(preferred_bridge)
        if not candidate:
            st.warning("No candidate bridges found for the selected route and token.")
            return

        df_preds = predict_for_bridges(pipeline, base_row, candidate)

        # Preferred bridge price and rank
        if preferred_bridge in df_preds["bridge"].values:
            sel_row = df_preds[df_preds["bridge"] == preferred_bridge].iloc[0]
            sel_pred = float(sel_row["predicted_total_fee_usd"]) 
            sel_rank = int(df_preds.index[df_preds["bridge"] == preferred_bridge][0]) + 1
            st.subheader("Preferred bridge")
            st.metric(label=f"{preferred_bridge} predicted fee (USD)", value=f"{sel_pred:,.6f}", help=f"Rank {sel_rank} of {len(df_preds)}")
        else:
            st.info("Preferred bridge not present in predictions; showing full list instead.")

        # Top-K list and optimal bridge
        st.subheader("Top bridges by predicted fee (lower is better)")
        st.dataframe(df_preds.head(top_k), use_container_width=True, hide_index=True)

        best_bridge = df_preds.iloc[0]
        st.success(f"Optimal bridge: {best_bridge['bridge']} — predicted fee: ${best_bridge['predicted_total_fee_usd']:.6f}")


if __name__ == "__main__":
    main()




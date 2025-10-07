## Link-X

Blockchain Bridgeless predictor. Train a regression model to predict `total_fee_usd` for a source→destination transfer using the provided synthetic dataset.

### Files
- `train.py`: trains a model, saves to `artifacts/model.joblib`, writes `artifacts/metrics.csv`.
- `evaluate.py`: loads the saved model and reports metrics, including per-route results.
- `synthetic_bridge_fee_dataset_20k.csv`: dataset (already in this folder).

### Setup
```bash
python -m venv .venv
.venv\\Scripts\\activate
pip install -r requirements.txt
```

### Train
```bash
python train.py --csv synthetic_bridge_fee_dataset_20k.csv --artifact_dir artifacts --val_frac 0.2
```

### Evaluate
```bash
python evaluate.py --csv synthetic_bridge_fee_dataset_20k.csv --model artifacts/model.joblib
```

### Notes
- Uses a time-ordered split (tail as validation) to respect temporal leakage.
- Preprocessing: imputation, scaling numeric features, and one-hot encoding of categoricals with `min_frequency=10` to reduce cardinality.
- Model: `HistGradientBoostingRegressor` with randomized search over key hyperparameters.
- Target: `total_fee_usd`.



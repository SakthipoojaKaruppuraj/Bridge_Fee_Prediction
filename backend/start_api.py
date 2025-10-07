#!/usr/bin/env python3
import os
import sys
import uvicorn


def main():
    backend_dir = os.path.dirname(__file__)
    artifacts = os.path.join(backend_dir, "artifacts", "model.joblib")
    dataset = os.path.join(backend_dir, "synthetic_bridge_fee_dataset_20k_with_tokens.csv")

    if not os.path.exists(artifacts):
        print(f"ERROR: Model not found at {artifacts}")
        sys.exit(1)
    if not os.path.exists(dataset):
        print(f"ERROR: Dataset not found at {dataset}")
        sys.exit(1)

    print("Starting API at http://localhost:8000 ...")
    uvicorn.run("backend.api:app", host="0.0.0.0", port=8000, reload=True, log_level="info")


if __name__ == "__main__":
    main()



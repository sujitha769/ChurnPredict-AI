import joblib

model = joblib.load("ml_models/churn_model.joblib")

preprocessor = model.named_steps["preprocessing"]

print("\nTRAINED MODEL PREPROCESSING:\n")

for name, transformer, columns in preprocessor.transformers_:

    print("Transformer:", name)
    print("Columns:", columns)

    if hasattr(transformer, "categories_"):

        for column, categories in zip(
            columns,
            transformer.categories_
        ):
            print(
                column,
                "->",
                categories,
                "| dtype:",
                categories.dtype
            )

    print("-" * 50)
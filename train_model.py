
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline

# Load dataset
data = pd.read_csv("data/train_u6lujuX_CVtuZ9i.csv")

# Remove Loan_ID
data = data.drop("Loan_ID", axis=1)

# Separate features and target
X = data.drop("Loan_Status", axis=1)
y = data["Loan_Status"].map({"Y": 1, "N": 0})

# Identify numerical and categorical columns
numerical_columns = X.select_dtypes(include="number").columns
categorical_columns = X.select_dtypes(exclude="number").columns

# Numerical preprocessing: fill missing values with median and standardize
numerical_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="median")),
    ("scaler", StandardScaler())
])

# Categorical preprocessing: fill missing values with mode and encode
categorical_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="most_frequent")),
    ("encoder", OneHotEncoder(handle_unknown="ignore"))
])

# Combine preprocessing
preprocessor = ColumnTransformer([
    ("numerical", numerical_pipeline, numerical_columns),
    ("categorical", categorical_pipeline, categorical_columns)
])

# Split dataset: 80% training, 20% testing
X_train, X_test, y_train, y_test = train_test_split(
    X, y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

# Fit preprocessing on training data only
X_train = preprocessor.fit_transform(X_train)
X_test = preprocessor.transform(X_test)

print("PREPROCESSING COMPLETE!")
print("Training data shape:", X_train.shape)
print("Testing data shape:", X_test.shape)
print("Training labels:", y_train.shape)
print("Testing labels:", y_test.shape)
print("Missing values handled successfully!")


from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score

print("\n========== KNN MODEL TRAINING ==========")

# Train default KNN model
knn_default = KNeighborsClassifier()
knn_default.fit(X_train, y_train)

# Make predictions
default_predictions = knn_default.predict(X_test)

# Calculate accuracy
default_accuracy = accuracy_score(y_test, default_predictions)

print("\nDefault KNN Accuracy:", round(default_accuracy * 100, 2), "%")


# Experiment with different K values
k_values = [3, 5, 7]

print("\n========== K VALUE COMPARISON ==========")

for k in k_values:

    model = KNeighborsClassifier(n_neighbors=k)

    model.fit(X_train, y_train)

    predictions = model.predict(X_test)

    accuracy = accuracy_score(y_test, predictions)

    print(f"K = {k} | Accuracy = {accuracy * 100:.2f}%")


from sklearn.model_selection import GridSearchCV

print("\n========== HYPERPARAMETER TUNING ==========")

# Define parameter values to test
param_grid = {
    "n_neighbors": range(1, 31)
}

# Create GridSearchCV
grid_search = GridSearchCV(
    estimator=KNeighborsClassifier(),
    param_grid=param_grid,
    cv=5,
    scoring="accuracy"
)

# Train using training data
grid_search.fit(X_train, y_train)

# Display best parameters
print("Best Parameters:", grid_search.best_params_)
print("Best Cross-Validation Accuracy:",
      round(grid_search.best_score_ * 100, 2), "%")

# Get best model
best_knn = grid_search.best_estimator_

# Test best model
tuned_predictions = best_knn.predict(X_test)

from sklearn.metrics import accuracy_score

tuned_accuracy = accuracy_score(y_test, tuned_predictions)

print("Tuned Model Test Accuracy:",
      round(tuned_accuracy * 100, 2), "%")

import matplotlib.pyplot as plt
from sklearn.metrics import confusion_matrix, ConfusionMatrixDisplay

# Default KNN confusion matrix
default_cm = confusion_matrix(y_test, default_predictions)

# Tuned KNN confusion matrix
tuned_cm = confusion_matrix(y_test, tuned_predictions)

print("\n========== CONFUSION MATRICES ==========")

print("Default KNN:")
print(default_cm)

print("\nTuned KNN:")
print(tuned_cm)

# Plot both confusion matrices
fig, axes = plt.subplots(1, 2, figsize=(12, 5))

ConfusionMatrixDisplay(
    confusion_matrix=default_cm,
    display_labels=["Rejected", "Approved"]
).plot(ax=axes[0], cmap="Blues", colorbar=False)

axes[0].set_title("Default KNN")

ConfusionMatrixDisplay(
    confusion_matrix=tuned_cm,
    display_labels=["Rejected", "Approved"]
).plot(ax=axes[1], cmap="Greens", colorbar=False)

axes[1].set_title("Tuned KNN")

plt.tight_layout()
plt.savefig("confusion_matrices.png")
plt.show()


import joblib
import os

# Create artifacts folder
os.makedirs("artifacts", exist_ok=True)

# Save trained model and preprocessing pipeline
joblib.dump(best_knn, "artifacts/knn_model.pkl")
joblib.dump(preprocessor, "artifacts/preprocessor.pkl")

print("\n========== MODEL SAVED ==========")
print("KNN model saved successfully!")
print("Preprocessor saved successfully!")


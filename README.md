# Design an Interactive Anomaly Detection System Using Isolation Forest

## Objective
Detect unusual records in CSV data using an unsupervised Isolation Forest model and visualize the results with Flask and Plotly.js.

## Local setup (Windows PowerShell)
Use Python 3.11 or a compatible newer release.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```
Open http://127.0.0.1:5000 in your browser. Internet access is needed for the Plotly.js CDN.

## Usage
- The sensor example loads automatically. Select the transaction example or upload a CSV.
- CSVs must contain 2–10,000 rows and at least two numeric columns, with no missing or infinite numeric values. Maximum request size is 2 MB. Text columns are ignored. Remove numeric identifiers or irrelevant fields before uploading.
- Adjust contamination (0.01–0.50) and estimators (10–300). Results update automatically without reloading the page.
- Blue points are normal (label 1), red points are anomalies (label -1). Hover to see scores. All numeric columns are used by the model; the first two are plotted.
- Both included datasets are synthetic, generated with a fixed random seed and deliberately unusual observations. They are examples, not actual fraud or sensor records.

## Algorithm
Isolation Forest builds randomized trees that split observations on randomly chosen features and thresholds. Unusual points generally require fewer splits to isolate. The API returns labels and the negative of scikit-learn's `score_samples`, so higher scores mean more unusual observations. Contamination sets the threshold for labeling anomalies, not the probability of fraud. More estimators can improve stability at additional computational cost. A fixed seed makes repeated runs reproducible. Anomalies are candidates for investigation, not proven errors.

## Deploy to Render
1. Push the extracted project contents (not the ZIP or `.venv`) to a GitHub repository.
2. On Render, create a Python Web Service connected to that repository, or use the included `render.yaml` as a Blueprint.
3. For manual setup, use build command `pip install -r requirements.txt` and start command `gunicorn app:app`. Set `PYTHON_VERSION` to `3.11.11`.
4. Choose a free instance if offered and deploy. Open the generated URL and test both sample datasets. Free plan availability and limits depend on the provider.

Do not upload confidential data to a public demo. Uploaded CSVs are processed in memory and are not deliberately saved by this app.

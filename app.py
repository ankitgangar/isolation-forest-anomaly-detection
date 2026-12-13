from pathlib import Path
from io import BytesIO
import numpy as np
import pandas as pd
from flask import Flask, jsonify, render_template, request, send_from_directory
from sklearn.ensemble import IsolationForest

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 2 * 1024 * 1024
DATA = Path(__file__).parent / 'datasets'
EXAMPLES = {'sensor_data.csv', 'transaction_data.csv'}

@app.get('/')
def index():
    return render_template('index.html')

@app.get('/datasets/<name>')
def example(name):
    if name not in EXAMPLES:
        return jsonify(error='Unknown dataset'), 404
    return send_from_directory(DATA, name)

@app.post('/detect')
def detect():
    try:
        contamination = float(request.form.get('contamination', '0.1'))
        estimators = int(request.form.get('estimators', '100'))
        if not 0.01 <= contamination <= 0.5 or not 10 <= estimators <= 300:
            raise ValueError('Parameters out of range.')
        upload = request.files.get('file')
        if not upload or not upload.filename.lower().endswith('.csv'):
            raise ValueError('Please upload a CSV file.')
        df = pd.read_csv(BytesIO(upload.read()), nrows=10001)
        features = df.select_dtypes(include='number')
        if not 2 <= len(features) <= 10000 or features.shape[1] < 2:
            raise ValueError('Use 2–10,000 rows and at least two numeric columns.')
        values = features.to_numpy(dtype=float)
        if not np.isfinite(values).all():
            raise ValueError('Numeric columns must not contain missing or infinite values.')
        model = IsolationForest(n_estimators=estimators, contamination=contamination, random_state=42, n_jobs=1)
        labels = model.fit_predict(values)
        scores = -model.score_samples(values)
        return jsonify(columns=features.columns.tolist(), x=values[:, 0].tolist(), y=values[:, 1].tolist(), labels=labels.tolist(), scores=scores.tolist(), total=len(labels), anomalies=int((labels == -1).sum()))
    except (ValueError, TypeError, OverflowError, pd.errors.ParserError) as exc:
        return jsonify(error=str(exc)), 400

@app.errorhandler(413)
def too_large(error):
    return jsonify(error='CSV must be smaller than 2 MB.'), 413

if __name__ == '__main__':
    app.run()

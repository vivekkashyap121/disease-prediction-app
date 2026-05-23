from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import numpy as np
import os
import sys

app = Flask(__name__)
CORS(app)

# Fix path for PyInstaller bundle
if getattr(sys, 'frozen', False):
    BASE_DIR = sys._MEIPASS
else:
    BASE_DIR = os.path.dirname(__file__)

model_path = os.path.join(BASE_DIR, 'model.pkl')

with open(model_path, 'rb') as f:
    data = pickle.load(f)

model = data['model']
le = data['label_encoder']
SYMPTOMS = data['symptoms']

@app.route('/symptoms', methods=['GET'])
def get_symptoms():
    return jsonify({'symptoms': SYMPTOMS})

@app.route('/predict', methods=['POST'])
def predict():
    body = request.get_json()
    selected = body.get('symptoms', [])

    input_vec = np.zeros(len(SYMPTOMS))
    for s in selected:
        if s in SYMPTOMS:
            input_vec[SYMPTOMS.index(s)] = 1

    proba = model.predict_proba([input_vec])[0]
    top_indices = np.argsort(proba)[::-1][:5]

    results = []
    for i in top_indices:
        if proba[i] > 0.01:
            results.append({
                'disease': le.inverse_transform([i])[0],
                'probability': round(float(proba[i]) * 100, 2)
            })

    return jsonify({'predictions': results})

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'})

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5050))
    app.run(host='127.0.0.1', port=port, debug=False)
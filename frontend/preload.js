const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('api', {
  fetchSymptoms: () =>
    fetch('http://127.0.0.1:5050/symptoms').then(r => r.json()),
  predict: (symptoms) =>
    fetch('http://127.0.0.1:5050/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ symptoms })
    }).then(r => r.json())
});
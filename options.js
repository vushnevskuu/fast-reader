'use strict';

document.getElementById('save').addEventListener('click', () => {
  const key = document.getElementById('groqKey').value.trim();
  chrome.storage.sync.set({ groqApiKey: key || null }, () => {
    alert('Saved');
  });
});

chrome.storage.sync.get({ groqApiKey: '' }, (data) => {
  document.getElementById('groqKey').value = data.groqApiKey || '';
});

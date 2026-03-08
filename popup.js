'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const wpmSlider = document.getElementById('wpmSlider');
  const wpmValue = document.getElementById('wpmValue');
  const readingModeSelect = document.getElementById('readingMode');
  const ttsCheck = document.getElementById('ttsEnabled');
  const compressionCheck = document.getElementById('compressionEnabled');
  const readSelection = document.getElementById('readSelection');
  const readArticle = document.getElementById('readArticle');

  chrome.storage.sync.get({ wpm: 350, readingMode: 'word', ttsEnabled: false, compressionEnabled: false }, (data) => {
    wpmSlider.value = data.wpm;
    wpmValue.textContent = data.wpm;
    readingModeSelect.value = data.readingMode || 'word';
    ttsCheck.checked = !!data.ttsEnabled;
    compressionCheck.checked = !!data.compressionEnabled;
  });

  wpmSlider.addEventListener('input', () => {
    const wpm = parseInt(wpmSlider.value, 10);
    wpmValue.textContent = wpm;
    chrome.storage.sync.set({ wpm });
  });
  readingModeSelect.addEventListener('change', () => {
    chrome.storage.sync.set({ readingMode: readingModeSelect.value });
  });
  ttsCheck.addEventListener('change', () => {
    chrome.storage.sync.set({ ttsEnabled: ttsCheck.checked });
  });
  compressionCheck.addEventListener('change', () => {
    chrome.storage.sync.set({ compressionEnabled: compressionCheck.checked });
  });

  function injectAndStart(action) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (!tab?.id) return;
      chrome.scripting.executeScript(
        {
          target: { tabId: tab.id },
          files: ['parser.js', 'phraseEngine.js', 'chunkEngine.js', 'highlightEngine.js', 'pacingEngine.js', 'ttsEngine.js', 'obsidianExport.js', 'compressionEngine.js', 'articleExtractor.js', 'readerOverlay.js', 'hotkeys.js', 'contentScript.js']
        },
        () => {
          if (chrome.runtime.lastError) {
            console.error(chrome.runtime.lastError);
            return;
          }
          chrome.tabs.sendMessage(tab.id, { action });
        }
      );
    });
  }

  readSelection.addEventListener('click', () => injectAndStart('start-reader'));
  readArticle.addEventListener('click', () => injectAndStart('read-article'));
  document.getElementById('openOptions').addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });
});

/**
 * Speed Reader AI — Background Service Worker
 */

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'speed-reader-read',
    title: 'Read with Speed Reader',
    contexts: ['selection']
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'speed-reader-read' && tab?.id && info.selectionText?.trim()) {
    injectAndSend(tab.id, { action: 'start-with-selection', text: info.selectionText.trim() });
  }
});

chrome.commands.onCommand.addListener((command) => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    if (!tab?.id) return;
    injectAndSend(tab.id, { action: command });
  });
});

function injectAndSend(tabId, message) {
  chrome.scripting.executeScript(
    {
      target: { tabId },
      files: ['parser.js', 'phraseEngine.js', 'chunkEngine.js', 'highlightEngine.js', 'pacingEngine.js', 'ttsEngine.js', 'obsidianExport.js', 'compressionEngine.js', 'articleExtractor.js', 'readerOverlay.js', 'hotkeys.js', 'contentScript.js']
    },
    () => {
      if (chrome.runtime.lastError) return;
      chrome.tabs.sendMessage(tabId, message).catch(() => {});
    }
  );
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'getSettings') {
    chrome.storage.sync.get(
      {
        wpm: 350,
        theme: 'dark',
        phraseMode: false,
        flowMode: false,
        readingMode: 'word',
        ttsEnabled: false,
        compressionEnabled: false,
        groqApiKey: null,
        overlayPosition: null,
        overlaySize: null
      },
      (data) => sendResponse(data)
    );
    return true;
  }
  if (message.action === 'saveSettings') {
    chrome.storage.sync.set(message.settings, () => sendResponse({ ok: true }));
    return true;
  }
});

/**
 * Speed Reader AI — Content Script
 * Runs in page context; gets selection, mounts overlay, coordinates reader.
 */

(function () {
  const SCRIPT_TAG = 'speed-reader-ai-injected';

  function isInjected() {
    return document.querySelector(`[data-${SCRIPT_TAG}]`) !== null;
  }

  function removeFocusBackdrop() {
    const el = document.getElementById('speed-reader-focus-backdrop');
    if (el) el.remove();
  }

  function getSelectionText() {
    const sel = window.getSelection();
    if (!sel) return '';
    const text = sel.toString().trim();
    return text.replace(/\s+/g, ' ').trim();
  }

  function startReader(mode = 'selection', options = {}) {
    let text = '';
    if (mode === 'selection') {
      text = getSelectionText();
      if (!text) {
        showToast('Select some text first.');
        return;
      }
    } else if (mode === 'article' && options.articleText) {
      text = options.articleText;
      if (!text || !text.trim()) {
        showToast('No article content found.');
        return;
      }
    } else {
      showToast('Nothing to read.');
      return;
    }

    if (isInjected()) {
      window.postMessage({ type: 'SPEED_READER_CLOSE' }, '*');
      setTimeout(() => mountAndStart(text, options), 50);
      return;
    }
    mountAndStart(text, options);
  }

  function createFocusBackdrop() {
    const el = document.createElement('div');
    el.id = 'speed-reader-focus-backdrop';
    el.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);z-index:2147483645;pointer-events:none;';
    document.body.appendChild(el);
    return el;
  }

  function mountAndStart(text, options) {
    const backdrop = createFocusBackdrop();
    const container = document.createElement('div');
    container.setAttribute(`data-${SCRIPT_TAG}`, '1');
    container.id = 'speed-reader-ai-root';
    container.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:520px;min-width:300px;min-height:200px;max-width:95vw;z-index:2147483646;pointer-events:none;';
    document.body.appendChild(container);

    function doMount(finalText) {
      const tokens = typeof window.SpeedReaderParser !== 'undefined'
        ? window.SpeedReaderParser.parseText(finalText)
        : [];
      if (!tokens.length) {
        showToast('No words to read.');
        container.remove();
        removeFocusBackdrop();
        return;
      }
      const mode = options.readingMode || (options.phraseMode ? 'phrase' : 'word');
      let units = tokens;
      if (mode === 'phrase' && typeof window.SpeedReaderPhraseEngine !== 'undefined') {
        units = window.SpeedReaderPhraseEngine.groupIntoPhrases(tokens, { maxWords: 3 });
      } else if (mode === 'flow' && typeof window.SpeedReaderChunkEngine !== 'undefined') {
        units = window.SpeedReaderChunkEngine.groupIntoFlowChunks(tokens, { minWords: 6, maxWords: 12 });
      }
      const opts = { ...options, onClose: removeFocusBackdrop };
      if (typeof window.SpeedReaderOverlay !== 'undefined') {
        window.SpeedReaderOverlay.mount(container, units, opts);
      } else {
        showToast('Reader not ready.');
        container.remove();
        removeFocusBackdrop();
      }
    }

    if (options.compressionEnabled && typeof window.SpeedReaderCompressionEngine !== 'undefined') {
      const apiKey = options.groqApiKey || null;
      window.SpeedReaderCompressionEngine.compress(text, apiKey).then(doMount);
    } else {
      doMount(text);
    }
  }

  function showToast(msg) {
    const el = document.createElement('div');
    el.className = 'speed-reader-toast';
    el.textContent = msg;
    el.style.cssText =
      'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#333;color:#fff;padding:10px 16px;border-radius:8px;z-index:2147483647;font-family:sans-serif;font-size:14px;';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  function handleMessage(request, _sender, sendResponse) {
    if (request.action === 'start-reader') {
      chrome.runtime.sendMessage({ action: 'getSettings' }, (settings) => {
        startReader('selection', settings);
        sendResponse({ ok: true });
      });
      return true;
    }
    if (request.action === 'start-with-selection' && request.text) {
      chrome.runtime.sendMessage({ action: 'getSettings' }, (settings) => {
        startReader('article', { ...settings, articleText: request.text });
        sendResponse({ ok: true });
      });
      return true;
    }
    if (request.action === 'read-article') {
      chrome.runtime.sendMessage({ action: 'getSettings' }, (settings) => {
        if (typeof window.SpeedReaderArticleExtractor !== 'undefined') {
          const articleText = window.SpeedReaderArticleExtractor.extract();
          startReader('article', { ...settings, articleText });
        } else {
          showToast('Article extraction not loaded.');
        }
        sendResponse({ ok: true });
      });
      return true;
    }
    if (request.action === 'start-with-text') {
      chrome.runtime.sendMessage({ action: 'getSettings' }, (settings) => {
        startReader('article', { ...settings, articleText: request.text });
        sendResponse({ ok: true });
      });
      return true;
    }
    if (request.action === 'faster' || request.action === 'slower') {
      window.postMessage({ type: 'SPEED_READER_' + request.action.toUpperCase() }, '*');
      sendResponse({ ok: true });
      return true;
    }
  }

  chrome.runtime.onMessage.addListener(handleMessage);

  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    if (event.data?.type === 'SPEED_READER_CLOSED') {
      removeFocusBackdrop();
      const root = document.getElementById('speed-reader-ai-root');
      if (root) root.remove();
    }
  });
})();

'use strict';

(function () {
  const DEFAULT_WPM = 350;
  const WPM_MIN = 100;
  const WPM_MAX = 1000;
  const WPM_STEP = 25;

  function getEffectiveDelayForUnit(unit, wpm) {
    if (typeof window.SpeedReaderPacingEngine !== 'undefined') {
      return window.SpeedReaderPacingEngine.getEffectiveDelay(unit, wpm, { cognitiveLoad: true });
    }
    let delay = 60000 / Math.max(WPM_MIN, Math.min(WPM_MAX, wpm));
    if (unit.hasSentencePunctuation) delay *= 2.0;
    else if (unit.hasCommaLikePunctuation) delay *= 1.5;
    if (unit.length >= 13) delay *= 1.35;
    else if (unit.length >= 9) delay *= 1.2;
    return Math.round(delay);
  }

  function mount(container, tokens, settings) {
    let currentWpm = Math.max(WPM_MIN, Math.min(WPM_MAX, Number(settings.wpm) || DEFAULT_WPM));
    let currentIndex = 0;
    let isPlaying = true;
    let timerId = null;
    const units = tokens;

    const shadow = container.attachShadow({ mode: 'closed' });
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = chrome.runtime.getURL('readerOverlay.css');
    shadow.appendChild(link);

    const wrap = document.createElement('div');
    wrap.className = 'speed-reader-overlay';
    wrap.setAttribute('data-theme', settings.theme || 'dark');

    const header = document.createElement('div');
    header.className = 'speed-reader-header';
    header.textContent = 'SPEED READER';
    header.title = 'Drag to move';

    const wordEl = document.createElement('div');
    wordEl.className = 'speed-reader-word';

    const progressEl = document.createElement('div');
    progressEl.className = 'speed-reader-progress';
    const progressBar = document.createElement('div');
    progressBar.className = 'speed-reader-progress-bar';
    progressEl.appendChild(progressBar);

    const infoEl = document.createElement('div');
    infoEl.className = 'speed-reader-info';

    const controls = document.createElement('div');
    controls.className = 'speed-reader-controls';
    const btnRestart = document.createElement('button');
    btnRestart.className = 'speed-reader-btn';
    btnRestart.textContent = 'Restart';
    const btnPause = document.createElement('button');
    btnPause.className = 'speed-reader-btn';
    btnPause.textContent = 'Pause';
    const btnSlower = document.createElement('button');
    btnSlower.className = 'speed-reader-btn';
    btnSlower.textContent = '−';
    const btnFaster = document.createElement('button');
    btnFaster.className = 'speed-reader-btn';
    btnFaster.textContent = '+';
    const btnTheme = document.createElement('button');
    btnTheme.className = 'speed-reader-btn';
    btnTheme.textContent = 'Theme';
    const btnFullscreen = document.createElement('button');
    btnFullscreen.className = 'speed-reader-btn';
    btnFullscreen.textContent = '⛶';
    const btnSaveInsight = document.createElement('button');
    btnSaveInsight.className = 'speed-reader-btn';
    btnSaveInsight.textContent = 'Save';
    btnSaveInsight.title = 'Save Insight (Obsidian)';
    const btnClose = document.createElement('button');
    btnClose.className = 'speed-reader-btn speed-reader-close';
    btnClose.textContent = '×';
    controls.append(btnRestart, btnPause, btnSlower, btnFaster, btnTheme, btnFullscreen, btnSaveInsight, btnClose);

    wrap.append(header, wordEl, progressEl, infoEl, controls);
    shadow.appendChild(wrap);

    let posX = 0, posY = 0;
    let dragStartX = 0, dragStartY = 0, elStartLeft = 0, elStartTop = 0;
    header.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      const rect = container.getBoundingClientRect();
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      elStartLeft = rect.left;
      elStartTop = rect.top;
      function onMove(e) {
        posX = elStartLeft + (e.clientX - dragStartX);
        posY = elStartTop + (e.clientY - dragStartY);
        container.style.left = posX + 'px';
        container.style.top = posY + 'px';
        container.style.right = 'auto';
        container.style.bottom = 'auto';
        container.style.transform = 'none';
      }
      function onUp() {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
      }
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    });

    const resizeHandle = document.createElement('div');
    resizeHandle.className = 'speed-reader-resize-handle';
    resizeHandle.title = 'Resize';
    wrap.appendChild(resizeHandle);
    let resizeStartX = 0, resizeStartY = 0, startWidth = 0, startHeight = 0;
    resizeHandle.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      const rect = wrap.getBoundingClientRect();
      resizeStartX = e.clientX;
      resizeStartY = e.clientY;
      startWidth = rect.width;
      startHeight = rect.height;
      function onMove(e) {
        const w = Math.max(300, startWidth + (e.clientX - resizeStartX));
        const h = Math.max(150, startHeight + (e.clientY - resizeStartY));
        wrap.style.width = w + 'px';
        wrap.style.minHeight = h + 'px';
      }
      function onUp() {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
      }
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    });

    function renderOrp(text) {
      const raw = String(text);
      const wordMatch = raw.match(/[a-zA-Z\u0400-\u04FF]+/);
      const word = wordMatch ? wordMatch[0] : raw;
      if (!word.length) return raw;
      const orpIdx = Math.max(0, Math.min(Math.round(word.length * 0.35), word.length - 1));
      const lead = raw.slice(0, raw.indexOf(word));
      const trail = raw.slice(raw.indexOf(word) + word.length);
      const prefix = word.slice(0, orpIdx);
      const orpChar = word[orpIdx];
      const suffix = word.slice(orpIdx + 1);
      return lead + prefix + '<span class="orp">' + orpChar + '</span>' + suffix + trail;
    }

    function renderDisplayText(raw) {
      let html;
      const firstWord = raw.match(/[a-zA-Z\u0400-\u04FF]+/);
      if (firstWord) {
        const orpVersion = renderOrp(firstWord[0]);
        html = raw.replace(firstWord[0], orpVersion);
      } else {
        html = renderOrp(raw);
      }
      if (typeof window.SpeedReaderHighlightEngine !== 'undefined') {
        html = window.SpeedReaderHighlightEngine.applySmartHighlight(html);
      }
      return html;
    }

    function renderWord() {
      const unit = units[currentIndex];
      if (!unit) return;
      const len = (unit.raw || '').length;
      const baseRem = 2.5;
      const maxChars = 28;
      const rem = len > maxChars ? Math.max(0.75, baseRem * maxChars / len) : baseRem;
      wordEl.style.fontSize = rem + 'rem';
      wordEl.innerHTML = renderDisplayText(unit.raw);
      const pct = units.length ? Math.round((currentIndex / units.length) * 100) : 0;
      progressBar.style.width = pct + '%';
      const mode = settings.readingMode || (settings.phraseMode ? 'phrase' : 'word');
      const modeLabel = mode === 'flow' ? ' flow' : mode === 'phrase' ? ' phrase' : '';
      infoEl.textContent = currentWpm + ' WPM  ' + pct + '%' + modeLabel;
    }

    function tick() {
      if (!isPlaying) return;
      renderWord();
      if (settings.ttsEnabled && typeof window.SpeedReaderTtsEngine !== 'undefined') {
        const u = units[currentIndex];
        if (u?.raw) window.SpeedReaderTtsEngine.speak(u.raw, { rate: 1.1 });
      }
      if (currentIndex >= units.length - 1) {
        isPlaying = false;
        btnPause.textContent = 'Done';
        return;
      }
      currentIndex++;
      const delay = getEffectiveDelayForUnit(units[currentIndex], currentWpm);
      timerId = setTimeout(tick, delay);
    }

    function startLoop() {
      if (timerId) clearTimeout(timerId);
      timerId = setTimeout(tick, getEffectiveDelayForUnit(units[currentIndex], currentWpm));
    }

    function stopLoop() {
      if (timerId) {
        clearTimeout(timerId);
        timerId = null;
      }
    }

    btnPause.addEventListener('click', () => {
      isPlaying = !isPlaying;
      btnPause.textContent = isPlaying ? 'Pause' : 'Play';
      if (isPlaying) startLoop();
      else stopLoop();
    });
    btnSlower.addEventListener('click', () => {
      currentWpm = Math.max(WPM_MIN, currentWpm - WPM_STEP);
      infoEl.textContent = currentWpm + ' WPM  ' + (units.length ? Math.round((currentIndex / units.length) * 100) : 0) + '%';
      if (isPlaying) {
        stopLoop();
        startLoop();
      }
    });
    btnFaster.addEventListener('click', () => {
      currentWpm = Math.min(WPM_MAX, currentWpm + WPM_STEP);
      infoEl.textContent = currentWpm + ' WPM  ' + (units.length ? Math.round((currentIndex / units.length) * 100) : 0) + '%';
      if (isPlaying) {
        stopLoop();
        startLoop();
      }
    });
    function closeOverlay() {
      if (hotkeysCleanup) hotkeysCleanup();
      if (typeof window.SpeedReaderTtsEngine !== 'undefined') window.SpeedReaderTtsEngine.stop();
      stopLoop();
      if (settings.onClose) settings.onClose();
      container.remove();
      window.postMessage({ type: 'SPEED_READER_CLOSED' }, '*');
    }
    btnClose.addEventListener('click', closeOverlay);

    btnSaveInsight.addEventListener('click', () => {
      const u = units[currentIndex];
      if (typeof window.SpeedReaderObsidianExport !== 'undefined' && u?.raw) {
        window.SpeedReaderObsidianExport.saveInsight(u.raw, '');
      }
    });

    btnRestart.addEventListener('click', () => {
      currentIndex = 0;
      isPlaying = true;
      btnPause.textContent = 'Pause';
      stopLoop();
      startLoop();
    });

    let theme = settings.theme || 'dark';
    btnTheme.addEventListener('click', () => {
      theme = theme === 'dark' ? 'light' : 'dark';
      wrap.setAttribute('data-theme', theme);
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
        chrome.storage.sync.set({ theme });
      }
    });

    btnFullscreen.addEventListener('click', () => {
      wrap.classList.toggle('speed-reader-fullscreen');
    });

    let hotkeysCleanup = null;
    if (typeof window.SpeedReaderHotkeys !== 'undefined') {
      hotkeysCleanup = window.SpeedReaderHotkeys.init(container, () => {
        isPlaying = !isPlaying;
        btnPause.textContent = isPlaying ? 'Pause' : 'Play';
        if (isPlaying) startLoop();
        else stopLoop();
      }, closeOverlay);
    }

    window.addEventListener('message', (e) => {
      if (e.source !== window || e.data?.type !== 'SPEED_READER_CLOSE') return;
      closeOverlay();
    });
    window.addEventListener('message', (e) => {
      if (e.source !== window) return;
      if (e.data?.type === 'SPEED_READER_FASTER') {
        currentWpm = Math.min(WPM_MAX, currentWpm + WPM_STEP);
        infoEl.textContent = currentWpm + ' WPM  ' + (units.length ? Math.round((currentIndex / units.length) * 100) : 0) + '%';
        if (isPlaying) { stopLoop(); startLoop(); }
      } else if (e.data?.type === 'SPEED_READER_SLOWER') {
        currentWpm = Math.max(WPM_MIN, currentWpm - WPM_STEP);
        infoEl.textContent = currentWpm + ' WPM  ' + (units.length ? Math.round((currentIndex / units.length) * 100) : 0) + '%';
        if (isPlaying) { stopLoop(); startLoop(); }
      }
    });

    renderWord();
    startLoop();
  }

  window.SpeedReaderOverlay = { mount };
})();

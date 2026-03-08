/**
 * Speed Reader AI — Hotkeys
 * In-page key handling when overlay is active; avoid capturing input in fields.
 */
(function () {
  function init(overlayElement, onPause, onClose) {
    function handleKey(e) {
      if (!overlayElement || !document.contains(overlayElement)) return;
      if (e.target.closest('input, textarea, [contenteditable="true"]')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        onPause();
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    }
    document.addEventListener('keydown', handleKey, true);
    return function cleanup() {
      document.removeEventListener('keydown', handleKey, true);
    };
  }
  if (typeof window !== 'undefined') {
    window.SpeedReaderHotkeys = { init };
  }
})();

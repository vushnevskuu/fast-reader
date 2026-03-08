/**
 * Speed Reader AI — PDF adapter (stub).
 * Phase 4: detect PDF context, extract text layer, fallback.
 */
(function () {
  function detectPdfContext() {
    return false;
  }
  function extractPdfText() {
    return null;
  }
  function fallbackOpenPdfReader() {}
  if (typeof window !== 'undefined') {
    window.SpeedReaderPdfAdapter = { detectPdfContext, extractPdfText, fallbackOpenPdfReader };
  }
})();

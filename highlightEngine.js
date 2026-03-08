/**
 * Speed Reader AI — Smart Highlight Engine
 * Highlights numbers, dates, names, technical terms (heuristics).
 */
(function () {
  const NUMBER = /\b\d+(?:[.,]\d+)?%?(?:\s*(?:km|cm|m|kg|gb|mb|ms|hz|px|pt|°)?)?\b/gi;
  const DATE = /\b\d{1,4}[./\-]\d{1,2}[./\-]\d{1,4}\b|\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2},?\s+\d{4}\b/gi;
  const CAMEL_CAPS = /\b[A-Z][a-z]+(?:[A-Z][a-z]+)+\b/g;
  const ALL_CAPS = /\b[A-Z]{2,}\b/g;
  const ESCAPE_RE = /[.*+?^${}()|[\]\\]/g;

  function escapeRe(s) {
    return s.replace(ESCAPE_RE, '\\$&');
  }

  function wrap(match, className) {
    return '<span class="hl-' + className + '">' + match + '</span>';
  }

  function applySmartHighlight(text) {
    if (typeof text !== 'string') return text;
    let out = text;
    out = out.replace(NUMBER, (m) => wrap(m, 'number'));
    out = out.replace(DATE, (m) => wrap(m, 'date'));
    out = out.replace(CAMEL_CAPS, (m) => wrap(m, 'term'));
    out = out.replace(ALL_CAPS, (m) => wrap(m, 'caps'));
    return out;
  }

  if (typeof window !== 'undefined') {
    window.SpeedReaderHighlightEngine = { applySmartHighlight };
  }
})();

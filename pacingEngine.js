/**
 * Speed Reader AI — Semantic Pacing Engine
 * Adjusts timing: complex sentences slower, key statements pause, cognitive load.
 */
(function () {
  const BASE_DELAY = 60000;
  const WPM_MIN = 100;
  const WPM_MAX = 1000;

  function estimateComplexity(unit) {
    let score = 1;
    if (unit.hasSentencePunctuation) score *= 2.0;
    else if (unit.hasCommaLikePunctuation) score *= 1.5;
    if (unit.length >= 13) score *= 1.35;
    else if (unit.length >= 9) score *= 1.2;
    const wordCount = (unit.raw || '').split(/\s+/).length;
    if (wordCount >= 8) score *= 1.3;
    else if (wordCount >= 5) score *= 1.15;
    return score;
  }

  function getEffectiveDelay(unit, wpm, options = {}) {
    const w = Math.max(WPM_MIN, Math.min(WPM_MAX, wpm));
    let delay = BASE_DELAY / w;
    const complexity = estimateComplexity(unit);
    delay *= complexity;
    if (options.cognitiveLoad !== false) {
      const density = (unit.length || 0) / Math.max(1, (unit.raw || '').split(/\s+/).length);
      if (density > 8) delay *= 1.2;
    }
    return Math.round(delay);
  }

  if (typeof window !== 'undefined') {
    window.SpeedReaderPacingEngine = { getEffectiveDelay, estimateComplexity };
  }
})();

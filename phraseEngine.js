/**
 * Speed Reader AI — Phrase Engine
 * Groups tokens into 2–3 word phrases; breaks on strong punctuation.
 */
(function () {
  const SENTENCE_END = /[.!?]$/;
  const STRONG_PUNCT = /[.!?;:]$/;
  const SHORT_WORDS = new Set(['a', 'an', 'the', 'in', 'on', 'at', 'to', 'for', 'of', 'is', 'it']);

  /**
   * @param {Array<{ raw: string, hasSentencePunctuation?: boolean }>} tokens
   * @param {{ maxWords?: number }} options
   * @returns {Array<{ raw: string, display: string, clean: string, hasCommaLikePunctuation: boolean, hasSentencePunctuation: boolean, isParagraphBreak: boolean, length: number }>}
   */
  function groupIntoPhrases(tokens, options = {}) {
    const maxWords = options.maxWords ?? 3;
    const result = [];
    let i = 0;

    while (i < tokens.length) {
      const t = tokens[i];
      if (STRONG_PUNCT.test(t.raw)) {
        result.push({ ...t, length: (t.clean || t.raw).length });
        i++;
        continue;
      }
      let phraseRaw = t.raw;
      let phraseClean = (t.clean || t.raw);
      let hasSentencePunctuation = t.hasSentencePunctuation || false;
      let hasCommaLikePunctuation = t.hasCommaLikePunctuation || false;
      let j = i + 1;
      let wordCount = 1;

      while (j < tokens.length && wordCount < maxWords) {
        const next = tokens[j];
        if (STRONG_PUNCT.test(next.raw)) {
          phraseRaw += ' ' + next.raw;
          phraseClean += ' ' + (next.clean || next.raw);
          hasSentencePunctuation = hasSentencePunctuation || next.hasSentencePunctuation;
          hasCommaLikePunctuation = hasCommaLikePunctuation || next.hasCommaLikePunctuation;
          j++;
          wordCount++;
          break;
        }
        phraseRaw += ' ' + next.raw;
        phraseClean += ' ' + (next.clean || next.raw);
        hasSentencePunctuation = hasSentencePunctuation || next.hasSentencePunctuation;
        hasCommaLikePunctuation = hasCommaLikePunctuation || next.hasCommaLikePunctuation;
        j++;
        wordCount++;
      }

      result.push({
        raw: phraseRaw,
        display: phraseRaw,
        clean: phraseClean,
        hasCommaLikePunctuation,
        hasSentencePunctuation,
        isParagraphBreak: false,
        length: phraseClean.length
      });
      i = j;
    }

    return result;
  }

  if (typeof window !== 'undefined') {
    window.SpeedReaderPhraseEngine = { groupIntoPhrases };
  }
})();

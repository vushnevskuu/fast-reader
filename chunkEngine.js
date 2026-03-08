/**
 * Speed Reader AI — Chunk Engine (Flow mode)
 * Groups tokens into 6–12 word chunks by length.
 */
(function () {
  const STRONG_PUNCT = /[.!?;:]$/;

  function groupIntoFlowChunks(tokens, options = {}) {
    const minWords = options.minWords ?? 6;
    const maxWords = options.maxWords ?? 12;
    const result = [];
    let i = 0;

    while (i < tokens.length) {
      const t = tokens[i];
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
        if (wordCount >= minWords) break;
      }

      result.push({
        raw: phraseRaw,
        display: phraseRaw,
        clean: phraseClean,
        hasCommaLikePunctuation,
        hasSentencePunctuation,
        isParagraphBreak: false,
        length: phraseClean.length,
        wordCount
      });
      i = j;
    }

    return result;
  }

  if (typeof window !== 'undefined') {
    window.SpeedReaderChunkEngine = { groupIntoFlowChunks };
  }
})();

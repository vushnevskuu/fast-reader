/**
 * Speed Reader AI — Parser
 * Normalizes text and tokenizes into words with punctuation metadata.
 */

const SENTENCE_PUNCTUATION = /[.!?]$/;
const COMMA_LIKE_PUNCTUATION = /[,;:]$/;
const PARAGRAPH_BREAK = /\n\s*\n/;

/**
 * @param {string} text
 * @returns {Array<{ raw: string, display: string, clean: string, hasCommaLikePunctuation: boolean, hasSentencePunctuation: boolean, isParagraphBreak: boolean, length: number }>}
 */
function parseText(text) {
  if (typeof text !== 'string' || !text.trim()) return [];

  const normalized = text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\s+/g, ' ')
    .trim();

  const tokens = [];
  const parts = normalized.split(/\s+/);

  for (let i = 0; i < parts.length; i++) {
    const raw = parts[i];
    const prevHadParagraph = i > 0 && normalized.indexOf(parts[i - 1] + '  ') === -1;
    const clean = raw.replace(/^[\s.,;:!?"')\]]+|[\s.,;:!?"'(\[]+$/g, '').toLowerCase();
    const hasCommaLikePunctuation = COMMA_LIKE_PUNCTUATION.test(raw);
    const hasSentencePunctuation = SENTENCE_PUNCTUATION.test(raw);
    const isParagraphBreak = false;

    tokens.push({
      raw,
      display: raw,
      clean: clean || raw,
      hasCommaLikePunctuation,
      hasSentencePunctuation,
      isParagraphBreak,
      length: (clean || raw).length
    });
  }

  return tokens;
}

if (typeof window !== 'undefined') {
  window.SpeedReaderParser = { parseText };
}

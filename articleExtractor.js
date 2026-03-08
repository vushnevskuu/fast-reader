/**
 * Speed Reader AI — Article Extractor
 * Semantic selectors first, then density-based fallback.
 */
(function () {
  const SEMANTIC_SELECTORS = [
    'article',
    'main',
    '[role="main"]',
    '.post',
    '.entry-content',
    '.article-body',
    '.content',
    '.post-content',
    '.article-content'
  ];

  const SITE_SELECTORS = {
    twitter: 'article div[data-testid="tweetText"]',
    medium: 'article section',
    reddit: 'div[data-click-id="text"]'
  };

  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME', 'NAV', 'FOOTER', 'ASIDE', 'FORM']);

  function getVisibleText(node) {
    if (!node || SKIP_TAGS.has(node.tagName)) return '';
    if (node.getAttribute('aria-hidden') === 'true') return '';
    const style = window.getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return '';
    if (node.nodeType === Node.TEXT_NODE) return node.textContent.trim();
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    let text = '';
    for (const child of node.childNodes) {
      text += getVisibleText(child) + (child.nodeType === Node.ELEMENT_NODE ? ' ' : '');
    }
    return text.replace(/\s+/g, ' ').trim();
  }

  function getTextLength(node) {
    return getVisibleText(node).length;
  }

  function getLinkTextLength(node) {
    if (!node || node.nodeType !== Node.ELEMENT_NODE) return 0;
    if (node.tagName === 'A') return getVisibleText(node).length;
    let n = 0;
    node.querySelectorAll('a').forEach((a) => { n += getVisibleText(a).length; });
    return n;
  }

  function scoreBlock(node) {
    const text = getVisibleText(node);
    const textChars = text.length;
    if (textChars < 200) return -1;
    const paragraphs = node.querySelectorAll('p');
    const paragraphCount = paragraphs.length;
    let totalP = 0;
    paragraphs.forEach((p) => { totalP += getVisibleText(p).length; });
    const avgParagraphLength = paragraphCount ? totalP / paragraphCount : 0;
    const linkTextChars = getLinkTextLength(node);
    return textChars * 1.0 + paragraphCount * 120 + avgParagraphLength * 0.4 - linkTextChars * 0.8;
  }

  function trySemantic() {
    for (const sel of SEMANTIC_SELECTORS) {
      try {
        const nodes = document.querySelectorAll(sel);
        let best = null;
        let bestScore = 0;
        nodes.forEach((el) => {
          const s = scoreBlock(el);
          if (s > bestScore) {
            bestScore = s;
            best = el;
          }
        });
        if (best && bestScore >= 200) return getVisibleText(best).trim();
      } catch (_) {}
    }
    return null;
  }

  function trySiteAdapters() {
    const host = (document.location.hostname || '').toLowerCase();
    let selector = null;
    if (host.includes('twitter.com') || host.includes('x.com')) selector = SITE_SELECTORS.twitter;
    else if (host.includes('medium.com')) selector = SITE_SELECTORS.medium;
    else if (host.includes('reddit.com')) selector = SITE_SELECTORS.reddit;
    if (!selector) return null;
    try {
      const nodes = document.querySelectorAll(selector);
      const parts = [];
      nodes.forEach((el) => {
        const t = getVisibleText(el).trim();
        if (t.length > 0) parts.push(t);
      });
      if (parts.length) return parts.join('\n\n').trim();
    } catch (_) {}
    return null;
  }

  function densityFallback() {
    const candidates = document.querySelectorAll('p');
    const parentScores = new Map();
    candidates.forEach((p) => {
      let parent = p.parentElement;
      let depth = 0;
      while (parent && depth < 5) {
        if (!parentScores.has(parent)) parentScores.set(parent, 0);
        parentScores.set(parent, parentScores.get(parent) + 1);
        parent = parent.parentElement;
        depth++;
      }
    });
    let bestNode = null;
    let bestScore = 200;
    parentScores.forEach((count, node) => {
      const s = scoreBlock(node);
      if (s > bestScore) {
        bestScore = s;
        bestNode = node;
      }
    });
    return bestNode ? getVisibleText(bestNode).trim() : null;
  }

  function extract() {
    const fromSite = trySiteAdapters();
    if (fromSite && fromSite.length >= 100) return fromSite;
    const fromSemantic = trySemantic();
    if (fromSemantic) return fromSemantic;
    const fromDensity = densityFallback();
    if (fromDensity) return fromDensity;
    const bodyText = getVisibleText(document.body);
    return bodyText.length >= 200 ? bodyText : '';
  }

  if (typeof window !== 'undefined') {
    window.SpeedReaderArticleExtractor = { extract };
  }
})();

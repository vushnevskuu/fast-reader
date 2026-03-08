/**
 * Speed Reader AI — Obsidian Export
 * Save Insight: capture sentence, URL, generate markdown for Obsidian.
 */
(function () {
  function escapeForMarkdown(text) {
    return String(text).replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function getPageTitle() {
    return document.title || 'Untitled';
  }

  function getPageUrl() {
    return window.location.href;
  }

  function generateMarkdown(insightText, myNote) {
    const title = escapeForMarkdown(getPageTitle());
    const url = getPageUrl();
    const insight = escapeForMarkdown(insightText || '');
    const note = escapeForMarkdown(myNote || '...');
    return `# ${title}

Source: ${url}

## Insight
${insight}

## My note
${note}
`;
  }

  function downloadMarkdown(content, filename) {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename || 'insight.md';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function saveInsight(insightText, myNote) {
    const md = generateMarkdown(insightText, myNote);
    const safeTitle = getPageTitle().replace(/[<>:"/\\|?*]/g, '_').slice(0, 50);
    const filename = `insight_${safeTitle}_${Date.now()}.md`;
    downloadMarkdown(md, filename);
  }

  if (typeof window !== 'undefined') {
    window.SpeedReaderObsidianExport = { saveInsight, generateMarkdown };
  }
})();

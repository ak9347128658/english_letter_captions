// Watches the page and converts text in any non-English script (captions included)
// into English letters as soon as it appears.
(() => {
  const { transliterateText, NEEDS_CONVERT } = globalThis.HinglishTranslit;
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'NOSCRIPT']);
  let enabled = true;

  function convertTextNode(node) {
    const text = node.nodeValue;
    if (!text || !NEEDS_CONVERT.test(text)) return;
    const parent = node.parentElement;
    if (parent && (SKIP.has(parent.tagName) || parent.isContentEditable)) return;
    const result = transliterateText(text);
    if (result !== text) node.nodeValue = result;
  }

  function convert(node) {
    if (!enabled || !node) return;
    if (node.nodeType === Node.TEXT_NODE) return convertTextNode(node);
    if (node.nodeType !== Node.ELEMENT_NODE || SKIP.has(node.tagName)) return;
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(convertTextNode);
  }

  const observer = new MutationObserver((mutations) => {
    if (!enabled) return;
    for (const m of mutations) {
      if (m.type === 'characterData') convertTextNode(m.target);
      else m.addedNodes.forEach(convert);
    }
  });

  function start() {
    convert(document.body);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  chrome.storage.sync.get({ enabled: true }, (r) => {
    enabled = r.enabled;
    if (document.body) start();
    else document.addEventListener('DOMContentLoaded', start);
  });

  chrome.storage.onChanged.addListener((changes) => {
    if (changes.enabled) {
      enabled = changes.enabled.newValue;
      if (enabled) convert(document.body);
    }
  });
})();

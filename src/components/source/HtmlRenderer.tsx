import { useEffect, useRef, useState } from 'react';

interface HtmlRendererProps {
  url: string;
  quote?: string;
  onLoad?: () => void;
}

export function HtmlRenderer({ url, quote, onLoad }: HtmlRendererProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadHtml() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Failed to fetch: ${response.status}`);
        }

        const html = await response.text();

        if (cancelled) return;

        // Inject highlight styles and script into the HTML
        const highlightedHtml = injectHighlightStyles(html, quote);

        // Write content to iframe
        const iframe = iframeRef.current;
        if (iframe) {
          const doc = iframe.contentDocument || iframe.contentWindow?.document;
          if (doc) {
            doc.open();
            doc.write(highlightedHtml);
            doc.close();

            // Wait for content to load then scroll to highlight
            setTimeout(() => {
              const highlighted = doc.querySelector('.quote-highlight');
              if (highlighted) {
                highlighted.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }
            }, 100);
          }
        }

        setLoading(false);
        onLoad?.();
      } catch (err) {
        if (cancelled) return;
        console.error('Error loading HTML:', err);
        setError('Failed to load content');
        setLoading(false);
      }
    }

    loadHtml();

    return () => {
      cancelled = true;
    };
  }, [url, quote, onLoad]);

  if (error) {
    return (
      <div className="html-renderer html-renderer--error">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="html-renderer">
      {loading && (
        <div className="html-renderer__loading">
          <div className="skeleton-group">
            <div className="skeleton skeleton--title" style={{ width: '70%' }}></div>
            <div className="skeleton skeleton--line" style={{ width: '90%' }}></div>
            <div className="skeleton skeleton--line" style={{ width: '85%' }}></div>
            <div className="skeleton skeleton--line" style={{ width: '75%' }}></div>
          </div>
        </div>
      )}
      <iframe
        ref={iframeRef}
        className="html-renderer__iframe"
        title="Source content"
        sandbox="allow-same-origin"
        style={{ display: loading ? 'none' : 'block' }}
      />
    </div>
  );
}

/**
 * Inject highlight styles and mark matching text in the HTML
 */
function injectHighlightStyles(html: string, quote?: string): string {
  // CSS for highlighting
  const highlightStyles = `
    <style>
      .quote-highlight {
        background-color: #fef08a !important;
        border-radius: 2px;
        padding: 2px 0;
      }
    </style>
  `;

  // If no quote, just inject styles
  if (!quote) {
    return html.replace('</head>', `${highlightStyles}</head>`);
  }

  // Parse and highlight matching text
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  // Extract significant words from quote
  const commonWords = new Set([
    'that', 'this', 'with', 'from', 'have', 'been', 'were', 'they', 'will',
    'would', 'could', 'should', 'their', 'there', 'which', 'about', 'into',
    'more', 'some', 'than', 'them', 'then', 'these', 'when', 'your', 'other'
  ]);

  const quoteWords = quote
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length >= 5 && !commonWords.has(w))
    .slice(0, 15);

  if (quoteWords.length === 0) {
    return html.replace('</head>', `${highlightStyles}</head>`);
  }

  // Walk through text nodes and highlight matches
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  const nodesToHighlight: { node: Text; parent: Element }[] = [];

  let node: Text | null;
  while ((node = walker.nextNode() as Text | null)) {
    const text = node.textContent?.toLowerCase() || '';
    if (text.length < 10) continue;

    // Check if this text contains quote words
    let matchCount = 0;
    for (const word of quoteWords) {
      if (text.includes(word)) {
        matchCount++;
      }
    }

    // Highlight if multiple words match
    if (matchCount >= 2) {
      const parent = node.parentElement;
      if (parent && !parent.classList.contains('quote-highlight')) {
        nodesToHighlight.push({ node, parent });
      }
    }
  }

  // Apply highlights
  for (const { parent } of nodesToHighlight) {
    parent.classList.add('quote-highlight');
  }

  // Inject styles into head
  const styleEl = doc.createElement('style');
  styleEl.textContent = `
    .quote-highlight {
      background-color: #fef08a !important;
      border-radius: 2px;
      padding: 2px 0;
    }
  `;
  doc.head.appendChild(styleEl);

  return doc.documentElement.outerHTML;
}

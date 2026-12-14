import { useEffect, useRef, useState } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';

interface MarkdownRendererProps {
  url: string;
  quote?: string;
  onLoad?: () => void;
}

export function MarkdownRenderer({ url, quote, onLoad }: MarkdownRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadMarkdown() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Failed to fetch: ${response.status}`);
        }

        const markdown = await response.text();

        if (cancelled) return;

        // Configure marked for safe rendering
        marked.setOptions({
          gfm: true, // GitHub Flavored Markdown
          breaks: true, // Convert line breaks to <br>
        });

        // Convert markdown to HTML
        const html = await marked.parse(markdown);

        // Sanitize the HTML
        const sanitized = DOMPurify.sanitize(html, {
          ALLOWED_TAGS: [
            'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
            'p', 'br', 'hr',
            'ul', 'ol', 'li',
            'table', 'thead', 'tbody', 'tr', 'th', 'td',
            'strong', 'b', 'em', 'i', 'u', 's', 'del',
            'a', 'span', 'div',
            'blockquote', 'pre', 'code',
            'img',
            'dl', 'dt', 'dd',
          ],
          ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'class', 'id'],
        });

        // Highlight quote if provided
        const highlighted = quote ? highlightQuoteInHtml(sanitized, quote) : sanitized;

        setContent(highlighted);
        onLoad?.();
      } catch (err) {
        if (cancelled) return;
        console.error('Error loading Markdown:', err);
        setError('Failed to load content');
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadMarkdown();

    return () => {
      cancelled = true;
    };
  }, [url, quote, onLoad]);

  // Scroll to highlighted content after render
  useEffect(() => {
    if (!loading && content && containerRef.current) {
      const highlighted = containerRef.current.querySelector('.quote-highlight');
      if (highlighted) {
        highlighted.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [loading, content]);

  if (loading) {
    return (
      <div className="markdown-renderer markdown-renderer--loading">
        <div className="skeleton-group">
          <div className="skeleton skeleton--title" style={{ width: '50%' }}></div>
          <div className="skeleton skeleton--line" style={{ width: '95%' }}></div>
          <div className="skeleton skeleton--line" style={{ width: '88%' }}></div>
          <div className="skeleton skeleton--line" style={{ width: '92%' }}></div>
          <div className="skeleton skeleton--line" style={{ width: '70%' }}></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="markdown-renderer markdown-renderer--error">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="markdown-renderer doc doc--md"
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
}

/**
 * Highlight quote text within HTML content
 */
function highlightQuoteInHtml(html: string, quote: string): string {
  // Normalize quote for matching
  const normalizedQuote = quote.replace(/\s+/g, ' ').trim();

  // Create a temporary element to work with the HTML
  const temp = document.createElement('div');
  temp.innerHTML = html;

  // Walk through text nodes and find matches
  const walker = document.createTreeWalker(temp, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];

  let node: Text | null;
  while ((node = walker.nextNode() as Text | null)) {
    textNodes.push(node);
  }

  // Build full text to find quote position
  let fullText = '';
  const nodePositions: { node: Text; start: number; end: number }[] = [];

  for (const textNode of textNodes) {
    const text = textNode.textContent || '';
    nodePositions.push({
      node: textNode,
      start: fullText.length,
      end: fullText.length + text.length,
    });
    fullText += text;
  }

  // Try to find partial matches and highlight them
  const quoteWords = normalizedQuote.toLowerCase().split(' ').filter(w => w.length > 3);

  for (const { node } of nodePositions) {
    const text = node.textContent || '';
    const lowerText = text.toLowerCase();

    let matchCount = 0;
    for (const word of quoteWords.slice(0, 8)) {
      if (lowerText.includes(word)) {
        matchCount++;
      }
    }

    // If we have significant word matches, highlight this section
    if (matchCount >= 2 && text.trim().length > 15) {
      const parent = node.parentElement;
      if (parent && !parent.classList.contains('quote-highlight')) {
        parent.classList.add('quote-highlight');
      }
    }
  }

  return temp.innerHTML;
}

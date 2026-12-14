import { useMemo } from 'react';
import type { Citation } from '../../types';

interface AssistantMessageProps {
  content: string;
  citations?: Citation[];
  onCitationClick?: (citation: Citation) => void;
  activeCitationId?: number;
}

export function AssistantMessage({
  content,
  citations,
  onCitationClick,
  activeCitationId,
}: AssistantMessageProps) {
  console.log('=== AssistantMessage RENDER ===', { content: content?.slice(0, 50), citationCount: citations?.length });
  // Convert citation references [1], [2], [E1], [1, 2], [E1, E2] etc to clickable links
  const renderedContent = useMemo(() => {
    console.log('AssistantMessage citations:', citations);
    console.log('AssistantMessage content:', content);
    if (!citations || citations.length === 0) {
      return content;
    }

    let html = content;

    // First handle combined patterns like [1, 2] or [E1, E2] or [E8, E10]
    html = html.replace(/\[([E]?\d+(?:,\s*[E]?\d+)+)\]/g, (match, group) => {
      console.log('Combined match:', match, 'group:', group);
      const refs = group.split(/,\s*/);
      const buttons = refs.map((ref: string) => {
        const num = parseInt(ref.replace('E', ''), 10);
        const citation = citations.find(c => c.id === num);
        console.log('Looking for citation id:', num, 'found:', citation);
        if (!citation) return ref;
        const isActive = citation.id === activeCitationId;
        const activeClass = isActive ? ' citation-link--active' : '';
        return `<button type="button" class="citation-link${activeClass}" data-citation-id="${citation.id}" title="${citation.title}">[${citation.id}]</button>`;
      });
      return buttons.join(' ');
    });

    // Then handle single [N] or [EN] patterns
    for (const citation of citations) {
      // Match both [N] and [EN] patterns
      const patterns = [
        new RegExp(`\\[${citation.id}\\]`, 'g'),
        new RegExp(`\\[E${citation.id}\\]`, 'g'),
      ];
      const isActive = citation.id === activeCitationId;
      const activeClass = isActive ? ' citation-link--active' : '';
      const replacement = `<button type="button" class="citation-link${activeClass}" data-citation-id="${citation.id}" title="${citation.title}">[${citation.id}]</button>`;

      for (const pattern of patterns) {
        html = html.replace(pattern, replacement);
      }
    }

    return html;
  }, [content, citations, activeCitationId]);

  // Handle clicks on citation links
  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.classList.contains('citation-link')) {
      const citationId = parseInt(target.dataset.citationId || '0', 10);
      const citation = citations?.find(c => c.id === citationId);
      if (citation && onCitationClick) {
        onCitationClick(citation);
      }
    }
  };

  return (
    <div className="message message--assistant">
      <span className="message__author">Assistant</span>
      <div
        className="message__content"
        dangerouslySetInnerHTML={{ __html: renderedContent }}
        onClick={handleClick}
      />
    </div>
  );
}

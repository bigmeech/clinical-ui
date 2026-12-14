import { useRef, useCallback, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../common/Icon';
import { PdfRenderer } from './PdfRenderer';
import { HtmlRenderer } from './HtmlRenderer';
import { MarkdownRenderer } from './MarkdownRenderer';

interface SourcePanelProps {
  sourceType: 'pdf' | 'html' | 'markdown';
  title: string;
  sourceUrl: string;
  quote?: string;
  pageNumber?: number;
  totalPages?: number;
  sectionPath?: string[];
  onClose: () => void;
  loading?: boolean;
}

const MIN_WIDTH = 300;
const MAX_WIDTH = 900;
const DEFAULT_WIDTH = 440;

export function SourcePanel({
  sourceType,
  title,
  sourceUrl,
  quote,
  pageNumber,
  totalPages: initialTotalPages,
  sectionPath,
  onClose,
  loading,
}: SourcePanelProps) {
  const panelRef = useRef<HTMLElement>(null);
  const resizeRef = useRef<HTMLButtonElement>(null);
  const [currentPage, setCurrentPage] = useState(pageNumber || 1);
  const [totalPages, setTotalPages] = useState(initialTotalPages || 0);
  const [panelWidth, setPanelWidth] = useState(DEFAULT_WIDTH);
  const [isResizing, setIsResizing] = useState(false);

  // Handle resize drag
  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      e.preventDefault();
      // Calculate new width based on mouse position from right edge of window
      const newWidth = window.innerWidth - e.clientX;
      setPanelWidth(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, newWidth)));
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing]);

  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  }, []);

  const handlePageChange = useCallback((page: number, total: number) => {
    setCurrentPage(page);
    setTotalPages(total);
  }, []);

  const handlePdfLoad = useCallback((pages: number) => {
    setTotalPages(pages);
  }, []);

  const badgeLabel = sourceType === 'pdf' ? 'PDF' : sourceType === 'html' ? 'HTML' : 'Markdown';
  const panelClass = sourceType === 'pdf' ? 'source-panel source-panel--paper' : 'source-panel';

  if (loading) {
    return (
      <aside className={panelClass} aria-label="Cited source" ref={panelRef}>
        <header className="source-panel__header">
          <span className="badge">{badgeLabel}</span>
          <div className="skeleton skeleton--title" style={{ flex: 1 }}></div>
          <button className="icon-button" onClick={onClose} aria-label="Close source">
            <Icon name="close" />
          </button>
        </header>
        <div className="source-panel__body" aria-busy="true">
          <div className="skeleton-group">
            <div className="skeleton skeleton--line" style={{ width: '80%' }}></div>
            <div className="skeleton skeleton--line" style={{ width: '90%' }}></div>
            <div className="skeleton skeleton--line" style={{ width: '70%' }}></div>
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside
      className={panelClass}
      aria-label="Cited source"
      ref={panelRef}
      style={{ flexBasis: panelWidth, minWidth: panelWidth }}
    >
      <button
        ref={resizeRef}
        className="source-panel__resize"
        type="button"
        aria-label="Resize source panel"
        onMouseDown={handleResizeStart}
      >
        <span className="source-panel__grip" aria-hidden="true"></span>
      </button>

      <header className="source-panel__header">
        <span className="badge">{badgeLabel}</span>
        <h2 className="source-panel__title">{title}</h2>
        <button className="icon-button" onClick={onClose} aria-label="Close source">
          <Icon name="close" />
        </button>
      </header>

      <div className="source-panel__body" tabIndex={0}>
        {/* Locator bar for PDF */}
        {sourceType === 'pdf' && totalPages > 0 && (
          <div className="locator">
            <span className="locator__pager">
              <span>Page {currentPage} of {totalPages}</span>
            </span>
            {quote && <span className="locator__hint">Cited passage highlighted</span>}
          </div>
        )}

        {/* Section breadcrumbs for Markdown */}
        {sourceType === 'markdown' && sectionPath && sectionPath.length > 0 && (
          <div className="locator">
            <span>{sectionPath.join(' › ')}</span>
          </div>
        )}

        {/* Render the document based on type */}
        <article className={`doc-wrapper doc-wrapper--${sourceType}`}>
          {sourceType === 'pdf' && (
            <PdfRenderer
              url={sourceUrl}
              initialPage={pageNumber}
              quote={quote}
              onPageChange={handlePageChange}
              onLoad={handlePdfLoad}
            />
          )}

          {sourceType === 'html' && (
            <HtmlRenderer
              url={sourceUrl}
              quote={quote}
            />
          )}

          {sourceType === 'markdown' && (
            <MarkdownRenderer
              url={sourceUrl}
              quote={quote}
            />
          )}
        </article>

        <Link className="text-button" to="/knowledge">
          <Icon name="document" />
          Open in Knowledge
        </Link>
      </div>
    </aside>
  );
}

import { useEffect, useRef, useState, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import type { PDFDocumentProxy, PDFPageProxy, TextItem } from 'pdfjs-dist/types/src/display/api';
import { PDFDocument, rgb } from 'pdf-lib';

// Configure PDF.js worker using CDN for reliability
// Must match the installed pdfjs-dist version
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/6.5.438/pdf.worker.min.mjs`;

// Highlight color (yellow)
const HIGHLIGHT_COLOR = { r: 1, g: 0.95, b: 0.4 }; // RGB for pdf-lib

interface PdfRendererProps {
  url: string;
  initialPage?: number;
  quote?: string;
  onPageChange?: (page: number, totalPages: number) => void;
  onLoad?: (totalPages: number) => void;
}

export function PdfRenderer({
  url,
  initialPage = 1,
  quote,
  onPageChange,
  onLoad,
}: PdfRendererProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load PDF document and add highlights using pdf-lib
  useEffect(() => {
    let cancelled = false;

    async function loadPdf() {
      try {
        setLoading(true);
        setError(null);

        // Fetch PDF as ArrayBuffer
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        const originalArrayBuffer = await response.arrayBuffer();

        // If we have a quote, modify the PDF to add highlights
        let finalArrayBuffer = originalArrayBuffer;
        if (quote) {
          try {
            finalArrayBuffer = await addHighlightsToPdf(originalArrayBuffer, quote, initialPage);
          } catch (highlightErr) {
            console.warn('Failed to add highlights:', highlightErr);
            // Continue with original PDF if highlighting fails
          }
        }

        const loadingTask = pdfjsLib.getDocument({ data: finalArrayBuffer });
        const pdfDoc = await loadingTask.promise;

        if (cancelled) return;

        setPdf(pdfDoc);
        setTotalPages(pdfDoc.numPages);
        setCurrentPage(Math.min(initialPage, pdfDoc.numPages));
        onLoad?.(pdfDoc.numPages);
      } catch (err) {
        if (cancelled) return;
        console.error('Error loading PDF:', err);
        const message = err instanceof Error ? err.message : 'Unknown error';
        setError(`Failed to load PDF: ${message}`);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadPdf();

    return () => {
      cancelled = true;
    };
  }, [url, initialPage, onLoad, quote]);

  // Render current page
  useEffect(() => {
    if (!pdf || !canvasRef.current) return;

    let cancelled = false;

    async function renderPage() {
      try {
        const page: PDFPageProxy = await pdf!.getPage(currentPage);

        if (cancelled) return;

        const canvas = canvasRef.current!;
        const context = canvas.getContext('2d')!;

        // Calculate scale based on container width
        const containerWidth = containerRef.current?.clientWidth || 400;
        const viewport = page.getViewport({ scale: 1 });
        const desiredWidth = containerWidth - 48; // padding
        const calculatedScale = desiredWidth / viewport.width;
        const finalScale = Math.min(calculatedScale, 2); // cap at 2x

        const scaledViewport = page.getViewport({ scale: finalScale });

        canvas.height = scaledViewport.height;
        canvas.width = scaledViewport.width;

        // Render the PDF page (highlights are already embedded by pdf-lib)
        await page.render({
          canvasContext: context,
          viewport: scaledViewport,
          canvas,
        }).promise;

        onPageChange?.(currentPage, pdf!.numPages);
      } catch (err) {
        console.error('Error rendering page:', err);
      }
    }

    renderPage();

    return () => {
      cancelled = true;
    };
  }, [pdf, currentPage, onPageChange]);

  const goToPage = useCallback((page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  }, [totalPages]);

  if (loading) {
    return (
      <div className="pdf-renderer pdf-renderer--loading">
        <div className="skeleton skeleton--title" style={{ width: '60%' }}></div>
        <div className="skeleton" style={{ width: '100%', height: '400px' }}></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="pdf-renderer pdf-renderer--error">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="pdf-renderer" ref={containerRef}>
      <div className="pdf-renderer__toolbar">
        <button
          className="icon-button"
          onClick={() => goToPage(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Previous page"
        >
          &larr;
        </button>
        <span className="pdf-renderer__page-info">
          Page {currentPage} of {totalPages}
        </span>
        <button
          className="icon-button"
          onClick={() => goToPage(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Next page"
        >
          &rarr;
        </button>
      </div>
      <div className="pdf-renderer__container">
        <canvas ref={canvasRef} className="pdf-renderer__canvas" />
      </div>
    </div>
  );
}

/**
 * Add yellow highlight rectangles to PDF using pdf-lib
 * This modifies the actual PDF so highlights render natively
 */
async function addHighlightsToPdf(
  pdfBytes: ArrayBuffer,
  quote: string,
  targetPage: number
): Promise<ArrayBuffer> {
  // First, use pdf.js to get text positions
  const loadingTask = pdfjsLib.getDocument({ data: pdfBytes.slice(0) });
  const pdfJsDoc = await loadingTask.promise;

  const pageNum = Math.min(targetPage, pdfJsDoc.numPages);
  const page = await pdfJsDoc.getPage(pageNum);
  const textContent = await page.getTextContent();

  // Find text items that match the quote
  const highlights = findMatchingTextItems(textContent.items as TextItem[], quote);

  if (highlights.length === 0) {
    console.log('No matching text found for highlights');
    return pdfBytes;
  }

  console.log(`Found ${highlights.length} text items to highlight`);

  // Now use pdf-lib to add highlight rectangles
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const pages = pdfDoc.getPages();
  const pdfPage = pages[pageNum - 1];

  // Draw yellow rectangles behind the text
  for (const item of highlights) {
    if (!item.transform || item.width === undefined) continue;

    const x = item.transform[4];
    const y = item.transform[5];
    const width = item.width;
    const itemHeight = item.height || 12;

    // Draw a yellow rectangle
    pdfPage.drawRectangle({
      x: x - 1,
      y: y - 2,
      width: width + 2,
      height: itemHeight + 4,
      color: rgb(HIGHLIGHT_COLOR.r, HIGHLIGHT_COLOR.g, HIGHLIGHT_COLOR.b),
      opacity: 0.5,
    });
  }

  // Save and return modified PDF
  const modifiedPdfBytes = await pdfDoc.save();
  return modifiedPdfBytes.buffer as ArrayBuffer;
}

/**
 * Find text items that match words from the quote
 */
function findMatchingTextItems(items: TextItem[], quote: string): TextItem[] {
  const commonWords = new Set([
    'that', 'this', 'with', 'from', 'have', 'been', 'were', 'they', 'will',
    'would', 'could', 'should', 'their', 'there', 'which', 'about', 'into',
    'more', 'some', 'than', 'them', 'then', 'these', 'when', 'your', 'other',
    'being', 'those', 'given', 'such', 'only', 'also', 'most', 'very', 'chapter'
  ]);

  const normalizedQuote = quote.replace(/\s+/g, ' ').trim().toLowerCase();
  const quoteWords = normalizedQuote
    .split(' ')
    .filter(w => w.length >= 5 && !commonWords.has(w))
    .slice(0, 20);

  if (quoteWords.length === 0) return [];

  const matched: TextItem[] = [];

  for (const item of items) {
    if (!('str' in item) || !item.str) continue;

    const text = item.str.toLowerCase();
    if (text.length < 4) continue;

    // Check if this text contains any quote word
    for (const word of quoteWords) {
      if (text.includes(word)) {
        matched.push(item);
        break;
      }
    }
  }

  return matched;
}

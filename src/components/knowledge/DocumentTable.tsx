import type { Document } from '../../types';

interface DocumentTableProps {
  documents: Document[];
  onDocumentClick?: (doc: Document) => void;
}

export function DocumentTable({ documents, onDocumentClick }: DocumentTableProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getStatusLabel = (status: Document['status']) => {
    switch (status) {
      case 'indexed':
        return 'Ready';
      case 'indexing':
        return 'Indexing';
      default:
        return 'Pending';
    }
  };

  return (
    <div className="doc-table" role="table" aria-label="Documents">
      <div className="doc-table__head" role="row">
        <span role="columnheader">Document <span className="mono">{documents.length}</span></span>
        <span className="doc-table__num" role="columnheader">Pages</span>
        <span role="columnheader">Added</span>
        <span role="columnheader">Status</span>
      </div>
      {documents.map((doc) => (
        <div
          key={doc.id}
          className="doc-row"
          role="row"
          data-status={doc.status === 'indexed' ? 'ready' : doc.status}
          onClick={() => onDocumentClick?.(doc)}
          style={{ cursor: onDocumentClick ? 'pointer' : undefined }}
        >
          <span className="doc-row__name" role="cell">{doc.title}</span>
          <span className="doc-row__pages" role="cell">{doc.pages || '-'}</span>
          <span className="doc-row__added" role="cell">{formatDate(doc.addedAt)}</span>
          <span className="doc-row__status" role="cell">{getStatusLabel(doc.status)}</span>
        </div>
      ))}
    </div>
  );
}

import { Link } from 'react-router-dom';

interface ChatHeaderProps {
  title: string;
  documentCount?: number;
  loading?: boolean;
}

export function ChatHeader({ title, documentCount, loading }: ChatHeaderProps) {
  if (loading) {
    return (
      <header className="chat__header chat__header--loading">
        <div className="skeleton skeleton--title" style={{ width: 240 }}></div>
      </header>
    );
  }

  return (
    <header className="chat__header">
      <h1 className="chat__title">{title}</h1>
      {documentCount !== undefined && (
        <Link className="chat__meta" to="/knowledge">
          Answers from <span className="mono">{documentCount}</span> documents in Knowledge
        </Link>
      )}
    </header>
  );
}

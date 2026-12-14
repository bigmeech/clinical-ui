import type { Message, Citation } from '../../types';
import { ChatHeader } from './ChatHeader';
import { Thread } from './Thread';
import { Composer } from './Composer';
import { EmptyState } from './EmptyState';

interface ChatProps {
  title?: string;
  documentCount?: number;
  messages: Message[];
  onSend: (question: string) => void;
  onCitationClick?: (citation: Citation) => void;
  activeCitationId?: number;
  loading?: boolean;
  loadingConversation?: boolean;
  suggestions?: string[];
}

export function Chat({
  title,
  documentCount,
  messages,
  onSend,
  onCitationClick,
  activeCitationId,
  loading,
  loadingConversation,
  suggestions,
}: ChatProps) {
  // Show chat view if we have messages OR if we're loading (waiting for first response or loading conversation)
  const hasContent = messages.length > 0 || loading || loadingConversation;

  if (!hasContent) {
    return (
      <main className="chat">
        <div className="chat__empty">
          <EmptyState
            title="Ask a clinical question"
            text="Get evidence-based answers from your practice guidelines, with citations to the original source."
          />
          <Composer
            onSubmit={onSend}
            suggestions={suggestions}
            disabled={loading}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="chat">
      <ChatHeader
        title={title || 'New conversation'}
        documentCount={documentCount}
        loading={loadingConversation}
      />
      <Thread
        messages={messages}
        onCitationClick={onCitationClick}
        activeCitationId={activeCitationId}
        loading={loading}
        loadingConversation={loadingConversation}
      />
      <Composer onSubmit={onSend} disabled={loading || loadingConversation} />
    </main>
  );
}

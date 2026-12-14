import { useRef, useEffect } from 'react';
import type { Message, Citation } from '../../types';
import { UserMessage } from './UserMessage';
import { AssistantMessage } from './AssistantMessage';

interface ThreadProps {
  messages: Message[];
  onCitationClick?: (citation: Citation) => void;
  activeCitationId?: number;
  loading?: boolean;
  loadingConversation?: boolean;
}

function LoadingIndicator() {
  return (
    <div className="message--assistant loading-indicator">
      <span className="message__author">Assistant</span>
      <div className="loading-dots">
        <span className="loading-dots__dot"></span>
        <span className="loading-dots__dot"></span>
        <span className="loading-dots__dot"></span>
        <span className="loading-dots__dot"></span>
      </div>
    </div>
  );
}

function ConversationSkeleton() {
  return (
    <div className="thread" role="region" aria-label="Loading conversation" aria-busy="true">
      <div className="thread__inner">
        {/* User message skeleton */}
        <div className="skeleton skeleton--bubble" style={{ width: '60%' }}></div>
        {/* Assistant message skeleton */}
        <div className="skeleton-group">
          <div className="skeleton skeleton--accent skeleton--small" style={{ width: 60 }}></div>
          <div className="skeleton skeleton--line" style={{ width: '90%' }}></div>
          <div className="skeleton skeleton--line" style={{ width: '75%' }}></div>
          <div className="skeleton skeleton--line" style={{ width: '85%' }}></div>
        </div>
        {/* Another exchange */}
        <div className="skeleton-gap"></div>
        <div className="skeleton skeleton--bubble" style={{ width: '45%' }}></div>
        <div className="skeleton-group">
          <div className="skeleton skeleton--accent skeleton--small" style={{ width: 60 }}></div>
          <div className="skeleton skeleton--line" style={{ width: '80%' }}></div>
          <div className="skeleton skeleton--line" style={{ width: '70%' }}></div>
        </div>
      </div>
    </div>
  );
}

export function Thread({ messages, onCitationClick, activeCitationId, loading, loadingConversation }: ThreadProps) {
  const threadRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (threadRef.current) {
      threadRef.current.scrollTop = threadRef.current.scrollHeight;
    }
  }, [messages, loading]);

  // Show skeleton when loading conversation from backend
  if (loadingConversation) {
    return <ConversationSkeleton />;
  }

  // Show skeleton when loading first inference response
  if (messages.length === 0 && loading) {
    return (
      <div className="thread" role="region" aria-label="Conversation" aria-busy="true">
        <div className="thread__inner">
          <div className="skeleton skeleton--bubble" style={{ width: '60%' }}></div>
          <div className="skeleton-group">
            <div className="skeleton skeleton--accent skeleton--small" style={{ width: 60 }}></div>
            <div className="skeleton skeleton--line" style={{ width: '90%' }}></div>
            <div className="skeleton skeleton--line" style={{ width: '75%' }}></div>
            <div className="skeleton skeleton--line" style={{ width: '85%' }}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="thread" role="region" aria-label="Conversation" tabIndex={0} ref={threadRef}>
      <div className="thread__inner">
        {messages.map((message) =>
          message.role === 'user' ? (
            <UserMessage key={message.id} content={message.content} />
          ) : (
            <AssistantMessage
              key={message.id}
              content={message.content}
              citations={message.citations}
              onCitationClick={onCitationClick}
              activeCitationId={activeCitationId}
            />
          )
        )}
        {loading && <LoadingIndicator />}
      </div>
    </div>
  );
}

import { NavLink } from 'react-router-dom';
import type { Conversation } from '../../types';

interface ConversationListProps {
  conversations: Conversation[];
}

export function ConversationList({ conversations }: ConversationListProps) {
  if (conversations.length === 0) {
    return (
      <div className="conversation-list conversation-list--empty">
        <span className="conversation-list__empty-title">No conversations yet</span>
        <span className="conversation-list__empty-text">
          Ask a question to start your first conversation.
        </span>
      </div>
    );
  }

  const todayConversations = conversations.filter((c) => c.group === 'today');
  const earlierConversations = conversations.filter((c) => c.group === 'earlier');

  return (
    <div className="conversation-list" tabIndex={0}>
      {todayConversations.length > 0 && (
        <>
          <h2 className="conversation-list__group-label">Today</h2>
          <ul className="conversation-list__group">
            {todayConversations.map((conv) => (
              <li key={conv.id}>
                <NavLink
                  className="conversation-item"
                  to={`/conversations/${conv.id}`}
                >
                  <span className="conversation-item__title">{conv.title}</span>
                  <span className="conversation-item__time">{conv.time}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </>
      )}

      {earlierConversations.length > 0 && (
        <>
          <h2 className="conversation-list__group-label">Earlier</h2>
          <ul className="conversation-list__group">
            {earlierConversations.map((conv) => (
              <li key={conv.id}>
                <NavLink
                  className="conversation-item"
                  to={`/conversations/${conv.id}`}
                >
                  <span className="conversation-item__title">{conv.title}</span>
                  <span className="conversation-item__time">{conv.time}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

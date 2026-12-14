import { Icon } from '../common/Icon';

interface EmptyStateProps {
  title: string;
  text: string;
}

export function EmptyState({ title, text }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">
        <Icon name="chat" size={24} />
      </div>
      <h1 className="empty-state__title">{title}</h1>
      <p className="empty-state__text">{text}</p>
    </div>
  );
}

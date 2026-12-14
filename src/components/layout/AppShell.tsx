import { useState } from 'react';
import { SideMenu } from './SideMenu';
import type { Conversation } from '../../types';

interface AppShellProps {
  children: React.ReactNode;
  variant?: 'pinned' | 'page' | 'split';
  conversations: Conversation[];
}

export function AppShell({
  children,
  variant = 'pinned',
  conversations,
}: AppShellProps) {
  const [menuCollapsed, setMenuCollapsed] = useState(false);

  const className = variant === 'split'
    ? 'app app--pinned app--split'
    : variant === 'page'
      ? 'app app--page'
      : 'app app--pinned';

  return (
    <div className={className}>
      <SideMenu
        collapsed={menuCollapsed}
        onToggle={() => setMenuCollapsed(!menuCollapsed)}
        conversations={conversations}
      />
      {children}
    </div>
  );
}

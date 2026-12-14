import { NavLink, useNavigate } from 'react-router-dom';
import { Icon } from '../common/Icon';
import { ConversationList } from './ConversationList';
import type { Conversation } from '../../types';

interface SideMenuProps {
  collapsed: boolean;
  onToggle: () => void;
  conversations: Conversation[];
}

export function SideMenu({
  collapsed,
  onToggle,
  conversations,
}: SideMenuProps) {
  const navigate = useNavigate();

  const handleNewConversation = () => {
    navigate('/');
  };

  return (
    <nav
      className="side-menu"
      data-collapsed={collapsed}
      aria-label="Main"
    >
      <div className="side-menu__header">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true"></span>
          <span className="brand__name">Clinical AI</span>
        </div>
        <button
          className="icon-button side-menu__toggle"
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand menu' : 'Collapse menu'}
        >
          <Icon name="panel" />
        </button>
      </div>

      <div className="side-menu__nav">
        <NavLink
          className="nav-item"
          to="/"
          end
          aria-label="Assistant"
        >
          <Icon name="chat" />
          <span className="nav-item__label">Assistant</span>
        </NavLink>
        <NavLink
          className="nav-item"
          to="/knowledge"
          aria-label="Knowledge"
        >
          <Icon name="document" />
          <span className="nav-item__label">Knowledge</span>
        </NavLink>
      </div>

      <div className="side-menu__conversations">
        <button className="text-button" type="button" onClick={handleNewConversation}>
          <Icon name="plus" />
          New conversation
        </button>
        <ConversationList conversations={conversations} />
      </div>

      <div className="side-menu__user">
        <span className="side-menu__user-name">Clinical AI</span>
        <span className="side-menu__user-role">Decision support</span>
      </div>
    </nav>
  );
}

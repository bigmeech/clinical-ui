import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AssistantPage } from './AssistantPage';

// Mock the API client
vi.mock('../api/client', () => ({
  askQuestion: vi.fn(),
}));

describe('AssistantPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('rendering', () => {
    it('renders empty state with suggestions when no messages', () => {
      render(<AssistantPage />);

      expect(screen.getByText('What are the CURB-65 criteria?')).toBeInTheDocument();
      expect(screen.getByText('When should I escalate sepsis?')).toBeInTheDocument();
      expect(screen.getByText('What is the VTE risk assessment?')).toBeInTheDocument();
    });

    it('renders with initial messages', () => {
      const messages = [
        { id: 'msg-1', role: 'user' as const, content: 'Hello' },
        { id: 'msg-2', role: 'assistant' as const, content: '<p>Hi there!</p>' },
      ];

      render(<AssistantPage initialMessages={messages} />);

      expect(screen.getByText('Hello')).toBeInTheDocument();
      expect(screen.getByText('Hi there!')).toBeInTheDocument();
    });

    it('renders with initial title when messages exist', () => {
      const messages = [
        { id: 'msg-1', role: 'user' as const, content: 'Hello' },
      ];
      render(<AssistantPage initialTitle="My Conversation" initialMessages={messages} />);

      expect(screen.getByText('My Conversation')).toBeInTheDocument();
    });

    it('shows loading skeleton when loadingConversation is true', () => {
      render(<AssistantPage loadingConversation={true} />);

      expect(screen.queryByText('What are the CURB-65 criteria?')).not.toBeInTheDocument();
      expect(screen.getByRole('region', { name: 'Loading conversation' })).toBeInTheDocument();
    });

    it('hides suggestions when messages exist', () => {
      const messages = [
        { id: 'msg-1', role: 'user' as const, content: 'Hello' },
      ];

      render(<AssistantPage initialMessages={messages} />);

      expect(screen.queryByText('What are the CURB-65 criteria?')).not.toBeInTheDocument();
    });
  });
});

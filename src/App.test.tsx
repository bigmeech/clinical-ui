import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// Mock the API client before any imports
vi.mock('./api/client', () => ({
  listConversations: vi.fn().mockResolvedValue({ conversations: [], total: 0 }),
  getConversation: vi.fn(),
  askQuestion: vi.fn(),
}));

import * as api from './api/client';
import App from './App';

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(api.listConversations).mockResolvedValue({
      conversations: [],
      total: 0,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders without crashing', async () => {
    render(<App />);

    // Wait for initial loading to complete
    await waitFor(() => {
      expect(api.listConversations).toHaveBeenCalledWith({ limit: 50 });
    });
  });

  it('shows loading state initially', () => {
    // Make listConversations hang to test loading state
    vi.mocked(api.listConversations).mockReturnValue(new Promise(() => {}));

    render(<App />);

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('renders sidebar with conversations after loading', async () => {
    const mockConversations = [
      {
        id: 'conv-1',
        title: 'Test Conversation',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: new Date().toISOString(),
      },
    ];

    vi.mocked(api.listConversations).mockResolvedValue({
      conversations: mockConversations,
      total: 1,
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Test Conversation')).toBeInTheDocument();
    });
  });

  it('shows new conversation button', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('New conversation')).toBeInTheDocument();
    });
  });
});

describe('formatTime helper', () => {
  // These would test the formatTime function if it was exported
  // For now we test indirectly through conversation display

  it('shows time for today conversations', async () => {
    const now = new Date();
    const mockConversations = [
      {
        id: 'conv-1',
        title: 'Today Conversation',
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      },
    ];

    vi.mocked(api.listConversations).mockResolvedValue({
      conversations: mockConversations,
      total: 1,
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Today Conversation')).toBeInTheDocument();
    });

    // Time should be in HH:MM format for today
    const expectedTime = now.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });
    expect(screen.getByText(expectedTime)).toBeInTheDocument();
  });
});

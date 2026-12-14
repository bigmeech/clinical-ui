/**
 * Create mock conversation data
 */
export function createMockConversation(overrides: Partial<{
  id: string;
  title: string;
  messages: Array<{
    id: string;
    role: 'user' | 'assistant';
    content: string;
  }>;
}> = {}) {
  return {
    id: overrides.id ?? 'conv-123',
    title: overrides.title ?? 'Test Conversation',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    messages: overrides.messages ?? [
      {
        id: 'msg-1',
        conversationId: overrides.id ?? 'conv-123',
        role: 'user' as const,
        content: 'What is CURB-65?',
        citations: [],
        createdAt: '2024-01-01T00:00:00Z',
      },
      {
        id: 'msg-2',
        conversationId: overrides.id ?? 'conv-123',
        role: 'assistant' as const,
        content: 'CURB-65 is a clinical prediction rule...',
        citations: [],
        createdAt: '2024-01-01T00:00:01Z',
      },
    ],
  };
}

/**
 * Create mock ask response
 */
export function createMockAskResponse(overrides: Partial<{
  conversationId: string;
  answer: string;
  status: 'answered' | 'declined';
}> = {}) {
  return {
    status: overrides.status ?? 'answered',
    conversationId: overrides.conversationId ?? 'conv-new-123',
    answer: overrides.answer ?? 'This is the answer.',
    citations: [],
  };
}

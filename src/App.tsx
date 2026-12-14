import { useState, useCallback, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, useLocation, useParams, useNavigate } from 'react-router-dom';
import { marked } from 'marked';
import { AppShell } from './components/layout';
import { AssistantPage, KnowledgePage } from './pages';
import type { Conversation, Message, ConversationSummary } from './types';
import { listConversations, getConversation } from './api/client';
import './styles/tokens.css';
import './styles/app.css';

function formatTime(date: Date): string {
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();

  if (isToday) {
    return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

function getGroup(date: Date): 'today' | 'earlier' {
  const now = new Date();
  return date.toDateString() === now.toDateString() ? 'today' : 'earlier';
}

function mapConversationSummary(c: ConversationSummary): Conversation {
  const updatedAt = new Date(c.updatedAt);
  return {
    id: c.id,
    title: c.title,
    time: formatTime(updatedAt),
    group: getGroup(updatedAt),
  };
}

// Configure marked once
marked.setOptions({
  gfm: true,
  breaks: true,
});

// Format assistant content as HTML
function formatAnswer(answer: string): string {
  // If already HTML-formatted, return as-is
  if (answer.includes('<p>') || answer.includes('<ul>')) {
    return answer;
  }

  // Parse markdown to HTML
  const html = marked.parse(answer) as string;

  return html || '<p>No answer available.</p>';
}

// Track recently created conversations to avoid reloading/remounting them
const recentlyCreatedConversations = new Set<string>();

// Unified conversation route - handles both new and existing conversations
function ConversationRoute({
  onConversationCreated,
  onMessageSent
}: {
  onConversationCreated: (id: string, title: string) => void;
  onMessageSent: () => void;
}) {
  const { conversationId: urlConversationId } = useParams<{ conversationId: string }>();
  const navigate = useNavigate();

  // Track the conversation ID we're currently showing (may be ahead of URL during creation)
  const activeConversationIdRef = useRef<string | undefined>(undefined);
  const [messages, setMessages] = useState<Message[]>([]);
  const [title, setTitle] = useState<string | undefined>();

  // Check if this conversation was just created (skip loading)
  const wasJustCreated = urlConversationId ? recentlyCreatedConversations.has(urlConversationId) : false;
  const [loading, setLoading] = useState(!!urlConversationId && !wasJustCreated);

  // Track the key for AssistantPage - only changes when navigating to a DIFFERENT conversation
  // Not when creating a new one (to preserve state)
  const [pageKey, setPageKey] = useState(urlConversationId || 'new');

  // Load conversation from backend when URL changes to a different conversation
  useEffect(() => {
    // Check if this is a just-created conversation
    if (urlConversationId && recentlyCreatedConversations.has(urlConversationId)) {
      // Clear the flag and don't reload
      recentlyCreatedConversations.delete(urlConversationId);
      activeConversationIdRef.current = urlConversationId;
      setLoading(false);
      // Don't change pageKey - keep the same AssistantPage instance
      return;
    }

    // If URL matches what we're already showing and we have messages, skip
    if (urlConversationId === activeConversationIdRef.current && messages.length > 0) {
      return;
    }

    // URL changed to a different conversation - update key to force remount
    if (urlConversationId !== activeConversationIdRef.current) {
      setPageKey(urlConversationId || 'new');
    }
    activeConversationIdRef.current = urlConversationId;

    if (!urlConversationId) {
      // Navigated to new conversation (/)
      setMessages([]);
      setTitle(undefined);
      setLoading(false);
      return;
    }

    // Load the conversation from backend
    async function loadConversation() {
      setLoading(true);
      setMessages([]);
      setTitle(undefined);
      try {
        const detail = await getConversation(urlConversationId!);
        // Only update if we're still showing this conversation
        if (activeConversationIdRef.current === urlConversationId) {
          setTitle(detail.title);
          setMessages(
            detail.messages.map((m) => ({
              id: m.id,
              role: m.role,
              content: m.role === 'assistant' ? formatAnswer(m.content) : m.content,
              citations: m.citations,
            }))
          );
        }
      } catch (error) {
        console.error('Failed to load conversation:', error);
      } finally {
        if (activeConversationIdRef.current === urlConversationId) {
          setLoading(false);
        }
      }
    }
    loadConversation();
  }, [urlConversationId, messages.length]);

  // Handle new conversation creation
  const handleConversationCreated = useCallback((newConversationId: string, newTitle: string) => {
    // Mark as recently created so we skip loading and remounting
    recentlyCreatedConversations.add(newConversationId);
    // Update our active ID BEFORE navigating so the useEffect above sees they match
    activeConversationIdRef.current = newConversationId;
    onConversationCreated(newConversationId, newTitle);
    // Update URL using React Router (replace so back button works correctly)
    navigate(`/conversations/${newConversationId}`, { replace: true });
  }, [onConversationCreated, navigate]);

  return (
    <AssistantPage
      key={pageKey}
      conversationId={activeConversationIdRef.current}
      initialMessages={messages}
      initialTitle={title}
      loadingConversation={loading}
      onConversationCreated={handleConversationCreated}
      onMessageSent={onMessageSent}
    />
  );
}

function AppContent() {
  const location = useLocation();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  // Load conversations from backend on mount
  useEffect(() => {
    async function loadConversations() {
      try {
        const response = await listConversations({ limit: 50 });
        setConversations(response.conversations.map(mapConversationSummary));
      } catch (error) {
        console.error('Failed to load conversations:', error);
      } finally {
        setLoading(false);
      }
    }
    loadConversations();
  }, []);

  // Called when a new conversation is created
  const handleConversationCreated = useCallback((conversationId: string, title: string) => {
    // Add to conversation list
    setConversations((prev) => {
      // Check if already exists
      if (prev.some((c) => c.id === conversationId)) {
        return prev.map((c) =>
          c.id === conversationId
            ? { ...c, title, time: formatTime(new Date()), group: 'today' as const }
            : c
        );
      }
      // Add new conversation at the top
      return [
        {
          id: conversationId,
          title,
          time: formatTime(new Date()),
          group: 'today' as const,
        },
        ...prev,
      ];
    });
  }, []);

  // Refresh conversation list to get latest updates
  const refreshConversations = useCallback(async () => {
    try {
      const response = await listConversations({ limit: 50 });
      setConversations(response.conversations.map(mapConversationSummary));
    } catch (error) {
      console.error('Failed to refresh conversations:', error);
    }
  }, []);

  // Determine variant based on route
  const isKnowledgePage = location.pathname === '/knowledge';
  const variant = isKnowledgePage ? 'page' : 'pinned';

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <AppShell variant={variant} conversations={conversations}>
      <Routes>
        <Route
          path="/"
          element={
            <ConversationRoute
              onConversationCreated={handleConversationCreated}
              onMessageSent={refreshConversations}
            />
          }
        />
        <Route
          path="/conversations/:conversationId"
          element={
            <ConversationRoute
              onConversationCreated={handleConversationCreated}
              onMessageSent={refreshConversations}
            />
          }
        />
        <Route path="/knowledge" element={<KnowledgePage />} />
      </Routes>
    </AppShell>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;

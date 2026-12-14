import { useState, useCallback, useRef, useEffect } from 'react';
import { marked } from 'marked';
import { Chat } from '../components/chat';
import { SourcePanel } from '../components/source';
import type { Message, Citation } from '../types';
import { askQuestion, getSourceOriginalUrl } from '../api/client';

const DEFAULT_SUGGESTIONS = [
  'What are the CURB-65 criteria?',
  'When should I escalate sepsis?',
  'What is the VTE risk assessment?',
];

interface AssistantPageProps {
  conversationId?: string;
  initialMessages?: Message[];
  initialTitle?: string;
  loadingConversation?: boolean;
  onConversationCreated?: (conversationId: string, title: string) => void;
  onMessageSent?: () => void;
}

export function AssistantPage({
  conversationId: initialConversationId,
  initialMessages = [],
  initialTitle,
  loadingConversation = false,
  onConversationCreated,
  onMessageSent,
}: AssistantPageProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState<string | undefined>(initialTitle);
  const [activeCitation, setActiveCitation] = useState<Citation | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string>('');
  const [sourceDetails, setSourceDetails] = useState<{
    sourceType: 'pdf' | 'html' | 'markdown';
    pageNumber?: number;
    sectionPath?: string[];
    externalUrl?: string;
    quote?: string;
  } | null>(null);

  // Track conversation ID, may be set by backend response
  const conversationIdRef = useRef<string | undefined>(initialConversationId);

  // Sync messages and title when props change (e.g., after loading from backend)
  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  useEffect(() => {
    setTitle(initialTitle);
  }, [initialTitle]);

  useEffect(() => {
    conversationIdRef.current = initialConversationId;
  }, [initialConversationId]);

  const handleSend = useCallback(async (question: string) => {
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: question,
    };

    // Add user message optimistically
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setLoading(true);

    try {
      // Send request with conversation ID if we have one
      const response = await askQuestion(question, conversationIdRef.current);

      // Update conversation ID and notify parent
      const isNewConversation = !conversationIdRef.current;
      conversationIdRef.current = response.conversationId;

      let assistantMessage: Message;
      if (response.status === 'declined') {
        assistantMessage = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: `<p>${response.reason || 'I cannot answer this question based on the available evidence.'}</p>`,
          citations: [],
        };
      } else {
        assistantMessage = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: formatAnswer(response.answer || ''),
          citations: response.citations,
        };
      }

      // Use functional update to ensure we have the latest messages
      setMessages((prev) => [...prev, assistantMessage]);

      // Generate title from first message if new conversation
      const newTitle = title || (question.length > 50 ? question.substring(0, 47) + '...' : question);
      if (!title) {
        setTitle(newTitle);
      }

      // Notify parent about new conversation
      if (isNewConversation) {
        onConversationCreated?.(response.conversationId, newTitle);
      }

      // Notify parent that a message was sent (to refresh conversation list)
      onMessageSent?.();
    } catch (error) {
      console.error('Error asking question:', error);
      const errorMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: '<p>Sorry, I was unable to process your question. Please try again.</p>',
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  }, [title, messages, onConversationCreated, onMessageSent]);

  const handleCitationClick = useCallback((citation: Citation) => {
    setActiveCitation(citation);

    // Determine source type from citation data
    let sourceType: 'pdf' | 'html' | 'markdown' = 'html';
    if (citation.sourceType === 'green-book') {
      sourceType = 'pdf';
    } else if (citation.sourceType === 'local-protocol') {
      sourceType = 'markdown';
    } else if (citation.sourceType === 'mhra') {
      sourceType = 'html';
    }

    // Build the URL to fetch original content
    const contentUrl = citation.sourceBlockId
      ? getSourceOriginalUrl(citation.sourceBlockId)
      : '';

    setSourceUrl(contentUrl);
    setSourceDetails({
      sourceType,
      pageNumber: citation.pageNumber ?? undefined,
      sectionPath: citation.sectionPath,
      externalUrl: citation.url || undefined,
      quote: citation.quote,
    });
  }, []);

  const handleCloseSource = useCallback(() => {
    setActiveCitation(null);
    setSourceUrl('');
    setSourceDetails(null);
  }, []);

  const showSplit = activeCitation !== null;

  return (
    <>
      <Chat
        title={title}
        messages={messages}
        onSend={handleSend}
        onCitationClick={handleCitationClick}
        activeCitationId={activeCitation?.id}
        loading={loading}
        loadingConversation={loadingConversation}
        suggestions={messages.length === 0 && !loadingConversation ? DEFAULT_SUGGESTIONS : undefined}
      />
      {showSplit && activeCitation && sourceUrl && (
        <SourcePanel
          sourceType={sourceDetails?.sourceType || 'html'}
          title={activeCitation.title}
          sourceUrl={sourceUrl}
          quote={sourceDetails?.quote}
          pageNumber={sourceDetails?.pageNumber}
          sectionPath={sourceDetails?.sectionPath}
          onClose={handleCloseSource}
        />
      )}
    </>
  );
}

// Configure marked once
marked.setOptions({
  gfm: true,
  breaks: true,
});

function formatAnswer(answer: string): string {
  // Parse markdown to HTML
  const html = marked.parse(answer) as string;

  return html || '<p>No answer available.</p>';
}

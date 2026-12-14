// === UI Types ===

// Citation (UI representation)
export interface Citation {
  id: number;
  /** Source block ID for fetching original content */
  sourceBlockId: string;
  layer: 'national_reference' | 'local_protocol';
  title: string;
  url: string | null;
  quote: string;
  /** Source type: green-book, mhra, local-protocol */
  sourceType?: string;
  /** Page number for PDF sources */
  pageNumber?: number | null;
  /** Section path for navigation */
  sectionPath?: string[];
}

// Message (UI-only state)
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: Citation[];
}

// Conversation for sidebar (UI state)
export interface Conversation {
  id: string;
  title: string;
  time: string;
  group: 'today' | 'earlier';
}

// === API Types ===

// Conversation message for API (deprecated - for legacy support)
export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
}

// POST /api/v1/ask
export interface AskRequest {
  question: string;
  conversationId?: string;
  history?: ConversationMessage[]; // deprecated
}

export interface AskResponse {
  status: 'answered' | 'declined';
  conversationId: string;
  answer?: string;
  reason?: string;
  citations: Citation[];
}

// GET /api/v1/conversations
export interface ConversationSummary {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface ListConversationsResponse {
  conversations: ConversationSummary[];
  total: number;
}

// GET /api/v1/conversations/:id
export interface ApiMessage {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  citations: Citation[];
  createdAt: string;
}

export interface ConversationDetail {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ApiMessage[];
}

// POST /api/v1/conversations
export interface CreateConversationRequest {
  title?: string;
}

// PATCH /api/v1/conversations/:id
export interface UpdateConversationRequest {
  title: string;
}

// GET /api/v1/documents
export interface DocumentSummary {
  id: string;
  sourceType: string;
  title: string;
  sourceUrl: string | null;
  activeVersionId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentsListResponse {
  documents: DocumentSummary[];
  total: number;
  limit: number;
  offset: number;
}

// GET /api/v1/documents/:id
export interface DocumentDetail extends DocumentSummary {
  sourceKey: string;
}

// GET /api/v1/documents/:id/versions
export interface VersionSummary {
  id: string;
  revision: number;
  contentHash: string;
  status: string;
  contentType: string;
  acquiredAt: string;
  publishedAt: string | null;
}

export interface VersionsListResponse {
  versions: VersionSummary[];
}

// GET /api/v1/documents/:id/versions/:versionId
export interface VersionStatus {
  id: string;
  documentId: string;
  revision: number;
  status: string;
  failedStage: string | null;
  failureReason: string | null;
  acquiredAt: string;
}

// GET /api/v1/health
export interface HealthCheckResult {
  status: 'healthy' | 'unhealthy';
  checks: {
    database: { status: string; latencyMs: number };
    nats: { status: string; latencyMs: number };
    minio: { status: string; latencyMs: number };
  };
}

// GET /api/v1/sources/:sourceBlockId
export interface SourceBlockDetail {
  id: string;
  documentVersionId: string;
  title: string;
  sourceType: string;
  sourceVersion: string | null;
  publishedAt: string | null;
  sectionPath: string[];
  pageNumber: number | null;
  clause: string | null;
  quote: string;
  sourceUrl: string | null;
}

// Document for UI table
export interface Document {
  id: string;
  title: string;
  sourceType: 'pdf' | 'html' | 'markdown' | string;
  pages?: number;
  addedAt: string;
  status: 'indexed' | 'indexing' | 'pending';
}

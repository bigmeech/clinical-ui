import type {
  AskResponse,
  DocumentsListResponse,
  DocumentDetail,
  VersionsListResponse,
  VersionStatus,
  HealthCheckResult,
  SourceBlockDetail,
  ListConversationsResponse,
  ConversationDetail,
  ConversationSummary,
} from '../types';

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(/\/$/, '');

// === Conversations API ===

/**
 * GET /api/v1/conversations
 * List conversations with pagination.
 */
export async function listConversations(options?: {
  limit?: number;
  offset?: number;
}): Promise<ListConversationsResponse> {
  const params = new URLSearchParams();
  if (options?.limit) params.set('limit', options.limit.toString());
  if (options?.offset) params.set('offset', options.offset.toString());

  const url = `${API_BASE_URL}/api/v1/conversations${params.toString() ? '?' + params.toString() : ''}`;
  const response = await fetch(url);

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `API error: ${response.status}`);
  }

  return response.json();
}

/**
 * GET /api/v1/conversations/:id
 * Get a conversation with all messages.
 */
export async function getConversation(id: string): Promise<ConversationDetail> {
  const response = await fetch(`${API_BASE_URL}/api/v1/conversations/${id}`);

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `API error: ${response.status}`);
  }

  return response.json();
}

/**
 * POST /api/v1/conversations
 * Create a new conversation.
 */
export async function createConversation(title?: string): Promise<ConversationSummary> {
  const response = await fetch(`${API_BASE_URL}/api/v1/conversations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `API error: ${response.status}`);
  }

  return response.json();
}

/**
 * DELETE /api/v1/conversations/:id
 * Delete a conversation.
 */
export async function deleteConversation(id: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/v1/conversations/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `API error: ${response.status}`);
  }
}

// === Assistant API ===

/**
 * POST /api/v1/ask
 * Ask a clinical question with conversation ID for context.
 */
export async function askQuestion(
  question: string,
  conversationId?: string,
): Promise<AskResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/ask`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ question, conversationId }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `API error: ${response.status}`);
  }

  return response.json();
}

/**
 * GET /api/v1/documents
 * List documents with pagination.
 */
export async function listDocuments(options?: {
  source?: string;
  limit?: number;
  offset?: number;
}): Promise<DocumentsListResponse> {
  const params = new URLSearchParams();
  if (options?.source) params.set('source', options.source);
  if (options?.limit) params.set('limit', options.limit.toString());
  if (options?.offset) params.set('offset', options.offset.toString());

  const url = `${API_BASE_URL}/api/v1/documents${params.toString() ? '?' + params.toString() : ''}`;
  const response = await fetch(url);

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `API error: ${response.status}`);
  }

  return response.json();
}

/**
 * GET /api/v1/documents/:id
 * Get document details.
 */
export async function getDocument(id: string): Promise<DocumentDetail> {
  const response = await fetch(`${API_BASE_URL}/api/v1/documents/${id}`);

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `API error: ${response.status}`);
  }

  return response.json();
}

/**
 * GET /api/v1/documents/:id/versions
 * List versions for a document.
 */
export async function listVersions(documentId: string): Promise<VersionsListResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/documents/${documentId}/versions`);

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `API error: ${response.status}`);
  }

  return response.json();
}

/**
 * GET /api/v1/documents/:id/versions/:versionId
 * Get version status.
 */
export async function getVersionStatus(
  documentId: string,
  versionId: string,
): Promise<VersionStatus> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/documents/${documentId}/versions/${versionId}`,
  );

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `API error: ${response.status}`);
  }

  return response.json();
}

/**
 * GET /api/v1/health
 * Health check endpoint.
 */
export async function healthCheck(): Promise<HealthCheckResult> {
  const response = await fetch(`${API_BASE_URL}/api/v1/health`);

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `API error: ${response.status}`);
  }

  return response.json();
}

/**
 * GET /api/v1/sources/:sourceBlockId
 * Get source block citation metadata.
 */
export async function getSourceBlock(sourceBlockId: string): Promise<SourceBlockDetail> {
  const response = await fetch(`${API_BASE_URL}/api/v1/sources/${sourceBlockId}`);

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `API error: ${response.status}`);
  }

  return response.json();
}

/**
 * GET /api/v1/sources/:sourceBlockId/original
 * Get URL for original content (for embedding/download).
 */
export function getSourceOriginalUrl(sourceBlockId: string): string {
  return `${API_BASE_URL}/api/v1/sources/${sourceBlockId}/original`;
}

// === Upload API ===

/**
 * Upload result from the API.
 */
export interface UploadResult {
  documentId: string;
  versionId: string;
  title: string;
  sourceType: string;
  contentType: string;
  contentHash: string;
  status: 'created' | 'unchanged';
}

/**
 * POST /api/v1/documents/upload
 * Upload a file to the knowledge base.
 *
 * @param file The file to upload
 * @param title Optional title (defaults to filename)
 * @param onProgress Optional progress callback (0-100)
 */
export async function uploadDocument(
  file: File,
  title?: string,
  onProgress?: (progress: number) => void,
): Promise<UploadResult> {
  const formData = new FormData();
  formData.append('file', file);
  if (title) {
    formData.append('title', title);
  }

  // Use XMLHttpRequest for progress tracking
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable && onProgress) {
        const progress = Math.round((event.loaded / event.total) * 100);
        onProgress(progress);
      }
    });

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const result = JSON.parse(xhr.responseText);
          resolve(result);
        } catch {
          reject(new Error('Invalid JSON response'));
        }
      } else {
        try {
          const error = JSON.parse(xhr.responseText);
          reject(new Error(error.message || `Upload failed: ${xhr.status}`));
        } catch {
          reject(new Error(`Upload failed: ${xhr.status}`));
        }
      }
    });

    xhr.addEventListener('error', () => {
      reject(new Error('Network error during upload'));
    });

    xhr.addEventListener('abort', () => {
      reject(new Error('Upload aborted'));
    });

    xhr.open('POST', `${API_BASE_URL}/api/v1/documents/upload`);
    xhr.send(formData);
  });
}

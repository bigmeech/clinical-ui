import { useState, useCallback, useEffect } from 'react';
import { Dropzone, UploadProgress, DocumentTable } from '../components/knowledge';
import type { Document } from '../types';
import { listDocuments, uploadDocument } from '../api/client';

interface Upload {
  id: string;
  fileName: string;
  progress: number;
  status: string;
}

export function KnowledgePage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const response = await listDocuments({ limit: 100 });
      setDocuments(
        response.documents.map((doc) => ({
          id: doc.id,
          title: doc.title,
          sourceType: doc.sourceType,
          addedAt: doc.createdAt,
          status: doc.activeVersionId ? 'indexed' : 'pending',
        }))
      );
      setTotal(response.total);
    } catch (error) {
      console.error('Error loading documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilesSelected = useCallback((files: File[]) => {
    // Create upload entries for each file
    const newUploads: Upload[] = files.map((file, index) => ({
      id: `upload-${Date.now()}-${index}`,
      fileName: file.name,
      progress: 0,
      status: 'Uploading',
    }));

    setUploads((prev) => [...prev, ...newUploads]);

    // Upload each file using the real API
    files.forEach((file, index) => {
      const uploadId = newUploads[index].id;

      uploadDocument(
        file,
        undefined, // Use default title from filename
        (progress) => {
          // Update progress
          setUploads((prev) =>
            prev.map((u) =>
              u.id === uploadId
                ? { ...u, progress, status: progress < 100 ? `Uploading ${progress}%` : 'Processing...' }
                : u
            )
          );
        }
      )
        .then((result) => {
          console.log('Upload successful:', result);
          // Remove from uploads list
          setUploads((prev) => prev.filter((u) => u.id !== uploadId));
          // Refresh document list
          loadDocuments();
        })
        .catch((error) => {
          console.error('Upload failed:', error);
          // Show error status briefly then remove
          setUploads((prev) =>
            prev.map((u) =>
              u.id === uploadId
                ? { ...u, progress: 0, status: `Failed: ${error.message}` }
                : u
            )
          );
          // Remove after delay
          setTimeout(() => {
            setUploads((prev) => prev.filter((u) => u.id !== uploadId));
          }, 5000);
        });
    });
  }, []);

  const filteredDocuments = searchQuery
    ? documents.filter((doc) =>
        doc.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : documents;

  const isEmpty = documents.length === 0 && uploads.length === 0 && !loading;

  if (isEmpty) {
    return (
      <main className="page">
        <div className="page__inner">
          <header className="page-header">
            <div className="page-header__text">
              <h1 className="page-header__title">Knowledge</h1>
              <p className="page-header__subtitle">The assistant answers only from these documents.</p>
            </div>
          </header>
          <Dropzone onFilesSelected={handleFilesSelected} isEmpty />
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <div className="page__inner">
        <header className="page-header">
          <div className="page-header__text">
            <h1 className="page-header__title">Knowledge</h1>
            <p className="page-header__subtitle">
              The assistant answers only from these documents.
              {total > 0 && ` (${total} total)`}
            </p>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="search">Search documents</label>
            <input
              className="field__input"
              id="search"
              type="search"
              placeholder="Name or keyword"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </header>

        <Dropzone onFilesSelected={handleFilesSelected} />

        {uploads.map((upload) => (
          <UploadProgress
            key={upload.id}
            fileName={upload.fileName}
            progress={upload.progress}
            status={upload.status}
          />
        ))}

        {loading ? (
          <div className="skeleton-group">
            <div className="skeleton skeleton--line" style={{ width: '100%' }}></div>
            <div className="skeleton skeleton--line" style={{ width: '80%' }}></div>
            <div className="skeleton skeleton--line" style={{ width: '90%' }}></div>
          </div>
        ) : filteredDocuments.length > 0 ? (
          <DocumentTable documents={filteredDocuments} />
        ) : (
          <p className="page-header__subtitle">No documents match your search.</p>
        )}
      </div>
    </main>
  );
}

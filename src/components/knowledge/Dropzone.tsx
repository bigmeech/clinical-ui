import { useCallback, useRef, useState } from 'react';
import { Icon } from '../common/Icon';

interface DropzoneProps {
  onFilesSelected: (files: File[]) => void;
  isEmpty?: boolean;
}

export function Dropzone({ onFilesSelected, isEmpty }: DropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      onFilesSelected(files);
    }
  }, [onFilesSelected]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      onFilesSelected(files);
    }
  }, [onFilesSelected]);

  const handleChooseFiles = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const className = `dropzone${isEmpty ? ' dropzone--empty' : ''}${isDragging ? ' dropzone--dragging' : ''}`;

  return (
    <div
      className={className}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.html,.md,.docx,.txt"
        onChange={handleFileSelect}
        style={{ display: 'none' }}
      />
      <Icon name="upload" size={24} />
      <h2 className={`dropzone__title${isEmpty ? ' dropzone__title--large' : ''}`}>
        {isEmpty ? 'Upload your first document' : 'Drop documents here'}
      </h2>
      <p className="dropzone__text">
        PDF, HTML, Markdown, DOCX or TXT. Guidelines, protocols, formularies, policies.
      </p>
      <button className="text-button" type="button" onClick={handleChooseFiles}>
        <Icon name="document" />
        Choose files
      </button>
      {isEmpty && (
        <p className="dropzone__note">
          Documents are processed locally and never shared outside your organisation.
        </p>
      )}
    </div>
  );
}

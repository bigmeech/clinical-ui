interface UploadProgressProps {
  fileName: string;
  progress: number;
  status?: string;
}

export function UploadProgress({ fileName, progress, status }: UploadProgressProps) {
  const displayStatus = status || `Uploading ${Math.round(progress)}%`;

  return (
    <div className="upload">
      <div className="upload__row">
        <span className="upload__name">{fileName}</span>
        <span className="upload__status">{displayStatus}</span>
      </div>
      <div
        className="progress"
        role="progressbar"
        aria-label="Upload progress"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="progress__bar" style={{ width: `${progress}%` }}></div>
      </div>
    </div>
  );
}

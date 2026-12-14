import type { ReactNode } from 'react';

interface IconProps {
  name: 'panel' | 'chat' | 'document' | 'plus' | 'send' | 'close' | 'chevron-left' | 'chevron-right' | 'link' | 'upload';
  size?: number;
}

export function Icon({ name, size = 18 }: IconProps) {
  const paths: Record<string, ReactNode> = {
    panel: <path d="M4 5h16v14H4V5zM9 5v14" />,
    chat: <path d="M4 5h16v11H9l-5 4V5z" />,
    document: (
      <>
        <path d="M5 4h10l4 4v12H5V4z" />
        <path d="M9 12h6M9 16h6" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    send: <path d="M5 12l14-7-5 14-3-6-6-1z" />,
    close: <path d="M6 6l12 12M6 18L18 6" />,
    'chevron-left': <path d="M15 6l-6 6 6 6" />,
    'chevron-right': <path d="M9 6l6 6-6 6" />,
    link: <path d="M10 14l4-4m-6 2a3 3 0 010-4l2-2a3 3 0 014 0m-4 8a3 3 0 010 4l-2 2a3 3 0 01-4 0" />,
    upload: <path d="M12 5v10M7 10l5-5 5 5M5 19h14" />,
  };

  return (
    <svg
      className="icon"
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

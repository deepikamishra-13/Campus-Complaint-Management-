import React from 'react';

export const BrandEmblem: React.FC<{ className?: string }> = ({ className = 'h-8 w-8' }) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M20 3L5 9.2V19.6C5 28.9 11.4 36.7 20 38.5C28.6 36.7 35 28.9 35 19.6V9.2L20 3Z"
      fill="#2563EB"
    />
    <path
      d="M20 6.2L8.2 11.1V19.5C8.2 26.8 13.2 33 20 34.7C26.8 33 31.8 26.8 31.8 19.5V11.1L20 6.2Z"
      fill="#1E3A8A"
    />
    <path
      d="M14.5 14.5H17.5V22.5C17.5 24.2 18.5 25.3 20 25.3C21.5 25.3 22.5 24.2 22.5 22.5V14.5H25.5V22.6C25.5 26 23.2 28.3 20 28.3C16.8 28.3 14.5 26 14.5 22.6V14.5Z"
      fill="#FFFFFF"
    />
    <path d="M12.5 12.2H27.5V14.2H12.5V12.2Z" fill="#93C5FD" />
  </svg>
);

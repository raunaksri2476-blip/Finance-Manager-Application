import React from 'react';

export const VynqroLogoMark: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M4.5 6.5L12.6 21.5H15.4L23.5 6.5H19.4L14 16.9L8.6 6.5H4.5Z"
      fill="#E5E7EB"
    />
    <path
      d="M11.2 6.5L14 11.9L16.8 6.5H11.2Z"
      fill="#8E95A2"
    />
  </svg>
);

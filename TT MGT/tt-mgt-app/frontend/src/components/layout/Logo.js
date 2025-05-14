import React from 'react';
import './Logo.css'; // Import the CSS file

const Logo = ({ className = '', size = 'medium' }) => {
  const logoUrl = 'https://i.postimg.cc/QxFVj89f/TIMETABLE-MANAGER.png';

  // Directly use Tailwind classes based on size prop
  let sizeClass = 'h-12'; // Default medium size

  if (size === 'nano') sizeClass = 'h-4';  // Increased from h-2
  else if (size === 'micro') sizeClass = 'h-6';  // Increased from h-3
  else if (size === 'tiny') sizeClass = 'h-8';   // Increased from h-5
  else if (size === 'small') sizeClass = 'h-10'; // Increased from h-8
  else if (size === 'large') sizeClass = 'h-16';

  return (
    <img
      src={logoUrl}
      alt="SchedulEase Logo"
      className={`logo ${sizeClass} ${className}`}
    />
  );
};

export default Logo;

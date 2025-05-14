import React from 'react';
import { FaCheckCircle, FaExclamationTriangle, FaInfoCircle, FaTimesCircle } from 'react-icons/fa';

export const Alert = ({ type = 'info', message, onClose }) => {
  const alertStyles = {
    success: {
      bg: 'bg-green-100',
      border: 'border-green-500',
      text: 'text-green-800',
      icon: <FaCheckCircle className="text-green-500" />,
    },
    error: {
      bg: 'bg-red-100',
      border: 'border-red-500',
      text: 'text-red-800',
      icon: <FaTimesCircle className="text-red-500" />,
    },
    warning: {
      bg: 'bg-yellow-100',
      border: 'border-yellow-500',
      text: 'text-yellow-800',
      icon: <FaExclamationTriangle className="text-yellow-500" />,
    },
    info: {
      bg: 'bg-blue-100',
      border: 'border-blue-500',
      text: 'text-blue-800',
      icon: <FaInfoCircle className="text-blue-500" />,
    },
  };

  const style = alertStyles[type] || alertStyles.info;

  return (
    <div
      className={`${style.bg} ${style.border} ${style.text} border-l-4 p-4 mb-4 rounded`}
      role="alert"
    >
      <div className="flex items-center">
        <div className="mr-2">{style.icon}</div>
        <div className="flex-grow">{message}</div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
            aria-label="Close"
          >
            <span className="text-xl">&times;</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default Alert;

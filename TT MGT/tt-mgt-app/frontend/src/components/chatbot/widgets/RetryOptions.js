import React from 'react';

const RetryOptions = (props) => {
  const handleReset = () => {
    props.actionProvider.resetChat();
  };

  return (
    <div className="retry-options">
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-3">
        <p className="text-yellow-800 mb-2">
          No available slots were found with your current preferences. You can:
        </p>
        <ul className="list-disc list-inside text-sm text-yellow-700 mb-3">
          <li>Try a different day of the week</li>
          <li>Choose a different time range</li>
          <li>Select a different duration</li>
          <li>Try a different student group</li>
        </ul>
        <button
          className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded transition-colors"
          onClick={handleReset}
        >
          Start Over
        </button>
      </div>
    </div>
  );
};

export default RetryOptions;

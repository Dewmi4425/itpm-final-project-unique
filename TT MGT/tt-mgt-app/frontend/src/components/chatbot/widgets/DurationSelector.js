import React from 'react';

const DurationSelector = (props) => {
  const durations = [
    { text: "30 minutes", value: 30, icon: "⏱️" },
    { text: "1 hour", value: 60, icon: "🕐" },
    { text: "1.5 hours", value: 90, icon: "🕜" },
    { text: "2 hours", value: 120, icon: "🕑" },
    { text: "2.5 hours", value: 150, icon: "🕝" },
    { text: "3 hours", value: 180, icon: "🕒" },
  ];

  const handleDurationClick = (duration) => {
    props.actionProvider.setDuration(duration.value);
  };

  return (
    <div className="duration-selector">
      <div className="grid grid-cols-2 gap-2">
        {durations.map((duration) => (
          <button
            key={duration.value}
            className="flex items-center justify-center p-2 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-lg transition-colors"
            onClick={() => handleDurationClick(duration)}
          >
            <span className="mr-2">{duration.icon}</span>
            <span>{duration.text}</span>
          </button>
        ))}
      </div>
      <div className="text-xs text-gray-500 mt-2">
        Or type a duration (e.g., "1 hour" or "45 minutes")
      </div>
    </div>
  );
};

export default DurationSelector;

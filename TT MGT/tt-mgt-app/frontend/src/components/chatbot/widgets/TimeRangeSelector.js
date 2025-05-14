import React from 'react';

const TimeRangeSelector = (props) => {
  const timeRanges = [
    { text: "Morning (9AM-12PM)", value: "09:00-12:00", icon: "🌅" },
    { text: "Afternoon (1PM-5PM)", value: "13:00-17:00", icon: "🌇" },
    { text: "Early (9AM-11AM)", value: "09:00-11:00", icon: "🕘" },
    { text: "Mid-day (11AM-2PM)", value: "11:00-14:00", icon: "🕛" },
    { text: "Late (2PM-5PM)", value: "14:00-17:00", icon: "🕝" },
  ];

  const handleTimeRangeClick = (timeRange) => {
    props.actionProvider.setPreferredTimeRange(timeRange.value);
  };

  const handleSkip = () => {
    props.actionProvider.skipPreferredTimeRange();
  };

  return (
    <div className="time-range-selector">
      <div className="grid grid-cols-2 gap-2 mb-2">
        {timeRanges.map((timeRange) => (
          <button
            key={timeRange.value}
            className="flex items-center justify-center p-2 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-lg transition-colors"
            onClick={() => handleTimeRangeClick(timeRange)}
          >
            <span className="mr-2">{timeRange.icon}</span>
            <span className="text-sm">{timeRange.text}</span>
          </button>
        ))}
      </div>
      <button
        className="w-full p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors text-sm"
        onClick={handleSkip}
      >
        No preference
      </button>
      <div className="text-xs text-gray-500 mt-2">
        Or type a preference (e.g., "morning" or "afternoon")
      </div>
    </div>
  );
};

export default TimeRangeSelector;

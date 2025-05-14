import React from 'react';

const DaySelector = (props) => {
  const days = [
    { text: "Monday", value: "monday", icon: "📅" },
    { text: "Tuesday", value: "tuesday", icon: "📅" },
    { text: "Wednesday", value: "wednesday", icon: "📅" },
    { text: "Thursday", value: "thursday", icon: "📅" },
    { text: "Friday", value: "friday", icon: "📅" },
  ];

  const handleDayClick = (day) => {
    props.actionProvider.setPreferredDay(day.value);
  };

  const handleSkip = () => {
    props.actionProvider.skipPreferredDay();
  };

  return (
    <div className="day-selector">
      <div className="grid grid-cols-3 gap-2 mb-2">
        {days.map((day) => (
          <button
            key={day.value}
            className="flex flex-col items-center justify-center p-2 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-lg transition-colors"
            onClick={() => handleDayClick(day)}
          >
            <span className="mb-1">{day.icon}</span>
            <span className="text-sm">{day.text}</span>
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
        Or type a day (e.g., "Monday")
      </div>
    </div>
  );
};

export default DaySelector;

import React from 'react';

const EventTypeOptions = (props) => {
  const options = [
    {
      text: "Guest Lecture",
      value: "guest_lecture",
      icon: "🎓",
    },
    {
      text: "Workshop",
      value: "workshop",
      icon: "🛠️",
    },
    {
      text: "Seminar",
      value: "seminar",
      icon: "📊",
    },
    {
      text: "Other",
      value: "other",
      icon: "📝",
    },
  ];

  const handleOptionClick = (option) => {
    props.actionProvider.handleEventTypeSelection(option.value);
  };

  return (
    <div className="options-container">
      <div className="grid grid-cols-2 gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            className="flex items-center justify-center p-3 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-lg transition-colors"
            onClick={() => handleOptionClick(option)}
          >
            <span className="mr-2 text-xl">{option.icon}</span>
            <span>{option.text}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default EventTypeOptions;

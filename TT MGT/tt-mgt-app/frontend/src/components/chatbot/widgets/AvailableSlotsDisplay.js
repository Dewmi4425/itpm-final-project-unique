import React, { useState } from 'react';

const AvailableSlotsDisplay = (props) => {
  const [selectedDay, setSelectedDay] = useState(null);
  const { availableSlots } = props.state;

  // Format day name for display
  const formatDay = (day) => {
    return day.charAt(0).toUpperCase() + day.slice(1);
  };

  // Get all available days
  const availableDays = Object.keys(availableSlots);

  // If no day is selected and we have days, select the first one
  if (!selectedDay && availableDays.length > 0) {
    setSelectedDay(availableDays[0]);
  }

  const handleDayClick = (day) => {
    setSelectedDay(day);
  };

  // No slot selection needed - just display available slots
  const handleSlotClick = (slot) => {
    // Just log the slot for debugging
    console.log('Slot clicked:', slot);
  };

  if (availableDays.length === 0) {
    return (
      <div className="text-center p-3 bg-red-50 text-red-700 rounded-lg">
        No available slots found. Please try different preferences.
      </div>
    );
  }

  return (
    <div className="available-slots-display">
      {/* Day tabs */}
      <div className="flex mb-2 overflow-x-auto sticky top-0 bg-white z-10 pb-1">
        {availableDays.map((day) => (
          <button
            key={day}
            className={`px-3 py-1 mr-1 rounded-t-lg text-sm ${
              selectedDay === day
                ? 'bg-blue-500 text-white'
                : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
            }`}
            onClick={() => handleDayClick(day)}
          >
            {formatDay(day)}
          </button>
        ))}
      </div>

      {/* Slots for selected day */}
      <div className="max-h-[350px] overflow-y-auto pr-1">
        {selectedDay &&
          availableSlots[selectedDay].map((slot, index) => (
            <button
              key={index}
              className="w-full flex justify-between items-center p-2 mb-1 bg-blue-50 hover:bg-blue-100 text-blue-800 rounded transition-colors"
              onClick={() => handleSlotClick(slot)}
            >
              <div className="flex items-center">
                <span className="text-blue-500 mr-2">⏰</span>
                <span>
                  {slot.startTime} - {slot.endTime}
                </span>
              </div>
              <div className="text-sm text-gray-600">
                {slot.hall.name} ({slot.hall.type})
              </div>
            </button>
          ))}
      </div>

      <div className="text-xs text-gray-500 mt-2 sticky bottom-0 bg-white pt-1">
        These are the top 5 recommended slots that don't conflict with the student group's lectures or labs
      </div>
    </div>
  );
};

export default AvailableSlotsDisplay;

import React, { useState, useEffect } from 'react';

const StaffAvailabilityForm = ({ staff, onSave, onCancel }) => {
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
  
  // Initialize availability from staff data or create empty structure
  const initializeAvailability = () => {
    const result = {};
    days.forEach(day => {
      result[day] = staff?.availability?.[day] || [];
    });
    return result;
  };
  
  const [availability, setAvailability] = useState(initializeAvailability());
  const [selectedDay, setSelectedDay] = useState('monday');
  const [timeSlot, setTimeSlot] = useState({ start: '9:00 AM', end: '10:00 AM' });
  const [error, setError] = useState('');
  
  // Time options from 9 AM to 5 PM
  const timeOptions = [
    '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
    '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM'
  ];
  
  // Update availability when staff changes
  useEffect(() => {
    setAvailability(initializeAvailability());
  }, [staff]);
  
  // Handle adding a time slot
  const handleAddTimeSlot = () => {
    // Validate time slot
    if (timeSlot.start === timeSlot.end) {
      setError('Start and end times cannot be the same');
      return;
    }
    
    // Check if start time is before end time
    const startIndex = timeOptions.indexOf(timeSlot.start);
    const endIndex = timeOptions.indexOf(timeSlot.end);
    
    if (startIndex >= endIndex) {
      setError('End time must be after start time');
      return;
    }
    
    // Check for overlapping time slots
    const isOverlapping = availability[selectedDay].some(slot => {
      const slotStartIndex = timeOptions.indexOf(slot.start);
      const slotEndIndex = timeOptions.indexOf(slot.end);
      
      return (
        (startIndex < slotEndIndex && endIndex > slotStartIndex) ||
        (startIndex === slotStartIndex && endIndex === slotEndIndex)
      );
    });
    
    if (isOverlapping) {
      setError('Time slot overlaps with an existing slot');
      return;
    }
    
    setError('');
    
    // Add time slot to the selected day
    const updatedAvailability = {
      ...availability,
      [selectedDay]: [
        ...availability[selectedDay],
        { ...timeSlot }
      ]
    };
    
    // Sort time slots by start time
    updatedAvailability[selectedDay].sort((a, b) => 
      timeOptions.indexOf(a.start) - timeOptions.indexOf(b.start)
    );
    
    setAvailability(updatedAvailability);
  };
  
  // Handle removing a time slot
  const handleRemoveTimeSlot = (day, index) => {
    const updatedAvailability = {
      ...availability,
      [day]: [
        ...availability[day].slice(0, index),
        ...availability[day].slice(index + 1)
      ]
    };
    
    setAvailability(updatedAvailability);
  };
  
  // Handle saving availability
  const handleSave = () => {
    onSave(availability);
  };
  
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-semibold mb-4">
        {staff ? `Staff Availability: ${staff.fullName}` : 'Staff Availability'}
      </h2>
      
      {/* Add Time Slot Form */}
      <div className="bg-gray-50 p-4 rounded-lg mb-6">
        <h3 className="font-medium mb-3">Add Availability</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Day</label>
            <select
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {days.map(day => (
                <option key={day} value={day}>
                  {day.charAt(0).toUpperCase() + day.slice(1)}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
            <select
              value={timeSlot.start}
              onChange={(e) => setTimeSlot({ ...timeSlot, start: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {timeOptions.map(time => (
                <option key={`start-${time}`} value={time}>
                  {time}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
            <select
              value={timeSlot.end}
              onChange={(e) => setTimeSlot({ ...timeSlot, end: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {timeOptions.map(time => (
                <option key={`end-${time}`} value={time}>
                  {time}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        {error && (
          <div className="mt-2 text-red-600 text-sm">{error}</div>
        )}
        
        <button
          onClick={handleAddTimeSlot}
          className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md"
        >
          Add Time Slot
        </button>
      </div>
      
      {/* Current Availability */}
      <div>
        <h3 className="font-medium mb-3">Current Availability</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {days.map(day => (
            <div key={day} className="border rounded-md p-3">
              <h4 className="font-medium mb-2 capitalize">{day}</h4>
              
              {availability[day] && availability[day].length > 0 ? (
                <ul className="space-y-2">
                  {availability[day].map((slot, index) => (
                    <li key={index} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                      <span>
                        {slot.start} - {slot.end}
                      </span>
                      <button
                        onClick={() => handleRemoveTimeSlot(day, index)}
                        className="text-red-500 hover:text-red-700"
                        title="Remove"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500 text-sm italic">No availability set</p>
              )}
            </div>
          ))}
        </div>
      </div>
      
      <div className="mt-6 flex justify-end space-x-3">
        {onCancel && (
          <button
            onClick={onCancel}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
        )}
        <button
          onClick={handleSave}
          className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
        >
          Save Changes
        </button>
      </div>
    </div>
  );
};

export default StaffAvailabilityForm;

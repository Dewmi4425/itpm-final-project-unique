import React, { useState, useEffect, useRef } from 'react';
import { FaArrowDown, FaArrowUp, FaPlus, FaTimes, FaTrash, FaSave, FaRegClock } from 'react-icons/fa';

const StaffAvailabilityModal = ({ staff, onClose, onUpdateAvailability }) => {
  // Refs for scrolling
  const currentAvailabilityRef = useRef(null);
  const addAvailabilityRef = useRef(null);
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];

  // Time slots from 9 AM to 5 PM
  const timeOptions = [];
  for (let hour = 9; hour <= 17; hour++) {
    const formattedHour = hour.toString().padStart(2, '0');
    timeOptions.push(`${formattedHour}:00`);
  }

  // Initialize availability structure
  const initializeAvailability = () => {
    console.log('Staff data:', JSON.stringify(staff, null, 2));

    // Create empty structure first
    const result = {};
    days.forEach(day => {
      result[day] = [];
    });

    // If staff has availability data, use it
    if (staff.availability) {
      console.log('Staff availability:', JSON.stringify(staff.availability, null, 2));

      // Process each day's availability
      days.forEach(day => {
        if (staff.availability[day] && Array.isArray(staff.availability[day]) && staff.availability[day].length > 0) {
          console.log(`Processing ${day} with ${staff.availability[day].length} slots`);

          // Process each time slot for this day
          staff.availability[day].forEach(slot => {
            if (!slot || !slot.start || !slot.end) {
              console.log('Invalid slot data, skipping:', JSON.stringify(slot, null, 2));
              return;
            }

            console.log(`Adding slot for ${day}:`, JSON.stringify(slot, null, 2));

            // Add the slot to the appropriate day
            result[day].push({
              start: slot.start,
              end: slot.end
            });
          });
        } else {
          console.log(`No valid slots found for ${day}`);
        }
      });
    } else {
      console.log('No availability data found for staff');
    }

    console.log('Final availability structure:', JSON.stringify(result, null, 2));
    return result;
  };

  const [availability, setAvailability] = useState(initializeAvailability());
  const [selectedDay, setSelectedDay] = useState('monday');
  const [timeSlot, setTimeSlot] = useState({ start: '09:00', end: '10:00' });
  const [error, setError] = useState('');

  useEffect(() => {
    // Re-initialize availability when staff changes
    setAvailability(initializeAvailability());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [staff]);

  const handleAddTimeSlot = () => {
    // Validate time slot
    if (timeSlot.start >= timeSlot.end) {
      setError('End time must be after start time');
      return;
    }

    // Check for overlapping time slots
    const isOverlapping = (availability[selectedDay] || []).some(slot => {
      return (timeSlot.start < slot.end && timeSlot.end > slot.start);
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
        ...(availability[selectedDay] || []),
        { ...timeSlot }
      ]
    };

    // Sort time slots by start time
    updatedAvailability[selectedDay].sort((a, b) => a.start.localeCompare(b.start));

    setAvailability(updatedAvailability);
  };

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

  // Scroll functions
  const scrollToCurrentAvailability = () => {
    if (currentAvailabilityRef.current) {
      currentAvailabilityRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToAddAvailability = () => {
    if (addAvailabilityRef.current) {
      addAvailabilityRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSave = () => {
    console.log('Current availability state:', JSON.stringify(availability, null, 2));

    // The new availability structure is already in the correct format for the backend
    // We just need to make sure all days are included
    const backendAvailability = { ...availability };

    // Ensure all days are included
    days.forEach(day => {
      if (!backendAvailability[day]) {
        backendAvailability[day] = [];
      }
    });

    console.log('Final availability data to save:', JSON.stringify(backendAvailability, null, 2));

    // Check if we have any time slots
    let hasTimeSlots = false;
    days.forEach(day => {
      if (backendAvailability[day] && backendAvailability[day].length > 0) {
        hasTimeSlots = true;
      }
    });

    if (!hasTimeSlots) {
      console.warn('Warning: No availability time slots to save!');
    }

    // Call the update function with the staff ID and availability data
    console.log(`Calling onUpdateAvailability with staff ID: ${staff._id}`);
    onUpdateAvailability(staff._id, backendAvailability);
    onClose();
  };

  const formatTime = (time) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center z-50 pt-10 pb-10 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-3xl relative my-auto">
        {/* Scroll indicator at the top */}
        <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white px-4 py-1 rounded-t-lg shadow-lg flex items-center">
          <FaArrowDown className="mr-2 animate-bounce" />
          <span>Scroll down to see all options</span>
        </div>

        {/* Fixed navigation buttons */}
        <div className="fixed right-4 bottom-20 flex flex-col space-y-2 z-50">
          <button
            onClick={scrollToTop}
            className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full shadow-lg"
            title="Scroll to top"
          >
            <FaArrowUp />
          </button>
          <button
            onClick={scrollToAddAvailability}
            className="bg-green-600 hover:bg-green-700 text-white p-3 rounded-full shadow-lg"
            title="Add availability"
          >
            <FaPlus />
          </button>
          <button
            onClick={scrollToCurrentAvailability}
            className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full shadow-lg"
            title="View current availability"
          >
            <FaArrowDown />
          </button>
        </div>

        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold flex items-center">
            <FaRegClock className="mr-2 text-blue-600" />
            Staff Availability: {staff.name}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
            title="Close"
          >
            <FaTimes className="h-6 w-6" />
          </button>
        </div>

        {/* Staff Info */}
        <div className="bg-blue-50 p-4 rounded-lg mb-6 border-l-4 border-blue-500">
          <div className="font-medium">{staff.name} ({staff.staffId})</div>
          <div className="text-sm text-gray-600">
            {staff.type === 'lecturer' ? 'Lecturer' : 'Lab Instructor'} • {staff.specialization}
          </div>
        </div>

        {/* Add Time Slot Form */}
        <div ref={addAvailabilityRef} className="bg-gray-50 p-4 rounded-lg mb-6 border border-gray-200">
          <h3 className="font-semibold mb-3 flex items-center text-lg">
            <FaPlus className="mr-2 text-green-600" />
            Add Availability
          </h3>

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
                    {formatTime(time)}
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
                    {formatTime(time)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div className="mt-2 text-red-600 text-sm bg-red-50 p-2 rounded border border-red-200">
              {error}
            </div>
          )}

          <button
            onClick={handleAddTimeSlot}
            className="mt-4 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md flex items-center"
          >
            <FaPlus className="mr-2" />
            Add Time Slot
          </button>
        </div>

        {/* Current Availability */}
        <div ref={currentAvailabilityRef}>
          <h3 className="font-semibold mb-3 flex items-center text-lg">
            <FaRegClock className="mr-2 text-blue-600" />
            Current Availability
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {days.map(day => (
              <div key={day} className="border rounded-md p-3 hover:shadow-md transition-shadow">
                <h4 className="font-medium mb-2 capitalize bg-gray-100 p-2 rounded">{day}</h4>

                {availability[day] && availability[day].length > 0 ? (
                  <>
                    {availability[day].length > 3 && (
                      <div className="text-xs text-blue-600 mb-1 flex items-center justify-center bg-blue-50 p-1 rounded">
                        <FaArrowDown className="mr-1 animate-bounce" />
                        <span>Scroll to see all {availability[day].length} time slots</span>
                      </div>
                    )}
                    <ul className="space-y-2 max-h-40 overflow-y-auto border border-gray-200 rounded p-1">
                      {availability[day].map((slot, index) => (
                        <li key={index} className="flex justify-between items-center bg-gray-50 p-2 rounded border border-gray-100">
                          <span className="font-medium">
                            {formatTime(slot.start)} - {formatTime(slot.end)}
                          </span>
                          <button
                            onClick={() => handleRemoveTimeSlot(day, index)}
                            className="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 rounded"
                            title="Remove time slot"
                          >
                            <FaTrash className="h-4 w-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p className="text-gray-500 text-sm italic bg-gray-50 p-2 rounded">No availability set</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Prominent Save/Cancel Button Bar - Fixed at bottom */}
        <div className="fixed bottom-0 left-0 right-0 flex justify-center z-50 pointer-events-none">
          <div className="bg-white shadow-lg border border-gray-200 rounded-t-lg p-4 max-w-3xl w-full flex justify-end space-x-4 pointer-events-auto">
            <button
              onClick={onClose}
              className="px-6 py-3 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 flex items-center font-medium"
            >
              <FaTimes className="mr-2" />
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center font-medium shadow-md"
            >
              <FaSave className="mr-2" />
              Save Changes
            </button>
          </div>
        </div>

        {/* Spacer to prevent content from being hidden behind fixed button bar */}
        <div className="h-24"></div>
      </div>
    </div>
  );
};

export default StaffAvailabilityModal;

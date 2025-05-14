import React, { useState, useEffect } from 'react';

const StaffAvailability = ({ staff }) => {
  const [selectedDay, setSelectedDay] = useState('monday');
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];

  // Format time for display
  const formatTime = (time) => {
    if (!time) return '';

    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
  };

  // Get all time slots from 9 AM to 5 PM
  const timeSlots = [];
  for (let hour = 9; hour <= 17; hour++) {
    timeSlots.push(`${hour.toString().padStart(2, '0')}:00`);
  }

  // Check if staff is available at a specific time slot
  const isAvailable = (day, time) => {
    if (!staff.availability || !staff.availability[day]) return false;

    return staff.availability[day].some(slot => {
      const startTime = slot.start;
      const endTime = slot.end;
      return time >= startTime && time < endTime;
    });
  };

  // Get the slot details for a specific time
  const getSlotDetails = (day, time) => {
    if (!staff.availability || !staff.availability[day]) return null;

    const slot = staff.availability[day].find(s => {
      return time >= s.start && time < s.end;
    });

    return slot;
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h3 className="text-lg font-semibold mb-4">Staff Availability</h3>

      {/* Staff Info */}
      <div className="mb-4 p-3 bg-blue-50 rounded-lg">
        <div className="font-medium text-lg">{staff.name}</div>
        <div className="text-sm text-gray-600">
          {staff.staffId} • {staff.type === 'lecturer' ? 'Lecturer' : 'Lab Instructor'}
        </div>
        {staff.specialization && (
          <div className="text-sm text-gray-600">
            Specialization: {staff.specialization}
          </div>
        )}
      </div>

      {/* Day Selector */}
      <div className="mb-4">
        <div className="flex border-b">
          {days.map(day => (
            <button
              key={day}
              className={`px-4 py-2 font-medium text-sm ${
                selectedDay === day
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setSelectedDay(day)}
            >
              {day.charAt(0).toUpperCase() + day.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Availability Grid */}
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr>
              <th className="px-4 py-2 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Time
              </th>
              <th className="px-4 py-2 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {timeSlots.map((time, index) => {
              const available = isAvailable(selectedDay, time);
              const slotDetails = getSlotDetails(selectedDay, time);
              const nextTime = index < timeSlots.length - 1 ? timeSlots[index + 1] : '18:00';

              return (
                <tr key={time} className={available ? 'bg-green-50' : ''}>
                  <td className="px-4 py-2 whitespace-nowrap text-sm">
                    {formatTime(time)} - {formatTime(nextTime)}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    {available ? (
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        Available
                      </span>
                    ) : (
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                        Unavailable
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* No Availability Message */}
      {(!staff.availability ||
        !staff.availability[selectedDay] ||
        staff.availability[selectedDay].length === 0) && (
        <div className="text-center py-4 text-gray-500">
          No availability set for {selectedDay.charAt(0).toUpperCase() + selectedDay.slice(1)}.
        </div>
      )}

      {/* Summary */}
      <div className="mt-4 text-sm text-gray-600">
        <div className="font-medium">Availability Summary:</div>
        <ul className="mt-2 space-y-1">
          {days.map(day => {
            const dayAvailability = staff.availability && staff.availability[day];
            const availableHours = dayAvailability
              ? dayAvailability.reduce((total, slot) => {
                  const start = new Date(`2000-01-01T${slot.start}`);
                  const end = new Date(`2000-01-01T${slot.end}`);
                  return total + (end - start) / (1000 * 60 * 60);
                }, 0)
              : 0;

            return (
              <li key={day} className="flex justify-between">
                <span>{day.charAt(0).toUpperCase() + day.slice(1)}:</span>
                <span>
                  {availableHours > 0
                    ? `${availableHours} hour${availableHours !== 1 ? 's' : ''}`
                    : 'Not available'}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default StaffAvailability;

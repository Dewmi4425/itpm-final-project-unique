import React, { useState, useEffect } from 'react';

const StaffManagementForm = ({ editingStaff, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    type: 'lecturer', // Changed from staffType to type to match backend
    specialization: 'IT',
    availability: {}
  });

  const [availabilityForm, setAvailabilityForm] = useState({
    day: 'monday',
    startTime: '09:00',
    endTime: '10:00'
  });

  const [availabilityError, setAvailabilityError] = useState('');

  // Days and time options
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
  const timeOptions = [];
  for (let hour = 9; hour <= 17; hour++) {
    const formattedHour = hour.toString().padStart(2, '0');
    timeOptions.push(`${formattedHour}:00`);
  }

  // Initialize form with editing staff data if available
  useEffect(() => {
    if (editingStaff) {
      setFormData({
        name: editingStaff.name || '',
        email: editingStaff.email || '',
        password: '', // Password field is empty when editing
        type: editingStaff.type || 'lecturer',
        specialization: editingStaff.specialization || 'IT',
        availability: editingStaff.availability || {
          monday: [],
          tuesday: [],
          wednesday: [],
          thursday: [],
          friday: []
        }
      });
    } else {
      // Reset form for new staff
      setFormData({
        name: '',
        email: '',
        password: '',
        type: 'lecturer',
        specialization: 'IT',
        availability: {
          monday: [],
          tuesday: [],
          wednesday: [],
          thursday: [],
          friday: []
        }
      });
    }
  }, [editingStaff]);

  // Initialize availability with empty arrays for each day
  useEffect(() => {
    const initialAvailability = { ...formData.availability };
    days.forEach(day => {
      if (!initialAvailability[day]) {
        initialAvailability[day] = [];
      }
    });
    setFormData(prev => ({ ...prev, availability: initialAvailability }));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAvailabilityChange = (e) => {
    const { name, value } = e.target;
    setAvailabilityForm(prev => ({ ...prev, [name]: value }));
  };

  const handleAddTimeSlot = () => {
    const { day, startTime, endTime } = availabilityForm;

    // Validate time slot
    if (startTime >= endTime) {
      setAvailabilityError('End time must be after start time');
      return;
    }

    // Check for overlapping time slots
    const isOverlapping = (formData.availability[day] || []).some(slot => {
      return (startTime < slot.end && endTime > slot.start);
    });

    if (isOverlapping) {
      setAvailabilityError('Time slot overlaps with an existing slot');
      return;
    }

    setAvailabilityError('');

    // Add time slot to the selected day
    const updatedAvailability = {
      ...formData.availability,
      [day]: [
        ...(formData.availability[day] || []),
        { start: startTime, end: endTime }
      ]
    };

    // Sort time slots by start time
    updatedAvailability[day].sort((a, b) => a.start.localeCompare(b.start));

    setFormData(prev => ({ ...prev, availability: updatedAvailability }));
  };

  const handleRemoveTimeSlot = (day, index) => {
    const updatedAvailability = {
      ...formData.availability,
      [day]: [
        ...formData.availability[day].slice(0, index),
        ...formData.availability[day].slice(index + 1)
      ]
    };
    setFormData(prev => ({ ...prev, availability: updatedAvailability }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const formatTime = (time) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-8">
      <h3 className="text-xl font-semibold mb-4">
        {editingStaff ? 'Edit Staff Member' : 'Add New Staff Member'}
      </h3>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Basic Information */}
          <div>
            <h4 className="font-medium text-gray-700 mb-3">Basic Information</h4>

            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="name">
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                placeholder="Full Name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
                Password {editingStaff ? '(Leave blank to keep current)' : ''}
              </label>
              <input
                id="password"
                name="password"
                type="password"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                placeholder={editingStaff ? "Leave blank to keep current password" : "Enter password"}
                value={formData.password}
                onChange={handleChange}
                required={!editingStaff}
              />
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="type">
                Staff Type
              </label>
              <select
                id="type"
                name="type"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                value={formData.type}
                onChange={handleChange}
                required
              >
                <option value="lecturer">Lecturer</option>
                <option value="lab-instructor">Lab Instructor</option>
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="specialization">
                Specialization
              </label>
              <select
                id="specialization"
                name="specialization"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                value={formData.specialization}
                onChange={handleChange}
                required
              >
                <option value="IT">Information Technology (IT)</option>
                <option value="SE">Software Engineering (SE)</option>
                <option value="DS">Data Science (DS)</option>
              </select>
            </div>
          </div>

          {/* Availability Management */}
          <div>
            <h4 className="font-medium text-gray-700 mb-3">Availability Management</h4>

            <div className="bg-gray-50 p-4 rounded-lg mb-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Day</label>
                  <select
                    name="day"
                    value={availabilityForm.day}
                    onChange={handleAvailabilityChange}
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
                    name="startTime"
                    value={availabilityForm.startTime}
                    onChange={handleAvailabilityChange}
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
                    name="endTime"
                    value={availabilityForm.endTime}
                    onChange={handleAvailabilityChange}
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

              {availabilityError && (
                <div className="mt-2 text-red-600 text-sm">{availabilityError}</div>
              )}

              <button
                type="button"
                onClick={handleAddTimeSlot}
                className="mt-3 bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-md text-sm"
              >
                Add Time Slot
              </button>
            </div>

            <div className="max-h-64 overflow-y-auto border rounded-md p-3">
              <h5 className="font-medium mb-2">Current Availability</h5>

              {days.map(day => (
                <div key={day} className="mb-3">
                  <h6 className="text-sm font-medium capitalize">{day}</h6>

                  {formData.availability[day] && formData.availability[day].length > 0 ? (
                    <ul className="mt-1 space-y-1">
                      {formData.availability[day].map((slot, index) => (
                        <li key={index} className="flex justify-between items-center bg-gray-50 p-1 rounded text-sm">
                          <span>
                            {formatTime(slot.start)} - {formatTime(slot.end)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTimeSlot(day, index)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-500 text-xs italic">No availability set</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end mt-6">
          {editingStaff && (
            <button
              type="button"
              className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline mr-2"
              onClick={onCancel}
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="bg-primary-500 hover:bg-primary-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            {editingStaff ? 'Update Staff' : 'Add Staff'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default StaffManagementForm;

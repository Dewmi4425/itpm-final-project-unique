import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { FaSpinner, FaArrowLeft, FaCalendarAlt } from 'react-icons/fa';
import api from '../utils/api'; // Import the configured API instance
import { toast } from 'react-toastify';
import Layout from '../components/layout/Layout';
import AuthContext from '../context/AuthContext';

const StaffTimetable = () => {
  const [loading, setLoading] = useState(true);
  const [staffData, setStaffData] = useState(null);
  const [timetable, setTimetable] = useState(null);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      // Get token from localStorage
      const token = localStorage.getItem('token');

      if (!token) {
        toast.error('Authentication token not found. Please log in again.');
        setLoading(false);
        return;
      }

      try {
        // First try the staff-auth endpoint
        const staffResponse = await api.get('/api/staff-auth/profile');

        setStaffData(staffResponse.data);
        console.log('Successfully fetched staff data from staff-auth endpoint');

        // Fetch timetable for this staff
        try {
          const timetableResponse = await api.get(`/api/timetables/staff/${staffResponse.data._id}`);

          // Check if we have timetable data
          if (timetableResponse.data) {
            console.log('Timetable API response:', timetableResponse.data);

            // The API returns an array of slots directly in the 'data' field
            // We need to check if there are any slots
            if (timetableResponse.data.data && Array.isArray(timetableResponse.data.data) && timetableResponse.data.data.length > 0) {
              // Create a properly formatted timetable object
              const formattedTimetable = {
                _id: 'staff-timetable',
                staffId: staffResponse.data.staffId,
                name: staffResponse.data.name,
                type: staffResponse.data.type,
                slots: timetableResponse.data.data.map(slot => {
                  // Make sure each slot has the required fields for display
                  return {
                    ...slot,
                    day: slot.day.charAt(0).toUpperCase() + slot.day.slice(1), // Capitalize first letter
                    duration: slot.duration ||
                             (slot.endTime && slot.startTime ?
                              calculateDuration(slot.startTime, slot.endTime) :
                              (slot.sessionType === 'lecture' ? 3 : 2))
                  };
                })
              };

              setTimetable(formattedTimetable);
              console.log('Successfully fetched and formatted timetable data with', formattedTimetable.slots.length, 'slots');
            } else {
              console.warn('No timetable slots found in the API response');
              setTimetable({ slots: [] });
            }
          } else {
            console.warn('Timetable data is empty or in unexpected format');
            setTimetable({ slots: [] });
          }
        } catch (timetableError) {
          console.error('Error fetching timetable:', timetableError);
          toast.error('Failed to load timetable. It may not be generated yet.');
          setTimetable({ slots: [] });
        }
      } catch (staffError) {
        console.error('Error fetching from staff-auth endpoint:', staffError);

        // Try the alternative staff endpoint
        try {
          const altResponse = await api.get('/api/staff/profile');

          setStaffData(altResponse.data);
          console.log('Successfully fetched staff data from alternative endpoint');

          // Fetch timetable for this staff
          try {
            const timetableResponse = await api.get(`/api/timetables/staff/${altResponse.data._id}`);

            // Check if we have timetable data
            if (timetableResponse.data) {
              console.log('Timetable API response from alternative endpoint:', timetableResponse.data);

              // The API returns an array of slots directly in the 'data' field
              // We need to check if there are any slots
              if (timetableResponse.data.data && Array.isArray(timetableResponse.data.data) && timetableResponse.data.data.length > 0) {
                // Create a properly formatted timetable object
                const formattedTimetable = {
                  _id: 'staff-timetable',
                  staffId: altResponse.data.staffId,
                  name: altResponse.data.name,
                  type: altResponse.data.type,
                  slots: timetableResponse.data.data.map(slot => {
                    // Make sure each slot has the required fields for display
                    return {
                      ...slot,
                      day: slot.day.charAt(0).toUpperCase() + slot.day.slice(1), // Capitalize first letter
                      duration: slot.duration ||
                               (slot.endTime && slot.startTime ?
                                calculateDuration(slot.startTime, slot.endTime) :
                                (slot.sessionType === 'lecture' ? 3 : 2))
                    };
                  })
                };

                setTimetable(formattedTimetable);
                console.log('Successfully fetched and formatted timetable data from alternative endpoint with', formattedTimetable.slots.length, 'slots');
              } else {
                console.warn('No timetable slots found in the API response from alternative endpoint');
                setTimetable({ slots: [] });
              }
            } else {
              console.warn('Timetable data from alternative endpoint is empty or in unexpected format');
              setTimetable({ slots: [] });
            }
          } catch (altTimetableError) {
            console.error('Error fetching timetable from alternative endpoint:', altTimetableError);
            setTimetable({ slots: [] });
          }
        } catch (altError) {
          console.error('Error fetching from alternative endpoint:', altError);

          // Only as a last resort, use the user data from context
          if (user && user.role === 'staff') {
            console.warn('Using user context data as fallback - this may not show complete staff information');
            setStaffData(user);
            setTimetable({ slots: [] });
            toast.warning('Could not fetch your profile data. Using local data instead.');
          } else {
            toast.error('Could not retrieve staff profile data. Please try logging in again.');
          }
        }
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchData();
    }
  }, [user]);

  // Helper function to calculate duration between two time strings (HH:MM format)
  const calculateDuration = (startTime, endTime) => {
    const [startHours, startMinutes] = startTime.split(':').map(Number);
    const [endHours, endMinutes] = endTime.split(':').map(Number);

    const startTotalMinutes = startHours * 60 + startMinutes;
    const endTotalMinutes = endHours * 60 + endMinutes;

    // Calculate duration in hours (rounded to nearest 0.5)
    const durationHours = Math.round((endTotalMinutes - startTotalMinutes) / 30) / 2;
    return durationHours > 0 ? durationHours :
           (startTime.includes('lecture') ? 3 : 2); // Fallback to default durations
  };

  // Helper function to get time slot cell position
  const getTimeSlotPosition = (startTime) => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const startHour = 9; // 9 AM is the first hour in the timetable

    // Calculate position based on hours and minutes
    return (hours - startHour) + (minutes / 60);
  };

  // Helper function to get time slot height based on duration
  const getTimeSlotHeight = (duration) => {
    return duration;
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <FaSpinner className="animate-spin text-blue-600 text-4xl" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <Link
          to="/staff-dashboard"
          className="flex items-center text-blue-600 hover:text-blue-800 mb-4"
        >
          <FaArrowLeft className="mr-2" /> Back to Dashboard
        </Link>

        <div className="flex items-center mb-6">
          <FaCalendarAlt className="text-blue-600 text-2xl mr-3" />
          <h1 className="text-3xl font-bold text-gray-800">My Timetable</h1>
        </div>

        {staffData && (
          <div className="bg-blue-50 p-4 rounded-lg mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-500">Staff Name</p>
                <p className="font-medium">{staffData.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Staff ID</p>
                <p className="font-medium">{staffData.staffId}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Type</p>
                <p className="font-medium capitalize">{staffData.type}</p>
              </div>
            </div>
          </div>
        )}

        {timetable && timetable.slots && timetable.slots.length > 0 ? (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-4 border-b">
              <h2 className="text-xl font-semibold text-gray-800">Weekly Schedule</h2>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="py-3 px-4 text-left font-medium text-gray-600 w-20">Time</th>
                    <th className="py-3 px-4 text-left font-medium text-gray-600">Monday</th>
                    <th className="py-3 px-4 text-left font-medium text-gray-600">Tuesday</th>
                    <th className="py-3 px-4 text-left font-medium text-gray-600">Wednesday</th>
                    <th className="py-3 px-4 text-left font-medium text-gray-600">Thursday</th>
                    <th className="py-3 px-4 text-left font-medium text-gray-600">Friday</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Generate time slots from 9 AM to 5 PM */}
                  {Array.from({ length: 9 }, (_, i) => {
                    const hour = i + 9;
                    const time = `${hour}:00`;
                    const displayTime = `${hour > 12 ? hour - 12 : hour}:00 ${hour >= 12 ? 'PM' : 'AM'}`;

                    return (
                      <tr key={time} className={hour === 12 ? 'bg-yellow-50' : 'border-t'}>
                        <td className="py-3 px-4 text-gray-600 font-medium">
                          {displayTime}
                          {hour === 12 && <div className="text-xs text-yellow-600">Lunch Break</div>}
                        </td>
                        {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(day => {
                          const slots = timetable.slots.filter(slot =>
                            slot.day === day &&
                            getTimeSlotPosition(slot.startTime) <= i &&
                            getTimeSlotPosition(slot.startTime) + getTimeSlotHeight(slot.duration) > i
                          );

                          if (hour === 12) {
                            return <td key={day} className="py-3 px-4 bg-yellow-50"></td>;
                          }

                          return (
                            <td key={day} className="py-3 px-4 border-t relative">
                              {slots.map((slot, index) => {
                                const isStartHour = getTimeSlotPosition(slot.startTime) === i;

                                if (isStartHour) {
                                  return (
                                    <div
                                      key={index}
                                      className={`p-2 rounded ${
                                        slot.sessionType === 'lecture'
                                          ? 'bg-blue-100 border-l-4 border-blue-500'
                                          : 'bg-green-100 border-l-4 border-green-500'
                                      }`}
                                    >
                                      <div className="font-medium">{slot.courseCode}</div>
                                      <div className="text-sm">{slot.courseName}</div>
                                      <div className="text-xs text-gray-600">
                                        {slot.sessionType === 'lecture' ? 'Lecture' : 'Lab'} • {slot.locationName}
                                      </div>
                                      <div className="text-xs text-gray-600">
                                        Group: {slot.studentGroup}
                                      </div>
                                      <div className="text-xs text-gray-600">
                                        {slot.startTime} - {
                                          (() => {
                                            const [hours, minutes] = slot.startTime.split(':').map(Number);
                                            const endHour = hours + Math.floor(slot.duration);
                                            const endMinute = minutes;
                                            return `${endHour}:${endMinute.toString().padStart(2, '0')}`;
                                          })()
                                        }
                                      </div>
                                    </div>
                                  );
                                }

                                return null;
                              })}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="bg-yellow-100 border border-yellow-200 text-yellow-800 p-4 rounded-md">
              <p className="font-medium">No timetable entries found for your account.</p>
              <p className="mt-2">This could be because:</p>
              <ul className="list-disc ml-6 mt-2">
                <li>You haven't been assigned to any course modules yet</li>
                <li>The timetable for your courses hasn't been generated</li>
                <li>The academic year or semester hasn't started yet</li>
              </ul>
              <p className="mt-2">Please contact the administrator if you believe this is an error.</p>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default StaffTimetable;

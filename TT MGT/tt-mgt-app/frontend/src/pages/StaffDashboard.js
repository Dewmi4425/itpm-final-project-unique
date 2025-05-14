import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { FaSpinner, FaCalendarAlt, FaUser, FaBook, FaChalkboardTeacher } from 'react-icons/fa';
import api from '../utils/api'; // Import the configured API instance
import { toast } from 'react-toastify';
import Layout from '../components/layout/Layout';
import AuthContext from '../context/AuthContext';

const StaffDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [staffData, setStaffData] = useState(null);
  const [courses, setCourses] = useState([]);
  const [timetable, setTimetable] = useState(null);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchStaffData = async () => {
      try {
        setLoading(true);

        // Get token from localStorage
        const token = localStorage.getItem('token');

        if (!token) {
          toast.error('Authentication token not found. Please log in again.');
          setLoading(false);
          return;
        }

        // Always try to fetch real staff profile data
        try {
          // First try the staff-auth endpoint
          try {
            const response = await api.get('/api/staff-auth/profile');

            setStaffData(response.data);
            console.log('Successfully fetched staff data from staff-auth endpoint');

            // Fetch courses assigned to this staff
            try {
              const coursesResponse = await api.get(`/api/course-modules/staff/${response.data._id}`);

              setCourses(coursesResponse.data);
            } catch (error) {
              console.error('Error fetching courses:', error);
              // Don't show error toast for courses - they might not be assigned yet
            }

            // Fetch timetable for this staff
            try {
              const timetableResponse = await api.get(`/api/timetables/staff/${response.data._id}`);

              setTimetable(timetableResponse.data.data);
            } catch (error) {
              console.error('Error fetching timetable:', error);
              // Don't show error toast for timetable - it might not exist yet
            }
          } catch (error) {
            console.error('Error fetching from staff-auth endpoint:', error);

            // Try the alternative staff endpoint
            try {
              const altResponse = await api.get('/api/staff/profile');

              setStaffData(altResponse.data);
              console.log('Successfully fetched staff data from alternative endpoint');

              // Fetch courses assigned to this staff
              try {
                const coursesResponse = await api.get(`/api/course-modules/staff/${altResponse.data._id}`);

                setCourses(coursesResponse.data);
              } catch (courseError) {
                console.error('Error fetching courses from alternative endpoint:', courseError);
              }

              // Fetch timetable for this staff
              try {
                const timetableResponse = await api.get(`/api/timetables/staff/${altResponse.data._id}`);

                setTimetable(timetableResponse.data.data);
              } catch (timetableError) {
                console.error('Error fetching timetable from alternative endpoint:', timetableError);
              }
            } catch (altError) {
              console.error('Error fetching from alternative endpoint:', altError);

              // Only as a last resort, use the user data from context
              if (user && user.role === 'staff') {
                console.warn('Using user context data as fallback - this may not show complete staff information');
                setStaffData(user);
                toast.warning('Could not fetch your profile data. Using local data instead.');
              } else {
                toast.error('Could not retrieve staff profile data. Please try logging in again.');
              }
            }
          }
        } catch (error) {
          console.error('Error in staff data fetching process:', error);
          toast.error('Failed to load staff data. Please try again.');
        }

        setLoading(false);
      } catch (error) {
        console.error('Error fetching staff data:', error);
        toast.error('Failed to load staff data. Please try again.');
        setLoading(false);
      }
    };

    if (user) {
      fetchStaffData();
    }
  }, [user]);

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
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Staff Dashboard</h1>

        {staffData ? (
          <>
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Welcome, {staffData.name}</h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-blue-50 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-blue-800 mb-2">Staff Information</h3>
                  <p><span className="font-medium">ID:</span> {staffData.staffId}</p>
                  <p><span className="font-medium">Email:</span> {staffData.email}</p>
                  <p><span className="font-medium">Type:</span> {staffData.type}</p>
                </div>

                <div className="bg-green-50 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-green-800 mb-2">Academic Details</h3>
                  <p><span className="font-medium">Specialization:</span> {staffData.specialization}</p>
                  <p><span className="font-medium">Courses:</span> {courses.length}</p>
                  <p><span className="font-medium">Role:</span> {staffData.type === 'lecturer' ? 'Lecturer' : 'Lab Instructor'}</p>
                </div>

                <div className="bg-purple-50 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-purple-800 mb-2">Quick Links</h3>
                  <div className="space-y-2">
                    <Link
                      to="/staff-timetable"
                      className="flex items-center text-purple-700 hover:text-purple-900"
                    >
                      <FaCalendarAlt className="mr-2" /> View Timetable
                    </Link>
                    <Link
                      to="/staff-profile"
                      className="flex items-center text-purple-700 hover:text-purple-900"
                    >
                      <FaUser className="mr-2" /> My Profile
                    </Link>
                    <Link
                      to="/staff-courses"
                      className="flex items-center text-purple-700 hover:text-purple-900"
                    >
                      <FaBook className="mr-2" /> My Courses
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {timetable && timetable.slots && timetable.slots.length > 0 ? (
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold text-gray-800">Your Timetable</h2>
                  <Link
                    to="/staff-timetable"
                    className="text-blue-600 hover:text-blue-800"
                  >
                    View Full Timetable
                  </Link>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg mb-4">
                  <p className="text-blue-800">
                    <span className="font-medium">Staff ID:</span> {staffData.staffId}
                  </p>
                  <p className="text-blue-800">
                    <span className="font-medium">Type:</span> {staffData.type}
                  </p>
                  <p className="text-blue-800">
                    <span className="font-medium">Specialization:</span> {staffData.specialization}
                  </p>
                </div>

                {/* Preview of today's schedule */}
                <div className="border rounded-lg overflow-hidden">
                  <div className="bg-gray-100 p-3 border-b">
                    <h3 className="font-medium">Today's Schedule</h3>
                  </div>
                  <div className="p-4">
                    {timetable.slots.filter(slot => {
                      const today = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
                      return slot.day.toLowerCase() === today;
                    }).length > 0 ? (
                      <div className="space-y-3">
                        {/* Show first 3 slots for today */}
                        {timetable.slots
                          .filter(slot => {
                            const today = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
                            return slot.day.toLowerCase() === today;
                          })
                          .slice(0, 3)
                          .map((slot, index) => (
                            <div key={index} className="flex items-center p-2 border rounded">
                              <div className="w-20 text-center">
                                <span className="block text-sm font-medium">{slot.startTime}</span>
                              </div>
                              <div className="flex-1 ml-4">
                                <p className="font-medium">{slot.courseCode}</p>
                                <p className="text-sm text-gray-600">{slot.sessionType} • {slot.locationName}</p>
                                <p className="text-sm text-gray-600">Group: {slot.studentGroup}</p>
                              </div>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <p className="text-gray-500">No schedule available for today.</p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Timetable</h2>
                <p className="text-gray-600">No timetable available for you yet.</p>
              </div>
            )}
          </>
        ) : (
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
            <p>Unable to load staff data. Please refresh the page or contact support.</p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default StaffDashboard;

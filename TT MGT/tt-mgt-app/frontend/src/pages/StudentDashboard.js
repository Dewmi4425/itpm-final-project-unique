import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { FaSpinner, FaCalendarAlt, FaUserGraduate, FaBook } from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-toastify';
import Layout from '../components/layout/Layout';
import AuthContext from '../context/AuthContext';

const StudentDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [studentData, setStudentData] = useState(null);
  const [timetable, setTimetable] = useState(null);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        setLoading(true);

        // Get token from localStorage
        const token = localStorage.getItem('token');

        if (!token) {
          toast.error('Authentication token not found. Please log in again.');
          setLoading(false);
          return;
        }

        // Check if we're using a simulated student
        if (token.startsWith('simulated-student-token')) {
          console.log('Using simulated student data');
          // Use the user data from context as our student data
          setStudentData(user);
        } else {
          // Fetch real student profile data
          try {
            const response = await axios.get('/api/student-auth/profile', {
              headers: {
                Authorization: `Bearer ${token}`
              }
            });

            setStudentData(response.data);
          } catch (error) {
            console.error('Error fetching real student data:', error);
            // Fallback to user data from context
            setStudentData(user);
          }
        }

        // If student has a group code, fetch their timetable
        setLoading(false);
        const studentGroupCode = studentData?.groupCode || user?.groupCode;

        if (studentGroupCode) {
          if (token.startsWith('simulated-student-token')) {
            // Create simulated timetable data
            console.log('Creating simulated timetable data');
            const simulatedTimetable = {
              _id: 'simulated-timetable-id',
              studentGroup: studentGroupCode,
              specialization: studentData?.specialization || user?.specialization || 'IT',
              academicYear: studentData?.academicYear || user?.academicYear || 2,
              semester: studentData?.semester || user?.semester || 1,
              slots: [
                {
                  day: 'Monday',
                  startTime: '09:00',
                  duration: 3,
                  courseCode: 'IT2101',
                  courseName: 'Programming Fundamentals',
                  sessionType: 'lecture',
                  staffName: 'Dr. Anil Perera',
                  locationName: 'Lecture Hall A405'
                },
                {
                  day: 'Tuesday',
                  startTime: '13:00',
                  duration: 2,
                  courseCode: 'IT2101',
                  courseName: 'Programming Fundamentals',
                  sessionType: 'lab',
                  staffName: 'Ms. Nimali Fernando',
                  locationName: 'Lab A404'
                },
                {
                  day: 'Wednesday',
                  startTime: '10:00',
                  duration: 3,
                  courseCode: 'IT2102',
                  courseName: 'Database Systems',
                  sessionType: 'lecture',
                  staffName: 'Prof. Saman Silva',
                  locationName: 'Lecture Hall B303'
                }
              ]
            };
            setTimetable(simulatedTimetable);
          } else {
            try {
              // Fetch timetable for the student's group
              const timetableResponse = await axios.get(`/api/timetables/group/${studentGroupCode}`, {
                headers: {
                  Authorization: `Bearer ${token}`
                }
              });

              setTimetable(timetableResponse.data.data);
            } catch (error) {
              console.error('Error fetching timetable:', error);
              // Don't show error toast for timetable - it might not exist yet
            }
          }
        }

        setLoading(false);
      } catch (error) {
        console.error('Error fetching student data:', error);
        toast.error('Failed to load student data. Please try again.');
        setLoading(false);
      }
    };

    if (user) {
      fetchStudentData();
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
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Student Dashboard</h1>

        {studentData ? (
          <>
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Welcome, {studentData.name}</h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-blue-50 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-blue-800 mb-2">Student Information</h3>
                  <p><span className="font-medium">ID:</span> {studentData.studentId}</p>
                  <p><span className="font-medium">Email:</span> {studentData.email}</p>
                  <p><span className="font-medium">Group:</span> {studentData.groupCode || 'Not assigned'}</p>
                </div>

                <div className="bg-green-50 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-green-800 mb-2">Academic Details</h3>
                  <p><span className="font-medium">Specialization:</span> {studentData.specialization}</p>
                  <p><span className="font-medium">Year:</span> {studentData.academicYear}</p>
                  <p><span className="font-medium">Semester:</span> {studentData.semester}</p>
                </div>

                <div className="bg-purple-50 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-purple-800 mb-2">Quick Links</h3>
                  <div className="space-y-2">
                    <Link
                      to="/student/timetable"
                      className="flex items-center text-purple-700 hover:text-purple-900"
                    >
                      <FaCalendarAlt className="mr-2" /> View Timetable
                    </Link>
                    <Link
                      to="/student/profile"
                      className="flex items-center text-purple-700 hover:text-purple-900"
                    >
                      <FaUserGraduate className="mr-2" /> My Profile
                    </Link>
                    <Link
                      to="/student/courses"
                      className="flex items-center text-purple-700 hover:text-purple-900"
                    >
                      <FaBook className="mr-2" /> My Courses
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {timetable ? (
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold text-gray-800">Your Timetable</h2>
                  <Link
                    to="/student/timetable"
                    className="text-blue-600 hover:text-blue-800"
                  >
                    View Full Timetable
                  </Link>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg mb-4">
                  <p className="text-blue-800">
                    <span className="font-medium">Group:</span> {timetable.studentGroup}
                  </p>
                  <p className="text-blue-800">
                    <span className="font-medium">Academic Year:</span> {timetable.academicYear}
                  </p>
                  <p className="text-blue-800">
                    <span className="font-medium">Semester:</span> {timetable.semester}
                  </p>
                </div>

                {/* Preview of today's schedule */}
                <div className="border rounded-lg overflow-hidden">
                  <div className="bg-gray-100 p-3 border-b">
                    <h3 className="font-medium">Today's Schedule</h3>
                  </div>
                  <div className="p-4">
                    {timetable.slots && timetable.slots.length > 0 ? (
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
                <p className="text-gray-600">No timetable available for your group yet.</p>
              </div>
            )}
          </>
        ) : (
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
            <p>Unable to load student data. Please refresh the page or contact support.</p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default StudentDashboard;

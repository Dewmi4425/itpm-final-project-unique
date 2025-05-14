import React, { useState, useEffect, useContext } from 'react';
import { FaSpinner, FaArrowLeft, FaBook, FaChalkboardTeacher, FaClock, FaMapMarkerAlt } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import Layout from '../components/layout/Layout';
import AuthContext from '../context/AuthContext';

const StudentCourses = () => {
  const [loading, setLoading] = useState(true);
  const [studentData, setStudentData] = useState(null);
  const [timetable, setTimetable] = useState(null);
  const [courses, setCourses] = useState([]);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchData = async () => {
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
          console.log('Using simulated student data for courses view');
          // Use the user data from context as our student data
          setStudentData(user);

          // Create simulated timetable data
          const simulatedTimetable = {
            _id: 'simulated-timetable-id',
            studentGroup: user.groupCode,
            specialization: user.specialization || 'IT',
            academicYear: user.academicYear || 2,
            semester: user.semester || 1,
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
              },
              {
                day: 'Thursday',
                startTime: '14:00',
                duration: 2,
                courseCode: 'IT2102',
                courseName: 'Database Systems',
                sessionType: 'lab',
                staffName: 'Mr. Kasun Perera',
                locationName: 'Lab B303'
              },
              {
                day: 'Friday',
                startTime: '09:00',
                duration: 3,
                courseCode: 'IT2103',
                courseName: 'Web Development',
                sessionType: 'lecture',
                staffName: 'Dr. Chaminda Silva',
                locationName: 'Lecture Hall M204'
              }
            ]
          };
          setTimetable(simulatedTimetable);

          // Process the simulated timetable data
          const timetableData = simulatedTimetable;

          // Extract unique courses from timetable slots
          if (timetableData && timetableData.slots) {
            const uniqueCourses = [];
            const courseMap = new Map();

            timetableData.slots.forEach(slot => {
              if (slot.courseCode && !courseMap.has(slot.courseCode)) {
                courseMap.set(slot.courseCode, true);
                uniqueCourses.push({
                  code: slot.courseCode,
                  name: slot.courseName,
                  lecturers: [],
                  labInstructors: [],
                  sessions: []
                });
              }
            });

            // Populate course details
            timetableData.slots.forEach(slot => {
              if (slot.courseCode) {
                const course = uniqueCourses.find(c => c.code === slot.courseCode);

                // Add session
                course.sessions.push({
                  day: slot.day,
                  startTime: slot.startTime,
                  duration: slot.duration || (slot.sessionType === 'lecture' ? 3 : 2),
                  type: slot.sessionType,
                  location: slot.locationName,
                  staff: slot.staffName
                });

                // Add staff to appropriate list if not already there
                if (slot.sessionType === 'lecture' && !course.lecturers.includes(slot.staffName)) {
                  course.lecturers.push(slot.staffName);
                } else if (slot.sessionType === 'lab' && !course.labInstructors.includes(slot.staffName)) {
                  course.labInstructors.push(slot.staffName);
                }
              }
            });

            setCourses(uniqueCourses);
          }
        } else {
          // Fetch real student profile data
          try {
            const studentResponse = await axios.get('/api/student-auth/profile', {
              headers: {
                Authorization: `Bearer ${token}`
              }
            });

            setStudentData(studentResponse.data);

            // If student has a group code, fetch their timetable
            if (studentResponse.data.groupCode) {
              try {
                // Fetch timetable for the student's group
                const timetableResponse = await axios.get(`/api/timetables/group/${studentResponse.data.groupCode}`, {
                  headers: {
                    Authorization: `Bearer ${token}`
                  }
                });

                const timetableData = timetableResponse.data.data;
                setTimetable(timetableData);

                // Extract unique courses from timetable slots
                if (timetableData && timetableData.slots) {
                  const uniqueCourses = [];
                  const courseMap = new Map();

                  timetableData.slots.forEach(slot => {
                    if (slot.courseCode && !courseMap.has(slot.courseCode)) {
                      courseMap.set(slot.courseCode, true);
                      uniqueCourses.push({
                        code: slot.courseCode,
                        name: slot.courseName,
                        lecturers: [],
                        labInstructors: [],
                        sessions: []
                      });
                    }
                  });

                  // Populate course details
                  timetableData.slots.forEach(slot => {
                    if (slot.courseCode) {
                      const course = uniqueCourses.find(c => c.code === slot.courseCode);

                      // Add session
                      course.sessions.push({
                        day: slot.day,
                        startTime: slot.startTime,
                        duration: slot.duration || (slot.sessionType === 'lecture' ? 3 : 2),
                        type: slot.sessionType,
                        location: slot.locationName,
                        staff: slot.staffName
                      });

                      // Add staff to appropriate list if not already there
                      if (slot.sessionType === 'lecture' && !course.lecturers.includes(slot.staffName)) {
                        course.lecturers.push(slot.staffName);
                      } else if (slot.sessionType === 'lab' && !course.labInstructors.includes(slot.staffName)) {
                        course.labInstructors.push(slot.staffName);
                      }
                    }
                  });

                  setCourses(uniqueCourses);
                }
              } catch (error) {
                console.error('Error fetching timetable:', error);
                // Don't show error toast for timetable - it might not exist yet
              }
            }
          } catch (error) {
            console.error('Error fetching student data:', error);
            // Fallback to user data from context
            setStudentData(user);
            toast.warning('Could not fetch your profile data. Using local data instead.');
          }
        }

        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Failed to load data. Please try again.');
        setLoading(false);
      }
    };

    if (user) {
      fetchData();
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
        <Link
          to="/student"
          className="flex items-center text-blue-600 hover:text-blue-800 mb-4"
        >
          <FaArrowLeft className="mr-2" /> Back to Dashboard
        </Link>

        <h1 className="text-3xl font-bold text-gray-800 mb-2">My Courses</h1>
        {studentData && (
          <p className="text-gray-600 mb-6">
            {studentData.specialization} • Year {studentData.academicYear}, Semester {studentData.semester}
          </p>
        )}

        {courses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {courses.map((course, index) => (
              <div key={index} className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="p-4 bg-blue-50 border-b border-blue-100">
                  <div className="flex items-start">
                    <div className="rounded-full bg-blue-100 p-2 mr-3">
                      <FaBook className="text-blue-600" />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-gray-800">{course.name}</h2>
                      <p className="text-blue-600 font-medium">{course.code}</p>
                    </div>
                  </div>
                </div>

                <div className="p-4">
                  {/* Staff */}
                  <div className="mb-4">
                    <h3 className="text-md font-medium text-gray-700 mb-2">Staff</h3>
                    <div className="space-y-2">
                      {course.lecturers.length > 0 && (
                        <div className="flex items-start">
                          <FaChalkboardTeacher className="text-gray-500 mt-1 mr-2" />
                          <div>
                            <p className="text-sm text-gray-500">Lecturers</p>
                            <p>{course.lecturers.join(', ')}</p>
                          </div>
                        </div>
                      )}

                      {course.labInstructors.length > 0 && (
                        <div className="flex items-start">
                          <FaChalkboardTeacher className="text-gray-500 mt-1 mr-2" />
                          <div>
                            <p className="text-sm text-gray-500">Lab Instructors</p>
                            <p>{course.labInstructors.join(', ')}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Sessions */}
                  <div>
                    <h3 className="text-md font-medium text-gray-700 mb-2">Schedule</h3>
                    <div className="space-y-3">
                      {course.sessions.map((session, idx) => (
                        <div key={idx} className="border rounded-lg p-3">
                          <div className="flex justify-between items-center mb-2">
                            <span className="font-medium capitalize">{session.day}</span>
                            <span className={`text-xs px-2 py-1 rounded ${
                              session.type === 'lecture' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                            }`}>
                              {session.type}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                            <div className="flex items-center">
                              <FaClock className="text-gray-400 mr-2" />
                              <span>{session.startTime} ({session.duration} hrs)</span>
                            </div>

                            <div className="flex items-center">
                              <FaMapMarkerAlt className="text-gray-400 mr-2" />
                              <span>{session.location}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="bg-yellow-100 border border-yellow-200 text-yellow-800 p-4 rounded-md">
              {studentData && !studentData.groupCode ? (
                <p>You are not assigned to a group yet. Please contact your administrator.</p>
              ) : (
                <p>No courses available. Your timetable may not be generated or published yet.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default StudentCourses;

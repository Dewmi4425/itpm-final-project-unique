import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { FaSpinner, FaArrowLeft, FaBook, FaUserGraduate, FaClock, FaMapMarkerAlt } from 'react-icons/fa';
import api from '../utils/api'; // Import the configured API instance
import { toast } from 'react-toastify';
import Layout from '../components/layout/Layout';
import AuthContext from '../context/AuthContext';

const StaffCourses = () => {
  const [loading, setLoading] = useState(true);
  const [staffData, setStaffData] = useState(null);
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

        // Always try to fetch real staff profile data
        try {
          // First try the staff-auth endpoint
          try {
            const staffResponse = await api.get('/api/staff-auth/profile');

            setStaffData(staffResponse.data);
            console.log('Successfully fetched staff data from staff-auth endpoint');

            // Fetch courses assigned to this staff
            try {
              // Try the course-modules endpoint first
              const coursesResponse = await api.get(`/api/course-modules/staff/${staffResponse.data._id}`);

              if (coursesResponse.data && Array.isArray(coursesResponse.data) && coursesResponse.data.length > 0) {
                console.log('Successfully fetched courses from course-modules endpoint:', coursesResponse.data);
                setCourses(coursesResponse.data);
              } else {
                console.log('No courses found in course-modules endpoint, trying courses endpoint');

                // If no courses found, try the courses endpoint
                try {
                  const altCoursesResponse = await api.get(`/api/courses`);

                  if (altCoursesResponse.data && Array.isArray(altCoursesResponse.data) && altCoursesResponse.data.length > 0) {
                    console.log('Successfully fetched courses from courses endpoint:', altCoursesResponse.data);

                    // Filter courses by staff ID or specialization if needed
                    const filteredCourses = altCoursesResponse.data.filter(course =>
                      course.staff === staffResponse.data._id ||
                      course.labInstructor === staffResponse.data._id ||
                      course.specialization === staffResponse.data.specialization
                    );

                    setCourses(filteredCourses);
                  } else {
                    console.warn('No courses found in courses endpoint');
                    setCourses([]);
                  }
                } catch (altCoursesError) {
                  console.error('Error fetching from courses endpoint:', altCoursesError);
                  setCourses([]);
                }
              }
            } catch (coursesError) {
              console.error('Error fetching courses from course-modules endpoint:', coursesError);

              // Try the courses endpoint as fallback
              try {
                const altCoursesResponse = await api.get(`/api/courses`);

                if (altCoursesResponse.data && Array.isArray(altCoursesResponse.data)) {
                  console.log('Successfully fetched courses from courses endpoint as fallback:', altCoursesResponse.data);

                  // Filter courses by staff ID or specialization if needed
                  const filteredCourses = altCoursesResponse.data.filter(course =>
                    course.staff === staffResponse.data._id ||
                    course.labInstructor === staffResponse.data._id ||
                    course.specialization === staffResponse.data.specialization
                  );

                  setCourses(filteredCourses);
                } else {
                  console.warn('No courses found in courses endpoint as fallback');
                  setCourses([]);
                }
              } catch (altCoursesError) {
                console.error('Error fetching from courses endpoint as fallback:', altCoursesError);
                setCourses([]);
              }
            }
          } catch (staffError) {
            console.error('Error fetching from staff-auth endpoint:', staffError);

            // Try the alternative staff endpoint
            try {
              const altStaffResponse = await api.get('/api/staff/profile');

              setStaffData(altStaffResponse.data);
              console.log('Successfully fetched staff data from alternative endpoint');

              // Fetch courses assigned to this staff
              try {
                const coursesResponse = await api.get(`/api/course-modules/staff/${altStaffResponse.data._id}`);

                if (coursesResponse.data && Array.isArray(coursesResponse.data)) {
                  setCourses(coursesResponse.data);
                } else {
                  // Try the courses endpoint as fallback
                  try {
                    const altCoursesResponse = await api.get(`/api/courses`);

                    if (altCoursesResponse.data && Array.isArray(altCoursesResponse.data)) {
                      // Filter courses by staff ID or specialization if needed
                      const filteredCourses = altCoursesResponse.data.filter(course =>
                        course.staff === altStaffResponse.data._id ||
                        course.labInstructor === altStaffResponse.data._id ||
                        course.specialization === altStaffResponse.data.specialization
                      );

                      setCourses(filteredCourses);
                    } else {
                      setCourses([]);
                    }
                  } catch (altCoursesError) {
                    console.error('Error fetching from courses endpoint:', altCoursesError);
                    setCourses([]);
                  }
                }
              } catch (coursesError) {
                console.error('Error fetching courses:', coursesError);
                setCourses([]);
              }
            } catch (altStaffError) {
              console.error('Error fetching from alternative endpoint:', altStaffError);

              // Only as a last resort, use the user data from context
              if (user && user.role === 'staff') {
                console.warn('Using user context data as fallback - this may not show complete staff information');
                setStaffData(user);
                setCourses([]);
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
          to="/staff-dashboard"
          className="flex items-center text-blue-600 hover:text-blue-800 mb-4"
        >
          <FaArrowLeft className="mr-2" /> Back to Dashboard
        </Link>

        <h1 className="text-3xl font-bold text-gray-800 mb-2">My Courses</h1>
        {staffData && (
          <p className="text-gray-600 mb-6">
            {staffData.specialization} • {staffData.type === 'lecturer' ? 'Lecturer' : 'Lab Instructor'}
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
                  <div className="mb-4">
                    <h3 className="text-md font-medium text-gray-700 mb-2">Course Details</h3>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="text-gray-500">Specialization</p>
                        <p className="font-medium">{course.specialization}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Year / Semester</p>
                        <p className="font-medium">Year {course.year}, Semester {course.semester}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Lecture Hours</p>
                        <p className="font-medium">{course.lectureHours} hours</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Lab Hours</p>
                        <p className="font-medium">{course.labHours} hours</p>
                      </div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <h3 className="text-md font-medium text-gray-700 mb-2">Student Groups</h3>
                    <div className="flex flex-wrap gap-2">
                      {course.studentGroups && course.studentGroups.map((group, idx) => (
                        <span key={idx} className="bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-xs flex items-center">
                          <FaUserGraduate className="mr-1" /> {group}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-md font-medium text-gray-700 mb-2">Sessions</h3>
                    {course.sessions && course.sessions.length > 0 ? (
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

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
                              <div className="flex items-center">
                                <FaClock className="text-gray-400 mr-2" />
                                <span>{session.startTime} ({session.duration} hrs)</span>
                              </div>

                              <div className="flex items-center">
                                <FaMapMarkerAlt className="text-gray-400 mr-2" />
                                <span>{session.location}</span>
                              </div>

                              <div className="flex items-center">
                                <FaUserGraduate className="text-gray-400 mr-2" />
                                <span>Group: {session.group}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-yellow-50 border border-yellow-100 rounded-lg p-3">
                        <p className="text-yellow-700">No sessions scheduled yet.</p>
                        <p className="text-yellow-600 text-sm mt-1">Sessions will be visible here once the timetable has been generated.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="bg-yellow-100 border border-yellow-200 text-yellow-800 p-4 rounded-md">
              <p className="font-medium">No courses assigned to you yet.</p>
              <p className="mt-2">This could be because:</p>
              <ul className="list-disc ml-6 mt-2">
                <li>You haven't been assigned to any course modules by the administrator</li>
                <li>The academic year or semester hasn't started yet</li>
                <li>There was an issue retrieving your course data</li>
              </ul>
              <p className="mt-2">If you believe this is an error, please contact your administrator.</p>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default StaffCourses;

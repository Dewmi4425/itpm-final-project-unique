import React, { useState, useEffect, useContext } from 'react';
import { FaSpinner, FaArrowLeft } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import Layout from '../components/layout/Layout';
import AuthContext from '../context/AuthContext';
import NewTimetableGrid from '../components/timetable/NewTimetableGrid';

const StudentTimetable = () => {
  const [loading, setLoading] = useState(true);
  const [timetable, setTimetable] = useState(null);
  const [studentData, setStudentData] = useState(null);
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
          console.log('Using simulated student data for timetable view');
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

                setTimetable(timetableResponse.data.data);
              } catch (error) {
                console.error('Error fetching timetable:', error);
                toast.error('Failed to load timetable. It may not be generated yet.');
              }
            } else {
              toast.warning('You are not assigned to a group yet. Please contact your administrator.');
            }
          } catch (error) {
            console.error('Error fetching real student data:', error);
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
        <div className="mb-6">
          <Link
            to="/student"
            className="flex items-center text-blue-600 hover:text-blue-800 mb-4"
          >
            <FaArrowLeft className="mr-2" /> Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Your Timetable</h1>
          {studentData && (
            <p className="text-gray-600">
              {studentData.name} • {studentData.specialization} • Year {studentData.academicYear}, Semester {studentData.semester}
            </p>
          )}
        </div>

        {timetable ? (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="mb-4 p-4 bg-blue-50 rounded-lg">
              <h2 className="text-xl font-semibold text-blue-800 mb-2">Timetable Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Group</p>
                  <p className="font-medium">{timetable.studentGroup}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Academic Year</p>
                  <p className="font-medium">{timetable.academicYear}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Semester</p>
                  <p className="font-medium">{timetable.semester}</p>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <NewTimetableGrid timetable={timetable} />
            </div>

            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-800 mb-2">Legend</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-blue-100 border border-blue-300 rounded mr-2"></div>
                  <span>Lecture</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-green-100 border border-green-300 rounded mr-2"></div>
                  <span>Lab</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-yellow-100 border border-yellow-300 rounded mr-2"></div>
                  <span>Lunch Break</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="bg-yellow-100 border border-yellow-200 text-yellow-800 p-4 rounded-md">
              {studentData && !studentData.groupCode ? (
                <p>You are not assigned to a group yet. Please contact your administrator.</p>
              ) : (
                <p>No timetable available for your group yet. It may not be generated or published.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default StudentTimetable;

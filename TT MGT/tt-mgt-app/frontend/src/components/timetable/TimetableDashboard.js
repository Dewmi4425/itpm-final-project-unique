import React, { useState, useEffect, useContext } from 'react';
import { toast } from 'react-toastify';
import { FaCalendarAlt, FaSpinner, FaChalkboardTeacher, FaUserGraduate, FaBuilding } from 'react-icons/fa';
import AuthContext from '../../context/AuthContext';
import api from '../../utils/api';

const TimetableDashboard = () => {
  const [stats, setStats] = useState({
    timetables: 0,
    studentGroups: 0,
    courseModules: 0,
    staff: 0,
    halls: 0
  });
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      setLoading(true);

      // Get token from user object in AuthContext
      const token = user?.token;

      if (!token) {
        throw new Error('Authentication token not found. Please log in again.');
      }

      // Initialize stats with default values
      let timetablesCount = 0;
      let studentGroupsCount = 0;
      let courseModulesCount = 0;
      let staffCount = 0;
      let hallsCount = 0;

      try {
        // Fetch timetable count
        const timetablesRes = await api.get('/api/timetables');
        timetablesCount = timetablesRes.data?.count || 0;
      } catch (err) {
        console.error('Error fetching timetables:', err);
      }

      try {
        // Fetch student groups count
        const studentGroupsRes = await api.get('/api/students/groups');

        // Count the number of groups
        if (studentGroupsRes.data && Array.isArray(studentGroupsRes.data)) {
          studentGroupsCount = studentGroupsRes.data.length;
        }
      } catch (err) {
        console.error('Error fetching student groups:', err);
      }

      try {
        // Fetch course modules count
        const courseModulesRes = await api.get('/api/course-modules');
        if (courseModulesRes.data && Array.isArray(courseModulesRes.data)) {
          courseModulesCount = courseModulesRes.data.length;
        }
      } catch (err) {
        console.error('Error fetching course modules:', err);
      }

      try {
        // Fetch staff count
        const staffRes = await api.get('/api/staff');
        if (staffRes.data && Array.isArray(staffRes.data)) {
          staffCount = staffRes.data.length;
        }
      } catch (err) {
        console.error('Error fetching staff:', err);
      }

      try {
        // Fetch halls count
        const hallsRes = await api.get('/api/halls');
        if (hallsRes.data && Array.isArray(hallsRes.data)) {
          hallsCount = hallsRes.data.length;
        }
      } catch (err) {
        console.error('Error fetching halls:', err);
      }

      setStats({
        timetables: timetablesCount,
        studentGroups: studentGroupsCount,
        courseModules: courseModulesCount,
        staff: staffCount,
        halls: hallsCount
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      toast.error(error.message || 'Failed to fetch dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Timetable Management Dashboard</h1>
        <p className="text-gray-600">
          Generate and manage timetables for all student groups.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <FaSpinner className="animate-spin text-blue-600 text-4xl" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-md p-6 flex flex-col items-center">
              <div className="rounded-full bg-blue-100 p-3 mb-4">
                <FaCalendarAlt className="text-blue-600 text-xl" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800 mb-1">{stats.timetables}</h2>
              <p className="text-gray-600 text-sm">Timetables</p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 flex flex-col items-center">
              <div className="rounded-full bg-green-100 p-3 mb-4">
                <FaUserGraduate className="text-green-600 text-xl" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800 mb-1">{stats.studentGroups}</h2>
              <p className="text-gray-600 text-sm">Student Groups</p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 flex flex-col items-center">
              <div className="rounded-full bg-purple-100 p-3 mb-4">
                <FaChalkboardTeacher className="text-purple-600 text-xl" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800 mb-1">{stats.courseModules}</h2>
              <p className="text-gray-600 text-sm">Course Modules</p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 flex flex-col items-center">
              <div className="rounded-full bg-yellow-100 p-3 mb-4">
                <FaChalkboardTeacher className="text-yellow-600 text-xl" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800 mb-1">{stats.staff}</h2>
              <p className="text-gray-600 text-sm">Staff Members</p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 flex flex-col items-center">
              <div className="rounded-full bg-red-100 p-3 mb-4">
                <FaBuilding className="text-red-600 text-xl" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800 mb-1">{stats.halls}</h2>
              <p className="text-gray-600 text-sm">Halls</p>
            </div>
          </div>

          {/* Additional dashboard content can be added here if needed */}
        </>
      )}
    </div>
  );
};

export default TimetableDashboard;

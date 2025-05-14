import { useState, useEffect, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import Layout from '../components/layout/Layout';
import { isTokenExpired, refreshToken } from '../utils/tokenUtils';
import { generateAllStudentsReport } from '../utils/pdfUtils';
import StudentList from '../components/student/StudentList';
import StudentGroups from '../components/student/StudentGroups';
import StudentEditForm from '../components/student/StudentEditForm';
import StudentDashboard from '../components/student/StudentDashboard';
import StudentTopBar from '../components/student/StudentTopBar';

const StudentManagement = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [students, setStudents] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState(
    location.state?.activeTab || 'dashboard'
  ); // 'dashboard', 'groups', or 'students'
  const [groupingInProgress, setGroupingInProgress] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  // Fetch students and groups on component mount
  useEffect(() => {
    console.log('StudentManagement component mounted');
    console.log('User:', user);

    if (!user) {
      console.log('No user found, redirecting to home');
      navigate('/');
      return;
    }

    if (user.role !== 'admin') {
      console.log('User is not admin, redirecting to home');
      navigate('/');
      return;
    }

    console.log('Fetching students and groups...');
    fetchStudents();
    fetchGroups();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, navigate]);

  // Fetch all students
  const fetchStudents = async () => {
    try {
      console.log('Fetching students...');
      setLoading(true);

      // Check if user is properly initialized
      if (!user || !user.token) {
        console.error('User or token is missing');
        setError('Authentication error. Please log in again.');
        setLoading(false);
        return;
      }

      console.log('User token:', user.token);

      // Check if token is expired and refresh if needed
      let currentUser = user;
      if (isTokenExpired(user.token)) {
        console.log('Token expired, refreshing...');
        currentUser = await refreshToken(user);
      }

      const config = {
        headers: {
          Authorization: `Bearer ${currentUser.token}`,
        },
      };

      console.log('Making API call to fetch students...');
      console.log('Config:', config);

      const { data } = await axios.get('/api/students', config);
      console.log('Students data received:', data);
      setStudents(data);
      setLoading(false);
    } catch (error) {
      console.error('Fetch error details:', error);

      const errorMessage =
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message || 'Failed to fetch students. Please try again.';

      setError(errorMessage);
      setLoading(false);
    }
  };

  // Fetch all groups
  const fetchGroups = async () => {
    try {
      // Check if token is expired and refresh if needed
      let currentUser = user;
      if (isTokenExpired(user.token)) {
        console.log('Token expired, refreshing...');
        currentUser = await refreshToken(user);
      }

      const config = {
        headers: {
          Authorization: `Bearer ${currentUser.token}`,
        },
      };

      const { data } = await axios.get('/api/students/groups', config);
      setGroups(data);
    } catch (error) {
      console.error('Fetch groups error:', error);

      const errorMessage =
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message || 'Failed to fetch groups. Please try again.';

      setError(errorMessage);
    }
  };



  // Handle edit student button click
  const handleEditStudent = (student) => {
    setEditingStudent(student);
    setActiveTab('students'); // Switch to the students tab when editing
  };

  // Handle tab changes
  const handleTabChange = (tab) => {
    if (tab === 'add') {
      navigate('/add-student');
    } else {
      setActiveTab(tab);
    }
  };

  // Handle download report
  const handleDownloadReport = async () => {
    try {
      // Show loading message
      setSuccess('Generating report...');

      // Generate and download the report
      const doc = await generateAllStudentsReport(students);
      doc.save('students_report.pdf');

      // Show success message
      setSuccess('Report generated successfully!');

      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccess('');
      }, 3000);
    } catch (error) {
      console.error('Error generating report:', error);
      setError('Failed to generate report. Please try again.');

      // Clear error message after 3 seconds
      setTimeout(() => {
        setError('');
      }, 3000);
    }
  };

  // Handle student update
  const handleUpdateStudent = async (updatedData) => {
    try {
      setError('');
      setSuccess('');

      // Check if token is expired and refresh if needed
      let currentUser = user;
      if (isTokenExpired(user.token)) {
        console.log('Token expired, refreshing...');
        currentUser = await refreshToken(user);
      }

      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${currentUser.token}`,
        },
      };

      await axios.put(
        `/api/students/${editingStudent._id}`,
        updatedData,
        config
      );

      setSuccess('Student updated successfully!');
      setEditingStudent(null);

      // Refresh the student list
      fetchStudents();
    } catch (error) {
      console.error('Update student error:', error);

      const errorMessage =
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message || 'Failed to update student. Please try again.';

      setError(errorMessage);
    }
  };

  // Handle student deletion
  const handleDeleteStudent = async (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        setError('');
        setSuccess('');

        // Check if token is expired and refresh if needed
        let currentUser = user;
        if (isTokenExpired(user.token)) {
          console.log('Token expired, refreshing...');
          currentUser = await refreshToken(user);
        }

        const config = {
          headers: {
            Authorization: `Bearer ${currentUser.token}`,
          },
        };

        await axios.delete(`/api/students/${id}`, config);
        setSuccess('Student deleted successfully!');

        // Refresh the student list
        fetchStudents();
        // Also refresh groups as they might have changed
        fetchGroups();
      } catch (error) {
        console.error('Delete student error:', error);

        const errorMessage =
          error.response && error.response.data.message
            ? error.response.data.message
            : error.message || 'Failed to delete student. Please try again.';

        setError(errorMessage);
      }
    }
  };

  // Handle auto-grouping of students
  const handleAutoGroup = async (resetAllGroups = false) => {
    try {
      setError('');
      setSuccess('');
      setGroupingInProgress(true);

      // Check if token is expired and refresh if needed
      let currentUser = user;
      if (isTokenExpired(user.token)) {
        console.log('Token expired, refreshing...');
        currentUser = await refreshToken(user);
      }

      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${currentUser.token}`,
        },
      };

      const { data } = await axios.post(
        '/api/students/auto-group',
        { resetAllGroups },
        config
      );

      setSuccess(`Auto-grouping completed! Created ${data.groupsCreated} groups with ${data.studentsAssigned} students.`);

      // Refresh students and groups
      fetchStudents();
      fetchGroups();
    } catch (error) {
      console.error('Auto-group error:', error);

      const errorMessage =
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message || 'Failed to auto-group students. Please try again.';

      setError(errorMessage);
    } finally {
      setGroupingInProgress(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Student Management</h2>

        {/* Top Navigation Bar */}
        <StudentTopBar
          activeTab={activeTab}
          setActiveTab={handleTabChange}
          onDownloadReport={handleDownloadReport}
        />

        {/* Error and Success Messages */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
            {success}
          </div>
        )}

        {/* Content based on active tab */}
        <div className="mt-8">
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <>
              <h3 className="text-2xl font-bold mb-6 text-gray-800 font-['Raleway']">Student Dashboard</h3>
              {!loading && <StudentDashboard students={students} groups={groups} />}
            </>
          )}

          {/* Groups Tab */}
          {activeTab === 'groups' && (
            <>
              <h3 className="text-2xl font-bold mb-6 text-gray-800 font-['Raleway']">Student Groups</h3>
              <StudentGroups
                groups={groups}
                loading={loading}
                onAutoGroup={handleAutoGroup}
                groupingInProgress={groupingInProgress}
              />
            </>
          )}

          {/* Students List Tab */}
          {activeTab === 'students' && (
            <>
              <h3 className="text-2xl font-bold mb-6 text-gray-800 font-['Raleway']">Students List</h3>
              {editingStudent && (
                <StudentEditForm
                  student={editingStudent}
                  onSubmit={handleUpdateStudent}
                  onCancel={() => setEditingStudent(null)}
                />
              )}
              <StudentList
                students={students}
                loading={loading}
                onDelete={handleDeleteStudent}
                onEdit={handleEditStudent}
              />
            </>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default StudentManagement;

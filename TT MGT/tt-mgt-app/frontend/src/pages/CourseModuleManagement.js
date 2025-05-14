import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import Layout from '../components/layout/Layout';
import { isTokenExpired, refreshToken } from '../utils/tokenUtils';
import { generateAllCourseModulesReport } from '../utils/pdfUtils';
import CourseModuleList from '../components/course/CourseModuleList';
import CourseModuleForm from '../components/course/CourseModuleForm';
import CourseModuleDashboard from '../components/course/CourseModuleDashboard';
import BlueTopBar from '../components/course/BlueTopBar';

const CourseModuleManagement = () => {
  const [courseModules, setCourseModules] = useState([]);
  const [staff, setStaff] = useState([]);
  const [studentGroups, setStudentGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingCourseModule, setEditingCourseModule] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in and is admin
    if (!user || !user.token) {
      navigate('/login');
      return;
    }

    if (user.role !== 'admin') {
      navigate('/');
      return;
    }

    // Fetch course modules, staff, and student groups
    fetchCourseModules();
    fetchStaff();
    fetchStudentGroups();
  }, [user, navigate]);

  const fetchCourseModules = async () => {
    try {
      setLoading(true);

      // Check if token is expired and refresh if needed
      if (user && user.token && isTokenExpired(user.token)) {
        // In a real app, we would refresh the token here
        // For now, we'll just use the existing token
      }

      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      // Get course modules with populated student groups
      const { data } = await axios.get('/api/course-modules', config);
      setCourseModules(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching course modules:', error);
      setLoading(false);
    }
  };

  const fetchStaff = async () => {
    try {
      // Check if token is expired and refresh if needed
      if (user && user.token && isTokenExpired(user.token)) {
        // In a real app, we would refresh the token here
        // For now, we'll just use the existing token
      }

      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.get('/api/staff', config);
      setStaff(data);
    } catch (error) {
      console.error('Error fetching staff:', error);
    }
  };

  const fetchStudentGroups = async () => {
    try {
      // Check if token is expired and refresh if needed
      if (user && user.token && isTokenExpired(user.token)) {
        // In a real app, we would refresh the token here
        // For now, we'll just use the existing token
      }

      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      // Fetch student groups
      const { data } = await axios.get('/api/students/groups', config);
      console.log('Student Groups:', data);
      setStudentGroups(data);
    } catch (error) {
      console.error('Error fetching student groups:', error);
    }
  };

  const handleCreateCourseModule = async (courseModuleData) => {
    try {
      // Check if token is expired and refresh if needed
      if (user && user.token && isTokenExpired(user.token)) {
        // In a real app, we would refresh the token here
        // For now, we'll just use the existing token
      }

      if (courseModuleData.studentGroups.length === 0) {
        alert('Error: Please select at least one student group');
        return;
      }

      // Use the courseModuleData as is
      const updatedData = {
        ...courseModuleData
      };

      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.post('/api/course-modules', updatedData, config);
      setCourseModules([...courseModules, data]);

      // Show success message
      alert('Course module created successfully!');
    } catch (error) {
      console.error('Error creating course module:', error);
      alert(`Error: ${error.response?.data?.message || 'Failed to create course module'}`);
    }
  };

  const handleUpdateCourseModule = async (courseModuleData) => {
    try {
      // Check if token is expired and refresh if needed
      if (user && user.token && isTokenExpired(user.token)) {
        // In a real app, we would refresh the token here
        // For now, we'll just use the existing token
      }

      if (courseModuleData.studentGroups.length === 0) {
        alert('Error: Please select at least one student group');
        return;
      }

      // Use the courseModuleData as is
      const updatedData = {
        ...courseModuleData
      };

      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.put(`/api/course-modules/${editingCourseModule._id}`, updatedData, config);

      // Update the course modules list
      setCourseModules(
        courseModules.map((courseModule) =>
          courseModule._id === editingCourseModule._id ? data : courseModule
        )
      );

      // Reset editing state
      setEditingCourseModule(null);

      // Show success message
      alert('Course module updated successfully!');
    } catch (error) {
      console.error('Error updating course module:', error);
      alert(`Error: ${error.response?.data?.message || 'Failed to update course module'}`);
    }
  };

  const handleDeleteCourseModule = async (id) => {
    // Confirm deletion
    if (!window.confirm('Are you sure you want to delete this course module?')) {
      return;
    }

    try {
      // Check if token is expired and refresh if needed
      if (user && user.token && isTokenExpired(user.token)) {
        // In a real app, we would refresh the token here
        // For now, we'll just use the existing token
      }

      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      await axios.delete(`/api/course-modules/${id}`, config);

      // Update the course modules list
      setCourseModules(courseModules.filter((courseModule) => courseModule._id !== id));

      // Show success message
      alert('Course module deleted successfully!');
    } catch (error) {
      console.error('Error deleting course module:', error);
      alert(`Error: ${error.response?.data?.message || 'Failed to delete course module'}`);
    }
  };

  const handleEditCourseModule = (courseModule) => {
    setEditingCourseModule(courseModule);

    // Scroll to the form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Function to handle editing a course module
  const handleEditClick = (courseModule) => {
    handleEditCourseModule(courseModule);
    setActiveTab('add'); // Switch to the add/edit tab
  };

  // Reset editing state when switching tabs
  useEffect(() => {
    if (activeTab !== 'add' && editingCourseModule) {
      setEditingCourseModule(null);
    }
  }, [activeTab]);

  // Handle download report
  const handleDownloadReport = async () => {
    try {
      // Show loading message
      alert('Generating report...');

      // Generate and download the report
      const doc = await generateAllCourseModulesReport(courseModules);
      doc.save('course_modules_report.pdf');

      // Show success message
      alert('Report generated successfully!');
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Failed to generate report. Please try again.');
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold mb-8 text-gray-800 font-['Poppins']">Course Module Management</h2>

        {/* Top Navigation Bar */}
        <BlueTopBar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onDownloadReport={handleDownloadReport}
        />

        {/* Content based on active tab */}
        <div className="mt-8">
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <CourseModuleDashboard courseModules={courseModules} />
          )}

          {/* Add/Edit Form Tab */}
          {activeTab === 'add' && (
            <div>
              <h3 className="text-2xl font-bold mb-6 text-gray-800 font-['Raleway']">
                {editingCourseModule ? 'Edit Course Module' : 'Add New Course Module'}
              </h3>
              {editingCourseModule ? (
                <CourseModuleForm
                  editingCourseModule={editingCourseModule}
                  onSubmit={handleUpdateCourseModule}
                  onCancel={() => {
                    setEditingCourseModule(null);
                  }}
                  staff={staff}
                  studentGroups={studentGroups}
                />
              ) : (
                <CourseModuleForm
                  onSubmit={handleCreateCourseModule}
                  staff={staff}
                  studentGroups={studentGroups}
                />
              )}
            </div>
          )}

          {/* View List Tab */}
          {activeTab === 'view' && (
            <div>
              <h3 className="text-2xl font-bold mb-6 text-gray-800 font-['Raleway']">Course Module List</h3>
              <CourseModuleList
                courseModules={courseModules}
                loading={loading}
                onDelete={handleDeleteCourseModule}
                onEdit={handleEditClick}
              />
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default CourseModuleManagement;

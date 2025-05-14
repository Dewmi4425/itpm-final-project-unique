import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import Layout from '../components/layout/Layout';
import { isTokenExpired, refreshToken } from '../utils/tokenUtils';
import StudentForm from '../components/student/StudentForm';
import StudentTopBar from '../components/student/StudentTopBar';

const AddStudent = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Check authentication on component mount
  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }

    if (user.role !== 'admin') {
      navigate('/');
      return;
    }
  }, [user, navigate]);

  // Handle tab change
  const handleTabChange = (tab) => {
    if (tab === 'dashboard') {
      navigate('/students');
    } else if (tab === 'groups') {
      navigate('/students', { state: { activeTab: 'groups' } });
    } else if (tab === 'students') {
      navigate('/students', { state: { activeTab: 'students' } });
    }
    // If 'add', stay on this page
  };

  // Handle student creation
  const handleCreateStudent = async (studentData) => {
    try {
      setError('');
      setSuccess('');
      setIsLoading(true);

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

      await axios.post('/api/students', studentData, config);
      setSuccess('Student created successfully!');
      setIsLoading(false);

      // Clear form by refreshing the page after a short delay
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (error) {
      console.error('Create student error:', error);

      const errorMessage =
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message || 'Failed to create student. Please try again.';

      setError(errorMessage);
      setIsLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Student Management</h2>

        {/* StudentTopBar with Add New Student tab active */}
        <StudentTopBar activeTab="add" setActiveTab={handleTabChange} />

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

        {/* Add Student Form */}
        <div className="mt-8">
          <h3 className="text-2xl font-bold mb-6 text-gray-800 font-['Raleway']">Add New Student</h3>
          <StudentForm onSubmit={handleCreateStudent} />
        </div>
      </div>
    </Layout>
  );
};

export default AddStudent;

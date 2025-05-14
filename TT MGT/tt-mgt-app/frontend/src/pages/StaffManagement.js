import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import Layout from '../components/layout/Layout';
import { isTokenExpired, refreshToken } from '../utils/tokenUtils';
import { generateAllStaffReport } from '../utils/pdfUtils';
import StaffList from '../components/staff/StaffList';
import StaffDashboard from '../components/staff/StaffDashboard';
import StaffManagementForm from '../components/staff/StaffManagementForm';
import StaffAvailabilityModal from '../components/staff/StaffAvailabilityModal';
import StaffTopBar from '../components/staff/StaffTopBar';

const StaffManagement = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [staff, setStaff] = useState([]);
  const [halls, setHalls] = useState([]);
  const [courseAssignments, setCourseAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'add', 'list'
  const [editingStaff, setEditingStaff] = useState(null);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);

  // Fetch staff profiles and specializations on component mount
  useEffect(() => {
    console.log('StaffManagement component mounted');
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

    console.log('Fetching staff...');
    fetchStaff();
    fetchHalls();
    fetchCourseAssignments();
  }, [user, navigate]);

  // Fetch all staff
  const fetchStaff = async () => {
    try {
      console.log('Fetching staff...');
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

      console.log('Making API call to fetch staff...');
      console.log('Config:', config);

      const { data } = await axios.get('/api/staff', config);
      console.log('Staff data received:', data);
      setStaff(data);
      setLoading(false);
    } catch (error) {
      console.error('Fetch error details:', error);

      const errorMessage =
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message || 'Failed to fetch staff. Please try again.';

      setError(errorMessage);
      setLoading(false);
    }
  };

  // Fetch all halls
  const fetchHalls = async () => {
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

      const { data } = await axios.get('/api/halls', config);
      setHalls(data);
    } catch (error) {
      console.error('Fetch halls error:', error);

      const errorMessage =
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message || 'Failed to fetch halls. Please try again.';

      setError(errorMessage);
    }
  };

  // Fetch all course assignments
  const fetchCourseAssignments = async () => {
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

      const { data } = await axios.get('/api/course-assignments', config);
      setCourseAssignments(data);
    } catch (error) {
      console.error('Fetch course assignments error:', error);

      const errorMessage =
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message || 'Failed to fetch course assignments. Please try again.';

      setError(errorMessage);
    }
  };

  // Handle staff creation
  const handleCreateStaff = async (staffData) => {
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

      // Map form data to match backend expectations
      const staffPayload = {
        name: staffData.name,
        email: staffData.email,
        password: staffData.password,
        type: staffData.type,
        specialization: staffData.specialization,
        availability: staffData.availability || {
          monday: [],
          tuesday: [],
          wednesday: [],
          thursday: [],
          friday: []
        }
      };

      console.log('Staff payload for creation:', JSON.stringify(staffPayload, null, 2));

      console.log('Sending staff data:', staffPayload);
      await axios.post('/api/staff', staffPayload, config);
      setSuccess('Staff created successfully!');

      // Refresh the staff list
      fetchStaff();
    } catch (error) {
      console.error('Create staff error:', error);

      const errorMessage =
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message || 'Failed to create staff. Please try again.';

      setError(errorMessage);
    }
  };

  // Handle edit staff button click
  const handleEditStaff = (staff) => {
    setEditingStaff(staff);
    setActiveTab('add'); // Switch to the add/edit tab
  };

  // Handle staff update
  const handleUpdateStaff = async (updatedData) => {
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

      // Map form data to match backend expectations
      const staffPayload = {
        name: updatedData.name,
        email: updatedData.email,
        type: updatedData.type,
        specialization: updatedData.specialization,
        availability: updatedData.availability || {
          monday: [],
          tuesday: [],
          wednesday: [],
          thursday: [],
          friday: []
        }
      };

      console.log('Staff payload for update:', JSON.stringify(staffPayload, null, 2));

      // Only include password if it was provided
      if (updatedData.password) {
        staffPayload.password = updatedData.password;
      }

      console.log('Updating staff data:', staffPayload);
      await axios.put(
        `/api/staff/${editingStaff._id}`,
        staffPayload,
        config
      );

      setSuccess('Staff updated successfully!');
      setEditingStaff(null);

      // Refresh the staff list
      fetchStaff();
    } catch (error) {
      console.error('Update staff error:', error);

      const errorMessage =
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message || 'Failed to update staff. Please try again.';

      setError(errorMessage);
    }
  };

  // Handle staff deletion
  const handleDeleteStaff = async (id) => {
    if (window.confirm('Are you sure you want to delete this staff member?')) {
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

        await axios.delete(`/api/staff/${id}`, config);
        setSuccess('Staff deleted successfully!');

        // Refresh the staff list
        fetchStaff();
      } catch (error) {
        console.error('Delete staff error:', error);

        const errorMessage =
          error.response && error.response.data.message
            ? error.response.data.message
            : error.message || 'Failed to delete staff. Please try again.';

        setError(errorMessage);
      }
    }
  };

  // Handle staff selection for availability
  const handleSelectStaff = (staffMember) => {
    console.log('Selected staff for availability:', JSON.stringify(staffMember, null, 2));
    setSelectedStaff(staffMember);
    setShowAvailabilityModal(true);
  };

  // Reset editing state when switching tabs
  useEffect(() => {
    if (activeTab !== 'add' && editingStaff) {
      setEditingStaff(null);
    }
  }, [activeTab]);

  // Handle download report
  const handleDownloadReport = async () => {
    try {
      // Show loading message
      setSuccess('Generating report...');

      // Generate and download the report
      const doc = await generateAllStaffReport(staff);
      doc.save('staff_report.pdf');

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

  // Handle staff availability update
  const handleUpdateAvailability = async (staffId, availability) => {
    try {
      setError('');
      setSuccess('');

      console.log('handleUpdateAvailability called with staffId:', staffId);
      console.log('Availability data received:', JSON.stringify(availability, null, 2));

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

      console.log('Sending availability data to backend:', JSON.stringify(availability, null, 2));
      console.log('Request URL:', `/api/staff/${staffId}/availability`);
      console.log('Request config:', JSON.stringify(config, null, 2));

      // Prepare the request payload
      const payload = { availability };
      console.log('Request payload:', JSON.stringify(payload, null, 2));

      // Make the API call
      const response = await axios.put(
        `/api/staff/${staffId}/availability`,
        payload,
        config
      );

      console.log('Response from server:', JSON.stringify(response.data, null, 2));

      setSuccess('Staff availability updated successfully!');

      // Refresh the staff list
      console.log('Refreshing staff list...');
      await fetchStaff();
      console.log('Staff list refreshed');
    } catch (error) {
      console.error('Update availability error:', error);

      if (error.response) {
        console.error('Error response data:', JSON.stringify(error.response.data, null, 2));
        console.error('Error response status:', error.response.status);
        console.error('Error response headers:', JSON.stringify(error.response.headers, null, 2));
      } else if (error.request) {
        console.error('Error request:', JSON.stringify(error.request, null, 2));
      }

      const errorMessage =
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message || 'Failed to update availability. Please try again.';

      setError(errorMessage);
    }
  };

  // Handle course assignment creation
  const handleCreateCourseAssignment = async (assignmentData) => {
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

      await axios.post('/api/course-assignments', assignmentData, config);
      setSuccess('Course assignment created successfully!');

      // Refresh the course assignments list
      fetchCourseAssignments();
    } catch (error) {
      console.error('Create course assignment error:', error);

      const errorMessage =
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message || 'Failed to create course assignment. Please try again.';

      setError(errorMessage);
    }
  };

  // Handle course assignment deletion
  const handleDeleteCourseAssignment = async (id) => {
    if (window.confirm('Are you sure you want to delete this course assignment?')) {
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

        await axios.delete(`/api/course-assignments/${id}`, config);
        setSuccess('Course assignment deleted successfully!');

        // Refresh the course assignments list
        fetchCourseAssignments();
      } catch (error) {
        console.error('Delete course assignment error:', error);

        const errorMessage =
          error.response && error.response.data.message
            ? error.response.data.message
            : error.message || 'Failed to delete course assignment. Please try again.';

        setError(errorMessage);
      }
    }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Staff Management</h2>

        {/* Top Navigation Bar */}
        <StaffTopBar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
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
              <h3 className="text-2xl font-bold mb-6 text-gray-800 font-['Raleway']">Staff Dashboard</h3>
              {!loading && <StaffDashboard staff={staff} courseAssignments={courseAssignments} />}
            </>
          )}

          {/* Add/Edit Form Tab */}
          {activeTab === 'add' && (
            <>
              <h3 className="text-2xl font-bold mb-6 text-gray-800 font-['Raleway']">
                {editingStaff ? 'Edit Staff Member' : 'Add New Staff Member'}
              </h3>
              <StaffManagementForm
                editingStaff={editingStaff}
                onSubmit={editingStaff ? handleUpdateStaff : handleCreateStaff}
                onCancel={editingStaff ? () => {
                  setEditingStaff(null);
                  setActiveTab('list');
                } : null}
              />
            </>
          )}

          {/* Staff List Tab */}
          {activeTab === 'list' && (
            <>
              <h3 className="text-2xl font-bold mb-6 text-gray-800 font-['Raleway']">Staff List</h3>
              <StaffList
                staff={staff}
                loading={loading}
                onDelete={handleDeleteStaff}
                onEdit={handleEditStaff}
                onUpdateAvailability={handleSelectStaff}
              />
            </>
          )}
        </div>

        {/* Availability Modal */}
        {showAvailabilityModal && selectedStaff && (
          <StaffAvailabilityModal
            staff={selectedStaff}
            onClose={() => setShowAvailabilityModal(false)}
            onUpdateAvailability={handleUpdateAvailability}
          />
        )}
      </div>
    </Layout>
  );
};

export default StaffManagement;

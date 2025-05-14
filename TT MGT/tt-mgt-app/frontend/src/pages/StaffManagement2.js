import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import StaffList2 from '../components/staff/StaffList2';
import StaffAvailabilityForm from '../components/staff/StaffAvailabilityForm';

const StaffManagement2 = () => {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);
  
  const navigate = useNavigate();
  
  // Get user from localStorage
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));
  
  useEffect(() => {
    // Check if user is logged in and is admin
    if (!userInfo || userInfo.role !== 'admin') {
      navigate('/login');
      return;
    }
    
    fetchStaff();
  }, [navigate, userInfo]);
  
  // Fetch all staff
  const fetchStaff = async () => {
    try {
      setLoading(true);
      setError('');
      
      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };
      
      const { data } = await axios.get('http://localhost:5001/api/staff2', config);
      setStaff(data);
      setLoading(false);
    } catch (error) {
      setError(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
      setLoading(false);
    }
  };
  
  // Handle staff deletion
  const handleDeleteStaff = async (id) => {
    try {
      setError('');
      setSuccess('');
      
      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };
      
      await axios.delete(`http://localhost:5001/api/staff2/${id}`, config);
      
      setSuccess('Staff deleted successfully!');
      fetchStaff();
    } catch (error) {
      setError(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  };
  
  // Handle staff edit
  const handleEditStaff = (staff) => {
    navigate(`/staff/edit/${staff._id}`);
  };
  
  // Handle availability update
  const handleUpdateAvailability = (staff) => {
    setSelectedStaff(staff);
    setShowAvailabilityModal(true);
  };
  
  // Save availability
  const handleSaveAvailability = async (availability) => {
    try {
      setError('');
      setSuccess('');
      
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`,
        },
      };
      
      console.log('Sending availability data:', JSON.stringify(availability, null, 2));
      
      await axios.put(
        `http://localhost:5001/api/staff2/${selectedStaff._id}/availability`,
        { availability },
        config
      );
      
      setSuccess('Staff availability updated successfully!');
      setShowAvailabilityModal(false);
      fetchStaff();
    } catch (error) {
      console.error('Update availability error:', error);
      
      setError(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message || 'Failed to update availability. Please try again.'
      );
    }
  };
  
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Staff Management</h1>
        <button
          onClick={() => navigate('/staff/add')}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md"
        >
          Add New Staff
        </button>
      </div>
      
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
      
      <StaffList2
        staff={staff}
        loading={loading}
        onDelete={handleDeleteStaff}
        onEdit={handleEditStaff}
        onUpdateAvailability={handleUpdateAvailability}
      />
      
      {showAvailabilityModal && selectedStaff && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Update Staff Availability</h2>
                <button
                  onClick={() => setShowAvailabilityModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <StaffAvailabilityForm
                staff={selectedStaff}
                onSave={handleSaveAvailability}
                onCancel={() => setShowAvailabilityModal(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffManagement2;

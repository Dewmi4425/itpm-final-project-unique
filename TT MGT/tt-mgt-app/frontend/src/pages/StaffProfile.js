import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { FaSpinner, FaArrowLeft, FaUserTie, FaClock } from 'react-icons/fa';
import api from '../utils/api'; // Import the configured API instance
import { toast } from 'react-toastify';
import Layout from '../components/layout/Layout';
import AuthContext from '../context/AuthContext';

const StaffProfile = () => {
  const [loading, setLoading] = useState(true);
  const [staffData, setStaffData] = useState(null);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchStaffData = async () => {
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
            const response = await api.get('/api/staff-auth/profile');

            setStaffData(response.data);
            console.log('Successfully fetched staff data from staff-auth endpoint');
          } catch (error) {
            console.error('Error fetching from staff-auth endpoint:', error);

            // Try the alternative staff endpoint
            try {
              const altResponse = await api.get('/api/staff/profile');

              setStaffData(altResponse.data);
              console.log('Successfully fetched staff data from alternative endpoint');
            } catch (altError) {
              console.error('Error fetching from alternative endpoint:', altError);

              // Only as a last resort, use the user data from context
              if (user && user.role === 'staff') {
                console.warn('Using user context data as fallback - this may not show complete staff information');
                setStaffData(user);
              } else {
                toast.error('Could not retrieve staff profile data. Please try logging in again.');
              }
            }
          }
          setLoading(false);
        } catch (error) {
          console.error('Error in staff data fetching process:', error);
          toast.error('Failed to load staff profile. Please refresh and try again.');
          setLoading(false);
        }
      } catch (error) {
        console.error('Error fetching staff data:', error);
        toast.error('Failed to load staff data. Please try again.');
        setLoading(false);
      }
    };

    if (user) {
      fetchStaffData();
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
      <div className="max-w-4xl mx-auto">
        <Link
          to="/staff-dashboard"
          className="flex items-center text-blue-600 hover:text-blue-800 mb-4"
        >
          <FaArrowLeft className="mr-2" /> Back to Dashboard
        </Link>

        <h1 className="text-3xl font-bold text-gray-800 mb-6">Staff Profile</h1>

        {staffData ? (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-6 bg-blue-50 border-b border-blue-100 flex items-center">
              <div className="rounded-full bg-blue-100 p-3 mr-4">
                <FaUserTie className="text-blue-600 text-xl" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{staffData.name}</h2>
                <p className="text-gray-600">{staffData.staffId}</p>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Personal Information</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-500">Full Name</p>
                      <p className="font-medium">{staffData.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Email Address</p>
                      <p className="font-medium">{staffData.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Staff ID</p>
                      <p className="font-medium">{staffData.staffId}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Academic Information</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-500">Staff Type</p>
                      <p className="font-medium capitalize">{staffData.type}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Specialization</p>
                      <p className="font-medium">{staffData.specialization}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Availability Schedule</h3>

                {staffData.availability ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(staffData.availability).map(([day, slots]) => (
                      <div key={day} className="border rounded-lg overflow-hidden">
                        <div className="bg-gray-100 p-3 border-b">
                          <h4 className="font-medium capitalize">{day}</h4>
                        </div>
                        <div className="p-3">
                          {slots && slots.length > 0 ? (
                            <div className="space-y-2">
                              {slots.map((slot, index) => (
                                <div key={index} className="flex items-center">
                                  <FaClock className="text-gray-400 mr-2" />
                                  <span>{slot.start} - {slot.end}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-gray-500">No availability set</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No availability information available.</p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
            <p>Unable to load staff profile. Please refresh the page or contact support.</p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default StaffProfile;

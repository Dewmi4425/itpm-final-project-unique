import React, { useState, useEffect, useContext } from 'react';
import { FaSpinner, FaArrowLeft, FaUserGraduate } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import api from '../utils/api'; // Import the configured API instance
import { toast } from 'react-toastify';
import Layout from '../components/layout/Layout';
import AuthContext from '../context/AuthContext';

const StudentProfile = () => {
  const [loading, setLoading] = useState(true);
  const [studentData, setStudentData] = useState(null);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchStudentData = async () => {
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
          console.log('Using simulated student data for profile');
          // Use the user data from context as our student data
          setStudentData(user);
          setLoading(false);
        } else {
          // Fetch real student profile data
          try {
            const response = await api.get('/api/student-auth/profile');

            setStudentData(response.data);
            setLoading(false);
          } catch (error) {
            console.error('Error fetching real student data:', error);
            // Fallback to user data from context
            setStudentData(user);
            setLoading(false);
          }
        }
      } catch (error) {
        console.error('Error fetching student data:', error);
        toast.error('Failed to load student data. Please try again.');
        setLoading(false);
      }
    };

    if (user) {
      fetchStudentData();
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
          to="/student"
          className="flex items-center text-blue-600 hover:text-blue-800 mb-4"
        >
          <FaArrowLeft className="mr-2" /> Back to Dashboard
        </Link>

        <h1 className="text-3xl font-bold text-gray-800 mb-6">Student Profile</h1>

        {studentData ? (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-6 bg-blue-50 border-b border-blue-100 flex items-center">
              <div className="rounded-full bg-blue-100 p-3 mr-4">
                <FaUserGraduate className="text-blue-600 text-xl" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{studentData.name}</h2>
                <p className="text-gray-600">{studentData.studentId}</p>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Personal Information</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-500">Full Name</p>
                      <p className="font-medium">{studentData.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Email Address</p>
                      <p className="font-medium">{studentData.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Student ID</p>
                      <p className="font-medium">{studentData.studentId}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Academic Information</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-500">Specialization</p>
                      <p className="font-medium">{studentData.specialization}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Academic Year</p>
                      <p className="font-medium">{studentData.academicYear}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Semester</p>
                      <p className="font-medium">{studentData.semester}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Group Code</p>
                      <p className="font-medium">{studentData.groupCode || 'Not assigned'}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 p-4 bg-yellow-50 rounded-lg">
                <h3 className="text-md font-semibold text-yellow-800 mb-2">Note</h3>
                <p className="text-sm text-yellow-700">
                  If any of your information is incorrect, please contact the administration office for assistance.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
            <p>Unable to load student data. Please refresh the page or contact support.</p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default StudentProfile;

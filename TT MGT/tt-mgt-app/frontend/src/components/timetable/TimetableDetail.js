import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaSpinner, FaArrowLeft } from 'react-icons/fa';
import './Timetable.css';
import NewTimetableGrid from './NewTimetableGrid';

const TimetableDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [timetable, setTimetable] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const timetableRef = useRef(null);

  useEffect(() => {
    const fetchTimetable = async () => {
      try {
        setLoading(true);
        setError(null);

        // Get token from localStorage - try both methods
        let token = localStorage.getItem('token');

        // If token not found directly, try to get it from userInfo
        if (!token) {
          const userInfo = localStorage.getItem('userInfo');
          if (userInfo) {
            try {
              const parsedUser = JSON.parse(userInfo);
              if (parsedUser.token) {
                token = parsedUser.token;
                // Store it separately for future use
                localStorage.setItem('token', token);
                console.log('Token extracted from userInfo and stored separately');
              }
            } catch (error) {
              console.error('Error parsing userInfo:', error);
            }
          }
        }

        if (!token) {
          setError('Authentication token not found. Please log in again.');
          toast.error('Authentication token not found. Please log in again.');
          setLoading(false);
          return;
        }

        console.log('TimetableDetail: Fetching timetable with ID:', id);
        console.log('TimetableDetail: Component ID:', Math.random().toString(36).substring(7));
        console.log('TimetableDetail: Using token:', token.substring(0, 10) + '...');

        const response = await axios.get(`/api/timetables/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        console.log('TimetableDetail: Timetable response:', response.data);
        const timetableData = response.data.data;

        // Log detailed information about the timetable
        console.log('TimetableDetail: Timetable data:', timetableData);
        console.log('TimetableDetail: Timetable slots:', timetableData.slots);
        if (timetableData.slots && timetableData.slots.length > 0) {
          console.log('TimetableDetail: First slot:', timetableData.slots[0]);
        }

        setTimetable(timetableData);
      } catch (error) {
        console.error('TimetableDetail: Error fetching timetable:', error);

        if (error.response?.status === 401) {
          // Handle unauthorized error
          localStorage.removeItem('token'); // Clear invalid token
          setError('Your session has expired. Please log in again.');
          toast.error('Your session has expired. Please log in again.');
        } else {
          const errorMessage = error.response?.data?.message || 'Failed to fetch timetable';
          setError(errorMessage);
          toast.error(errorMessage);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchTimetable();
  }, [id]);

  // No PDF export functionality as requested

  const handleGoBack = () => {
    navigate('/timetables');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <FaSpinner className="animate-spin text-blue-600 text-4xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-100 border border-red-200 text-red-800 p-4 rounded-md">
          {error}
        </div>
        <button
          onClick={handleGoBack}
          className="mt-4 flex items-center text-blue-600 hover:text-blue-800"
        >
          <FaArrowLeft className="mr-2" /> Back to Timetables
        </button>
      </div>
    );
  }

  if (!timetable) {
    return (
      <div className="p-6">
        <div className="bg-yellow-100 border border-yellow-200 text-yellow-800 p-4 rounded-md">
          Timetable not found.
        </div>
        <button
          onClick={handleGoBack}
          className="mt-4 flex items-center text-blue-600 hover:text-blue-800"
        >
          <FaArrowLeft className="mr-2" /> Back to Timetables
        </button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <button
          onClick={handleGoBack}
          className="flex items-center text-blue-600 hover:text-blue-800 mb-4"
        >
          <FaArrowLeft className="mr-2" /> Back to Timetables
        </button>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Timetable for {timetable.studentGroup}
        </h1>
        <p className="text-gray-600">
          {timetable.specialization} - Year {timetable.academicYear}, Semester {timetable.semester}
        </p>
      </div>

      {!timetable ? (
        <div className="bg-yellow-100 border border-yellow-200 text-yellow-800 p-4 rounded-md">
          No timetable data available.
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md p-6" ref={timetableRef}>
          <NewTimetableGrid timetable={timetable} />
        </div>
      )}
    </div>
  );
};

export default TimetableDetail;
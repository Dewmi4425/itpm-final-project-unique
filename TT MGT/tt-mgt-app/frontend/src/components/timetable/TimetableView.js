import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaSpinner, FaArrowLeft } from 'react-icons/fa';
import './Timetable.css';
import NewTimetableGrid from './NewTimetableGrid';

const TimetableView = () => {
  const { id } = useParams();
  const [timetable, setTimetable] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTimetable();
  }, [id]);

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

      console.log('TimetableView: Fetching timetable with ID:', id);
      console.log('TimetableView: Component ID:', Math.random().toString(36).substring(7));
      console.log('TimetableView: Using token:', token.substring(0, 10) + '...');

      const response = await axios.get(`/api/timetables/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      console.log('TimetableView: Timetable response:', response.data);
      const timetableData = response.data.data;

      // Log detailed information about the timetable
      console.log('TimetableView: Timetable data:', timetableData);
      console.log('TimetableView: Timetable slots:', timetableData.slots);
      if (timetableData.slots && timetableData.slots.length > 0) {
        console.log('TimetableView: First slot:', timetableData.slots[0]);
      }

      setTimetable(timetableData);
    } catch (error) {
      console.error('TimetableView: Error fetching timetable:', error);

      const errorMessage = error.response?.data?.message || 'Failed to fetch timetable';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Export functionality removed as requested

  const handleGoBack = () => {
    navigate('/timetables/view');
  };



  return (
    <div className="p-6">
      <div className="mb-6">
        <button
          onClick={handleGoBack}
          className="flex items-center text-blue-600 hover:text-blue-800"
        >
          <FaArrowLeft className="mr-2" />
          Back to Timetables
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <FaSpinner className="animate-spin text-blue-600 text-4xl" />
        </div>
      ) : error ? (
        <div className="bg-red-100 border border-red-200 text-red-800 p-4 rounded-md">
          {error}
        </div>
      ) : timetable ? (
        <div>
          <div className="bg-white rounded-lg shadow-md overflow-hidden mb-6">
            <div className="bg-blue-600 text-white p-4">
              <h1 className="text-2xl font-bold">
                Timetable for {timetable.studentGroup}
              </h1>
              <p className="text-blue-100">
                {timetable.specialization} - Year {timetable.academicYear}, Semester {timetable.semester}
              </p>
            </div>

            <div className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-blue-50 p-4 rounded-md border border-blue-100">
                  <p className="text-sm text-blue-600 font-medium">Total Sessions</p>
                  <p className="text-2xl font-bold text-blue-800">
                    {timetable.slots.filter(slot =>
                      // Count only lecture and lab sessions, not lunch breaks
                      slot.sessionType === 'lecture' || slot.sessionType === 'lab'
                    ).length}
                  </p>
                </div>

                <div className="bg-blue-50 p-4 rounded-md border border-blue-100">
                  <p className="text-sm text-blue-600 font-medium">Created At</p>
                  <p className="text-lg font-medium text-blue-800">
                    {new Date(timetable.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>

              {timetable.slots.length === 0 ? (
                <div className="bg-yellow-100 border border-yellow-200 text-yellow-800 p-4 rounded-md">
                  No sessions scheduled for this timetable.
                </div>
              ) : (
                <NewTimetableGrid timetable={timetable} />
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default TimetableView;

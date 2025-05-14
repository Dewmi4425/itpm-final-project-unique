import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaCalendarAlt, FaSpinner, FaTrash, FaExclamationTriangle } from 'react-icons/fa';
import AuthContext from '../../context/AuthContext';
import api from '../../utils/api';

const TimetableGenerator = () => {
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [timetables, setTimetables] = useState([]);
  const [timetableCount, setTimetableCount] = useState(0);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchTimetableCount();
  }, []);

  const fetchTimetableCount = async () => {
    try {
      const response = await api.get('/api/timetables');

      // Check if response.data is an array (direct data) or has a data property (nested data)
      if (Array.isArray(response.data)) {
        setTimetableCount(response.data.length);
        setTimetables(response.data);
      } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
        setTimetableCount(response.data.count || response.data.data.length);
        setTimetables(response.data.data);
      } else {
        console.error('Unexpected API response format:', response.data);
        setTimetableCount(0);
        setTimetables([]);
      }
    } catch (error) {
      console.error('Error fetching timetable count:', error);
      setTimetableCount(0);
      setTimetables([]);
    }
  };

  const handleGenerateAll = async () => {
    try {
      // Check if there are existing timetables
      if (timetableCount > 0) {
        toast.warning('Please delete existing timetables before generating new ones.');
        return;
      }

      setLoading(true);

      const response = await api.post('/api/timetables/generate-all', {});

      toast.success(response.data.message || 'Successfully generated timetables for all academic years and semesters');
      navigate('/timetables');
    } catch (error) {
      console.error('Error generating timetables:', error);

      const errorMessage = error.response?.data?.message || error.message || 'Failed to generate timetables';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAllTimetables = () => {
    setShowDeleteConfirmation(true);
  };

  const confirmDeleteAllTimetables = async () => {
    try {
      setDeleteLoading(true);

      // Log the timetables to see what we're working with
      console.log('Timetables to delete:', timetables);

      // Use the new timetable-operations delete-all endpoint
      const response = await api.post('/api/timetable-operations/delete-all');
      console.log('Delete all response:', response.data);
      toast.success(response.data.message || 'Successfully deleted all timetables');

      // Refresh the timetable count
      await fetchTimetableCount();

      // Hide the confirmation dialog
      setShowDeleteConfirmation(false);
    } catch (error) {
      console.error('Error deleting timetables:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to delete timetables';
      toast.error(errorMessage);
    } finally {
      setDeleteLoading(false);
    }
  };

  const cancelDeleteAllTimetables = () => {
    setShowDeleteConfirmation(false);
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Timetable Generator</h1>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex flex-col items-center justify-center py-4">
          {/* Main action card */}
          <div className="w-full max-w-lg bg-blue-50 rounded-lg shadow-sm p-6 mb-6">
            <div className="flex items-center justify-center mb-4">
              <FaCalendarAlt className="text-blue-600 text-4xl" />
            </div>

            <h2 className="text-xl font-bold text-center text-blue-800 mb-3">
              {timetableCount > 0 ? 'Delete Existing Timetables' : 'Generate New Timetables'}
            </h2>

            <p className="text-center text-blue-700 mb-6">
              {timetableCount > 0
                ? `You have ${timetableCount} existing timetable(s). Delete them to generate new ones.`
                : 'Ready to generate conflict-free timetables for all student groups.'}
            </p>

            <div className="flex justify-center">
              {timetableCount > 0 ? (
                <button
                  onClick={handleDeleteAllTimetables}
                  className="px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 flex items-center justify-center"
                  disabled={deleteLoading}
                >
                  {deleteLoading ? (
                    <>
                      <FaSpinner className="animate-spin mr-2" />
                      Deleting Timetables...
                    </>
                  ) : (
                    <>
                      <FaTrash className="mr-2" />
                      Delete All Timetables
                    </>
                  )}
                </button>
              ) : (
                <button
                  onClick={handleGenerateAll}
                  className="px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 flex items-center justify-center"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <FaSpinner className="animate-spin mr-2" />
                      Generating Timetables...
                    </>
                  ) : (
                    <>
                      <FaCalendarAlt className="mr-2" />
                      Generate Timetables
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Prerequisites checklist */}
          <div className="w-full max-w-lg bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="text-md font-medium text-gray-700 mb-2">Before generating timetables, ensure:</h3>
            <ul className="space-y-1">
              <li className="flex items-start">
                <span className="text-blue-500 mr-2">✓</span>
                <span className="text-sm text-gray-600">Course modules are created for all years/semesters</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-500 mr-2">✓</span>
                <span className="text-sm text-gray-600">Staff availability is configured</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-500 mr-2">✓</span>
                <span className="text-sm text-gray-600">Lecture halls and labs are available</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-500 mr-2">✓</span>
                <span className="text-sm text-gray-600">Student groups exist for all years/semesters</span>
              </li>
            </ul>
          </div>

          <button
            onClick={() => navigate('/timetables')}
            className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            disabled={loading || deleteLoading}
          >
            Back to Timetables
          </button>
        </div>

        {loading && (
          <div className="mt-4 p-4 bg-blue-50 border border-blue-100 rounded-md">
            <div className="flex items-center justify-center">
              <FaSpinner className="animate-spin text-blue-600 mr-2" />
              <p className="text-blue-800 font-medium">
                Generating timetables... This may take a few moments.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirmation && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md mx-auto">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Confirm Delete All Timetables</h3>
            <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <FaExclamationTriangle className="h-5 w-5 text-red-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700">
                    <strong>Warning:</strong> This will delete all {timetableCount} timetables. This cannot be undone.
                  </p>
                </div>
              </div>
            </div>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={cancelDeleteAllTimetables}
                disabled={deleteLoading}
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteAllTimetables}
                disabled={deleteLoading}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                {deleteLoading ? (
                  <>
                    <FaSpinner className="animate-spin mr-2" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <FaTrash className="mr-2" />
                    Yes, Delete All
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TimetableGenerator;

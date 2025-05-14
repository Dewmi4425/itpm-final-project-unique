import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { FaSync, FaExclamationTriangle } from 'react-icons/fa';
import api from '../../utils/api';

const TimetableRegeneration = () => {
  const [academicYear, setAcademicYear] = useState('');
  const [semester, setSemester] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const handleRegenerateTimetable = async () => {
    if (!academicYear || !semester) {
      toast.error('Please select both academic year and semester');
      return;
    }

    // Show confirmation dialog
    setShowConfirmation(true);
  };

  const confirmRegeneration = async () => {
    try {
      setIsLoading(true);
      
      const response = await api.post('/api/timetables/regenerate', {
        academicYear,
        semester,
      });
      
      toast.success(response.data.message);
      
      // Reset form and hide confirmation
      setShowConfirmation(false);
      setAcademicYear('');
      setSemester('');
    } catch (error) {
      console.error('Error regenerating timetable:', error);
      toast.error(error.response?.data?.message || 'Failed to regenerate timetable');
    } finally {
      setIsLoading(false);
    }
  };

  const cancelRegeneration = () => {
    setShowConfirmation(false);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Regenerate Timetable</h2>
      
      <div className="mb-6">
        <p className="text-gray-600 mb-2">
          Use this form to regenerate timetables when underlying data has changed. This will:
        </p>
        <ul className="list-disc list-inside text-gray-600 mb-4 ml-2">
          <li>Delete all existing timetables for the selected academic year and semester</li>
          <li>Generate new timetables based on the current data</li>
          <li>Resolve any conflicts automatically</li>
        </ul>
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <FaExclamationTriangle className="h-5 w-5 text-yellow-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                <strong>Warning:</strong> This action cannot be undone. All existing timetable data for the selected year and semester will be permanently deleted.
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label htmlFor="academicYear" className="block text-sm font-medium text-gray-700 mb-1">
            Academic Year
          </label>
          <select
            id="academicYear"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            disabled={isLoading}
          >
            <option value="">Select Academic Year</option>
            <option value="1">Year 1</option>
            <option value="2">Year 2</option>
            <option value="3">Year 3</option>
            <option value="4">Year 4</option>
          </select>
        </div>
        
        <div>
          <label htmlFor="semester" className="block text-sm font-medium text-gray-700 mb-1">
            Semester
          </label>
          <select
            id="semester"
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            disabled={isLoading}
          >
            <option value="">Select Semester</option>
            <option value="1">Semester 1</option>
            <option value="2">Semester 2</option>
          </select>
        </div>
      </div>
      
      <div className="mt-6">
        <button
          type="button"
          onClick={handleRegenerateTimetable}
          disabled={isLoading || !academicYear || !semester}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FaSync className={`mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          {isLoading ? 'Regenerating...' : 'Regenerate Timetable'}
        </button>
      </div>
      
      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md mx-auto">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Confirm Timetable Regeneration</h3>
            <p className="text-sm text-gray-500 mb-4">
              Are you sure you want to regenerate timetables for Year {academicYear}, Semester {semester}? This will delete all existing timetable data for this year and semester.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={cancelRegeneration}
                disabled={isLoading}
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmRegeneration}
                disabled={isLoading}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                {isLoading ? 'Processing...' : 'Yes, Regenerate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TimetableRegeneration;

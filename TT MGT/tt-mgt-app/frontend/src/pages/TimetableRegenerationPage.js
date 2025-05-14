import React from 'react';
import { Link } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import TimetableRegeneration from '../components/timetable/TimetableRegeneration';

const TimetableRegenerationPage = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Timetable Regeneration</h1>
        <Link
          to="/timetables"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <FaArrowLeft className="mr-2" />
          Back to Timetables
        </Link>
      </div>
      
      <div className="grid grid-cols-1 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">About Timetable Regeneration</h2>
          <p className="text-gray-600 mb-4">
            When changes are made to the underlying data (courses, staff, halls, or students), the existing timetables may become outdated. This page allows you to regenerate timetables to reflect the current state of the data.
          </p>
          <div className="bg-blue-50 border-l-4 border-blue-400 p-4">
            <div className="flex">
              <div className="ml-3">
                <p className="text-sm text-blue-700">
                  <strong>Note:</strong> Timetables are not automatically regenerated when data changes. This is to prevent unexpected changes to existing schedules. You must manually regenerate timetables when you're ready to apply the changes.
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <TimetableRegeneration />
      </div>
    </div>
  );
};

export default TimetableRegenerationPage;

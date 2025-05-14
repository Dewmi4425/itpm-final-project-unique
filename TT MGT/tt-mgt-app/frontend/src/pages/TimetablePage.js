import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import TimetableDashboard from '../components/timetable/TimetableDashboard';
import TimetableList from '../components/timetable/TimetableList';
import TimetableGenerator from '../components/timetable/TimetableGenerator';
import Layout from '../components/layout/Layout';

const TimetablePage = () => {
  const location = useLocation();

  // Check which route we're on
  const isViewRoute = location.pathname === '/timetables/view';
  const isGenerateRoute = location.pathname === '/timetables/generate';
  const isDashboardRoute = !isViewRoute && !isGenerateRoute;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Timetable Management</h2>

        {/* Horizontal navigation bar */}
        <div className="bg-white border-b border-gray-200 rounded-lg shadow-sm mb-6">
          <div className="mx-auto px-4">
            <div className="flex">
              <Link
                to="/timetables"
                className={`inline-flex items-center px-4 py-3 border-b-2 text-sm font-medium ${
                  isDashboardRoute
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Dashboard
              </Link>
              <Link
                to="/timetables/generate"
                className={`inline-flex items-center px-4 py-3 border-b-2 text-sm font-medium ${
                  isGenerateRoute
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Generate Timetables
              </Link>
              <Link
                to="/timetables/view"
                className={`inline-flex items-center px-4 py-3 border-b-2 text-sm font-medium ${
                  isViewRoute
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                View Timetables
              </Link>
            </div>
          </div>
        </div>

        {/* Content area */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          {isViewRoute ? (
            <TimetableList />
          ) : isGenerateRoute ? (
            <TimetableGenerator />
          ) : (
            <TimetableDashboard />
          )}
        </div>
      </div>
    </Layout>
  );
};

export default TimetablePage;

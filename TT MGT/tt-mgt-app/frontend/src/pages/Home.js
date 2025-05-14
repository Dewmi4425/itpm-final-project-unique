import { useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import Layout from '../components/layout/Layout';
import AdminDashboard from '../components/dashboard/AdminDashboard';

const Home = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Redirect students to their dashboard
  useEffect(() => {
    if (user && user.role === 'student') {
      navigate('/student');
    }
  }, [user, navigate]);

  return (
    <Layout>
      {user && user.role === 'admin' ? (
        // Admin Dashboard with Charts
        <div className="max-w-7xl mx-auto">
          <AdminDashboard />
        </div>
      ) : (
        // Regular Dashboard for other users or non-logged in users
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">Dashboard</h2>

          {user ? (
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-xl font-semibold mb-4">Welcome, {user.firstName}!</h3>
              <p className="text-gray-600 mb-4">
                You are logged in as a <span className="font-medium capitalize">{user.role}</span>.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
                <div className="bg-primary-50 p-4 rounded-lg border border-primary-200">
                  <h4 className="text-lg font-semibold text-primary-700 mb-2">Your Profile</h4>
                  <p className="text-gray-600">
                    Manage your personal information and account settings.
                  </p>
                </div>

                {user.role === 'staff' && (
                  <div className="bg-primary-50 p-4 rounded-lg border border-primary-200">
                    <h4 className="text-lg font-semibold text-primary-700 mb-2">Staff Panel</h4>
                    <p className="text-gray-600">
                      Manage courses and schedules.
                    </p>
                  </div>
                )}

                {user.role === 'student' && (
                  <div className="bg-primary-50 p-4 rounded-lg border border-primary-200">
                    <h4 className="text-lg font-semibold text-primary-700 mb-2">Student Panel</h4>
                    <p className="text-gray-600">
                      View your courses and information.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-xl font-semibold mb-4">Welcome to SchedulEase</h3>
              <p className="text-gray-600 mb-4">
                Please log in to access your dashboard.
              </p>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
};

export default Home;

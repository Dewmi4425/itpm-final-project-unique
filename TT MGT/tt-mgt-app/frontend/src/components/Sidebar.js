import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  FaHome,
  FaUser,
  FaSignOutAlt,
  FaUserGraduate,
  FaUserTie,
  FaBuilding,
  FaUsers,
  FaChalkboardTeacher,
  FaBook,
  FaCalendarAlt
} from 'react-icons/fa';
import AuthContext from '../context/AuthContext';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'bg-blue-700' : '';
  };

  return (
    <div className="h-screen w-64 bg-blue-800 text-white flex flex-col">
      <div className="p-5 border-b border-blue-700 flex items-center">
        <h2 className="text-2xl font-bold">TT MGT</h2>
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <nav className="px-2 space-y-1">
          <Link
            to="/"
            className={`flex items-center p-3 rounded-lg hover:bg-blue-700 transition-colors ${isActive('/')}`}
          >
            <FaHome className="mr-3" />
            <span>Home</span>
          </Link>

          {user && user.role === 'admin' && (
            <>
              <Link
                to="/halls"
                className={`flex items-center p-3 rounded-lg hover:bg-blue-700 transition-colors ${isActive('/halls')}`}
              >
                <FaBuilding className="mr-3" />
                <span>Hall Management</span>
              </Link>

              <Link
                to="/students"
                className={`flex items-center p-3 rounded-lg hover:bg-blue-700 transition-colors ${isActive('/students')}`}
              >
                <FaUserGraduate className="mr-3" />
                <span>Student Management</span>
              </Link>

              <Link
                to="/staff"
                className={`flex items-center p-3 rounded-lg hover:bg-blue-700 transition-colors ${isActive('/staff')}`}
              >
                <FaUserTie className="mr-3" />
                <span>Staff Management</span>
              </Link>

              <Link
                to="/courses"
                className={`flex items-center p-3 rounded-lg hover:bg-blue-700 transition-colors ${isActive('/courses')}`}
              >
                <FaBook className="mr-3" />
                <span>Course Modules</span>
              </Link>

              <Link
                to="/scheduler"
                className={`flex items-center p-3 rounded-lg hover:bg-blue-700 transition-colors ${isActive('/scheduler')}`}
              >
                <FaCalendarAlt className="mr-3" />
                <span>Scheduler</span>
              </Link>
            </>
          )}

          {user && user.role === 'staff' && (
            <Link
              to="/staff-profile"
              className={`flex items-center p-3 rounded-lg hover:bg-blue-700 transition-colors ${isActive('/staff-profile')}`}
            >
              <FaUserTie className="mr-3" />
              <span>My Profile</span>
            </Link>
          )}

          {user && user.role === 'student' && (
            <Link
              to="/student-profile"
              className={`flex items-center p-3 rounded-lg hover:bg-blue-700 transition-colors ${isActive('/student-profile')}`}
            >
              <FaUserGraduate className="mr-3" />
              <span>My Profile</span>
            </Link>
          )}
        </nav>
      </div>

      <div className="p-4 border-t border-blue-700">
        {user ? (
          <div className="flex flex-col">
            <div className="flex items-center mb-2">
              <FaUser className="mr-2" />
              <span className="text-sm">{user.firstName} {user.lastName}</span>
            </div>
            <button
              onClick={logout}
              className="flex items-center p-2 rounded-lg hover:bg-blue-700 transition-colors w-full"
            >
              <FaSignOutAlt className="mr-2" />
              <span>Logout</span>
            </button>
          </div>
        ) : (
          <div className="flex space-x-2">
            <Link
              to="/login"
              className="flex-1 text-center py-2 rounded-lg bg-blue-600 hover:bg-blue-700 transition-colors"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="flex-1 text-center py-2 rounded-lg bg-blue-600 hover:bg-blue-700 transition-colors"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;

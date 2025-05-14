import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { FaUser } from 'react-icons/fa';
import AuthContext from '../../context/AuthContext';
import NotificationDropdown from '../notifications/NotificationDropdown';

const Header = () => {
  const { user } = useContext(AuthContext);

  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <h1 className="flex items-center">
              <span className="text-primary-600 font-bold text-2xl drop-shadow-[0_1px_1px_rgba(0,0,0,0.1)]">SchedulEase</span>
              <span className="text-primary-500 ml-2 text-base font-medium">Smart Scheduling</span>
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            {user && user.role === 'admin' && (
              <NotificationDropdown />
            )}

            {user ? (
              <Link
                to="/profile"
                className="flex items-center text-gray-600 hover:text-blue-600"
              >
                <div className="flex items-center justify-center h-8 w-8 rounded-full bg-blue-100 text-blue-600 mr-2">
                  <FaUser className="h-4 w-4" />
                </div>
                <span className="font-medium">
                  {user.firstName} {user.lastName}
                </span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="text-gray-600 hover:text-blue-600 font-medium"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

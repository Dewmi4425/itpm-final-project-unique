import { useContext } from 'react';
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
  FaCalendarAlt,
  FaCalendarPlus
} from 'react-icons/fa';
import AuthContext from '../../context/AuthContext';
import Logo from './Logo';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'bg-primary-700' : '';
  };

  return (
    <div className="h-screen w-64 bg-primary-800 text-white flex flex-col">
      <div className="p-3 border-b border-primary-700 flex flex-col items-center">
        <div className="flex items-center">
          <Logo size="small" className="mr-2" />
        </div>
        <h2 className="text-2xl font-bold text-white mt-1 drop-shadow-[0_2px_2px_rgba(0,0,0,0.3)]">SchedulEase</h2>
        <p className="text-sm text-white font-medium drop-shadow-[0_1px_1px_rgba(0,0,0,0.3)]">Smart Scheduling</p>
      </div>

      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-2 px-2">
          <li>
            <Link
              to="/"
              className={`flex items-center p-3 rounded-lg hover:bg-primary-700 transition-colors ${isActive('/')}`}
            >
              <FaHome className="mr-3" />
              <span>Dashboard</span>
            </Link>
          </li>

          {user && user.role === 'admin' && (
            <>
              {/*<li>
                <Link
                  to="/admin"
                  className={`flex items-center p-3 rounded-lg hover:bg-primary-700 transition-colors ${isActive('/admin')}`}
                >
                  <FaUserTie className="mr-3" />
                  <span>Admin Panel</span>
                </Link>
              </li>*/}
              <li>
                <Link
                  to="/halls"
                  className={`flex items-center p-3 rounded-lg hover:bg-primary-700 transition-colors ${isActive('/halls')}`}
                >
                  <FaBuilding className="mr-3" />
                  <span>Hall Management</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/students"
                  className={`flex items-center p-3 rounded-lg hover:bg-primary-700 transition-colors ${isActive('/students')}`}
                >
                  <FaUsers className="mr-3" />
                  <span>Student Management</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/staff"
                  className={`flex items-center p-3 rounded-lg hover:bg-primary-700 transition-colors ${isActive('/staff')}`}
                >
                  <FaChalkboardTeacher className="mr-3" />
                  <span>Staff Management</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/courses"
                  className={`flex items-center p-3 rounded-lg hover:bg-primary-700 transition-colors ${isActive('/courses')}`}
                >
                  <FaBook className="mr-3" />
                  <span>Course Modules</span>
                </Link>
              </li>

              <li>
                <Link
                  to="/timetables"
                  className={`flex items-center p-3 rounded-lg hover:bg-primary-700 transition-colors ${isActive('/timetables')}`}
                >
                  <FaCalendarAlt className="mr-3" />
                  <span>Timetable Generator</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/oneoff-events"
                  className={`flex items-center p-3 rounded-lg hover:bg-primary-700 transition-colors ${isActive('/admin/oneoff-events')}`}
                >
                  <FaCalendarPlus className="mr-3" />
                  <span>One-off Events</span>
                </Link>
              </li>
            </>
          )}



          {user && user.role === 'student' && (
            <li>
              <Link
                to="/student"
                className={`flex items-center p-3 rounded-lg hover:bg-primary-700 transition-colors ${isActive('/student')}`}
              >
                <FaUserGraduate className="mr-3" />
                <span>Student Panel</span>
              </Link>
            </li>
          )}

          {user && user.role === 'staff' && (
            <>
              <li>
                <Link
                  to="/staff-dashboard"
                  className={`flex items-center p-3 rounded-lg hover:bg-primary-700 transition-colors ${isActive('/staff-dashboard')}`}
                >
                  <FaChalkboardTeacher className="mr-3" />
                  <span>Dashboard</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/staff-profile"
                  className={`flex items-center p-3 rounded-lg hover:bg-primary-700 transition-colors ${isActive('/staff-profile')}`}
                >
                  <FaUser className="mr-3" />
                  <span>My Profile</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/staff-timetable"
                  className={`flex items-center p-3 rounded-lg hover:bg-primary-700 transition-colors ${isActive('/staff-timetable')}`}
                >
                  <FaCalendarAlt className="mr-3" />
                  <span>My Timetable</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/staff-courses"
                  className={`flex items-center p-3 rounded-lg hover:bg-primary-700 transition-colors ${isActive('/staff-courses')}`}
                >
                  <FaBook className="mr-3" />
                  <span>My Courses</span>
                </Link>
              </li>
            </>
          )}
        </ul>
      </nav>

      {user ? (
        <div className="p-4 border-t border-primary-700">
          <Link
            to="/profile"
            className={`flex items-center p-3 rounded-lg hover:bg-primary-700 transition-colors mb-2 ${isActive('/profile')}`}
          >
            <FaUser className="mr-3" />
            <span>{user.firstName} {user.lastName}</span>
          </Link>
          <button
            onClick={logout}
            className="flex items-center p-3 rounded-lg bg-red-600 hover:bg-red-700 transition-colors w-full text-white"
          >
            <FaSignOutAlt className="mr-3" />
            <span>Logout</span>
          </button>
        </div>
      ) : (
        <div className="p-4 border-t border-primary-700">
          <Link
            to="/login"
            className="flex items-center p-3 rounded-lg hover:bg-primary-700 transition-colors mb-2"
          >
            <span>Login</span>
          </Link>
        </div>
      )}
    </div>
  );
};

export default Sidebar;

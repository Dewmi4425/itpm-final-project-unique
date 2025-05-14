import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import Logo from '../components/layout/Logo';
import RegisterForm from '../components/login/RegisterForm';

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student', // Default role is student
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const { firstName, lastName, email, password, confirmPassword, role } = formData;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation
    if (!firstName || !lastName || !email || !password) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    // Admin registration is handled separately
    if (role === 'admin') {
      setError('Cannot register as admin. Please contact system administrator.');
      setLoading(false);
      return;
    }

    const userData = {
      firstName,
      lastName,
      email,
      password,
      role, // Include the selected role
    };

    const result = await register(userData);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white rounded-lg shadow-md w-full max-w-5xl flex overflow-hidden">
        {/* Left side with image */}
        <div className="hidden md:flex md:w-1/2 bg-blue-600 p-8 flex-col justify-center items-center">
          <img
            src="https://i.postimg.cc/mrgYCgH4/228455651-people-are-learning-to-read-books-flat-illustration-removebg-preview.png"
            alt="Students reading books"
            className="w-full max-w-md"
          />
          <div className="mt-6 text-center">
            <h2 className="text-3xl font-bold text-white mb-2">Join Us Today!</h2>
            <p className="text-blue-100 text-base">Create an account to access your timetable and course information.</p>
          </div>
        </div>

        {/* Right side with registration form */}
        <div className="w-full md:w-1/2 p-5">
          <div className="flex flex-col items-center mb-3">
            <Logo size="micro" className="mb-2" />
            <h2 className="text-2xl font-bold text-center bg-gradient-to-r from-primary-600 to-blue-400 text-transparent bg-clip-text">SchedulEase</h2>
            <p className="text-sm text-primary-500 italic">Smart Scheduling</p>
            <h3 className="text-xl font-bold text-center text-primary-600 mt-2">Register</h3>
          </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded mb-3 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-3">
            <div className="mb-3">
              <label className="block text-gray-700 text-sm font-bold mb-1" htmlFor="firstName">
                First Name
              </label>
              <input
                id="firstName"
                name="firstName"
                type="text"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline text-sm"
                placeholder="First Name"
                value={firstName}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label className="block text-gray-700 text-sm font-bold mb-1" htmlFor="lastName">
                Last Name
              </label>
              <input
                id="lastName"
                name="lastName"
                type="text"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline text-sm"
                placeholder="Last Name"
                value={lastName}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="block text-gray-700 text-sm font-bold mb-1" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline text-sm"
              placeholder="Email"
              value={email}
              onChange={handleChange}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="mb-3">
              <label className="block text-gray-700 text-sm font-bold mb-1" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline text-sm"
                placeholder="Password"
                value={password}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label className="block text-gray-700 text-sm font-bold mb-1" htmlFor="confirmPassword">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline text-sm"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-1" htmlFor="role">
              Register As
            </label>
            <select
              id="role"
              name="role"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline text-sm"
              value={role}
              onChange={handleChange}
            >
              <option value="student">Student</option>
              <option value="staff">Staff</option>
            </select>
            <p className="text-gray-600 text-xs mt-1">
              Note: Admin account is pre-defined and cannot be registered.
            </p>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="submit"
              className="bg-primary-500 hover:bg-primary-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline w-full text-sm"
              disabled={loading}
            >
              {loading ? 'Registering...' : 'Register'}
            </button>
          </div>
        </form>

        <div className="text-center mt-4">
          <p className="text-gray-600 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-500 hover:text-primary-600">
              Login
            </Link>
          </p>
        </div>
        </div>
      </div>
    </div>
  );
};

export default Register;

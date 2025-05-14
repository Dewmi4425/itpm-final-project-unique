import { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import Logo from '../components/layout/Logo';
import LoginForm from '../components/login/LoginForm';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  // Check for admin credentials
  useEffect(() => {
    // Admin credential check removed for security reasons
    setMessage('');
  }, [email, password]);

  const handleFormSubmit = async (formData) => {
    setLoading(true);
    setError('');
    setMessage('');

    const { email: formEmail, password: formPassword } = formData;

    if (!formEmail || !formPassword) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    // Check if admin credentials are being used with non-admin role
    if (formEmail === 'admin@gmail.com' && formPassword === 'admin1234' && role !== 'admin') {
      setError('Admin credentials can only be used to log in as admin. Please select the Admin role.');
      setLoading(false);
      return;
    }

    // Regular user login with selected role
    const result = await login(formEmail, formPassword, role);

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
            <h2 className="text-3xl font-bold text-white mb-2">Welcome Back!</h2>
            <p className="text-blue-100 text-base">Log in to access your timetable and course information.</p>
          </div>
        </div>

        {/* Right side with login form */}
        <div className="w-full md:w-1/2 p-5">
          <div className="flex flex-col items-center mb-3">
            <Logo size="micro" className="mb-2" />
            <h2 className="text-2xl font-bold text-center bg-gradient-to-r from-primary-600 to-blue-400 text-transparent bg-clip-text">SchedulEase</h2>
            <p className="text-sm text-primary-500 italic">Smart Scheduling</p>
            <h3 className="text-xl font-bold text-center text-primary-600 mt-2">Login</h3>
          </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded mb-2 text-sm">
            {error}
          </div>
        )}

        {message && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-3 py-2 rounded mb-2 text-sm">
            {message}
          </div>
        )}

        <form onSubmit={(e) => {
          e.preventDefault();
          handleFormSubmit({ email, password });
        }}>
          <div className="mb-3">
            <label className="block text-gray-700 text-sm font-bold mb-1" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline text-sm"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="block text-gray-700 text-sm font-bold mb-1" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline text-sm"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-1" htmlFor="role">
              Login As
            </label>
            <select
              id="role"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline text-sm"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="student">Student</option>
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="submit"
              className="bg-primary-500 hover:bg-primary-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline w-full text-sm"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </div>
        </form>

        <div className="text-center mt-4">
          <p className="text-gray-600 text-sm mb-2">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-500 hover:text-primary-600">
              Register
            </Link>
          </p>
          <div className="grid grid-cols-3 gap-3 mt-3">
            <div className="p-3 bg-blue-50 rounded-lg text-sm text-gray-700">
              <p className="font-semibold">Admin:</p>
              <p>Contact admin for credentials</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg text-sm text-gray-700">
              <p className="font-semibold">Student:</p>
              <p>Email: Student email</p>
              <p>Password: Student ID</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg text-sm text-gray-700">
              <p className="font-semibold">Staff:</p>
              <p>Email: Staff email</p>
              <p>Password: Your password</p>
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

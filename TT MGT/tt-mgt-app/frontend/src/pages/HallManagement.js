import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import Layout from '../components/layout/Layout';
import HallDashboard from '../components/hall/HallDashboard';
import HallTopBar from '../components/hall/HallTopBar';
import { isTokenExpired, refreshToken } from '../utils/tokenUtils';
import { generateAllHallsReport, generateHallReport } from '../utils/pdfUtils';

const HallManagement = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [halls, setHalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'add', or 'list'

  // Search and filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterBuilding, setFilterBuilding] = useState('all');

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    capacity: '',
    type: 'lecture',
    building: 'main',
    description: '',
  });
  const [editMode, setEditMode] = useState(false);
  const [currentHallId, setCurrentHallId] = useState(null);

  // Fetch halls on component mount
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }

    fetchHalls();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, navigate]);

  // Fetch all halls
  const fetchHalls = async () => {
    try {
      setLoading(true);

      // Check if user is properly initialized
      if (!user || !user.token) {
        console.error('User or token is missing');
        setError('Authentication error. Please log in again.');
        setLoading(false);
        return;
      }

      // Check if token is expired and refresh if needed
      let currentUser = user;
      if (isTokenExpired(user.token)) {
        console.log('Token expired, refreshing...');
        currentUser = await refreshToken(user);
        // In a real app, you would update the user context here
      }

      const config = {
        headers: {
          Authorization: `Bearer ${currentUser.token}`,
        },
      };

      const { data } = await axios.get('/api/halls', config);
      setHalls(data);
      setLoading(false);
    } catch (error) {
      console.error('Fetch error details:', error);

      // Get detailed error message
      const errorMessage =
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message || 'Failed to fetch halls. Please try again.';

      setError(errorMessage);
      setLoading(false);
    }
  };

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    console.log(`Field changed: ${name}, value: ${value}`);

    let processedValue = value;
    if (name === 'capacity') {
      // For capacity, ensure it's a number or empty string
      processedValue = value === '' ? '' : parseInt(value) || '';
      console.log(`Processed capacity value: ${processedValue}`);
    }

    setFormData({
      ...formData,
      [name]: processedValue,
    });

    console.log('Updated form data:', {
      ...formData,
      [name]: processedValue,
    });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validate form data
    if (!formData.name || !formData.name.trim()) {
      setError('Hall name is required');
      return;
    }

    if (!formData.capacity) {
      setError('Capacity is required');
      return;
    }

    // Validate capacity for lecture halls
    if (formData.type === 'lecture' && formData.capacity > 10) {
      setError('Lecture halls must have a capacity of maximum 10');
      return;
    }

    // Validate capacity for labs
    if (formData.type === 'lab' && formData.capacity > 10) {
      setError('Labs must have a capacity of maximum 10');
      return;
    }

    console.log('Form validated successfully, submitting data:', formData);

    try {
      // Check if user is properly initialized
      if (!user || !user.token) {
        console.error('User or token is missing');
        setError('Authentication error. Please log in again.');
        return;
      }

      // Check if token is expired and refresh if needed
      let currentUser = user;
      if (isTokenExpired(user.token)) {
        console.log('Token expired, refreshing...');
        currentUser = await refreshToken(user);
        // In a real app, you would update the user context here
      }

      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${currentUser.token}`,
        },
      };

      console.log('Form submission - Mode:', editMode ? 'Edit' : 'Create');

      if (editMode) {
        // Update existing hall
        console.log('Updating hall with ID:', currentHallId);
        console.log('Update data:', formData);

        if (!currentHallId) {
          console.error('Missing hall ID for update operation');
          setError('Error: Missing hall ID for update');
          return;
        }

        const response = await axios.put(
          `/api/halls/${currentHallId}`,
          formData,
          config
        );
        console.log('Update response:', response.data);
        setSuccess('Hall updated successfully!');
      } else {
        // Create new hall
        console.log('Creating new hall with data:', formData);
        const response = await axios.post('/api/halls', formData, config);
        console.log('Create response:', response.data);
        setSuccess('Hall created successfully!');
      }

      // Reset form and fetch updated halls
      resetForm();
      fetchHalls();
    } catch (error) {
      console.error('Error details:', error);

      // Get detailed error message
      const errorMessage =
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message || 'An error occurred. Please try again.';

      setError(errorMessage);
    }
  };

  // Handle edit button click
  const handleEdit = (hall) => {
    console.log('Edit button clicked for hall:', hall);

    if (!hall || !hall._id) {
      console.error('Invalid hall data received in handleEdit');
      setError('Error: Could not edit hall due to missing data');
      return;
    }

    try {
      // Ensure capacity is a number
      const capacity = typeof hall.capacity === 'number'
        ? hall.capacity
        : parseInt(hall.capacity) || '';

      setFormData({
        name: hall.name || '',
        capacity: capacity,
        type: hall.type || 'lecture',
        building: hall.building || 'main',
        description: hall.description || '',
      });
      setCurrentHallId(hall._id);
      setEditMode(true);
      setError('');
      setSuccess('');

      // Scroll to the form
      const formElement = document.querySelector('.bg-white');
      if (formElement) {
        formElement.scrollIntoView({ behavior: 'smooth' });
      }

      console.log('Form data set for editing:', {
        name: hall.name,
        capacity: hall.capacity,
        type: hall.type,
        building: hall.building,
        description: hall.description,
        id: hall._id
      });
    } catch (error) {
      console.error('Error in handleEdit:', error);
      setError('Failed to prepare form for editing');
    }
  };

  // Handle delete button click
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this hall?')) {
      try {
        // Check if user is properly initialized
        if (!user || !user.token) {
          console.error('User or token is missing');
          setError('Authentication error. Please log in again.');
          return;
        }

        // Check if token is expired and refresh if needed
        let currentUser = user;
        if (isTokenExpired(user.token)) {
          console.log('Token expired, refreshing...');
          currentUser = await refreshToken(user);
          // In a real app, you would update the user context here
        }

        const config = {
          headers: {
            Authorization: `Bearer ${currentUser.token}`,
          },
        };

        await axios.delete(`/api/halls/${id}`, config);
        setSuccess('Hall deleted successfully!');
        fetchHalls();
      } catch (error) {
        console.error('Delete error details:', error);

        // Get detailed error message
        const errorMessage =
          error.response && error.response.data.message
            ? error.response.data.message
            : error.message || 'Failed to delete hall. Please try again.';

        setError(errorMessage);
      }
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      capacity: '',
      type: 'lecture',
      building: 'main',
      description: '',
    });
    setEditMode(false);
    setCurrentHallId(null);
  };

  // Handle tab changes
  const handleTabChange = (tab) => {
    setActiveTab(tab);

    // Reset form when switching to add tab
    if (tab === 'add' && !editMode) {
      resetForm();
    }
  };

  // Handle download report
  const handleDownloadReport = async () => {
    try {
      // Show loading message
      setSuccess('Generating report...');

      // Generate and download the report
      const doc = await generateAllHallsReport(halls);
      doc.save('halls_report.pdf');

      // Show success message
      setSuccess('Report generated successfully!');

      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccess('');
      }, 3000);
    } catch (error) {
      console.error('Error generating report:', error);
      setError('Failed to generate report. Please try again.');

      // Clear error message after 3 seconds
      setTimeout(() => {
        setError('');
      }, 3000);
    }
  };

  // Filter halls based on search term and filters
  const filteredHalls = halls.filter(hall => {
    // Apply search term filter
    const matchesSearch =
      searchTerm === '' ||
      hall.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (hall.description && hall.description.toLowerCase().includes(searchTerm.toLowerCase()));

    // Apply type filter
    const matchesType =
      filterType === 'all' ||
      hall.type === filterType;

    // Apply building filter
    const matchesBuilding =
      filterBuilding === 'all' ||
      hall.building === filterBuilding;

    return matchesSearch && matchesType && matchesBuilding;
  });

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Hall Management</h2>

        {/* Top Navigation Bar */}
        <HallTopBar
          activeTab={activeTab}
          setActiveTab={handleTabChange}
          onDownloadReport={handleDownloadReport}
        />

        {/* Error and Success Messages */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
            {success}
          </div>
        )}

        {/* Content based on active tab */}
        <div className="mt-8">
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <>
              <h3 className="text-2xl font-bold mb-6 text-gray-800 font-['Raleway']">Hall Dashboard</h3>
              {!loading && halls.length > 0 && <HallDashboard halls={halls} />}
            </>
          )}

          {/* Add/Edit Form Tab */}
          {activeTab === 'add' && (
            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
              <h3 className="text-xl font-semibold mb-4">
                {editMode ? 'Edit Hall' : 'Add New Hall'}
              </h3>

              {editMode && (
                <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded mb-4">
                  <p>You are editing hall: <strong>{formData.name}</strong></p>
                  <p className="text-xs mt-1">ID: {currentHallId}</p>
                </div>
              )}

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="name">
                  Hall Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  placeholder="Hall Name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="capacity">
                  Capacity
                </label>
                <input
                  id="capacity"
                  name="capacity"
                  type="number"
                  min="1"
                  max={10}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  placeholder="Capacity"
                  value={formData.capacity}
                  onChange={handleChange}
                  required
                />
                {formData.type === 'lecture' && (
                  <p className="text-xs text-gray-500 mt-1">
                    Lecture halls must have a capacity of maximum 10.
                  </p>
                )}
                {formData.type === 'lab' && (
                  <p className="text-xs text-gray-500 mt-1">
                    Labs must have a capacity of maximum 10.
                  </p>
                )}
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="type">
                  Hall Type
                </label>
                <select
                  id="type"
                  name="type"
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  value={formData.type}
                  onChange={handleChange}
                  required
                >
                  <option value="lecture">Lecture Hall</option>
                  <option value="lab">Lab</option>
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="building">
                  Building
                </label>
                <select
                  id="building"
                  name="building"
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  value={formData.building}
                  onChange={handleChange}
                  required
                >
                  <option value="main">Main Building</option>
                  <option value="new">New Building</option>
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="description">
                  Description
                </label>
                <input
                  id="description"
                  name="description"
                  type="text"
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  placeholder="Description (e.g., Main Building-A Lecture Hall)"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="flex items-center justify-between mt-4">
              {/*
              <div>

                {process.env.NODE_ENV !== 'production' && (
                  <button
                    type="button"
                    className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline mr-2"
                    onClick={() => {
                      console.log('Current state:', {
                        editMode,
                        currentHallId,
                        formData,
                        halls
                      });
                    }}
                  >
                    Debug
                  </button>
                )}
              </div>
                */}

              <div>
                {editMode && (
                  <button
                    type="button"
                    className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline mr-2"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  className="bg-primary-500 hover:bg-primary-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                >
                  {editMode ? 'Update Hall' : 'Add Hall'}
                </button>
              </div>
            </div>
              </form>
            </div>
          )}

          {/* Halls List Tab */}
          {activeTab === 'list' && (
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-xl font-semibold mb-4">Halls List</h3>

              {/* Search and Filter Controls */}
              <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Search Input */}
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="search">
                    Search Halls
                  </label>
                  <input
                    id="search"
                    type="text"
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    placeholder="Search by name or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                {/* Type Filter */}
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="typeFilter">
                    Filter by Type
                  </label>
                  <select
                    id="typeFilter"
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                  >
                    <option value="all">All Types</option>
                    <option value="lecture">Lecture Hall</option>
                    <option value="lab">Lab</option>
                  </select>
                </div>

                {/* Building Filter */}
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="buildingFilter">
                    Filter by Building
                  </label>
                  <select
                    id="buildingFilter"
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    value={filterBuilding}
                    onChange={(e) => setFilterBuilding(e.target.value)}
                  >
                    <option value="all">All Buildings</option>
                    <option value="main">Main Building</option>
                    <option value="new">New Building</option>
                  </select>
                </div>
              </div>

              {loading ? (
                <p>Loading halls...</p>
              ) : halls.length === 0 ? (
                <p>No halls found. Add a new hall using the "Add New Hall" tab.</p>
              ) : filteredHalls.length === 0 ? (
                <p>No halls match your search criteria. Try adjusting your filters.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full bg-white">
                    <thead>
                      <tr className="bg-gray-100 text-gray-700 uppercase text-sm leading-normal">
                        <th className="py-3 px-6 text-left">Name</th>
                        <th className="py-3 px-6 text-left">Type</th>
                        <th className="py-3 px-6 text-left">Building</th>
                        <th className="py-3 px-6 text-left">Capacity</th>
                        <th className="py-3 px-6 text-left">Description</th>
                        <th className="py-3 px-6 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="text-gray-600 text-sm">
                      {filteredHalls.map((hall) => (
                        <tr
                          key={hall._id}
                          className={`border-b border-gray-200 hover:bg-gray-50 ${currentHallId === hall._id ? 'bg-blue-50' : ''}`}
                        >
                          <td className="py-3 px-6 text-left">{hall.name}</td>
                          <td className="py-3 px-6 text-left capitalize">{hall.type}</td>
                          <td className="py-3 px-6 text-left capitalize">{hall.building || 'main'}</td>
                          <td className="py-3 px-6 text-left">{hall.capacity}</td>
                          <td className="py-3 px-6 text-left">{hall.description || ''}</td>
                          <td className="py-3 px-6 text-center">
                            <div className="flex item-center justify-center">
                              <button
                                onClick={(e) => {
                                  e.preventDefault();
                                  console.log('Edit button clicked, hall data:', hall);
                                  handleEdit(hall);
                                  setActiveTab('add'); // Switch to add tab for editing
                                }}
                                className="text-blue-500 hover:text-blue-700 mx-2"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDelete(hall._id)}
                                className="text-red-500 hover:text-red-700 mx-2"
                              >
                                Delete
                              </button>
                              <button
                                onClick={async () => {
                                  try {
                                    const doc = await generateHallReport(hall);
                                    doc.save(`${hall.name.replace(/\s+/g, '_')}_report.pdf`);
                                    setSuccess('Hall report generated successfully!');
                                    setTimeout(() => setSuccess(''), 3000);
                                  } catch (error) {
                                    console.error('Error generating hall report:', error);
                                    setError('Failed to generate hall report. Please try again.');
                                    setTimeout(() => setError(''), 3000);
                                  }
                                }}
                                className="text-green-500 hover:text-green-700 mx-2"
                              >
                                Report
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default HallManagement;

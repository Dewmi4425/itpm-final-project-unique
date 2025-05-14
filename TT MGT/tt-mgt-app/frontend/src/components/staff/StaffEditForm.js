import React, { useState, useEffect } from 'react';

const StaffEditForm = ({ staff, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    staffType: 'lecturer',
    specialization: 'IT',
  });

  // Initialize form with staff data
  useEffect(() => {
    if (staff) {
      setFormData({
        name: staff.name || '',
        email: staff.email || '',
        staffType: staff.staffType || 'lecturer',
        specialization: staff.specialization || 'IT',
      });
    }
  }, [staff]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-8">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold">Edit Staff Member</h3>
        <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-2 rounded">
          <p>Editing: <strong>{staff.name}</strong></p>
          <p className="text-xs mt-1">ID: {staff.staffId}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="name">
              Full Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="staffType">
              Staff Type
            </label>
            <select
              id="staffType"
              name="staffType"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={formData.staffType}
              onChange={handleChange}
              required
            >
              <option value="lecturer">Lecturer</option>
              <option value="lab-instructor">Lab Instructor</option>
            </select>
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="specialization">
              Specialization
            </label>
            <select
              id="specialization"
              name="specialization"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={formData.specialization}
              onChange={handleChange}
              required
            >
              <option value="IT">Information Technology (IT)</option>
              <option value="SE">Software Engineering (SE)</option>
              <option value="DS">Data Science (DS)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end mt-6">
          <button
            type="button"
            className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline mr-2"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="bg-primary-500 hover:bg-primary-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            Update Staff
          </button>
        </div>
      </form>
    </div>
  );
};

export default StaffEditForm;

import { useState, useEffect } from 'react';

const StudentEditForm = ({ student, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    semester: '',
    specialization: '',
    academicYear: '',
  });

  // Initialize form data when student prop changes
  useEffect(() => {
    if (student) {
      setFormData({
        name: student.name || '',
        email: student.email || '',
        semester: student.semester || '',
        specialization: student.specialization || '',
        academicYear: student.academicYear || '',
      });
    }
  }, [student]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Convert numeric fields to numbers
    if (name === 'semester' || name === 'academicYear') {
      setFormData({
        ...formData,
        [name]: value === '' ? '' : parseInt(value),
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validate form
    if (!formData.name || !formData.email || !formData.semester || !formData.academicYear || !formData.specialization) {
      alert('Please fill in all required fields');
      return;
    }

    onSubmit(formData);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-8">
      <h3 className="text-xl font-semibold mb-4">Edit Student</h3>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="name">
              Full Name *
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
              Email *
            </label>
            <input
              id="email"
              name="email"
              type="email"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
              readOnly // Email should not be editable
            />
            <p className="text-xs text-gray-500 mt-1">
              Email cannot be changed.
            </p>
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="semester">
              Semester *
            </label>
            <select
              id="semester"
              name="semester"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={formData.semester}
              onChange={handleChange}
              required
            >
              <option value="">Select Semester</option>
              {[1, 2].map((sem) => (
                <option key={sem} value={sem}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="academicYear">
              Academic Year *
            </label>
            <select
              id="academicYear"
              name="academicYear"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={formData.academicYear}
              onChange={handleChange}
              required
            >
              <option value="">Select Academic Year</option>
              {[1, 2, 3, 4].map((year) => (
                <option key={year} value={year}>
                  Year {year}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="specialization">
              Specialization
            </label>
            <div className="py-2 px-3 bg-gray-100 rounded">
              <span className="bg-blue-100 text-blue-800 py-1 px-2 rounded-full text-xs font-medium">
                {formData.specialization}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Specialization cannot be changed.
            </p>
            <input
              type="hidden"
              name="specialization"
              value={formData.specialization}
            />
          </div>

          {student.groupCode && (
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Current Group
              </label>
              <div className="py-2 px-3 bg-gray-100 rounded">
                <span className="bg-green-100 text-green-800 py-1 px-2 rounded-full text-xs">
                  {student.groupCode}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Group will be updated when you use the "Regroup All Students" button.
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-end mt-4 space-x-2">
          <button
            type="button"
            onClick={onCancel}
            className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="bg-primary-500 hover:bg-primary-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            Update Student
          </button>
        </div>
      </form>
    </div>
  );
};

export default StudentEditForm;

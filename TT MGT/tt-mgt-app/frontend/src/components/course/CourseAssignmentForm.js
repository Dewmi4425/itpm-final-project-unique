import { useState } from 'react';
import { FaPlus, FaTimes } from 'react-icons/fa';

const CourseAssignmentForm = ({ staff, halls, onSubmit }) => {
  const [formData, setFormData] = useState({
    staff: '',
    courseName: '',
    courseCode: '',
    assignmentType: '',
    academicYear: '',
    semester: '',
    group: '',
    schedule: [
      {
        day: 'Monday',
        startTime: '09:00',
        endTime: '10:30',
        hall: '',
      },
    ],
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    
    // Clear error for this field
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: '',
      });
    }
  };

  const handleScheduleChange = (index, field, value) => {
    const updatedSchedule = [...formData.schedule];
    updatedSchedule[index] = {
      ...updatedSchedule[index],
      [field]: value,
    };
    
    setFormData({
      ...formData,
      schedule: updatedSchedule,
    });
    
    // Clear error for this field
    if (errors[`schedule.${index}.${field}`]) {
      setErrors({
        ...errors,
        [`schedule.${index}.${field}`]: '',
      });
    }
  };

  const handleAddScheduleItem = () => {
    setFormData({
      ...formData,
      schedule: [
        ...formData.schedule,
        {
          day: 'Monday',
          startTime: '09:00',
          endTime: '10:30',
          hall: '',
        },
      ],
    });
  };

  const handleRemoveScheduleItem = (index) => {
    if (formData.schedule.length === 1) {
      alert('At least one schedule item is required');
      return;
    }
    
    const updatedSchedule = [...formData.schedule];
    updatedSchedule.splice(index, 1);
    
    setFormData({
      ...formData,
      schedule: updatedSchedule,
    });
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Required fields
    if (!formData.staff) newErrors.staff = 'Staff is required';
    if (!formData.courseName) newErrors.courseName = 'Course name is required';
    if (!formData.courseCode) newErrors.courseCode = 'Course code is required';
    if (!formData.assignmentType) newErrors.assignmentType = 'Assignment type is required';
    if (!formData.academicYear) newErrors.academicYear = 'Academic year is required';
    if (!formData.semester) newErrors.semester = 'Semester is required';
    
    // Validate schedule items
    formData.schedule.forEach((item, index) => {
      if (!item.day) newErrors[`schedule.${index}.day`] = 'Day is required';
      if (!item.startTime) newErrors[`schedule.${index}.startTime`] = 'Start time is required';
      if (!item.endTime) newErrors[`schedule.${index}.endTime`] = 'End time is required';
      if (!item.hall) newErrors[`schedule.${index}.hall`] = 'Hall is required';
      
      // Check if end time is after start time
      if (item.startTime && item.endTime) {
        const startTime = new Date(`2000-01-01T${item.startTime}`);
        const endTime = new Date(`2000-01-01T${item.endTime}`);
        
        if (endTime <= startTime) {
          newErrors[`schedule.${index}.endTime`] = 'End time must be after start time';
        }
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit(formData);
      
      // Reset form
      setFormData({
        staff: '',
        courseName: '',
        courseCode: '',
        assignmentType: '',
        academicYear: '',
        semester: '',
        group: '',
        schedule: [
          {
            day: 'Monday',
            startTime: '09:00',
            endTime: '10:30',
            hall: '',
          },
        ],
      });
    }
  };

  // Filter staff based on assignment type
  const filteredStaff = staff.filter(staffMember => {
    if (!formData.assignmentType) return true;
    if (formData.assignmentType === 'lecture' && staffMember.type === 'lab-instructor') return false;
    if (formData.assignmentType === 'lab' && staffMember.type === 'lecturer') return false;
    return true;
  });

  // Filter halls based on assignment type
  const filteredHalls = halls.filter(hall => {
    if (!formData.assignmentType) return true;
    if (formData.assignmentType === 'lecture' && hall.type === 'lab') return false;
    if (formData.assignmentType === 'lab' && hall.type === 'lecture') return false;
    return true;
  });

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-semibold mb-4">Add Course Assignment</h3>
      
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="courseCode">
              Course Code *
            </label>
            <input
              id="courseCode"
              name="courseCode"
              type="text"
              className={`shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline ${
                errors.courseCode ? 'border-red-500' : ''
              }`}
              placeholder="e.g., CS101"
              value={formData.courseCode}
              onChange={handleChange}
            />
            {errors.courseCode && (
              <p className="text-red-500 text-xs mt-1">{errors.courseCode}</p>
            )}
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="courseName">
              Course Name *
            </label>
            <input
              id="courseName"
              name="courseName"
              type="text"
              className={`shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline ${
                errors.courseName ? 'border-red-500' : ''
              }`}
              placeholder="e.g., Introduction to Programming"
              value={formData.courseName}
              onChange={handleChange}
            />
            {errors.courseName && (
              <p className="text-red-500 text-xs mt-1">{errors.courseName}</p>
            )}
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="assignmentType">
              Assignment Type *
            </label>
            <select
              id="assignmentType"
              name="assignmentType"
              className={`shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline ${
                errors.assignmentType ? 'border-red-500' : ''
              }`}
              value={formData.assignmentType}
              onChange={handleChange}
            >
              <option value="">Select Type</option>
              <option value="lecture">Lecture</option>
              <option value="lab">Lab</option>
            </select>
            {errors.assignmentType && (
              <p className="text-red-500 text-xs mt-1">{errors.assignmentType}</p>
            )}
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="staff">
              Staff *
            </label>
            <select
              id="staff"
              name="staff"
              className={`shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline ${
                errors.staff ? 'border-red-500' : ''
              }`}
              value={formData.staff}
              onChange={handleChange}
            >
              <option value="">Select Staff</option>
              {filteredStaff.map((staffMember) => (
                <option key={staffMember._id} value={staffMember._id}>
                  {staffMember.name} ({staffMember.staffId}) - {staffMember.type === 'lecturer' ? 'Lecturer' : 'Lab Instructor'}
                </option>
              ))}
            </select>
            {errors.staff && (
              <p className="text-red-500 text-xs mt-1">{errors.staff}</p>
            )}
            {formData.assignmentType && filteredStaff.length === 0 && (
              <p className="text-yellow-500 text-xs mt-1">
                No staff available for this assignment type. Please add staff first.
              </p>
            )}
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="semester">
              Semester *
            </label>
            <select
              id="semester"
              name="semester"
              className={`shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline ${
                errors.semester ? 'border-red-500' : ''
              }`}
              value={formData.semester}
              onChange={handleChange}
            >
              <option value="">Select Semester</option>
              <option value="1">Semester 1</option>
              <option value="2">Semester 2</option>
            </select>
            {errors.semester && (
              <p className="text-red-500 text-xs mt-1">{errors.semester}</p>
            )}
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="academicYear">
              Academic Year *
            </label>
            <select
              id="academicYear"
              name="academicYear"
              className={`shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline ${
                errors.academicYear ? 'border-red-500' : ''
              }`}
              value={formData.academicYear}
              onChange={handleChange}
            >
              <option value="">Select Year</option>
              <option value="1">Year 1</option>
              <option value="2">Year 2</option>
              <option value="3">Year 3</option>
              <option value="4">Year 4</option>
            </select>
            {errors.academicYear && (
              <p className="text-red-500 text-xs mt-1">{errors.academicYear}</p>
            )}
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="group">
              Group (Optional)
            </label>
            <input
              id="group"
              name="group"
              type="text"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              placeholder="e.g., Group A"
              value={formData.group}
              onChange={handleChange}
            />
          </div>
        </div>
        
        {/* Schedule */}
        <div className="mt-6">
          <div className="flex justify-between items-center mb-2">
            <h4 className="font-semibold">Schedule *</h4>
            <button
              type="button"
              onClick={handleAddScheduleItem}
              className="bg-primary-500 hover:bg-primary-600 text-white text-sm py-1 px-2 rounded flex items-center"
            >
              <FaPlus className="mr-1" /> Add Time Slot
            </button>
          </div>
          
          {formData.schedule.map((item, index) => (
            <div key={index} className="mb-4 p-4 border rounded-lg bg-gray-50">
              <div className="flex justify-between items-center mb-2">
                <h5 className="font-medium">Time Slot {index + 1}</h5>
                <button
                  type="button"
                  onClick={() => handleRemoveScheduleItem(index)}
                  className="text-red-500 hover:text-red-700"
                  disabled={formData.schedule.length === 1}
                >
                  <FaTimes />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor={`day-${index}`}>
                    Day *
                  </label>
                  <select
                    id={`day-${index}`}
                    className={`shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline ${
                      errors[`schedule.${index}.day`] ? 'border-red-500' : ''
                    }`}
                    value={item.day}
                    onChange={(e) => handleScheduleChange(index, 'day', e.target.value)}
                  >
                    <option value="Monday">Monday</option>
                    <option value="Tuesday">Tuesday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Thursday">Thursday</option>
                    <option value="Friday">Friday</option>
                    <option value="Saturday">Saturday</option>
                    <option value="Sunday">Sunday</option>
                  </select>
                  {errors[`schedule.${index}.day`] && (
                    <p className="text-red-500 text-xs mt-1">{errors[`schedule.${index}.day`]}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor={`startTime-${index}`}>
                    Start Time *
                  </label>
                  <input
                    id={`startTime-${index}`}
                    type="time"
                    className={`shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline ${
                      errors[`schedule.${index}.startTime`] ? 'border-red-500' : ''
                    }`}
                    value={item.startTime}
                    onChange={(e) => handleScheduleChange(index, 'startTime', e.target.value)}
                  />
                  {errors[`schedule.${index}.startTime`] && (
                    <p className="text-red-500 text-xs mt-1">{errors[`schedule.${index}.startTime`]}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor={`endTime-${index}`}>
                    End Time *
                  </label>
                  <input
                    id={`endTime-${index}`}
                    type="time"
                    className={`shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline ${
                      errors[`schedule.${index}.endTime`] ? 'border-red-500' : ''
                    }`}
                    value={item.endTime}
                    onChange={(e) => handleScheduleChange(index, 'endTime', e.target.value)}
                  />
                  {errors[`schedule.${index}.endTime`] && (
                    <p className="text-red-500 text-xs mt-1">{errors[`schedule.${index}.endTime`]}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor={`hall-${index}`}>
                    Hall *
                  </label>
                  <select
                    id={`hall-${index}`}
                    className={`shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline ${
                      errors[`schedule.${index}.hall`] ? 'border-red-500' : ''
                    }`}
                    value={item.hall}
                    onChange={(e) => handleScheduleChange(index, 'hall', e.target.value)}
                  >
                    <option value="">Select Hall</option>
                    {filteredHalls.map((hall) => (
                      <option key={hall._id} value={hall._id}>
                        {hall.name} ({hall.type === 'lecture' ? 'Lecture Hall' : 'Lab'})
                      </option>
                    ))}
                  </select>
                  {errors[`schedule.${index}.hall`] && (
                    <p className="text-red-500 text-xs mt-1">{errors[`schedule.${index}.hall`]}</p>
                  )}
                  {formData.assignmentType && filteredHalls.length === 0 && (
                    <p className="text-yellow-500 text-xs mt-1">
                      No halls available for this assignment type. Please add halls first.
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="flex justify-end mt-6">
          <button
            type="submit"
            className="bg-primary-500 hover:bg-primary-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            Create Assignment
          </button>
        </div>
      </form>
    </div>
  );
};

export default CourseAssignmentForm;

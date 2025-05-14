import { useState, useEffect } from 'react';
import { FaBook, FaChalkboardTeacher, FaUsers } from 'react-icons/fa';

const CourseModuleForm = ({ onSubmit, editingCourseModule = null, onCancel = null, staff = [], studentGroups = [] }) => {
  const [formData, setFormData] = useState({
    code: editingCourseModule ? editingCourseModule.code : '',
    name: editingCourseModule ? editingCourseModule.name : '',
    specialization: editingCourseModule ? editingCourseModule.specialization : '',
    year: editingCourseModule ? editingCourseModule.year : '',
    semester: editingCourseModule ? editingCourseModule.semester : '',
    lecturers: editingCourseModule && editingCourseModule.staff ? [editingCourseModule.staff._id] : [],
    labInstructors: editingCourseModule && editingCourseModule.labInstructor ? [editingCourseModule.labInstructor._id] : [],
    studentGroups: editingCourseModule && editingCourseModule.studentGroups ?
      editingCourseModule.studentGroups.map(group => typeof group === 'object' ? group._id : group) : [],
    lectureHours: editingCourseModule && editingCourseModule.durationWeeks ? editingCourseModule.durationWeeks.lectures : 3,
    labHours: editingCourseModule && editingCourseModule.durationWeeks ? editingCourseModule.durationWeeks.lab : 2,
    requiresLectureHall: true,
    requiresLab: editingCourseModule && editingCourseModule.durationWeeks ? editingCourseModule.durationWeeks.lab > 0 : true,
  });

  const [errors, setErrors] = useState({});
  const isEditing = !!editingCourseModule;

  // Filter staff to only include lecturers and lab instructors based on specialization
  const lecturers = staff.filter(staffMember => {
    // If no specialization is selected, show all lecturers
    if (!formData.specialization) return staffMember.type === 'lecturer';

    // Otherwise, filter by both type and specialization
    return staffMember.type === 'lecturer' && staffMember.specialization === formData.specialization;
  });

  const labInstructors = staff.filter(staffMember => {
    // If no specialization is selected, show all lab instructors
    if (!formData.specialization) return staffMember.type === 'lab-instructor';

    // Otherwise, filter by both type and specialization
    return staffMember.type === 'lab-instructor' && staffMember.specialization === formData.specialization;
  });

  // Filter student groups based on selected specialization, year, and semester
  console.log('Student Groups in Form:', studentGroups);
  console.log('Form Data:', formData);

  const filteredStudentGroups = studentGroups.filter(group => {
    const matchesSpecialization = !formData.specialization || group.specialization === formData.specialization;
    const matchesYear = !formData.year || group.academicYear === parseInt(formData.year);
    const matchesSemester = !formData.semester || group.semester === parseInt(formData.semester);

    return matchesSpecialization && matchesYear && matchesSemester;
  });

  console.log('Filtered Student Groups:', filteredStudentGroups);

  // Effect to reset student groups when specialization, year, or semester changes
  useEffect(() => {
    // Only reset if not in editing mode or if editing mode and filters have changed
    if (!isEditing || (isEditing && formData.studentGroups.length > 0)) {
      // Check if any selected student groups don't match the current filters
      const shouldReset = formData.studentGroups.some(groupCode => {
        const group = studentGroups.find(g => g.groupCode === groupCode);
        if (!group) return true; // Group not found, should reset

        const matchesSpecialization = !formData.specialization || group.specialization === formData.specialization;
        const matchesYear = !formData.year || group.academicYear === parseInt(formData.year);
        const matchesSemester = !formData.semester || group.semester === parseInt(formData.semester);

        return !(matchesSpecialization && matchesYear && matchesSemester);
      });

      if (shouldReset) {
        setFormData(prev => ({
          ...prev,
          studentGroups: [],
        }));
      }
    }
  }, [formData.specialization, formData.year, formData.semester, studentGroups, isEditing, formData.studentGroups]);

  // Effect to reset lecturers and lab instructors when specialization changes
  useEffect(() => {
    // Only reset if specialization has changed and we're not in editing mode
    // or if we are in editing mode but the specialization has changed
    if (!isEditing || (isEditing && formData.specialization !== editingCourseModule.specialization)) {
      // Check if current lecturers don't match the selected specialization
      const shouldResetLecturers = formData.lecturers.length > 0 && formData.specialization &&
        formData.lecturers.some(lecturerId => {
          const lecturer = staff.find(s => s._id === lecturerId);
          return lecturer && lecturer.specialization !== formData.specialization;
        });

      // Check if current lab instructors don't match the selected specialization
      const shouldResetLabInstructors = formData.labInstructors.length > 0 && formData.specialization &&
        formData.labInstructors.some(instructorId => {
          const instructor = staff.find(s => s._id === instructorId);
          return instructor && instructor.specialization !== formData.specialization;
        });

      if (shouldResetLecturers || shouldResetLabInstructors) {
        setFormData(prev => ({
          ...prev,
          lecturers: shouldResetLecturers ? [] : prev.lecturers,
          labInstructors: shouldResetLabInstructors ? [] : prev.labInstructors,
        }));
      }
    }
  }, [formData.specialization, formData.lecturers, formData.labInstructors, staff, isEditing, editingCourseModule]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    // Handle multi-select fields
    if (name === 'studentGroups' || name === 'lecturers' || name === 'labInstructors') {
      // Convert selected options to an array of values
      const selectedOptions = Array.from(e.target.selectedOptions).map(option => option.value);

      setFormData({
        ...formData,
        [name]: selectedOptions,
      });
    }
    // Handle checkbox fields
    else if (type === 'checkbox') {
      setFormData({
        ...formData,
        [name]: checked,
      });
    }
    // Handle regular fields
    else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };



  const validateForm = () => {
    const newErrors = {};

    if (!formData.code) newErrors.code = 'Course code is required';
    if (!formData.name) newErrors.name = 'Course name is required';
    if (!formData.specialization) newErrors.specialization = 'Specialization is required';
    if (!formData.year) newErrors.year = 'Year is required';
    if (!formData.semester) newErrors.semester = 'Semester is required';
    if (!formData.lecturers || formData.lecturers.length === 0) newErrors.lecturers = 'At least one lecturer is required';
    if (formData.requiresLab && (!formData.labInstructors || formData.labInstructors.length === 0)) newErrors.labInstructors = 'At least one lab instructor is required for courses with labs';
    if (!formData.studentGroups || formData.studentGroups.length === 0) newErrors.studentGroups = 'At least one student group is required';
    if (!formData.lectureHours) newErrors.lectureHours = 'Lecture hours is required';
    if (formData.requiresLab && !formData.labHours) newErrors.labHours = 'Lab hours is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (validateForm()) {
      // Convert numeric fields to numbers
      const submissionData = {
        ...formData,
        year: Number(formData.year),
        semester: Number(formData.semester),
        lectureHours: Number(formData.lectureHours),
        labHours: formData.requiresLab ? Number(formData.labHours) : 0,
      };

      onSubmit(submissionData);

      if (!isEditing) {
        // Reset form if not editing
        setFormData({
          code: '',
          name: '',
          specialization: '',
          year: '',
          semester: '',
          lecturers: [],
          labInstructors: [],
          studentGroups: [],
          lectureHours: 3,
          labHours: 2,
          requiresLectureHall: true,
          requiresLab: true,
        });
      }
    }
  };

  return (
    <div className="bg-white p-8 rounded-lg shadow-md mb-8">
      <h3 className="text-2xl font-bold mb-6 text-gray-800 flex items-center">
        <FaBook className="mr-3 text-primary-500" />
        {isEditing ? 'Edit Course Module' : 'Add New Course Module'}
      </h3>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Course Code */}
          <div className="mb-5">
            <label className="block text-gray-700 font-medium mb-2" htmlFor="code">
              Course Code *
            </label>
            <input
              id="code"
              name="code"
              type="text"
              className={`border ${errors.code ? 'border-red-500' : 'border-gray-300'} rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all`}
              placeholder="e.g., CS101"
              value={formData.code}
              onChange={handleChange}
            />
            {errors.code && <p className="text-red-500 text-sm mt-1">{errors.code}</p>}
          </div>

          {/* Course Name */}
          <div className="mb-5">
            <label className="block text-gray-700 font-medium mb-2" htmlFor="name">
              Course Name *
            </label>
            <input
              id="name"
              name="name"
              type="text"
              className={`border ${errors.name ? 'border-red-500' : 'border-gray-300'} rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all`}
              placeholder="e.g., Introduction to Computer Science"
              value={formData.name}
              onChange={handleChange}
            />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
          </div>

          {/* Specialization */}
          <div className="mb-5">
            <label className="block text-gray-700 font-medium mb-2" htmlFor="specialization">
              Specialization *
            </label>
            <select
              id="specialization"
              name="specialization"
              className={`border ${errors.specialization ? 'border-red-500' : 'border-gray-300'} rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all`}
              value={formData.specialization}
              onChange={handleChange}
            >
              <option value="">Select Specialization</option>
              <option value="IT">IT</option>
              <option value="SE">SE</option>
              <option value="DS">DS</option>
            </select>
            {errors.specialization && <p className="text-red-500 text-sm mt-1">{errors.specialization}</p>}
          </div>

          {/* Year */}
          <div className="mb-5">
            <label className="block text-gray-700 font-medium mb-2" htmlFor="year">
              Year *
            </label>
            <select
              id="year"
              name="year"
              className={`border ${errors.year ? 'border-red-500' : 'border-gray-300'} rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all`}
              value={formData.year}
              onChange={handleChange}
            >
              <option value="">Select Year</option>
              <option value="1">Year 1</option>
              <option value="2">Year 2</option>
              <option value="3">Year 3</option>
              <option value="4">Year 4</option>
            </select>
            {errors.year && <p className="text-red-500 text-sm mt-1">{errors.year}</p>}
          </div>

          {/* Semester */}
          <div className="mb-5">
            <label className="block text-gray-700 font-medium mb-2" htmlFor="semester">
              Semester *
            </label>
            <select
              id="semester"
              name="semester"
              className={`border ${errors.semester ? 'border-red-500' : 'border-gray-300'} rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all`}
              value={formData.semester}
              onChange={handleChange}
            >
              <option value="">Select Semester</option>
              <option value="1">Semester 1</option>
              <option value="2">Semester 2</option>
            </select>
            {errors.semester && <p className="text-red-500 text-sm mt-1">{errors.semester}</p>}
          </div>

          {/* Lecturers */}
          <div className="mb-5">
            <label className="block text-gray-700 font-medium mb-2" htmlFor="lecturers">
              Lecturers *
            </label>
            <select
              id="lecturers"
              name="lecturers"
              multiple
              size="4"
              className={`border ${errors.lecturers ? 'border-red-500' : 'border-gray-300'} rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all`}
              value={formData.lecturers}
              onChange={handleChange}
            >
              {lecturers.map((lecturer) => (
                <option key={lecturer._id} value={lecturer._id}>
                  {lecturer.name} ({lecturer.staffId})
                </option>
              ))}
            </select>
            {errors.lecturers && <p className="text-red-500 text-sm mt-1">{errors.lecturers}</p>}
            {lecturers.length === 0 && !formData.specialization && (
              <p className="text-yellow-500 text-sm mt-1">
                No lecturers available. Please add lecturers first.
              </p>
            )}
            {lecturers.length === 0 && formData.specialization && (
              <p className="text-yellow-500 text-sm mt-1">
                No lecturers available for {formData.specialization} specialization. Please add lecturers with this specialization first.
              </p>
            )}
            {formData.specialization && (
              <p className="text-blue-500 text-sm mt-1">
                Showing only lecturers with {formData.specialization} specialization.
              </p>
            )}
            <p className="text-gray-500 text-sm mt-1">Hold Ctrl/Cmd to select multiple lecturers</p>
          </div>

          {/* Lab Instructors */}
          <div className="mb-5">
            <label className="block text-gray-700 font-medium mb-2" htmlFor="labInstructors">
              Lab Instructors
            </label>
            <select
              id="labInstructors"
              name="labInstructors"
              multiple
              size="4"
              className={`border ${errors.labInstructors ? 'border-red-500' : 'border-gray-300'} rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all`}
              value={formData.labInstructors}
              onChange={handleChange}
            >
              {labInstructors.map((instructor) => (
                <option key={instructor._id} value={instructor._id}>
                  {instructor.name} ({instructor.staffId})
                </option>
              ))}
            </select>
            {errors.labInstructors && <p className="text-red-500 text-sm mt-1">{errors.labInstructors}</p>}
            {labInstructors.length === 0 && !formData.specialization && (
              <p className="text-yellow-500 text-sm mt-1">
                No lab instructors available. Please add lab instructors first.
              </p>
            )}
            {labInstructors.length === 0 && formData.specialization && (
              <p className="text-yellow-500 text-sm mt-1">
                No lab instructors available for {formData.specialization} specialization. Please add lab instructors with this specialization first.
              </p>
            )}
            {formData.specialization && (
              <p className="text-blue-500 text-sm mt-1">
                Showing only lab instructors with {formData.specialization} specialization.
              </p>
            )}
            <p className="text-gray-500 text-sm mt-1">Hold Ctrl/Cmd to select multiple lab instructors. Required only for courses with lab sessions.</p>
          </div>

          {/* Course Requirements */}
          <div className="mb-5 col-span-2">
            <label className="block text-gray-700 font-medium mb-2">
              Course Requirements
            </label>
            <div className="flex space-x-6">
              <div className="flex items-center">
                <input
                  id="requiresLectureHall"
                  name="requiresLectureHall"
                  type="checkbox"
                  className="h-5 w-5 text-primary-500 focus:ring-primary-500 border-gray-300 rounded"
                  checked={formData.requiresLectureHall}
                  onChange={handleChange}
                />
                <label htmlFor="requiresLectureHall" className="ml-2 block text-gray-700">
                  Requires Lecture Hall
                </label>
              </div>
              <div className="flex items-center">
                <input
                  id="requiresLab"
                  name="requiresLab"
                  type="checkbox"
                  className="h-5 w-5 text-primary-500 focus:ring-primary-500 border-gray-300 rounded"
                  checked={formData.requiresLab}
                  onChange={handleChange}
                />
                <label htmlFor="requiresLab" className="ml-2 block text-gray-700">
                  Requires Lab
                </label>
              </div>
            </div>
          </div>

          {/* Student Groups */}
          <div className="mb-5">
            <label className="block text-gray-700 font-medium mb-2" htmlFor="studentGroups">
              Student Groups *
            </label>
            <select
              id="studentGroups"
              name="studentGroups"
              multiple
              size="4"
              className={`border ${errors.studentGroups ? 'border-red-500' : 'border-gray-300'} rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all`}
              value={formData.studentGroups}
              onChange={handleChange}
            >
              {filteredStudentGroups.map((group) => (
                <option key={group.groupCode} value={group.groupCode}>
                  {group.groupCode} ({group.specialization}, Year {group.academicYear}, Sem {group.semester})
                </option>
              ))}
            </select>
            {studentGroups.length === 0 && (
              <p className="text-yellow-500 text-sm mt-1">
                No student groups available. Please create student groups first.
              </p>
            )}
            {studentGroups.length > 0 && filteredStudentGroups.length === 0 && (
              <p className="text-yellow-500 text-sm mt-1">
                No student groups match the selected specialization, year, and semester.
              </p>
            )}
            {errors.studentGroups && <p className="text-red-500 text-sm mt-1">{errors.studentGroups}</p>}
            <p className="text-gray-500 text-sm mt-1">Hold Ctrl/Cmd to select multiple groups</p>
          </div>

          {/* Lecture Hours */}
          <div className="mb-5">
            <label className="block text-gray-700 font-medium mb-2" htmlFor="lectureHours">
              Lecture Hours *
            </label>
            <input
              id="lectureHours"
              name="lectureHours"
              type="number"
              min="1"
              max="5"
              className={`border ${errors.lectureHours ? 'border-red-500' : 'border-gray-300'} rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all`}
              placeholder="e.g., 3"
              value={formData.lectureHours}
              onChange={handleChange}
            />
            {errors.lectureHours && <p className="text-red-500 text-sm mt-1">{errors.lectureHours}</p>}
            <p className="text-gray-500 text-sm mt-1">Recommended: 3 hours for lectures</p>
          </div>

          {/* Lab Hours */}
          <div className="mb-5">
            <label className="block text-gray-700 font-medium mb-2" htmlFor="labHours">
              Lab Hours {formData.requiresLab ? '*' : ''}
            </label>
            <input
              id="labHours"
              name="labHours"
              type="number"
              min="0"
              max="5"
              disabled={!formData.requiresLab}
              className={`border ${errors.labHours ? 'border-red-500' : 'border-gray-300'} rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${!formData.requiresLab ? 'bg-gray-100 cursor-not-allowed' : ''}`}
              placeholder="e.g., 2"
              value={formData.labHours}
              onChange={handleChange}
            />
            {errors.labHours && <p className="text-red-500 text-sm mt-1">{errors.labHours}</p>}
            <p className="text-gray-500 text-sm mt-1">Recommended: 2 hours for labs</p>
          </div>
        </div>

        <div className="flex justify-end mt-8 space-x-3">
          {isEditing && (
            <button
              type="button"
              onClick={onCancel}
              className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium py-3 px-6 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300 transition-all"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="bg-primary-500 hover:bg-primary-600 text-white font-medium py-3 px-8 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
          >
            {isEditing ? 'Update Course Module' : 'Add Course Module'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CourseModuleForm;

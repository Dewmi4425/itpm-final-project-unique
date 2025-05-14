import { useState } from 'react';
import { FaTrash, FaSearch, FaFilter, FaEdit, FaFileDownload } from 'react-icons/fa';
import { generateStudentReport } from '../../utils/pdfUtils';

const StudentList = ({ students, loading, onDelete, onEdit }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSemester, setFilterSemester] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filterSpecialization, setFilterSpecialization] = useState('');
  const [filterGroup, setFilterGroup] = useState('');

  // Filter students based on search term and filters
  const filteredStudents = students.filter((student) => {
    // Search term filter
    const matchesSearch =
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (student.groupCode && student.groupCode.toLowerCase().includes(searchTerm.toLowerCase()));

    // Semester filter
    const matchesSemester = filterSemester === '' || student.semester === parseInt(filterSemester);

    // Academic year filter
    const matchesYear = filterYear === '' || student.academicYear === parseInt(filterYear);

    // Specialization filter
    const matchesSpecialization = filterSpecialization === '' || student.specialization === filterSpecialization;

    // Group filter
    const matchesGroup =
      filterGroup === '' ||
      (filterGroup === 'grouped' && student.groupCode) ||
      (filterGroup === 'ungrouped' && !student.groupCode);

    return matchesSearch && matchesSemester && matchesYear && matchesSpecialization && matchesGroup;
  });

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
        <h3 className="text-xl font-semibold mb-2 md:mb-0">Students</h3>

        <div className="w-full md:w-auto flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-2">
          {/* Search */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search students..."
              className="pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
          </div>

          {/* Filters */}
          <div className="flex space-x-2">
            <select
              className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={filterSemester}
              onChange={(e) => setFilterSemester(e.target.value)}
            >
              <option value="">All Semesters</option>
              {[1, 2].map((sem) => (
                <option key={sem} value={sem}>
                  Semester {sem}
                </option>
              ))}
            </select>

            <select
              className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
            >
              <option value="">All Years</option>
              {[1, 2, 3, 4].map((year) => (
                <option key={year} value={year}>
                  Year {year}
                </option>
              ))}
            </select>

            <select
              className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={filterSpecialization}
              onChange={(e) => setFilterSpecialization(e.target.value)}
            >
              <option value="">All Specializations</option>
              <option value="IT">IT</option>
              <option value="SE">SE</option>
              <option value="DS">DS</option>
            </select>

            <select
              className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={filterGroup}
              onChange={(e) => setFilterGroup(e.target.value)}
            >
              <option value="">All Students</option>
              <option value="grouped">Grouped</option>
              <option value="ungrouped">Ungrouped</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <p className="text-center py-4">Loading students...</p>
      ) : filteredStudents.length === 0 ? (
        <p className="text-center py-4">
          {students.length === 0
            ? 'No students found. Add a new student above.'
            : 'No students match your search criteria.'}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white">
            <thead>
              <tr className="bg-gray-100 text-gray-700 uppercase text-sm leading-normal">
                <th className="py-3 px-6 text-left">Student ID</th>
                <th className="py-3 px-6 text-left">Name</th>
                <th className="py-3 px-6 text-left">Email</th>
                <th className="py-3 px-6 text-center">Semester</th>
                <th className="py-3 px-6 text-center">Year</th>
                <th className="py-3 px-6 text-center">Specialization</th>
                <th className="py-3 px-6 text-left">Group</th>
                <th className="py-3 px-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 text-sm">
              {filteredStudents.map((student) => (
                <tr key={student._id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="py-3 px-6 text-left">
                    <span className="bg-blue-100 text-blue-800 py-1 px-2 rounded-full text-xs font-medium">
                      {student.studentId || 'N/A'}
                    </span>
                  </td>
                  <td className="py-3 px-6 text-left">{student.name}</td>
                  <td className="py-3 px-6 text-left">{student.email}</td>
                  <td className="py-3 px-6 text-center">{student.semester}</td>
                  <td className="py-3 px-6 text-center">{student.academicYear}</td>
                  <td className="py-3 px-6 text-center">
                    <span className="bg-purple-100 text-purple-800 py-1 px-2 rounded-full text-xs font-medium">
                      {student.specialization}
                    </span>
                  </td>
                  <td className="py-3 px-6 text-left">
                    {student.groupCode ? (
                      <span className="bg-green-100 text-green-800 py-1 px-2 rounded-full text-xs">
                        {student.groupCode}
                      </span>
                    ) : (
                      <span className="bg-yellow-100 text-yellow-800 py-1 px-2 rounded-full text-xs">
                        Not Assigned
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-6 text-center">
                    <div className="flex justify-center space-x-3">
                      <button
                        onClick={() => onEdit(student)}
                        className="bg-blue-100 text-blue-600 hover:bg-blue-200 p-1.5 rounded-md transition-all"
                        title="Edit Student"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => onDelete(student._id)}
                        className="bg-red-100 text-red-600 hover:bg-red-200 p-1.5 rounded-md transition-all"
                        title="Delete Student"
                      >
                        <FaTrash />
                      </button>
                      <button
                        onClick={async () => {
                          try {
                            const doc = await generateStudentReport(student);
                            doc.save(`${student.studentId || 'student'}_report.pdf`);
                          } catch (error) {
                            console.error('Error generating report:', error);
                            alert('Failed to generate report. Please try again.');
                          }
                        }}
                        className="bg-green-100 text-green-600 hover:bg-green-200 p-1.5 rounded-md transition-all"
                        title="Download Student Report"
                      >
                        <FaFileDownload />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-4 text-sm text-gray-500">
        Showing {filteredStudents.length} of {students.length} students
      </div>
    </div>
  );
};

export default StudentList;

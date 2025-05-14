import { useState } from 'react';
import { FaTrash, FaSearch, FaFilter, FaEdit, FaFileDownload } from 'react-icons/fa';
import { generateCourseModuleReport } from '../../utils/pdfUtils';

const CourseModuleList = ({ courseModules, loading, onDelete, onEdit }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSpecialization, setFilterSpecialization] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filterSemester, setFilterSemester] = useState('');

  // Filter and search course modules
  const filteredCourseModules = courseModules.filter((courseModule) => {
    const matchesSearch =
      courseModule.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      courseModule.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (courseModule.staff && courseModule.staff.name &&
        courseModule.staff.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesSpecialization = filterSpecialization
      ? courseModule.specialization === filterSpecialization
      : true;

    const matchesYear = filterYear ? courseModule.year === parseInt(filterYear) : true;

    const matchesSemester = filterSemester
      ? courseModule.semester === parseInt(filterSemester)
      : true;

    return matchesSearch && matchesSpecialization && matchesYear && matchesSemester;
  });

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
        <h3 className="text-xl font-semibold mb-2 md:mb-0">Course Modules</h3>

        <div className="w-full md:w-auto flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-2">
          {/* Search */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search modules..."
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
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
            >
              <option value="">All Years</option>
              <option value="1">Year 1</option>
              <option value="2">Year 2</option>
              <option value="3">Year 3</option>
              <option value="4">Year 4</option>
            </select>

            <select
              className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={filterSemester}
              onChange={(e) => setFilterSemester(e.target.value)}
            >
              <option value="">All Semesters</option>
              <option value="1">Semester 1</option>
              <option value="2">Semester 2</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading course modules...</p>
        </div>
      ) : filteredCourseModules.length === 0 ? (
        <div className="text-center py-4 bg-gray-50 rounded-lg">
          <p className="text-gray-500">No course modules found.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white rounded-lg overflow-hidden">
            <thead className="bg-gray-100">
              <tr>
                <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Code
                </th>
                <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Specialization
                </th>
                <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Year & Semester
                </th>
                <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Lecturer
                </th>
                <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Lab Instructor
                </th>
                <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Duration (Weeks)
                </th>
                <th className="py-3 px-6 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredCourseModules.map((courseModule) => (
                <tr key={courseModule._id} className="hover:bg-gray-50">
                  <td className="py-3 px-6 text-sm font-medium text-gray-900">
                    {courseModule.code}
                  </td>
                  <td className="py-3 px-6 text-sm text-gray-500">
                    {courseModule.name}
                  </td>
                  <td className="py-3 px-6 text-sm text-gray-500">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      courseModule.specialization === 'IT' ? 'bg-blue-100 text-blue-800' :
                      courseModule.specialization === 'SE' ? 'bg-green-100 text-green-800' :
                      'bg-purple-100 text-purple-800'
                    }`}>
                      {courseModule.specialization}
                    </span>
                  </td>
                  <td className="py-3 px-6 text-sm text-gray-500">
                    Year {courseModule.year}, Semester {courseModule.semester}
                  </td>
                  <td className="py-3 px-6 text-sm text-gray-500">
                    {courseModule.staff && courseModule.staff.name ? (
                      <div>
                        <div>{courseModule.staff.name}</div>
                        <div className="text-xs text-gray-400">{courseModule.staff.staffId}</div>
                      </div>
                    ) : (
                      'Not assigned'
                    )}
                  </td>
                  <td className="py-3 px-6 text-sm text-gray-500">
                    {courseModule.labInstructor && courseModule.labInstructor.name ? (
                      <div>
                        <div>{courseModule.labInstructor.name}</div>
                        <div className="text-xs text-gray-400">{courseModule.labInstructor.staffId}</div>
                      </div>
                    ) : (
                      'Not assigned'
                    )}
                  </td>
                  <td className="py-3 px-6 text-sm text-gray-500">
                    <div>Lectures: {courseModule.durationWeeks.lectures}</div>
                    <div>Lab: {courseModule.durationWeeks.lab}</div>
                  </td>
                  <td className="py-3 px-6 text-center">
                    <div className="flex justify-center space-x-3">
                      <button
                        onClick={() => onEdit(courseModule)}
                        className="bg-blue-100 text-blue-600 hover:bg-blue-200 p-1.5 rounded-md transition-all"
                        title="Edit Course Module"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => onDelete(courseModule._id)}
                        className="bg-red-100 text-red-600 hover:bg-red-200 p-1.5 rounded-md transition-all"
                        title="Delete Course Module"
                      >
                        <FaTrash />
                      </button>
                      <button
                        onClick={async () => {
                          try {
                            const doc = await generateCourseModuleReport(courseModule);
                            doc.save(`${courseModule.code}_report.pdf`);
                          } catch (error) {
                            console.error('Error generating report:', error);
                            alert('Failed to generate report. Please try again.');
                          }
                        }}
                        className="bg-green-100 text-green-600 hover:bg-green-200 p-1.5 rounded-md transition-all ml-3"
                        title="Download Course Module Report"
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
    </div>
  );
};

export default CourseModuleList;

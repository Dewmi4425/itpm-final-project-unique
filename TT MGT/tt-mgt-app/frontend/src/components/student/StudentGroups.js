import { useState } from 'react';
import { FaUsers, FaSync, FaFilter } from 'react-icons/fa';

const StudentGroups = ({ groups, loading, onAutoGroup, groupingInProgress }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSemester, setFilterSemester] = useState('');
  const [filterYear, setFilterYear] = useState('');

  // Filter groups based on search term and filters
  const filteredGroups = groups.filter((group) => {
    // Search term filter
    const matchesSearch =
      group.groupCode.toLowerCase().includes(searchTerm.toLowerCase());

    // Semester filter
    const matchesSemester = filterSemester === '' || group.semester === parseInt(filterSemester);

    // Academic year filter
    const matchesYear = filterYear === '' || group.academicYear === parseInt(filterYear);

    return matchesSearch && matchesSemester && matchesYear;
  });

  return (
    <div className="space-y-6">
      {/* Auto-grouping Controls */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold mb-4">Student Grouping</h3>

        <div className="space-y-4">
          <p className="text-gray-700">
            Automatically group students based on their semester and specialization.
            Each group will have a maximum of 30 students.
          </p>

          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => onAutoGroup(false)}
              disabled={groupingInProgress}
              className="bg-primary-500 hover:bg-primary-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FaUsers className="mr-2" />
              Group Unassigned Students
            </button>

            <button
              onClick={() => onAutoGroup(true)}
              disabled={groupingInProgress}
              className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FaSync className="mr-2" />
              Regroup All Students
            </button>
          </div>

          {groupingInProgress && (
            <div className="text-primary-600 animate-pulse">
              Grouping in progress... Please wait.
            </div>
          )}
        </div>
      </div>

      {/* Groups List */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
          <h3 className="text-xl font-semibold mb-2 md:mb-0">Student Groups</h3>

          <div className="w-full md:w-auto flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-2">
            {/* Search */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search groups..."
                className="pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <FaFilter className="absolute left-3 top-3 text-gray-400" />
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
            </div>
          </div>
        </div>

        {loading ? (
          <p className="text-center py-4">Loading groups...</p>
        ) : filteredGroups.length === 0 ? (
          <p className="text-center py-4">
            {groups.length === 0
              ? 'No groups found. Use the auto-grouping feature to create groups.'
              : 'No groups match your search criteria.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredGroups.map((group) => (
              <div
                key={group.groupCode}
                className="bg-white border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="bg-primary-50 p-3 border-b">
                  <h4 className="font-semibold text-primary-800">{group.groupCode}</h4>
                </div>
                <div className="p-4">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-500">Semester:</span>{' '}
                      <span className="font-medium">{group.semester}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Year:</span>{' '}
                      <span className="font-medium">{group.academicYear}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Specialization:</span>{' '}
                      <span className="font-medium">{group.specialization}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Students:</span>{' '}
                      <span className="font-medium">{group.studentCount}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 text-sm text-gray-500">
          Showing {filteredGroups.length} of {groups.length} groups
        </div>
      </div>
    </div>
  );
};

export default StudentGroups;

import { useState } from 'react';
import { FaTrash, FaSearch, FaFilter } from 'react-icons/fa';

const CourseAssignmentList = ({ courseAssignments, loading, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterStaff, setFilterStaff] = useState('');
  
  // Get unique staff members for filter
  const staffMembers = [...new Set(courseAssignments.map(assignment => assignment.staff?.name))].filter(Boolean);
  
  // Filter course assignments based on search term and filters
  const filteredAssignments = courseAssignments.filter((assignment) => {
    // Search term filter
    const matchesSearch = 
      (assignment.courseName && assignment.courseName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (assignment.courseCode && assignment.courseCode.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (assignment.staff?.name && assignment.staff.name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    // Type filter
    const matchesType = filterType === '' || assignment.assignmentType === filterType;
    
    // Staff filter
    const matchesStaff = filterStaff === '' || (assignment.staff?.name === filterStaff);
    
    return matchesSearch && matchesType && matchesStaff;
  });

  // Format time for display
  const formatTime = (timeString) => {
    if (!timeString) return '';
    
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    
    return `${hour % 12 || 12}:${minutes} ${hour >= 12 ? 'PM' : 'AM'}`;
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mt-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
        <h3 className="text-xl font-semibold mb-2 md:mb-0">Course Assignments</h3>
        
        <div className="w-full md:w-auto flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-2">
          {/* Search */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search assignments..."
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
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="">All Types</option>
              <option value="lecture">Lectures</option>
              <option value="lab">Labs</option>
            </select>
            
            <select
              className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={filterStaff}
              onChange={(e) => setFilterStaff(e.target.value)}
            >
              <option value="">All Staff</option>
              {staffMembers.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
      
      {loading ? (
        <p className="text-center py-4">Loading course assignments...</p>
      ) : filteredAssignments.length === 0 ? (
        <p className="text-center py-4">
          {courseAssignments.length === 0
            ? 'No course assignments found. Add a new assignment above.'
            : 'No assignments match your search criteria.'}
        </p>
      ) : (
        <div className="space-y-4">
          {filteredAssignments.map((assignment) => (
            <div key={assignment._id} className="border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow">
              <div className={`p-3 ${
                assignment.assignmentType === 'lecture' 
                  ? 'bg-green-50 border-b border-green-100' 
                  : 'bg-purple-50 border-b border-purple-100'
              }`}>
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <span className="font-semibold mr-2">
                      {assignment.courseCode}
                    </span>
                    <span>
                      {assignment.courseName}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <span className={`py-1 px-2 rounded-full text-xs font-medium mr-2 ${
                      assignment.assignmentType === 'lecture' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-purple-100 text-purple-800'
                    }`}>
                      {assignment.assignmentType === 'lecture' ? 'Lecture' : 'Lab'}
                    </span>
                    <button
                      onClick={() => onDelete(assignment._id)}
                      className="text-red-500 hover:text-red-700"
                      title="Delete Assignment"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="p-4">
                <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                  <div>
                    <span className="text-gray-500">Staff:</span>{' '}
                    <span className="font-medium">{assignment.staff?.name || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Staff ID:</span>{' '}
                    <span className="font-medium">{assignment.staff?.staffId || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Semester:</span>{' '}
                    <span className="font-medium">{assignment.semester}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Year:</span>{' '}
                    <span className="font-medium">{assignment.academicYear}</span>
                  </div>
                  {assignment.group && (
                    <div>
                      <span className="text-gray-500">Group:</span>{' '}
                      <span className="font-medium">{assignment.group}</span>
                    </div>
                  )}
                </div>
                
                {assignment.schedule && assignment.schedule.length > 0 && (
                  <div>
                    <div className="text-sm font-medium mb-2">Schedule:</div>
                    <div className="space-y-2">
                      {assignment.schedule.map((slot, index) => (
                        <div key={index} className="bg-gray-50 p-2 rounded text-sm">
                          <div className="flex justify-between">
                            <div>
                              <span className="font-medium">{slot.day}</span>
                              <span className="mx-1">•</span>
                              <span>
                                {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-500">Hall:</span>{' '}
                              <span className="font-medium">
                                {slot.hall?.name || 'N/A'}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      
      <div className="mt-4 text-sm text-gray-500">
        Showing {filteredAssignments.length} of {courseAssignments.length} assignments
      </div>
    </div>
  );
};

export default CourseAssignmentList;

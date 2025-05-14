import React, { useState } from 'react';

const StaffList2 = ({ staff, loading, onDelete, onEdit, onUpdateAvailability }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterSpecialization, setFilterSpecialization] = useState('all');

  // Filter staff based on search term and filters
  const filteredStaff = staff.filter(s => {
    // Search term filter
    const matchesSearch = 
      s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.staffId && s.staffId.toLowerCase().includes(searchTerm.toLowerCase()));
    
    // Staff type filter
    const matchesType = 
      filterType === 'all' || 
      s.staffType === filterType;
    
    // Specialization filter
    const matchesSpecialization = 
      filterSpecialization === 'all' || 
      s.specialization === filterSpecialization;
    
    return matchesSearch && matchesType && matchesSpecialization;
  });

  // Get unique staff types for filter dropdown
  const staffTypes = [...new Set(staff.map(s => s.staffType))].filter(Boolean);
  
  // Get unique specializations for filter dropdown
  const specializations = [...new Set(staff.map(s => s.specialization))].filter(Boolean);

  // Format availability for display
  const formatAvailability = (availability) => {
    if (!availability) return 'No availability set';
    
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    const availableDays = days.filter(day => availability[day] && availability[day].length > 0);
    
    if (availableDays.length === 0) return 'No availability set';
    
    return availableDays.map(day => {
      const slots = availability[day].map(slot => `${slot.start}-${slot.end}`).join(', ');
      return `${day.charAt(0).toUpperCase() + day.slice(1)}: ${slots}`;
    }).join('; ');
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <h3 className="text-xl font-semibold mb-4 md:mb-0">Staff List</h3>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <input
            type="text"
            placeholder="Search staff..."
            className="border rounded-md px-3 py-2 w-full sm:w-64"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          
          <div className="flex gap-2">
            <select
              className="border rounded-md px-3 py-2"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">All Types</option>
              {staffTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            
            <select
              className="border rounded-md px-3 py-2"
              value={filterSpecialization}
              onChange={(e) => setFilterSpecialization(e.target.value)}
            >
              <option value="all">All Specializations</option>
              {specializations.map(spec => (
                <option key={spec} value={spec}>{spec}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <p className="text-center py-4">Loading staff...</p>
      ) : filteredStaff.length === 0 ? (
        <div className="text-center py-8 bg-gray-50 rounded-lg">
          <p className="text-gray-500">No staff members found.</p>
          {searchTerm || filterType !== 'all' || filterSpecialization !== 'all' ? (
            <p className="text-sm text-gray-400 mt-1">Try adjusting your filters.</p>
          ) : null}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white">
            <thead>
              <tr className="bg-gray-100 text-gray-700 uppercase text-sm leading-normal">
                <th className="py-3 px-6 text-left">Staff ID</th>
                <th className="py-3 px-6 text-left">Name</th>
                <th className="py-3 px-6 text-left">Email</th>
                <th className="py-3 px-6 text-left">Type</th>
                <th className="py-3 px-6 text-left">Specialization</th>
                <th className="py-3 px-6 text-left">Availability</th>
                <th className="py-3 px-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 text-sm">
              {filteredStaff.map((staffMember) => (
                <tr key={staffMember._id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="py-3 px-6 text-left font-medium">
                    {staffMember.staffId || 'N/A'}
                  </td>
                  <td className="py-3 px-6 text-left">{staffMember.fullName}</td>
                  <td className="py-3 px-6 text-left">{staffMember.email}</td>
                  <td className="py-3 px-6 text-left">
                    {staffMember.staffType}
                  </td>
                  <td className="py-3 px-6 text-left">{staffMember.specialization || 'N/A'}</td>
                  <td className="py-3 px-6 text-left text-xs">
                    {formatAvailability(staffMember.availability)}
                  </td>
                  <td className="py-3 px-6 text-center">
                    <div className="flex item-center justify-center">
                      <button
                        onClick={() => onUpdateAvailability(staffMember)}
                        className="text-blue-500 hover:text-blue-700 mx-1"
                        title="Update Availability"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => onEdit(staffMember)}
                        className="text-green-500 hover:text-green-700 mx-1"
                        title="Edit"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Are you sure you want to delete ${staffMember.fullName}?`)) {
                            onDelete(staffMember._id);
                          }
                        }}
                        className="text-red-500 hover:text-red-700 mx-1"
                        title="Delete"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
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

export default StaffList2;

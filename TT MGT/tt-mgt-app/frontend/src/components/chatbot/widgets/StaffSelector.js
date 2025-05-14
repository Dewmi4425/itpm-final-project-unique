import React, { useState } from 'react';

const StaffSelector = (props) => {
  const [searchTerm, setSearchTerm] = useState('');
  const { staffMembers } = props.state;

  const handleStaffClick = (staffId, staffName) => {
    props.actionProvider.setStaffInCharge(staffId, staffName);
  };

  const filteredStaff = staffMembers.filter(staff =>
    staff.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    staff.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (staff.specialization && staff.specialization.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="staff-selector">
      <div className="mb-2 sticky top-0 bg-white z-10 pb-1">
        <input
          type="text"
          className="w-full p-2 border border-gray-300 rounded"
          placeholder="Search staff by name, email, or specialization"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="max-h-[350px] overflow-y-auto pr-1">
        {filteredStaff.length > 0 ? (
          filteredStaff.map((staff) => (
            <button
              key={staff._id}
              className="w-full flex justify-between items-center p-2 mb-1 bg-blue-50 hover:bg-blue-100 text-blue-800 rounded transition-colors text-left"
              onClick={() => handleStaffClick(staff._id, staff.name)}
            >
              <div>
                <div className="font-medium">{staff.name}</div>
                <div className="text-xs text-gray-600">{staff.email}</div>
              </div>
              {staff.specialization && (
                <div className="text-xs bg-blue-200 px-2 py-1 rounded">
                  {staff.specialization}
                </div>
              )}
            </button>
          ))
        ) : (
          <div className="text-center p-3 text-gray-500">
            {searchTerm ? 'No staff found matching your search' : 'No staff available'}
          </div>
        )}
      </div>
    </div>
  );
};

export default StaffSelector;

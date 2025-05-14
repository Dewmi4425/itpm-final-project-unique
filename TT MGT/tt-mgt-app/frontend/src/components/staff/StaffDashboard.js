import React from 'react';
import { FaUsers, FaLaptopCode, FaDatabase, FaCode } from 'react-icons/fa';

const StaffDashboard = ({ staff }) => {
  // Count staff by specialization
  const specializationCounts = staff.reduce((acc, s) => {
    if (s.specialization) {
      acc[s.specialization] = (acc[s.specialization] || 0) + 1;
    }
    return acc;
  }, {});

  // Define specialization icons
  const specializationIcons = {
    'IT': <FaLaptopCode className="text-blue-500 text-2xl" />,
    'SE': <FaCode className="text-green-500 text-2xl" />,
    'DS': <FaDatabase className="text-purple-500 text-2xl" />
  };

  // Define specialization colors
  const specializationColors = {
    'IT': 'bg-blue-500',
    'SE': 'bg-green-500',
    'DS': 'bg-purple-500'
  };

  return (
    <div className="mb-8">
      {/*
      <h3 className="text-2xl font-bold text-gray-800 mb-6">Staff Dashboard</h3>
      */}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Total Staff Box */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
          <div className="p-5 bg-gradient-to-r from-blue-600 to-blue-800 text-white">
            <h4 className="text-xl font-bold flex items-center">
              <FaUsers className="mr-2" /> Total Staff
            </h4>
          </div>
          <div className="p-6 flex items-center">
            <div className="w-1/3">
              <img
                src="https://i.postimg.cc/KYb21NCS/diverse-company-employees-having-online-business-conference-video-call-on-tv-screen-monitor-in-board.png"
                alt="Total Staff"
                className="w-full h-auto rounded-lg shadow-sm"
              />
            </div>
            <div className="w-2/3 pl-6">
              <div className="text-5xl font-bold text-blue-600">{staff.length}</div>
              <div className="text-gray-600 mt-2 text-lg">Academic Staff Members</div>
            </div>
          </div>
        </div>

        {/* Specialization Distribution */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 col-span-1 lg:col-span-2">
          <div className="p-5 bg-gradient-to-r from-green-600 to-green-800 text-white">
            <h4 className="text-xl font-bold">Specialization</h4>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Object.entries(specializationCounts).map(([spec, count]) => (
                <div key={spec} className="bg-gray-50 rounded-lg p-4 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center mb-3">
                    {specializationIcons[spec]}
                    <span className="ml-2 font-bold text-gray-800 text-lg">{spec}</span>
                  </div>

                  <div className="text-3xl font-bold text-gray-800 mb-2">{count}</div>

                  <div className="w-full bg-gray-200 rounded-full h-2.5 mb-1">
                    <div
                      className={`${specializationColors[spec]} h-2.5 rounded-full`}
                      style={{ width: `${Math.min(100, (count / staff.length) * 100)}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-gray-500 text-right">
                    {Math.round((count / staff.length) * 100)}% of total
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;

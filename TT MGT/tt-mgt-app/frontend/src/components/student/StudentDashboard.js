import React from 'react';

const StudentDashboard = ({ students, groups }) => {
  // Calculate counts
  const totalStudents = students.length;
  const totalGroups = groups.length;
  
  // Calculate specialization counts
  const itStudents = students.filter(student => student.specialization === 'IT').length;
  const seStudents = students.filter(student => student.specialization === 'SE').length;
  const dsStudents = students.filter(student => student.specialization === 'DS').length;
  
  // Calculate semester counts
  const semester1Students = students.filter(student => student.semester === 1).length;
  const semester2Students = students.filter(student => student.semester === 2).length;
  
  // Calculate grouped vs ungrouped students
  const groupedStudents = students.filter(student => student.groupCode).length;
  const ungroupedStudents = totalStudents - groupedStudents;

  return (
    <div className="mb-8">
      <h3 className="text-xl font-semibold mb-4">Dashboard</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Total Students Card */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all duration-300">
          <div className="p-4 bg-blue-50 border-b border-blue-100">
            <h4 className="text-lg font-semibold text-blue-800">Students</h4>
          </div>
          <div className="p-6 flex flex-col sm:flex-row items-center">
            <div className="w-full sm:w-1/3 mb-4 sm:mb-0">
              <img
                src="https://i.postimg.cc/B6w9Pb7N/1.png"
                alt="Students"
                className="w-full max-w-[150px] mx-auto sm:max-w-full h-auto"
              />
            </div>
            <div className="w-full sm:w-2/3 sm:pl-6 text-center sm:text-left">
              <div className="text-5xl font-bold text-blue-600">{totalStudents}</div>
              <div className="text-gray-600 mt-2">Total Students</div>
              
              <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                <div className="bg-blue-50 p-2 rounded">
                  <div className="font-semibold">IT Students</div>
                  <div className="text-blue-700 text-lg">{itStudents}</div>
                </div>
                <div className="bg-blue-50 p-2 rounded">
                  <div className="font-semibold">SE Students</div>
                  <div className="text-blue-700 text-lg">{seStudents}</div>
                </div>
                <div className="bg-blue-50 p-2 rounded">
                  <div className="font-semibold">DS Students</div>
                  <div className="text-blue-700 text-lg">{dsStudents}</div>
                </div>
                <div className="bg-blue-50 p-2 rounded">
                  <div className="font-semibold">Ungrouped</div>
                  <div className="text-blue-700 text-lg">{ungroupedStudents}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Total Groups Card */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all duration-300">
          <div className="p-4 bg-green-50 border-b border-green-100">
            <h4 className="text-lg font-semibold text-green-800">Groups</h4>
          </div>
          <div className="p-6 flex flex-col sm:flex-row items-center">
            <div className="w-full sm:w-1/3 mb-4 sm:mb-0">
              <img
                src="https://i.postimg.cc/4Nqhzyvm/2.png"
                alt="Groups"
                className="w-full max-w-[150px] mx-auto sm:max-w-full h-auto"
              />
            </div>
            <div className="w-full sm:w-2/3 sm:pl-6 text-center sm:text-left">
              <div className="text-5xl font-bold text-green-600">{totalGroups}</div>
              <div className="text-gray-600 mt-2">Total Groups</div>
              
              <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                <div className="bg-green-50 p-2 rounded">
                  <div className="font-semibold">Semester 1</div>
                  <div className="text-green-700 text-lg">{semester1Students}</div>
                </div>
                <div className="bg-green-50 p-2 rounded">
                  <div className="font-semibold">Semester 2</div>
                  <div className="text-green-700 text-lg">{semester2Students}</div>
                </div>
                <div className="bg-green-50 p-2 rounded">
                  <div className="font-semibold">Grouped</div>
                  <div className="text-green-700 text-lg">{groupedStudents}</div>
                </div>
                <div className="bg-green-50 p-2 rounded">
                  <div className="font-semibold">Fill Rate</div>
                  <div className="text-green-700 text-lg">
                    {totalStudents > 0 ? Math.round((groupedStudents / totalStudents) * 100) : 0}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Summary */}
      <div className="mt-4 bg-white rounded-lg shadow-md p-4 hover:shadow-lg hover:bg-gray-50 transition-all duration-300">
        <div className="text-center">
          <div className="flex flex-col sm:flex-row justify-center items-center">
            <div className="mb-2 sm:mb-0">
              <span className="text-gray-700">Total Students: </span>
              <span className="font-bold">{totalStudents}</span>
            </div>
            <span className="hidden sm:inline mx-2">|</span>
            <div className="mb-2 sm:mb-0">
              <span className="text-gray-700">Total Groups: </span>
              <span className="font-bold">{totalGroups}</span>
            </div>
            <span className="hidden sm:inline mx-2">|</span>
            <div>
              <span className="text-gray-700">Grouped: </span>
              <span className="font-bold">{groupedStudents}</span>
              <span className="text-gray-500 text-sm ml-1">
                ({totalStudents > 0 ? Math.round((groupedStudents / totalStudents) * 100) : 0}%)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;

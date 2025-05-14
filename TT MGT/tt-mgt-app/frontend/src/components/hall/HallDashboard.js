import React, { useState, useEffect } from 'react';

const HallDashboard = ({ halls }) => {
  // State for animated counters
  const [lectureCount, setLectureCount] = useState(0);
  const [labCount, setLabCount] = useState(0);
  const [totalCapacity, setTotalCapacity] = useState(0);

  // Calculate actual values
  const lectureHalls = halls.filter(hall => hall.type === 'lecture');
  const labs = halls.filter(hall => hall.type === 'lab');

  const lectureHallCount = lectureHalls.length;
  const labCount_actual = labs.length;

  // Calculate total capacity
  const totalLectureCapacity = lectureHalls.reduce((sum, hall) => sum + hall.capacity, 0);
  const totalLabCapacity = labs.reduce((sum, hall) => sum + hall.capacity, 0);
  const totalCapacity_actual = totalLectureCapacity + totalLabCapacity;

  // Calculate average capacity
  const avgLectureCapacity = lectureHallCount > 0 ? Math.round(totalLectureCapacity / lectureHallCount) : 0;
  const avgLabCapacity = labCount_actual > 0 ? Math.round(totalLabCapacity / labCount_actual) : 0;

  // Animation effect
  useEffect(() => {
    // Animate lecture hall count
    let currentLectureCount = 0;
    const lectureInterval = setInterval(() => {
      currentLectureCount = Math.min(currentLectureCount + 1, lectureHallCount);
      setLectureCount(currentLectureCount);
      if (currentLectureCount >= lectureHallCount) {
        clearInterval(lectureInterval);
      }
    }, 100);

    // Animate lab count
    let currentLabCount = 0;
    const labInterval = setInterval(() => {
      currentLabCount = Math.min(currentLabCount + 1, labCount_actual);
      setLabCount(currentLabCount);
      if (currentLabCount >= labCount_actual) {
        clearInterval(labInterval);
      }
    }, 100);

    // Animate total capacity
    let currentCapacity = 0;
    const capacityStep = Math.max(1, Math.floor(totalCapacity_actual / 20));
    const capacityInterval = setInterval(() => {
      currentCapacity = Math.min(currentCapacity + capacityStep, totalCapacity_actual);
      setTotalCapacity(currentCapacity);
      if (currentCapacity >= totalCapacity_actual) {
        clearInterval(capacityInterval);
      }
    }, 50);

    // Cleanup intervals on unmount
    return () => {
      clearInterval(lectureInterval);
      clearInterval(labInterval);
      clearInterval(capacityInterval);
    };
  }, [lectureHallCount, labCount_actual, totalCapacity_actual]);

  return (
    <div className="mb-8">
      <h3 className="text-xl font-semibold mb-4">Dashboard</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Lecture Hall Count Box */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg hover:bg-blue-50 transition-all duration-300">
          <div className="p-4 bg-blue-50 border-b border-blue-100">
            <h4 className="text-lg font-semibold text-blue-800">Lecture Halls</h4>
          </div>
          <div className="p-6 flex flex-col sm:flex-row items-center">
            <div className="w-full sm:w-1/3 mb-4 sm:mb-0">
              <img
                src="https://i.postimg.cc/7YFJdbLL/pngwing-com-2.png"
                alt="Lecture Hall"
                className="w-full max-w-[150px] mx-auto sm:max-w-full h-auto"
              />
            </div>
            <div className="w-full sm:w-2/3 sm:pl-6 text-center sm:text-left">
              <div className="text-5xl font-bold text-blue-600">{lectureCount}</div>
              <div className="text-gray-600 mt-2">Total Lecture Halls</div>

              <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                <div className="bg-blue-50 p-2 rounded">
                  <div className="font-semibold">Total Capacity</div>
                  <div className="text-blue-700 text-lg">{totalLectureCapacity}</div>
                </div>
                <div className="bg-blue-50 p-2 rounded">
                  <div className="font-semibold">Avg. Capacity</div>
                  <div className="text-blue-700 text-lg">{avgLectureCapacity}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lab Count Box */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg hover:bg-green-50 transition-all duration-300">
          <div className="p-4 bg-green-50 border-b border-green-100">
            <h4 className="text-lg font-semibold text-green-800">Computer Labs</h4>
          </div>
          <div className="p-6 flex flex-col sm:flex-row items-center">
            <div className="w-full sm:w-1/3 mb-4 sm:mb-0">
              <img
                src="https://i.postimg.cc/7YGTKSwc/students-with-computer-classroom-elements-white-background-1308-52052-removebg-preview.png"
                alt="Computer Lab"
                className="w-full max-w-[150px] mx-auto sm:max-w-full h-auto"
              />
            </div>
            <div className="w-full sm:w-2/3 sm:pl-6 text-center sm:text-left">
              <div className="text-5xl font-bold text-green-600">{labCount}</div>
              <div className="text-gray-600 mt-2">Total Computer Labs</div>

              <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                <div className="bg-green-50 p-2 rounded">
                  <div className="font-semibold">Total Capacity</div>
                  <div className="text-green-700 text-lg">{totalLabCapacity}</div>
                </div>
                <div className="bg-green-50 p-2 rounded">
                  <div className="font-semibold">Avg. Capacity</div>
                  <div className="text-green-700 text-lg">{avgLabCapacity}</div>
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
              <span className="text-gray-700">Total Halls: </span>
              <span className="font-bold">{halls.length}</span>
            </div>
            <span className="hidden sm:inline mx-2">|</span>
            <div>
              <span className="text-gray-700">Total Capacity: </span>
              <span className="font-bold">{totalCapacity}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HallDashboard;

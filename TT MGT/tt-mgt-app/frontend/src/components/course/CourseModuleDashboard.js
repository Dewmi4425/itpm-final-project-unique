import { FaBook, FaChalkboardTeacher, FaFlask, FaUsers } from 'react-icons/fa';

const CourseModuleDashboard = ({ courseModules }) => {
  // Calculate statistics
  const totalCourseModules = courseModules.length;

  // Count courses by specialization
  const itCourses = courseModules.filter(course => course.specialization === 'IT').length;
  const seCourses = courseModules.filter(course => course.specialization === 'SE').length;
  const dsCourses = courseModules.filter(course => course.specialization === 'DS').length;

  // Count courses with labs
  const coursesWithLabs = courseModules.filter(course => course.durationWeeks.lab > 0).length;

  // Calculate total student capacity from student groups
  const totalStudentCapacity = courseModules.reduce((total, course) => {
    // If the course has studentGroups populated as objects with studentCount
    if (course.studentGroups && Array.isArray(course.studentGroups)) {
      return total + course.studentGroups.reduce((groupTotal, group) => {
        // If group is an object with studentCount property
        if (group && typeof group === 'object' && group.studentCount) {
          return groupTotal + group.studentCount;
        }
        // Default to 30 students per group if studentCount is not available
        return groupTotal + 10;
      }, 0);
    }
    // Fallback to 30 students per group if studentGroups is not available
    return total + (course.studentGroups ? course.studentGroups.length * 30 : 0);
  }, 0);

  return (
    <div className="mb-8">
      <h3 className="text-2xl font-bold mb-6 text-gray-800 font-['Raleway']">Course Module Dashboard</h3>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 h-full">
        {/* Total Course Modules Card */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 h-full flex flex-col">
          <div className="p-5 bg-blue-50 border-b border-blue-100">
            <h4 className="text-xl font-semibold text-blue-800 font-['Montserrat']">Total Courses</h4>
          </div>
          <div className="p-8 flex flex-col items-center flex-grow">
            <div className="mb-4 w-4/5">
              <img
                src="https://i.postimg.cc/WzxSV4q7/graduation-ceremony-vector-graphics-illustration-diploma-university-png-favpng-1-PNQt3d2-Ws-HVv-UKXHfpx-Q.png"
                alt="Total Courses"
                className="w-full h-auto max-h-40 object-contain"
              />
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold text-blue-600 font-['Roboto']">{totalCourseModules}</div>
              <div className="text-gray-600 text-lg mt-2 font-['Open_Sans']">Course Modules</div>
            </div>
          </div>
        </div>

        {/* Specialization Distribution Card */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 h-full flex flex-col">
          <div className="p-5 bg-green-50 border-b border-green-100">
            <h4 className="text-xl font-semibold text-green-800 font-['Montserrat']">Specializations</h4>
          </div>
          <div className="p-8 flex flex-col items-center flex-grow">
            <div className="mb-4 w-4/5">
              <img
                src="https://i.postimg.cc/XqF34pDj/8019864-removebg-preview.png"
                alt="Specializations"
                className="w-full h-auto max-h-40 object-contain"
              />
            </div>
            <div className="w-full mt-2">
              <div className="flex items-center justify-between mb-3 bg-blue-50 p-2 rounded-lg">
                <div className="flex items-center">
                  <div className="w-4 h-4 rounded-full bg-blue-500 mr-2"></div>
                  <div className="text-sm font-medium text-gray-700 font-['Open_Sans']">IT</div>
                </div>
                <div className="text-lg font-bold text-blue-600 font-['Roboto']">{itCourses}</div>
              </div>
              <div className="flex items-center justify-between mb-3 bg-green-50 p-2 rounded-lg">
                <div className="flex items-center">
                  <div className="w-4 h-4 rounded-full bg-green-500 mr-2"></div>
                  <div className="text-sm font-medium text-gray-700 font-['Open_Sans']">SE</div>
                </div>
                <div className="text-lg font-bold text-green-600 font-['Roboto']">{seCourses}</div>
              </div>
              <div className="flex items-center justify-between bg-purple-50 p-2 rounded-lg">
                <div className="flex items-center">
                  <div className="w-4 h-4 rounded-full bg-purple-500 mr-2"></div>
                  <div className="text-sm font-medium text-gray-700 font-['Open_Sans']">DS</div>
                </div>
                <div className="text-lg font-bold text-purple-600 font-['Roboto']">{dsCourses}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Courses with Labs Card */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 h-full flex flex-col">
          <div className="p-5 bg-purple-50 border-b border-purple-100">
            <h4 className="text-xl font-semibold text-purple-800 font-['Montserrat']">Courses with Labs</h4>
          </div>
          <div className="p-8 flex flex-col items-center flex-grow">
            <div className="mb-4 w-4/5">
              <img
                src="https://i.postimg.cc/7YGTKSwc/students-with-computer-classroom-elements-white-background-1308-52052-removebg-preview.png"
                alt="Courses with Labs"
                className="w-full h-auto max-h-40 object-contain"
              />
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold text-purple-600 font-['Roboto']">{coursesWithLabs}</div>
              <div className="text-gray-600 text-lg mt-2 font-['Open_Sans']">Lab Courses</div>
            </div>
          </div>
        </div>

        {/* Total Student Capacity Card */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 h-full flex flex-col">
          <div className="p-5 bg-orange-50 border-b border-orange-100">
            <h4 className="text-xl font-semibold text-orange-800 font-['Montserrat']">Student Capacity</h4>
          </div>
          <div className="p-8 flex flex-col items-center flex-grow">
            <div className="mb-4 w-4/5">
              <img
                src="https://i.postimg.cc/Vkq4ymfj/vector-graphics-student-group-clip-art-cartoon-png-favpng-VU8-Heqd-Xug7-Yz3eg4-L8z-DFMR1-removebg-preview.png"
                alt="Student Capacity"
                className="w-full h-auto max-h-40 object-contain"
              />
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold text-orange-600 font-['Roboto']">{totalStudentCapacity}</div>
              <div className="text-gray-600 text-lg mt-2 font-['Open_Sans']">Total Capacity</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseModuleDashboard;

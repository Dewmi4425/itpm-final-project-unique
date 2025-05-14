import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import ProtectedRoute from './components/layout/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import HallManagement from './pages/HallManagement';
import StudentManagement from './pages/StudentManagement';
import AddStudent from './pages/AddStudent';
import StaffManagement from './pages/StaffManagement';
import StaffManagement2 from './pages/StaffManagement2';
import CourseModuleManagement from './pages/CourseModuleManagement';
import TimetablePage from './pages/TimetablePage';
import TimetableViewPage from './pages/TimetableViewPage';
import TimetableRegenerationPage from './pages/TimetableRegenerationPage';
import OneOffEvents from './pages/admin/OneOffEvents';

// Student Pages
import StudentDashboard from './pages/StudentDashboard';
import StudentTimetable from './pages/StudentTimetable';
import StudentProfile from './pages/StudentProfile';
import StudentCourses from './pages/StudentCourses';

// Staff Pages
import StaffDashboard from './pages/StaffDashboard';
import StaffTimetable from './pages/StaffTimetable';
import StaffProfile from './pages/StaffProfile';
import StaffCourses from './pages/StaffCourses';

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Router>
          <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/halls"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <HallManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/students"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <StudentManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/add-student"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AddStudent />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <StaffManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/courses"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <CourseModuleManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff2"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <StaffManagement2 />
              </ProtectedRoute>
            }
          />

          <Route
            path="/timetables"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <TimetablePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/timetables/view"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <TimetablePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/timetables/generate"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <TimetablePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/timetables/:id"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <TimetableViewPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/timetables/regenerate"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <TimetableRegenerationPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/oneoff-events"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <OneOffEvents />
              </ProtectedRoute>
            }
          />

          {/* Student Routes */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/timetable"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentTimetable />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/profile"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/courses"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentCourses />
              </ProtectedRoute>
            }
          />

          {/* Staff Routes */}
          <Route
            path="/staff-dashboard"
            element={
              <ProtectedRoute allowedRoles={['staff']}>
                <StaffDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff-timetable"
            element={
              <ProtectedRoute allowedRoles={['staff']}>
                <StaffTimetable />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff-profile"
            element={
              <ProtectedRoute allowedRoles={['staff']}>
                <StaffProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff-courses"
            element={
              <ProtectedRoute allowedRoles={['staff']}>
                <StaffCourses />
              </ProtectedRoute>
            }
          />
        </Routes>
        </Router>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;

import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaCalendarAlt, FaSpinner, FaEye } from 'react-icons/fa';
import AuthContext from '../../context/AuthContext';
import api from '../../utils/api';

const TimetableList = () => {
  const [timetables, setTimetables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  useEffect(() => {
    if (user) {
      fetchTimetables();
    }
  }, [user]);

  const fetchTimetables = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get('/api/timetables');

      setTimetables(response.data.data || []);
    } catch (error) {
      console.error('Error fetching timetables:', error);

      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch timetables';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleViewTimetable = (id) => {
    navigate(`/timetables/${id}`);
  };

  // Group timetables by specialization, academic year, and semester
  const groupedTimetables = timetables.reduce((acc, timetable) => {
    const key = `${timetable.specialization}-${timetable.academicYear}-${timetable.semester}`;

    if (!acc[key]) {
      acc[key] = {
        specialization: timetable.specialization,
        academicYear: timetable.academicYear,
        semester: timetable.semester,
        timetables: []
      };
    }

    acc[key].timetables.push(timetable);
    return acc;
  }, {});

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Timetables</h1>
        <p className="text-gray-600">
          View timetables for all student groups.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <FaSpinner className="animate-spin text-blue-600 text-4xl" />
        </div>
      ) : error ? (
        <div className="bg-red-100 border border-red-200 text-red-800 p-4 rounded-md">
          {error}
        </div>
      ) : timetables.length === 0 ? (
        <div className="bg-yellow-100 border border-yellow-200 text-yellow-800 p-4 rounded-md">
          No timetables found. Please generate timetables first.
        </div>
      ) : (
        <div className="space-y-8">
          {Object.values(groupedTimetables).map((group) => (
            <div key={`${group.specialization}-${group.academicYear}-${group.semester}`} className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="bg-blue-600 text-white p-4">
                <h2 className="text-xl font-semibold">
                  {group.specialization} - Year {group.academicYear}, Semester {group.semester}
                </h2>
              </div>

              <div className="p-4">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Student Group
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Sessions
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Created At
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {group.timetables.map((timetable) => (
                        <tr key={timetable._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {timetable.studentGroup}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {timetable.slots.length}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-500">
                              {new Date(timetable.createdAt).toLocaleString()}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button
                              onClick={() => handleViewTimetable(timetable._id)}
                              className="text-blue-600 hover:text-blue-900"
                              title="View Timetable"
                            >
                              <FaEye />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TimetableList;

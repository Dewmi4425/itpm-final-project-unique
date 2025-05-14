import React, { useState, useEffect } from 'react';
import api from '../../../utils/api';

const StudentGroupSelector = (props) => {
  const [studentGroups, setStudentGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStudentGroups = async () => {
      try {
        const response = await api.get('/api/students/groups');
        // The API returns an array of group objects directly
        if (Array.isArray(response.data)) {
          // Extract just the group codes from the response
          const groupCodes = response.data.map(group => group.groupCode);
          setStudentGroups(groupCodes);
        } else {
          setError('Failed to fetch student groups');
        }
      } catch (error) {
        console.error('Error fetching student groups:', error);
        setError('Error fetching student groups');
      } finally {
        setLoading(false);
      }
    };

    fetchStudentGroups();
  }, []);

  const handleGroupClick = (group) => {
    props.actionProvider.setStudentGroup(group);
  };

  if (loading) {
    return <div className="text-center p-2">Loading student groups...</div>;
  }

  if (error) {
    return <div className="text-center p-2 text-red-500">{error}</div>;
  }

  // If no student groups are available, provide some sample groups for testing
  const groups = studentGroups.length > 0 ? studentGroups : [
    'Y1S1IT1', 'Y1S1SE1', 'Y1S1DS1',
    'Y2S1IT1', 'Y2S1SE1', 'Y2S1DS1',
    'Y3S1IT1', 'Y3S1SE1', 'Y3S1DS1',
    'Y4S1IT1', 'Y4S1SE1', 'Y4S1DS1',
    'Y1S2IT1', 'Y1S2SE1', 'Y1S2DS1',
    'Y2S2IT1', 'Y2S2SE1', 'Y2S2DS1',
    'Y3S2IT1', 'Y3S2SE1', 'Y3S2DS1',
    'Y4S2IT1', 'Y4S2SE1', 'Y4S2DS1'
  ];

  // Group by year and specialization
  const groupedStudentGroups = groups.reduce((acc, group) => {
    // Extract year and specialization from group code
    const yearMatch = group.match(/Y(\d)/);
    const specMatch = group.match(/([A-Z]{2})\d*$/);

    if (!yearMatch || !specMatch) {
      console.error('Invalid group code format:', group);
      return acc;
    }

    const year = yearMatch[1];
    const spec = specMatch[1];

    if (!acc[year]) {
      acc[year] = {};
    }

    if (!acc[year][spec]) {
      acc[year][spec] = [];
    }

    acc[year][spec].push(group);
    return acc;
  }, {});

  return (
    <div className="student-group-selector overflow-y-auto max-h-[300px] pr-1">
      {studentGroups.length === 0 && (
        <div className="bg-yellow-50 p-2 mb-2 rounded text-xs text-yellow-700">
          No student groups found in the system. Using sample data for demonstration.
        </div>
      )}
      <div className="mb-2">
        {Object.entries(groupedStudentGroups).map(([year, specs]) => (
          <div key={year} className="mb-2">
            <h4 className="font-semibold text-sm mb-1 sticky top-0 bg-white py-1">Year {year}</h4>
            <div className="grid grid-cols-2 gap-1">
              {Object.entries(specs).map(([spec, groups]) => (
                <div key={spec} className="mb-1">
                  <h5 className="text-xs font-medium text-gray-600">{spec}</h5>
                  {groups.map(group => (
                    <button
                      key={group}
                      className="w-full text-left px-2 py-1 text-sm bg-blue-50 hover:bg-blue-100 rounded mb-1 transition-colors"
                      onClick={() => handleGroupClick(group)}
                    >
                      {group}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="text-xs text-gray-500 mt-1 sticky bottom-0 bg-white py-1">
        Or type the student group code (e.g., "Y1S1IT")
      </div>
    </div>
  );
};

export default StudentGroupSelector;

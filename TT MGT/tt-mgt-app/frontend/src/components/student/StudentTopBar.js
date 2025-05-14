import React from 'react';
import { FaChartBar, FaUsers, FaUserGraduate, FaPlus, FaFileDownload } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const StudentTopBar = ({ activeTab, setActiveTab, onDownloadReport }) => {
  const navigate = useNavigate();

  const primaryTabs = [
    { id: 'dashboard', label: 'Dashboard', icon: <FaChartBar /> },
    { id: 'groups', label: 'Groups', icon: <FaUsers /> },
    { id: 'students', label: 'Students List', icon: <FaUserGraduate /> },
  ];

  const topBarStyle = {
    backgroundColor: '#1E40AF',
    borderRadius: '0.5rem',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    marginBottom: '2rem',
    overflow: 'hidden',
    border: '1px solid #3B82F6'
  };

  const flexContainerStyle = {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center'
  };

  const flexWrapStyle = {
    display: 'flex',
    flexWrap: 'wrap'
  };

  const getTabStyle = (isActive) => {
    return {
      display: 'flex',
      alignItems: 'center',
      padding: '0.75rem 1rem',
      color: 'white',
      transition: 'all 0.2s',
      position: 'relative',
      outline: 'none',
      fontFamily: 'Montserrat, sans-serif',
      backgroundColor: isActive ? '#3B82F6' : 'transparent',
      fontWeight: isActive ? 'bold' : 'normal',
      boxShadow: isActive ? 'inset 0 -4px 0 white' : 'none'
    };
  };

  const iconStyle = {
    marginRight: '0.5rem'
  };

  const handleTabHover = (e, isEnter) => {
    if (e.currentTarget.getAttribute('data-active') !== 'true') {
      e.currentTarget.style.backgroundColor = isEnter ? '#2563EB' : 'transparent';
    }
  };

  // Handle Add New Student button click
  const handleAddNewStudent = () => {
    navigate('/add-student');
  };

  return (
    <div style={topBarStyle}>
      <div style={flexContainerStyle}>
        <div style={flexWrapStyle}>
          {primaryTabs.map((tab) => (
            <button
              key={tab.id}
              style={getTabStyle(activeTab === tab.id)}
              data-active={activeTab === tab.id}
              onMouseEnter={(e) => handleTabHover(e, true)}
              onMouseLeave={(e) => handleTabHover(e, false)}
              onClick={() => setActiveTab(tab.id)}
            >
              <span style={iconStyle}>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}

          {/* Add New Student Button */}
          <button
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '0.75rem 1rem',
              color: 'white',
              transition: 'all 0.2s',
              position: 'relative',
              outline: 'none',
              fontFamily: 'Montserrat, sans-serif',
              backgroundColor: activeTab === 'add' ? '#3B82F6' : 'transparent',
              fontWeight: activeTab === 'add' ? 'bold' : 'normal',
              boxShadow: activeTab === 'add' ? 'inset 0 -4px 0 white' : 'none'
            }}
            data-active={activeTab === 'add'}
            onMouseEnter={(e) => {
              if (e.currentTarget.getAttribute('data-active') !== 'true') {
                e.currentTarget.style.backgroundColor = '#2563EB';
              }
            }}
            onMouseLeave={(e) => {
              if (e.currentTarget.getAttribute('data-active') !== 'true') {
                e.currentTarget.style.backgroundColor = 'transparent';
              }
            }}
            onClick={handleAddNewStudent}
          >
            <span style={iconStyle}><FaPlus /></span>
            <span>Add New Student</span>
          </button>

          {/* Download Report Button */}
          <button
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '0.75rem 1rem',
              color: 'white',
              transition: 'all 0.2s',
              position: 'relative',
              outline: 'none',
              fontFamily: 'Montserrat, sans-serif',
              backgroundColor: 'transparent',
              fontWeight: 'normal',
              boxShadow: 'none'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#2563EB';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
            onClick={onDownloadReport}
          >
            <span style={iconStyle}><FaFileDownload /></span>
            <span>Download Report</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentTopBar;

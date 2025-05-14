import React from 'react';
import { FaChartBar, FaPlus, FaList, FaFileDownload } from 'react-icons/fa';

const HallTopBar = ({ activeTab, setActiveTab, onDownloadReport }) => {
  const primaryTabs = [
    { id: 'dashboard', label: 'Dashboard', icon: <FaChartBar /> },
    { id: 'add', label: 'Add New Hall', icon: <FaPlus /> },
    { id: 'list', label: 'Halls List', icon: <FaList /> },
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

export default HallTopBar;

import React from 'react';
import { FaChartBar, FaPlus, FaList, FaFileDownload } from 'react-icons/fa';
import './BlueTopBar.css';

const BlueTopBar = ({ activeTab, setActiveTab, onDownloadReport }) => {
  const primaryTabs = [
    { id: 'dashboard', label: 'Course Module Dashboard', icon: <FaChartBar /> },
    { id: 'add', label: 'Add New Course Module', icon: <FaPlus /> },
    { id: 'view', label: 'View Course Modules', icon: <FaList /> },
  ];

  return (
    <div className="blue-top-bar">
      <div className="flex-container">
        <div className="nav-buttons">
          {primaryTabs.map((tab) => (
            <button
              key={tab.id}
              className={`nav-button ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="nav-button-icon">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}

          {/* Download Report Button */}
          <button
            className="nav-button"
            onClick={onDownloadReport}
          >
            <span className="nav-button-icon"><FaFileDownload /></span>
            <span>Report</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default BlueTopBar;

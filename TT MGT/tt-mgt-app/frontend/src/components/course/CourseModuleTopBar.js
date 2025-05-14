import React from 'react';
import { FaChartBar, FaPlus, FaList, FaSearch, FaFilter, FaDownload } from 'react-icons/fa';
import './CourseModuleTopBar.css';

const CourseModuleTopBar = ({ activeTab, setActiveTab }) => {
  const primaryTabs = [
    { id: 'dashboard', label: 'Course Module Dashboard', icon: <FaChartBar /> },
    { id: 'add', label: 'Add New Course Module', icon: <FaPlus /> },
    { id: 'view', label: 'View Course Modules', icon: <FaList /> },
  ];

  const secondaryActions = [
    { id: 'search', label: 'Search', icon: <FaSearch /> },
    { id: 'filter', label: 'Filter', icon: <FaFilter /> },
    { id: 'export', label: 'Export', icon: <FaDownload /> },
  ];

  return (
    <div className="top-bar">
      <div className="flex flex-wrap justify-between">
        <div className="flex flex-wrap">
          {primaryTabs.map((tab) => (
            <button
              key={tab.id}
              className={`top-bar-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="mr-2">{tab.icon}</span>
              <span className="text-xs sm:text-sm md:text-base">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center mr-2 md:mr-4">
          {secondaryActions.map((action) => (
            <button
              key={action.id}
              className="top-bar-secondary"
              onClick={() => alert(`${action.label} action clicked`)}
            >
              <span className="mr-1">{action.icon}</span>
              <span className="text-xs md:text-sm hidden md:inline">{action.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CourseModuleTopBar;

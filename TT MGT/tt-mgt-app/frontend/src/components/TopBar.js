import React from 'react';
import { FaChartBar, FaPlus, FaList } from 'react-icons/fa';

const TopBar = ({ title }) => {
  const topBarStyle = {
    backgroundColor: '#FFFFFF',
    borderRadius: '0.5rem',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
    marginBottom: '1.5rem',
    padding: '1rem 1.5rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  };

  return (
    <div style={topBarStyle}>
      <h1 className="text-xl font-semibold text-gray-800">{title}</h1>
    </div>
  );
};

export default TopBar;

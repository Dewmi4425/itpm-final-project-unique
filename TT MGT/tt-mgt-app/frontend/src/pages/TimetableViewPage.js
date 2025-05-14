import React from 'react';
import TimetableDetail from '../components/timetable/TimetableDetail';
import Layout from '../components/layout/Layout';

const TimetableViewPage = () => {
  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <TimetableDetail />
      </div>
    </Layout>
  );
};

export default TimetableViewPage;

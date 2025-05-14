import React from 'react';
import { Link } from 'react-router-dom';

const EventCreatedOptions = (props) => {
  const handleScheduleAnother = () => {
    props.actionProvider.resetChat();
  };

  return (
    <div className="event-created-options">
      <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-3">
        <p className="text-green-800 mb-3">
          Your event has been successfully scheduled! Notifications have been sent to all relevant students and staff.
        </p>
        <div className="flex flex-col space-y-2">
          <button
            className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded transition-colors"
            onClick={handleScheduleAnother}
          >
            Schedule Another Event
          </button>
          <Link
            to="/admin/oneoff-events"
            className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-4 rounded transition-colors text-center"
          >
            View All Events
          </Link>
        </div>
      </div>
    </div>
  );
};

export default EventCreatedOptions;

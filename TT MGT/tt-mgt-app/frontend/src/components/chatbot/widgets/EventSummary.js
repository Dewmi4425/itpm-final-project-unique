import React from 'react';

const EventSummary = (props) => {
  const { eventDetails } = props.state;
  const { selectedSlot } = eventDetails;

  if (!selectedSlot) {
    return <div className="text-red-500">Error: No slot selected</div>;
  }

  // Format event type for display
  const formatEventType = (type) => {
    return type.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  // Calculate the date based on the selected day
  const getEventDate = () => {
    const today = new Date();
    const dayIndex = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'].indexOf(selectedSlot.day.toLowerCase());
    const currentDayIndex = today.getDay();
    const daysToAdd = (dayIndex - currentDayIndex + 7) % 7;
    const eventDate = new Date(today);
    eventDate.setDate(today.getDate() + daysToAdd);
    return eventDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  };

  const handleConfirm = () => {
    props.actionProvider.createEvent();
  };

  const handleEdit = () => {
    // Reset to the beginning
    props.actionProvider.resetChat();
  };

  return (
    <div className="event-summary bg-blue-50 p-3 rounded-lg overflow-y-auto max-h-[450px]">
      <h3 className="font-bold text-blue-800 mb-2 sticky top-0 bg-blue-50 py-1 z-10">Event Summary</h3>

      <div className="mb-3 overflow-y-auto">
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-white p-2 rounded">
            <div className="text-xs text-gray-500">Title</div>
            <div className="font-medium">{eventDetails.title}</div>
          </div>
          <div className="bg-white p-2 rounded">
            <div className="text-xs text-gray-500">Type</div>
            <div className="font-medium">{formatEventType(eventDetails.eventType)}</div>
          </div>
          <div className="bg-white p-2 rounded">
            <div className="text-xs text-gray-500">Student Group</div>
            <div className="font-medium">{eventDetails.studentGroup}</div>
          </div>
          <div className="bg-white p-2 rounded">
            <div className="text-xs text-gray-500">Duration</div>
            <div className="font-medium">
              {eventDetails.duration >= 60
                ? `${Math.floor(eventDetails.duration / 60)} hour${eventDetails.duration >= 120 ? 's' : ''}${eventDetails.duration % 60 > 0 ? ` ${eventDetails.duration % 60} minutes` : ''}`
                : `${eventDetails.duration} minutes`}
            </div>
          </div>
          <div className="bg-white p-2 rounded">
            <div className="text-xs text-gray-500">Date</div>
            <div className="font-medium">{getEventDate()}</div>
          </div>
          <div className="bg-white p-2 rounded">
            <div className="text-xs text-gray-500">Time</div>
            <div className="font-medium">{selectedSlot.startTime} - {selectedSlot.endTime}</div>
          </div>
          <div className="bg-white p-2 rounded">
            <div className="text-xs text-gray-500">Location</div>
            <div className="font-medium">{selectedSlot.hall.name} ({selectedSlot.hall.type})</div>
          </div>
          <div className="bg-white p-2 rounded">
            <div className="text-xs text-gray-500">Staff in Charge</div>
            <div className="font-medium">{eventDetails.staffName}</div>
          </div>
        </div>

        <div className="bg-white p-2 rounded mt-2">
          <div className="text-xs text-gray-500">Presenter</div>
          <div className="font-medium">{eventDetails.presenterName}</div>
          {eventDetails.presenterEmail && (
            <div className="text-xs text-gray-600">{eventDetails.presenterEmail}</div>
          )}
          {eventDetails.presenterOrganization && (
            <div className="text-xs text-gray-600">{eventDetails.presenterOrganization}</div>
          )}
        </div>

        <div className="bg-white p-2 rounded mt-2">
          <div className="text-xs text-gray-500">Description</div>
          <div className="text-sm">{eventDetails.description}</div>
        </div>
      </div>

      <div className="flex space-x-2 sticky bottom-0 bg-blue-50 pt-2 z-10">
        <button
          className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded transition-colors"
          onClick={handleConfirm}
        >
          Confirm & Schedule
        </button>
        <button
          className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 px-4 rounded transition-colors"
          onClick={handleEdit}
        >
          Start Over
        </button>
      </div>
    </div>
  );
};

export default EventSummary;

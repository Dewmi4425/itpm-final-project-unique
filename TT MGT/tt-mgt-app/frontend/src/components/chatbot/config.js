import { createChatBotMessage } from 'react-chatbot-kit';
import EventTypeOptions from './widgets/EventTypeOptions';
import StudentGroupSelector from './widgets/StudentGroupSelector';
import DurationSelector from './widgets/DurationSelector';
import DaySelector from './widgets/DaySelector';
import TimeRangeSelector from './widgets/TimeRangeSelector';
import AvailableSlotsDisplay from './widgets/AvailableSlotsDisplay';
import EventSummary from './widgets/EventSummary';
import StaffSelector from './widgets/StaffSelector';
import RetryOptions from './widgets/RetryOptions';
import EventCreatedOptions from './widgets/EventCreatedOptions';

const config = {
  initialMessages: [
    createChatBotMessage("Hello! I'm your Event Scheduling Assistant. I can recommend specific dates and times for events that don't conflict with student schedules.", {
      delay: 500,
    }),
    createChatBotMessage("Please select a student group, and I'll suggest the best available time slots for your event:", {
      delay: 1000,
      widget: "studentGroupSelector",
    }),
  ],
  botName: "Event Scheduler",
  customStyles: {
    botMessageBox: {
      backgroundColor: "#1E40AF",
    },
    chatButton: {
      backgroundColor: "#3B82F6",
    },
  },
  widgets: [
    {
      widgetName: "eventTypeOptions",
      widgetFunc: (props) => <EventTypeOptions {...props} />,
    },
    {
      widgetName: "studentGroupSelector",
      widgetFunc: (props) => <StudentGroupSelector {...props} />,
    },
    {
      widgetName: "durationSelector",
      widgetFunc: (props) => <DurationSelector {...props} />,
    },
    {
      widgetName: "daySelector",
      widgetFunc: (props) => <DaySelector {...props} />,
    },
    {
      widgetName: "timeRangeSelector",
      widgetFunc: (props) => <TimeRangeSelector {...props} />,
    },
    {
      widgetName: "availableSlotsDisplay",
      widgetFunc: (props) => <AvailableSlotsDisplay {...props} />,
    },
    {
      widgetName: "eventSummary",
      widgetFunc: (props) => <EventSummary {...props} />,
    },
    {
      widgetName: "staffSelector",
      widgetFunc: (props) => <StaffSelector {...props} />,
    },
    {
      widgetName: "retryOptions",
      widgetFunc: (props) => <RetryOptions {...props} />,
    },
    {
      widgetName: "eventCreatedOptions",
      widgetFunc: (props) => <EventCreatedOptions {...props} />,
    },
  ],
  state: {
    eventDetails: {
      eventType: null,
      studentGroup: null,
      duration: null,
      preferredDay: null,
      preferredTimeRange: null,
      selectedSlot: null,
      title: null,
      description: null,
      presenterName: null,
      presenterEmail: null,
      presenterOrganization: null,
      staffInCharge: null,
      waitingFor: null,
    },
    availableSlots: [],
    studentGroups: [],
    staffMembers: [],
  },
};

export default config;

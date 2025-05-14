import api from '../../utils/api';

class ActionProvider {
  constructor(createChatBotMessage, setStateFunc, createClientMessage) {
    this.createChatBotMessage = createChatBotMessage;
    this.setState = setStateFunc;
    this.createClientMessage = createClientMessage;
  }

  // Helper to add messages to the chatbot
  addMessageToState = (message) => {
    this.setState((prevState) => ({
      ...prevState,
      messages: [...prevState.messages, message],
    }));
  };

  // Handle event type selection - simplified to just show student group selector
  handleEventTypeSelection = (eventType) => {
    // Update event details
    this.setState((prevState) => ({
      ...prevState,
      eventDetails: {
        ...prevState.eventDetails,
        eventType,
      },
    }));

    // Fetch student groups from API
    this.fetchStudentGroups();

    // Add messages
    const message = this.createChatBotMessage(
      `I'll help you find available times for a ${eventType.replace('_', ' ')}. Please select a student group:`,
      {
        widget: "studentGroupSelector",
      }
    );
    this.addMessageToState(message);
  };

  // Fetch student groups from API
  fetchStudentGroups = async () => {
    try {
      const response = await api.get('/api/students/groups');

      if (response.data.success) {
        this.setState((prevState) => ({
          ...prevState,
          studentGroups: response.data.groups,
        }));
      }
    } catch (error) {
      console.error('Error fetching student groups:', error);
      const message = this.createChatBotMessage(
        "I'm having trouble fetching student groups. Please try again later."
      );
      this.addMessageToState(message);
    }
  };

  // Handle student group selection
  setStudentGroup = (studentGroup) => {
    // Update event details
    this.setState((prevState) => ({
      ...prevState,
      eventDetails: {
        ...prevState.eventDetails,
        studentGroup,
      },
    }));

    // Add client message to show selection
    const clientMessage = this.createClientMessage(studentGroup);
    this.addMessageToState(clientMessage);

    // Show loading message
    const loadingMessage = this.createChatBotMessage(
      `You've selected ${studentGroup}. Let me check the timetable for this group to find available slots...`
    );
    this.addMessageToState(loadingMessage);

    // Fetch student group's timetable and recommend available slots
    this.fetchStudentGroupTimetable(studentGroup);
  };

  // Fetch student group's timetable and recommend available slots
  fetchStudentGroupTimetable = async (studentGroup) => {
    try {
      // Set default durations to check (in minutes)
      const durations = [60, 90, 120, 180];

      // Show loading message
      const loadingMessage = this.createChatBotMessage(
        `Analyzing ${studentGroup}'s schedule to find available time slots...`
      );
      this.addMessageToState(loadingMessage);

      // Call the API to suggest available slots for each duration
      let foundSlots = false;
      let availableSlotsData = {};

      for (const duration of durations) {
        console.log(`Checking for ${duration}-minute slots for ${studentGroup}`);

        try {
          const response = await api.post('/api/oneoff-events/suggest', {
            studentGroup: studentGroup,
            duration: duration,
            preferredDay: null,
            preferredTimeRange: null
          });

          const data = response.data;

          if (data.success) {
            const hasSlots = Object.values(data.availableSlots).some(slots => slots.length > 0);

            if (hasSlots) {
              console.log(`Found available ${duration}-minute slots for ${studentGroup}`);
              foundSlots = true;
              availableSlotsData = data.availableSlots;

              // Update state with available slots
              this.setState((prevState) => ({
                ...prevState,
                availableSlots: data.availableSlots,
                eventDetails: {
                  ...prevState.eventDetails,
                  duration: duration,
                }
              }));

              // Check if any slots are fallback slots
              const hasFallbackSlots = Object.values(data.availableSlots).flat().some(slot => slot.isFallback);

              // The backend now limits to 5 slots across different days
              // Just get all available slots (should be 5 or fewer)
              const allAvailableSlots = Object.values(data.availableSlots).flat();

              // Create a message with clear recommendations
              let recommendationMessage = '';

              if (hasFallbackSlots) {
                // If using fallback slots, be honest about it
                recommendationMessage = `I couldn't find ${studentGroup}'s timetable or all slots have conflicts. Here are some general recommendations:\n\n`;
              } else {
                // If using real available slots from timetable analysis
                recommendationMessage = `Based on analyzing ${studentGroup}'s current timetable, here are time slots that don't conflict with their existing lectures or labs:\n\n`;
              }

              // Use all available slots (should be limited to 5 by the backend)
              allAvailableSlots.forEach((slot, index) => {
                const dayName = slot.day.charAt(0).toUpperCase() + slot.day.slice(1);
                // Calculate actual duration from start and end time
                const startHour = parseInt(slot.startTime.split(':')[0]);
                const startMinute = parseInt(slot.startTime.split(':')[1]);
                const endHour = parseInt(slot.endTime.split(':')[0]);
                const endMinute = parseInt(slot.endTime.split(':')[1]);

                const durationMinutes = (endHour * 60 + endMinute) - (startHour * 60 + startMinute);
                const durationText = durationMinutes >= 60
                  ? `${Math.floor(durationMinutes / 60)} hour${durationMinutes >= 120 ? 's' : ''}${durationMinutes % 60 > 0 ? ` ${durationMinutes % 60} minutes` : ''}`
                  : `${durationMinutes} minutes`;

                recommendationMessage += `${index + 1}. **${dayName}** from **${slot.startTime}** to **${slot.endTime}** (${durationText}) in **${slot.hall.name}**\n`;
              });

              if (hasFallbackSlots) {
                recommendationMessage += `\nNote: These are general recommendations as I couldn't access ${studentGroup}'s complete timetable.`;
              } else {
                recommendationMessage += `\nThese times are guaranteed not to conflict with ${studentGroup}'s existing lectures or labs.`;
              }

              const message = this.createChatBotMessage(recommendationMessage);
              this.addMessageToState(message);

              // Also show the full list of available slots
              const slotsMessage = this.createChatBotMessage(
                `Here's the complete list of available slots:`,
                {
                  widget: "availableSlotsDisplay",
                }
              );
              this.addMessageToState(slotsMessage);

              // Add a follow-up message
              const followUpMessage = this.createChatBotMessage(
                `You can select a different student group to see their available time slots.`,
                {
                  widget: "studentGroupSelector",
                }
              );
              this.addMessageToState(followUpMessage);

              // Break the loop once we find slots
              break;
            }
          }
        } catch (error) {
          console.error(`Error checking ${duration}-minute slots:`, error);
        }
      }

      // If no slots found for any duration
      if (!foundSlots) {
        const message = this.createChatBotMessage(
          `I couldn't find any available time slots for ${studentGroup}. This might be because their schedule is completely full or there might be an issue with the timetable data.`,
          {
            widget: "studentGroupSelector",
          }
        );
        this.addMessageToState(message);
      }
    } catch (error) {
      console.error('Error in recommendation process:', error);
      const message = this.createChatBotMessage(
        `I'm having trouble analyzing ${studentGroup}'s schedule. Please try again or select a different student group.`,
        {
          widget: "studentGroupSelector",
        }
      );
      this.addMessageToState(message);
    }
  };

  // Handle duration selection
  setDuration = (duration) => {
    // Update event details
    this.setState((prevState) => ({
      ...prevState,
      eventDetails: {
        ...prevState.eventDetails,
        duration,
      },
    }));

    // Add client message to show selection
    const durationText = duration >= 60
      ? `${Math.floor(duration / 60)} hour${duration >= 120 ? 's' : ''}${duration % 60 > 0 ? ` ${duration % 60} minutes` : ''}`
      : `${duration} minutes`;
    const clientMessage = this.createClientMessage(durationText);
    this.addMessageToState(clientMessage);

    // Ask for preferred day
    const message = this.createChatBotMessage(
      `The event will be ${durationText} long. Do you have a preferred day of the week?`,
      {
        widget: "daySelector",
      }
    );
    this.addMessageToState(message);
  };

  // Handle preferred day selection
  setPreferredDay = (preferredDay) => {
    // Update event details
    this.setState((prevState) => ({
      ...prevState,
      eventDetails: {
        ...prevState.eventDetails,
        preferredDay,
      },
    }));

    // Add client message to show selection
    const clientMessage = this.createClientMessage(preferredDay);
    this.addMessageToState(clientMessage);

    // Ask for preferred time range
    const message = this.createChatBotMessage(
      `You prefer ${preferredDay}. Do you have a preferred time range?`,
      {
        widget: "timeRangeSelector",
      }
    );
    this.addMessageToState(message);
  };

  // Handle preferred time range selection
  setPreferredTimeRange = (preferredTimeRange) => {
    // Update event details
    this.setState((prevState) => ({
      ...prevState,
      eventDetails: {
        ...prevState.eventDetails,
        preferredTimeRange,
      },
    }));

    // Add client message to show selection
    const clientMessage = this.createClientMessage(preferredTimeRange);
    this.addMessageToState(clientMessage);

    // Fetch available slots
    this.fetchAvailableSlots();
  };

  // Skip preferred day
  skipPreferredDay = () => {
    // Update event details to indicate no preference
    this.setState((prevState) => ({
      ...prevState,
      eventDetails: {
        ...prevState.eventDetails,
        preferredDay: null,
      },
    }));

    // Add client message to show selection
    const clientMessage = this.createClientMessage("No preference");
    this.addMessageToState(clientMessage);

    // Ask for preferred time range
    const message = this.createChatBotMessage(
      `No problem. Do you have a preferred time range?`,
      {
        widget: "timeRangeSelector",
      }
    );
    this.addMessageToState(message);
  };

  // Skip preferred time range
  skipPreferredTimeRange = () => {
    // Update event details to indicate no preference
    this.setState((prevState) => ({
      ...prevState,
      eventDetails: {
        ...prevState.eventDetails,
        preferredTimeRange: null,
      },
    }));

    // Add client message to show selection
    const clientMessage = this.createClientMessage("No preference");
    this.addMessageToState(clientMessage);

    // Fetch available slots
    this.fetchAvailableSlots();
  };

  // Fetch available slots from API
  fetchAvailableSlots = async () => {
    const loadingMessage = this.createChatBotMessage(
      "Checking for available time slots..."
    );
    this.addMessageToState(loadingMessage);

    try {
      const { eventDetails } = this.state;

      const response = await api.post('/api/oneoff-events/suggest', {
        studentGroup: eventDetails.studentGroup,
        duration: eventDetails.duration,
        preferredDay: eventDetails.preferredDay,
        preferredTimeRange: eventDetails.preferredTimeRange
      });

      const data = response.data;

      if (data.success) {
        this.setState((prevState) => ({
          ...prevState,
          availableSlots: data.availableSlots,
        }));

        // Check if we have available slots
        const hasSlots = Object.values(data.availableSlots).some(slots => slots.length > 0);

        if (hasSlots) {
          const message = this.createChatBotMessage(
            "Great! Here are some available time slots for your event:",
            {
              widget: "availableSlotsDisplay",
            }
          );
          this.addMessageToState(message);
        } else {
          const message = this.createChatBotMessage(
            "I couldn't find any available time slots with your preferences. Would you like to try with different preferences?",
            {
              widget: "retryOptions",
            }
          );
          this.addMessageToState(message);
        }
      } else {
        const message = this.createChatBotMessage(
          `There was an error: ${data.message}`
        );
        this.addMessageToState(message);
      }
    } catch (error) {
      console.error('Error fetching available slots:', error);
      const message = this.createChatBotMessage(
        "I'm having trouble finding available slots. Please try again later."
      );
      this.addMessageToState(message);
    }
  };

  // Handle slot selection
  selectTimeSlot = (slot) => {
    // Update event details
    this.setState((prevState) => ({
      ...prevState,
      eventDetails: {
        ...prevState.eventDetails,
        selectedSlot: slot,
        waitingFor: 'title'
      },
    }));

    // Add client message to show selection
    const clientMessage = this.createClientMessage(`${slot.day} from ${slot.startTime} to ${slot.endTime} at ${slot.hall.name}`);
    this.addMessageToState(clientMessage);

    // Ask for event title
    const message = this.createChatBotMessage(
      `You've selected ${slot.day} from ${slot.startTime} to ${slot.endTime} at ${slot.hall.name}. Now, please enter a title for your event:`
    );
    this.addMessageToState(message);
  };

  // Set event title
  setEventTitle = (title) => {
    // Update event details
    this.setState((prevState) => ({
      ...prevState,
      eventDetails: {
        ...prevState.eventDetails,
        title,
        waitingFor: 'description'
      },
    }));

    // Add client message to show input
    const clientMessage = this.createClientMessage(title);
    this.addMessageToState(clientMessage);

    // Ask for event description
    const message = this.createChatBotMessage(
      `Great title! Now, please provide a brief description of the event:`
    );
    this.addMessageToState(message);
  };

  // Set event description
  setEventDescription = (description) => {
    // Update event details
    this.setState((prevState) => ({
      ...prevState,
      eventDetails: {
        ...prevState.eventDetails,
        description,
        waitingFor: 'presenterName'
      },
    }));

    // Add client message to show input
    const clientMessage = this.createClientMessage(description);
    this.addMessageToState(clientMessage);

    // Ask for presenter name
    const message = this.createChatBotMessage(
      `Thanks for the description. Who will be presenting this event? Please enter the presenter's name:`
    );
    this.addMessageToState(message);
  };

  // Set presenter name
  setPresenterName = (presenterName) => {
    // Update event details
    this.setState((prevState) => ({
      ...prevState,
      eventDetails: {
        ...prevState.eventDetails,
        presenterName,
        waitingFor: 'presenterEmail'
      },
    }));

    // Add client message to show input
    const clientMessage = this.createClientMessage(presenterName);
    this.addMessageToState(clientMessage);

    // Ask for presenter email
    const message = this.createChatBotMessage(
      `Great! What's the presenter's email address? (You can type "skip" if not available)`
    );
    this.addMessageToState(message);
  };

  // Set presenter email
  setPresenterEmail = (presenterEmail) => {
    // Update event details
    this.setState((prevState) => ({
      ...prevState,
      eventDetails: {
        ...prevState.eventDetails,
        presenterEmail,
        waitingFor: 'presenterOrganization'
      },
    }));

    // Add client message to show input
    const clientMessage = this.createClientMessage(presenterEmail || "Skipped");
    this.addMessageToState(clientMessage);

    // Ask for presenter organization
    const message = this.createChatBotMessage(
      `What organization is the presenter from? (You can type "skip" if not applicable)`
    );
    this.addMessageToState(message);
  };

  // Handle invalid email
  handleInvalidEmail = () => {
    const message = this.createChatBotMessage(
      `That doesn't look like a valid email address. Please enter a valid email or type "skip" to continue.`
    );
    this.addMessageToState(message);
  };

  // Set presenter organization
  setPresenterOrganization = (presenterOrganization) => {
    // Update event details
    this.setState((prevState) => ({
      ...prevState,
      eventDetails: {
        ...prevState.eventDetails,
        presenterOrganization,
        waitingFor: null
      },
    }));

    // Add client message to show input
    const clientMessage = this.createClientMessage(presenterOrganization || "Skipped");
    this.addMessageToState(clientMessage);

    // Fetch staff members for selection
    this.fetchStaffMembers();
  };

  // Fetch staff members from API
  fetchStaffMembers = async () => {
    try {
      const response = await api.get('/api/staff');

      this.setState((prevState) => ({
        ...prevState,
        staffMembers: response.data,
      }));

      // Ask for staff in charge
      const message = this.createChatBotMessage(
        `Almost done! Please select a staff member who will be in charge of this event:`,
        {
          widget: "staffSelector",
        }
      );
      this.addMessageToState(message);
    } catch (error) {
      console.error('Error fetching staff members:', error);
      const message = this.createChatBotMessage(
        "I'm having trouble fetching staff members. Please try again later."
      );
      this.addMessageToState(message);
    }
  };

  // Set staff in charge
  setStaffInCharge = (staffId, staffName) => {
    // Update event details
    this.setState((prevState) => ({
      ...prevState,
      eventDetails: {
        ...prevState.eventDetails,
        staffInCharge: staffId,
        staffName: staffName
      },
    }));

    // Add client message to show selection
    const clientMessage = this.createClientMessage(staffName);
    this.addMessageToState(clientMessage);

    // Show event summary
    const message = this.createChatBotMessage(
      `Perfect! Here's a summary of the event you're about to schedule:`,
      {
        widget: "eventSummary",
      }
    );
    this.addMessageToState(message);
  };

  // Create the event
  createEvent = async () => {
    const loadingMessage = this.createChatBotMessage(
      "Creating your event..."
    );
    this.addMessageToState(loadingMessage);

    try {
      const { eventDetails } = this.state;
      const { selectedSlot } = eventDetails;

      // Calculate the date based on the selected day
      const today = new Date();
      const dayIndex = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'].indexOf(selectedSlot.day.toLowerCase());
      const currentDayIndex = today.getDay();
      const daysToAdd = (dayIndex - currentDayIndex + 7) % 7;
      const eventDate = new Date(today);
      eventDate.setDate(today.getDate() + daysToAdd);

      const response = await api.post('/api/oneoff-events/create', {
        title: eventDetails.title,
        description: eventDetails.description,
        eventType: eventDetails.eventType,
        studentGroup: eventDetails.studentGroup,
        date: eventDate.toISOString(),
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        duration: eventDetails.duration,
        locationId: selectedSlot.hall._id,
        presenterName: eventDetails.presenterName,
        presenterEmail: eventDetails.presenterEmail,
        presenterOrganization: eventDetails.presenterOrganization,
        staffInChargeId: eventDetails.staffInCharge
      });

      const data = response.data;

      if (data.success) {
        const message = this.createChatBotMessage(
          `Success! Your event "${eventDetails.title}" has been scheduled. Notifications have been sent to the relevant students and staff.`,
          {
            widget: "eventCreatedOptions",
          }
        );
        this.addMessageToState(message);
      } else {
        const message = this.createChatBotMessage(
          `There was an error creating your event: ${data.message}`
        );
        this.addMessageToState(message);
      }
    } catch (error) {
      console.error('Error creating event:', error);
      const message = this.createChatBotMessage(
        "I'm having trouble creating your event. Please try again later."
      );
      this.addMessageToState(message);
    }
  };

  // Handle unknown input
  handleUnknownInput = () => {
    const message = this.createChatBotMessage(
      "I'm not sure what you mean. Please use the provided options to continue scheduling your event."
    );
    this.addMessageToState(message);
  };

  // Reset the chatbot to start over
  resetChat = () => {
    this.setState((prevState) => ({
      ...prevState,
      messages: [
        this.createChatBotMessage("Hello! I'm your Event Scheduling Assistant. I can recommend specific dates and times for events that don't conflict with student schedules.", {
          delay: 500,
        }),
        this.createChatBotMessage("Please select a student group, and I'll suggest the best available time slots for your event:", {
          delay: 1000,
          widget: "studentGroupSelector",
        }),
      ],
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
    }));
  };

  // Helper method to get top recommendations from available slots
  getTopRecommendations = (availableSlots, count) => {
    // Flatten all slots from different days into a single array
    const allSlots = Object.values(availableSlots).flat();

    // First, separate real slots from fallback slots
    const realSlots = allSlots.filter(slot => !slot.isFallback);
    const fallbackSlots = allSlots.filter(slot => slot.isFallback);

    // If we have real slots from timetable analysis, prioritize those
    const slotsToUse = realSlots.length > 0 ? realSlots : fallbackSlots;

    // Sort slots by preference (this is where AI recommendation logic goes)
    // For now, we'll prioritize morning slots (9-12) on Monday, Tuesday, Wednesday
    const priorityDays = ['monday', 'tuesday', 'wednesday'];

    const sortedSlots = [...slotsToUse].sort((a, b) => {
      // First prioritize by day
      const aDayPriority = priorityDays.indexOf(a.day);
      const bDayPriority = priorityDays.indexOf(b.day);

      if (aDayPriority !== bDayPriority) {
        // If one day is in priority list and other isn't, prioritize the one in the list
        if (aDayPriority === -1) return 1;
        if (bDayPriority === -1) return -1;
        // Otherwise sort by priority order
        return aDayPriority - bDayPriority;
      }

      // Then prioritize by time (morning slots first)
      const aHour = parseInt(a.startTime.split(':')[0]);
      const bHour = parseInt(b.startTime.split(':')[0]);

      // Morning slots (9-12) get priority
      const aIsMorning = aHour >= 9 && aHour < 12;
      const bIsMorning = bHour >= 9 && bHour < 12;

      if (aIsMorning && !bIsMorning) return -1;
      if (!aIsMorning && bIsMorning) return 1;

      // If both are morning or both are not, sort by start time
      return aHour - bHour;
    });

    // Return the top N recommendations
    return sortedSlots.slice(0, count);
  };
}

export default ActionProvider;

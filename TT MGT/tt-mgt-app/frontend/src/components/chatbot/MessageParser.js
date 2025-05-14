class MessageParser {
  constructor(actionProvider, state) {
    this.actionProvider = actionProvider;
    this.state = state;
  }

  parse(message) {
    const lowerCaseMessage = message.toLowerCase();
    
    // Check current state to determine context
    const { eventDetails } = this.state;
    
    // If we're waiting for a title
    if (eventDetails.waitingFor === 'title') {
      this.actionProvider.setEventTitle(message);
      return;
    }
    
    // If we're waiting for a description
    if (eventDetails.waitingFor === 'description') {
      this.actionProvider.setEventDescription(message);
      return;
    }
    
    // If we're waiting for presenter name
    if (eventDetails.waitingFor === 'presenterName') {
      this.actionProvider.setPresenterName(message);
      return;
    }
    
    // If we're waiting for presenter email
    if (eventDetails.waitingFor === 'presenterEmail') {
      // Simple email validation
      if (message.toLowerCase() === 'skip') {
        this.actionProvider.setPresenterEmail('');
        return;
      }
      
      if (message.includes('@') && message.includes('.')) {
        this.actionProvider.setPresenterEmail(message);
      } else {
        this.actionProvider.handleInvalidEmail();
      }
      return;
    }
    
    // If we're waiting for presenter organization
    if (eventDetails.waitingFor === 'presenterOrganization') {
      if (message.toLowerCase() === 'skip') {
        this.actionProvider.setPresenterOrganization('');
      } else {
        this.actionProvider.setPresenterOrganization(message);
      }
      return;
    }
    
    // Check for student group mentions (e.g., "Year 1 SE" or "Y1S1IT")
    if (lowerCaseMessage.includes('year') || /y[1-4]s[1-2][a-z]{2}/i.test(lowerCaseMessage)) {
      // Extract student group
      let studentGroup = null;
      
      // Check for patterns like "Year 1 SE"
      const yearMatch = lowerCaseMessage.match(/year\s*(\d)\s*(se|it|ds)/i);
      if (yearMatch) {
        const year = yearMatch[1];
        const spec = yearMatch[2].toUpperCase();
        studentGroup = `Y${year}S1${spec}`;  // Assuming semester 1 as default
      }
      
      // Check for patterns like "Y1S1IT"
      const codeMatch = lowerCaseMessage.match(/y([1-4])s([1-2])(it|se|ds)/i);
      if (codeMatch) {
        const year = codeMatch[1];
        const semester = codeMatch[2];
        const spec = codeMatch[3].toUpperCase();
        studentGroup = `Y${year}S${semester}${spec}`;
      }
      
      if (studentGroup) {
        this.actionProvider.setStudentGroup(studentGroup);
        return;
      }
    }
    
    // Check for duration mentions (e.g., "1 hour", "2 hours", "90 minutes")
    const hourMatch = lowerCaseMessage.match(/(\d+)\s*hour/);
    const minuteMatch = lowerCaseMessage.match(/(\d+)\s*minute/);
    
    if (hourMatch) {
      const hours = parseInt(hourMatch[1]);
      this.actionProvider.setDuration(hours * 60);
      return;
    } else if (minuteMatch) {
      const minutes = parseInt(minuteMatch[1]);
      this.actionProvider.setDuration(minutes);
      return;
    }
    
    // Check for day preferences
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    for (const day of days) {
      if (lowerCaseMessage.includes(day)) {
        this.actionProvider.setPreferredDay(day);
        return;
      }
    }
    
    // Check for time range preferences (e.g., "morning", "afternoon")
    if (lowerCaseMessage.includes('morning')) {
      this.actionProvider.setPreferredTimeRange('09:00-12:00');
      return;
    } else if (lowerCaseMessage.includes('afternoon')) {
      this.actionProvider.setPreferredTimeRange('13:00-17:00');
      return;
    }
    
    // If we reach here, we couldn't parse the message
    this.actionProvider.handleUnknownInput();
  }
}

export default MessageParser;

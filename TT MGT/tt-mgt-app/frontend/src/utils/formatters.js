/**
 * Format a date string to a readable format
 * @param {string} dateString - Date string to format
 * @returns {string} - Formatted date string
 */
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

/**
 * Format a time string (HH:MM) to a more readable format
 * @param {string} timeString - Time string to format (HH:MM)
 * @returns {string} - Formatted time string
 */
export const formatTime = (timeString) => {
  const [hours, minutes] = timeString.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const formattedHours = hours % 12 || 12;
  return `${formattedHours}:${minutes.toString().padStart(2, '0')} ${period}`;
};

/**
 * Format a duration in hours to a readable format
 * @param {number} duration - Duration in hours
 * @returns {string} - Formatted duration string
 */
export const formatDuration = (duration) => {
  if (duration < 1) {
    return `${Math.round(duration * 60)} minutes`;
  } else if (duration === 1) {
    return '1 hour';
  } else {
    const hours = Math.floor(duration);
    const minutes = Math.round((duration - hours) * 60);
    
    if (minutes === 0) {
      return `${hours} hours`;
    } else {
      return `${hours} hours ${minutes} minutes`;
    }
  }
};

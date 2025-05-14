const axios = require('axios');

// Configuration
const API_URL = 'http://localhost:5000/api';
const ADMIN_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImFkbWluLWlkIiwiaWF0IjoxNzQ2MTc3NDg0LCJleHAiOjE3NDg3Njk0ODR9.TzuWY69MlDiFWxETS0bWTyoJur_GhE8tLqsBT2IBs2I';

// Test data - 35 students with different semesters and academic years
const testStudents = Array(35).fill().map((_, index) => {
  // Distribute students across semesters 1-8
  const semester = (index % 8) + 1;
  
  // Distribute students across academic years 1-4
  const academicYear = Math.floor(semester / 2) + 1;
  
  return {
    name: `Test Student ${index + 1}`,
    email: `student${index + 1}@example.com`,
    semester,
    specialization: 'IT',
    academicYear,
  };
});

// Helper function to create a student
async function createStudent(studentData) {
  try {
    const response = await axios.post(`${API_URL}/students`, studentData, {
      headers: { Authorization: `Bearer ${ADMIN_TOKEN}` }
    });
    console.log(`Student created: ${response.data.name}`);
    return response.data;
  } catch (error) {
    console.error(`Failed to create student: ${error.response?.data?.message || error.message}`);
    return null;
  }
}

// Helper function to get all students
async function getStudents() {
  try {
    const response = await axios.get(`${API_URL}/students`, {
      headers: { Authorization: `Bearer ${ADMIN_TOKEN}` }
    });
    console.log(`Retrieved ${response.data.length} students`);
    return response.data;
  } catch (error) {
    console.error(`Failed to get students: ${error.response?.data?.message || error.message}`);
    return [];
  }
}

// Helper function to auto-group students
async function autoGroupStudents(resetAllGroups = false) {
  try {
    const response = await axios.post(
      `${API_URL}/students/auto-group`,
      { resetAllGroups },
      {
        headers: { Authorization: `Bearer ${ADMIN_TOKEN}` }
      }
    );
    console.log('Auto-grouping results:', response.data);
    return response.data;
  } catch (error) {
    console.error(`Failed to auto-group students: ${error.response?.data?.message || error.message}`);
    return null;
  }
}

// Helper function to get all groups
async function getAllGroups() {
  try {
    const response = await axios.get(`${API_URL}/students/groups`, {
      headers: { Authorization: `Bearer ${ADMIN_TOKEN}` }
    });
    console.log(`Retrieved ${response.data.length} groups`);
    return response.data;
  } catch (error) {
    console.error(`Failed to get groups: ${error.response?.data?.message || error.message}`);
    return [];
  }
}

// Helper function to get students in a group
async function getStudentsByGroup(groupCode) {
  try {
    const response = await axios.get(`${API_URL}/students/group/${groupCode}`, {
      headers: { Authorization: `Bearer ${ADMIN_TOKEN}` }
    });
    console.log(`Group ${groupCode} has ${response.data.studentCount} students`);
    return response.data;
  } catch (error) {
    console.error(`Failed to get students in group: ${error.response?.data?.message || error.message}`);
    return null;
  }
}

// Helper function to delete all students
async function deleteAllStudents() {
  try {
    const students = await getStudents();
    console.log(`Deleting ${students.length} students...`);
    
    for (const student of students) {
      await axios.delete(`${API_URL}/students/${student._id}`, {
        headers: { Authorization: `Bearer ${ADMIN_TOKEN}` }
      });
    }
    
    console.log('All students deleted');
    return true;
  } catch (error) {
    console.error(`Failed to delete students: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Main test function
async function runTests() {
  console.log('Starting student grouping tests...');
  
  try {
    // Clean up any existing students
    await deleteAllStudents();
    
    // Create test students
    console.log('\nCreating test students...');
    for (const student of testStudents) {
      await createStudent(student);
    }
    
    // Get all students
    const students = await getStudents();
    
    // Auto-group students
    console.log('\nAuto-grouping students...');
    const groupingResults = await autoGroupStudents();
    
    // Get all groups
    console.log('\nRetrieving all groups...');
    const groups = await getAllGroups();
    
    // Get students in each group
    console.log('\nRetrieving students in each group...');
    for (const group of groups) {
      await getStudentsByGroup(group.groupCode);
    }
    
    // Test re-grouping all students
    console.log('\nTesting re-grouping all students...');
    const regroupingResults = await autoGroupStudents(true);
    
    console.log('\nAll tests completed!');
  } catch (error) {
    console.error('Test failed:', error);
  }
}

// Run the tests
runTests();

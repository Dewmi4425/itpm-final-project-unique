# TT MGT - Timetable Management System

A MERN stack application for managing timetables with role-based access control.

## Features

- JWT Authentication
- Role-based access control (admin, staff, student)
- Modern UI with Tailwind CSS
- Responsive design with sidebar navigation

## Project Structure

### Backend

- Node.js/Express server
- MongoDB database
- JWT authentication
- Role-based middleware

### Frontend

- React with React Router
- Tailwind CSS for styling
- Context API for state management
- Responsive sidebar navigation

## Getting Started

### Prerequisites

- Node.js
- MongoDB

### Installation

1. Clone the repository
2. Install dependencies for both frontend and backend:

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

3. Set up environment variables:
   - Create a `.env` file in the server directory with the following variables:
     ```
     PORT=5000
     MONGO_URI=mongodb://localhost:27017/tt-mgt-db
     JWT_SECRET=your_jwt_secret_key_here
     NODE_ENV=development
     ```

4. Run the application:

```bash
# Run backend
cd server
npm run dev

# Run frontend
cd ../frontend
npm start
```

## Usage

- Register as a new user
- Login with your credentials
- Access features based on your role (admin, staff, or student)

## License

MIT

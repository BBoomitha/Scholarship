# Alumni Scholarship Platform

A comprehensive platform connecting alumni with students for scholarship funding, built with React, Tailwind CSS, and Supabase.

## Features

### Dashboard
- Real-time statistics showing active alumni, scholarships awarded, and total contributions
- Beautiful card-based layout with gradient backgrounds
- Responsive design for all devices

### Authentication System
- **Login**: Separate login flows for students and alumni
  - Students: Roll number + password
  - Alumni: Email + password
- **Signup**: Comprehensive registration forms with different fields for students and alumni
- **UI Design**: Consistent gradient-based design with smooth animations

### Alumni Dashboard
- View all students seeking scholarships
- Student details with academic performance
- Contribution system with progress tracking
- Real-time updates on scholarship progress

### Student Dashboard
- Personal profile management
- Scholarship application system
- Academic performance tracking
- Progress monitoring

## Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth + Real-time)
- **Routing**: React Router DOM
- **State Management**: React Context API

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
cd alumni-scholarship-platform
npm install
```

### 2. Database Setup

1. Go to your Supabase project dashboard
2. Navigate to the SQL Editor
3. Run the SQL commands from `database-schema.sql` to create the required tables and policies

### 3. Environment Configuration

The Supabase configuration is already set up in `src/lib/supabase.js` with the provided credentials.

### 4. Run the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Database Schema

### Tables

1. **users**: Extended user profiles with role-based fields
2. **scholarships**: Student scholarship applications and tracking
3. **contributions**: Alumni contributions to scholarships

### Security

- Row Level Security (RLS) enabled on all tables
- Role-based access control for students and alumni
- Secure authentication through Supabase Auth

## Features Overview

### For Students
- Create scholarship applications
- Track contribution progress
- Manage academic records
- View detailed scholarship status

### For Alumni
- Browse student scholarship requests
- Contribute to specific scholarships
- View student academic performance
- Track contribution impact

### For Platform
- Real-time statistics dashboard
- Secure user authentication
- Responsive design
- Modern UI/UX with gradients and animations

## File Structure

```
src/
├── components/          # Reusable components
│   ├── ProtectedRoute.jsx
│   ├── StudentDetailsModal.jsx
│   ├── ContributionModal.jsx
│   └── ScholarshipApplicationModal.jsx
├── contexts/           # React Context providers
│   └── AuthContext.jsx
├── lib/               # External service configurations
│   └── supabase.js
├── pages/             # Main application pages
│   ├── Home.jsx
│   ├── Login.jsx
│   ├── Signup.jsx
│   ├── AlumniDashboard.jsx
│   └── StudentDashboard.jsx
├── App.jsx           # Main app component with routing
└── main.jsx       # Application entry point
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
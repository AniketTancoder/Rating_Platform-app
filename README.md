# Ratings Platform

A full-stack web application for rating and reviewing stores, built with React, Node.js, Express, and MySQL.

## Features

- **User Authentication**: Secure login and registration with JWT tokens
- **Role-based Access Control**: Three user roles - Admin, Store Owner, and User
- **Store Management**: Admins can create and manage stores
- **Rating System**: Users can rate stores on a 1-5 scale
- **Dashboard Views**:
  - Admin: View stats, manage users and stores
  - Store Owner: View their store's ratings and statistics
  - User: Browse stores and submit ratings
- **Responsive Design**: Modern UI built with Material-UI
- **Real-time Updates**: Dynamic data loading and updates

## Tech Stack

### Frontend
- React 19
- Material-UI (MUI)
- React Router DOM
- Axios for API calls
- Framer Motion for animations

### Backend
- Node.js
- Express.js
- MySQL2
- JWT for authentication
- bcryptjs for password hashing
- CORS for cross-origin requests

### Database
- MySQL

## Prerequisites

Before running this application, make sure you have the following installed:

- Node.js (v16 or higher)
- npm or yarn
- MySQL Server
- Git

## Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd ratings-platform
   ```

2. **Install backend dependencies:**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies:**
   ```bash
   cd ../frontend
   npm install
   ```

## Database Setup

1. **Create MySQL database:**
   ```sql
   CREATE DATABASE rating_app;
   ```

2. **Run the schema:**
   - Open MySQL command line or a GUI tool (like phpMyAdmin)
   - Execute the contents of `database/schema.sql`

3. **Configure environment variables:**
   - Create a new `backend/.env` file (copy from `backend/.env.example` if available, or create from scratch):
     ```
     DB_HOST=localhost
     DB_USER=your_mysql_username
     DB_PASSWORD=your_mysql_password
     DB_NAME=rating_app
     JWT_SECRET=your_jwt_secret_key
     PORT=5000
     ```
     **Note:** Never commit the `.env` file to version control as it contains sensitive information.

## Running the Application

1. **Start the backend server:**
   ```bash
   cd backend
   npm run dev  # For development with nodemon
   # or
   npm start    # For production
   ```
   The backend will run on http://localhost:5000

2. **Start the frontend:**
   ```bash
   cd frontend
   npm start
   ```
   The frontend will run on http://localhost:3000

## Demo Accounts

The application comes with pre-configured demo accounts:

### Admin Account
- Email: `admin@ratingapp.com`
- Password: `password`
- Role: Administrator (can manage users and stores)

### Store Owner Account
- Email: `storeowner@ratingapp.com`
- Password: `password`
- Role: Store Owner (can view their store's ratings)

### Sample Stores
- Awesome Electronics Store
- Best Fashion Boutique
- Super Fresh Groceries

## API Endpoints

### Authentication
- `POST /api/register` - User registration
- `POST /api/login` - User login

### Stores
- `GET /api/stores` - Get all stores (authenticated)
- `POST /api/stores` - Create new store (admin only)

### Ratings
- `POST /api/ratings` - Submit or update rating (authenticated)

### Users
- `GET /api/users` - Get all users (admin only)
- `PUT /api/users/password` - Update password (authenticated)

### Dashboard
- `GET /api/dashboard/stats` - Get platform statistics (admin only)
- `GET /api/dashboard/store-owner` - Get store owner dashboard data

## Project Structure

```
ratings-platform/
├── backend/
│   ├── server.js          # Main server file
│   ├── package.json       # Backend dependencies
│   └── .env              # Environment variables
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts
│   │   └── App.js         # Main app component
│   └── package.json       # Frontend dependencies
├── database/
│   └── schema.sql         # Database schema
└── README.md              # This file
```

## Development

### Available Scripts

#### Backend
- `npm run dev` - Start development server with nodemon
- `npm start` - Start production server
- `npm test` - Run tests (not implemented)

#### Frontend
- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm eject` - Eject from Create React App

### Code Quality

- The backend uses ESLint for code linting
- The frontend uses Create React App's built-in linting
- All comments have been removed for cleaner production code

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the ISC License.

## Support

For support or questions, please open an issue in the repository.
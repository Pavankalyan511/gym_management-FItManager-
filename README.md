# FitManager – Gym Management System

A full-stack MERN application designed to simplify gym operations by managing members, trainers, membership plans, memberships, attendance, and trainer-change requests through a centralized dashboard.

FitManager provides role-based access for administrators, trainers, and members, with a responsive interface and REST API integration.

## Project Overview

Managing a gym involves handling member information, trainer assignments, membership subscriptions, attendance records, and daily operations.

FitManager aims to simplify these activities through a centralized management platform. It provides separate functionality based on user roles and helps administrators manage important gym operations efficiently.

## Key Features

### 1. Authentication and Authorization
- User registration and login.
- JWT-based authentication.
- Protected routes.
- Role-based access for Admin, Trainer, and Member.
- Password hashing.
- Active-user validation.

### 2. Dashboard
- Overview of gym operations.
- Member and trainer statistics.
- Membership information.
- Attendance overview.
- Visual analytics and charts.
- Quick navigation to management modules.

### 3. Member Management
- View and manage members.
- Access member information.
- Search and filter member records.
- View membership and trainer information.
- Manage member status where authorized.

### 4. Trainer Management
- View available trainers.
- Manage trainer information.
- View assigned members.
- Support trainer assignment workflows.
- Protect private trainer information in public listings.

### 5. Membership Plan Management
- Create membership plans.
- View available plans.
- Update plan information.
- Delete plans when permitted.
- Manage plan duration and pricing.

### 6. Membership Management
- Create and manage memberships.
- Associate members with membership plans.
- Assign trainers.
- Track membership start and end dates.
- Manage renewals.
- Prevent duplicate active memberships for a member.

### 7. Attendance Management
- Record member check-ins.
- View attendance history.
- Track attendance by date.
- Prevent duplicate daily attendance records.
- Provide role-appropriate attendance access.

### 8. Trainer Selection and Change Requests
- Allow members to select trainers through the supported membership workflow.
- Submit trainer-change requests.
- Track request status.
- Allow administrators to approve or reject requests.
- Maintain request review information.

### 9. Responsive User Interface
- Modern dashboard interface.
- Responsive layouts for desktop, tablet, and mobile.
- Reusable UI components.
- Navigation between management modules.
- Charts and data visualizations.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | Tailwind CSS |
| Routing | React Router DOM |
| API Communication | Axios |
| Icons | Lucide React |
| Charts | Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JSON Web Tokens (JWT) |
| Password Security | bcryptjs |
| Development Tools | VS Code, Postman, Code0 |
| Version Control | Git, GitHub |

## Project Architecture

FitManager follows a client-server architecture.

```text
FitManager/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   └── layout/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   ├── index.js
│   ├── package.json
│   └── .env
│
├── .gitignore
└── README.md
```

*Note: This represents the intended high-level organization. Adjust individual folder and file names to match the final repository.*

### Architecture Workflow

1. The user interacts with the React frontend.
2. The frontend sends HTTP requests through Axios.
3. Express.js receives requests through API routes.
4. Middleware handles authentication and authorization.
5. Controllers execute the application logic.
6. Mongoose communicates with MongoDB Atlas.
7. The backend returns responses to the frontend.
8. The frontend displays the updated information.

## Database Design

The application uses MongoDB Atlas with Mongoose models.

Main collections include:

| Collection | Purpose |
|---|---|
| Users | Stores user accounts and roles |
| Plans | Stores gym membership plans |
| Memberships | Stores member subscriptions and trainer assignments |
| Attendances | Stores member attendance records |
| TrainerChangeRequests | Stores trainer-change requests and their status |

### Important Data Integrity and Security Measures

- Passwords are hashed before storage.
- Protected APIs validate authenticated users.
- User roles are checked on the backend.
- Inactive or deleted users cannot continue using protected access.
- Duplicate active memberships are restricted.
- Duplicate daily attendance records are restricted.
- Membership renewals account for month-end dates.
- Plan deletion is restricted when active memberships depend on the plan.
- Trainer-change approval and rejection use database transactions.
- Attendance access is restricted according to user roles.

## Installation and Setup

Follow these steps to run FitManager locally.

### Prerequisites

Install the following:

- Node.js and npm
- MongoDB Atlas account
- Git
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd FitManager
```

### 2. Backend Setup

Navigate to the backend folder:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the backend directory.

Configure the following variables:

```env
PORT=5000
MONGO_URI=YOUR_MONGODB_ATLAS_CONNECTION_STRING
JWT_SECRET=YOUR_SECURE_JWT_SECRET
GYM_TIMEZONE=Asia/Kolkata
```

Use your own MongoDB Atlas database credentials. Never commit the actual `.env` file.

Start the backend:

```bash
npm run dev
```

The backend should connect to MongoDB Atlas and start listening on the configured port.

### 3. Frontend Setup

Open another terminal and navigate to the frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000
```

Replace the URL if your backend uses a different port or API base URL.

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Environment Variables

| Variable | Description |
|---|---|
| PORT | Backend server port |
| MONGO_URI | MongoDB Atlas connection string |
| JWT_SECRET | Secret used for signing and verifying JWTs |
| GYM_TIMEZONE | Timezone used for attendance date calculations |
| VITE_API_URL | Backend API base URL used by the frontend |

**Security:** Do not upload `.env` files, database passwords, JWT secrets, or other credentials to GitHub.

## Testing

Testing is important to ensure that application functionality and access restrictions work correctly.

The backend includes automated tests covering important areas such as:

- Authentication and authorization.
- Membership creation and duplicate prevention.
- Membership renewal date calculations.
- Attendance date handling.
- Attendance access restrictions.
- Trainer assignment.
- Trainer-change approval and rejection.
- Membership plan deletion restrictions.
- Public trainer information privacy.

The backend hardening test run reported 22 passing tests.

These tests included mocked database behavior; they should not be interpreted as complete production integration testing.

Additional manual testing should cover:
- Login and logout.
- Role-based access.
- CRUD operations.
- Membership creation and renewal.
- Attendance check-in.
- Trainer-change workflows.
- MongoDB Atlas connectivity.
- Responsive layouts.
- Error and empty states.

## Security Considerations

FitManager incorporates several security practices:

- Password hashing using bcryptjs.
- JWT-based authentication.
- Database-backed authorization checks.
- Role-based access control.
- Protected API routes.
- Restricted access to sensitive information.
- Server-side validation and business rules.
- Environment variables for sensitive configuration.

Frontend access restrictions improve the user experience, but the backend is responsible for enforcing authorization.

## Screenshots

Add screenshots of the completed application in a `screenshots/` directory.

Suggested screenshots:

1. Login page.
2. Admin dashboard.
3. Members management.
4. Trainers management.
5. Membership plans.
6. Membership management.
7. Attendance management.
8. Trainer-change requests.
9. Mobile responsive dashboard.

Example:

```text
screenshots/
├── login.png
├── dashboard.png
├── members.png
├── trainers.png
├── plans.png
├── memberships.png
├── attendance.png
└── trainer-requests.png
```

### Application Preview

Add your actual application screenshots here after deployment.

## Deployment

The application can be deployed using separate hosting services for the frontend and backend.

Suggested deployment architecture:

| Component | Hosting |
|---|---|
| React Frontend | Vercel |
| Express Backend | Render |
| Database | MongoDB Atlas |
| Source Code | GitHub |

### Live Application

- **Frontend URL:** Add deployed frontend URL.
- **Backend API URL:** Add deployed backend URL.
- **GitHub Repository:** Add repository URL.

Configure the deployed environment variables correctly and ensure that frontend API requests point to the deployed backend.

Also configure backend CORS to allow the deployed frontend origin.

## AI-Assisted Development

AI-assisted development tools were used as development support during the implementation of FitManager.

The development workflow included:

- Using Code0 to assist with project implementation and code improvements.
- Reviewing backend architecture and identifying security issues.
- Improving authentication and role-based authorization.
- Assisting with membership and attendance business logic.
- Supporting frontend development and reusable UI components.
- Reviewing code and helping identify potential errors.
- Running tests and reviewing implementation results.

AI-generated suggestions were reviewed and tested as part of the development process. The final implementation and validation remain the responsibility of the developer.

## Future Enhancements

Potential future improvements include:

- Payment gateway integration.
- Automated membership expiry notifications.
- Email and SMS notifications.
- Trainer performance analytics.
- Member progress tracking.
- Workout and diet planning.
- QR-based attendance.
- Advanced reporting and analytics.

## Author

**Pavan Kalyan**

B.Tech – Computer Science and Engineering

GitHub: https://github.com/Pavankalyan511

---

**FitManager – Simplifying Gym Management Through Technology.**

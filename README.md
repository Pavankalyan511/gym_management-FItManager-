# FitManager – Gym Management System

FitManager is a full-stack Gym Management System developed using the MERN stack (MongoDB, Express.js, React.js and Node.js). It is designed to simplify gym operations by managing members, trainers, membership plans, attendance and trainer assignment workflows.

## Live Application

- **Frontend:** https://gym-management-f-it-manager.vercel.app/
- **Backend API:** https://gym-management-fitmanager-backend.onrender.com
- **GitHub Repository:** https://github.com/Pavankalyan511/gym_management-FItManager-

## 1. Features and Functionality

### Authentication and Authorization
- User registration and login.
- JWT-based authentication.
- Role-based access for administrators, trainers and members.
- Protected API routes.

### Member and Membership Management
- Manage gym member records.
- Create and manage memberships.
- Prevent duplicate active memberships.
- Support membership renewals with month-end date handling.

### Trainer Management
- View available trainers.
- Allow members to select trainers through the membership workflow.
- Submit trainer-change requests.
- Allow administrators to approve or reject trainer-change requests.

### Attendance Management
- Record member attendance.
- Apply role-based access to attendance information.
- Use gym timezone-aware attendance dates.
- Restrict attendance operations based on user roles.

### Membership Plan Management
- Create, update and retrieve membership plans.
- Prevent deletion of plans associated with active memberships.

### API Validation and Security
- Validate incoming requests.
- Implement authentication and authorization.
- Apply role-based access restrictions.
- Handle common API and database errors.

## 2. Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT, bcrypt |
| API Testing | Postman |
| Version Control | Git, GitHub |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| AI Development Tool | Code0 VS Code Extension |

## 3. Application Architecture

FitManager follows a client-server architecture. The React frontend communicates with the Express backend through HTTP requests. The backend processes requests using routes, middleware and controllers, while Mongoose manages database interactions with MongoDB Atlas.

```text
                     USER
                       |
                       v
              React.js Frontend
                   (Vercel)
                       |
                 HTTP Requests
                       |
                       v
             Node.js + Express.js
                   (Render)
                       |
              -------------------
              |        |        |
            Routes Middleware Controllers
              |        |        |
              -------------------
                       |
                       v
                 Mongoose ODM
                       |
                       v
                 MongoDB Atlas
```

### Project Structure

```text
FitManager/
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── package.json
│   └── index.js
│
├── .gitignore
└── README.md
```

The backend uses a modular structure to separate routes, controllers, models and middleware, making the application easier to maintain and extend.

## 4. Setup and Installation

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account or a local MongoDB instance
- Git

### Clone the Repository

```bash
git clone https://github.com/Pavankalyan511/gym_management-FItManager-.git

cd gym_management-FItManager-
```

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend server:

```bash
npm run dev
```

Alternatively, run:

```bash
node index.js
```

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 5. Running the Application

For local development:

1. Start the backend server.
2. Ensure MongoDB is accessible.
3. Start the React frontend.
4. Open the frontend in your browser.
5. Register or log in through the application.
6. Access the available functionality according to the assigned user role.

### Deployed Application

- **Frontend:** https://gym-management-f-it-manager.vercel.app/
- **Backend API:** https://gym-management-fitmanager-backend.onrender.com

## 6. Demonstration

### Live Application

https://gym-management-f-it-manager.vercel.app/


## 7. AI Development Experience – Code0

The Code0 VS Code Extension was used during development to assist with understanding the application structure, backend implementation, debugging, refactoring and testing.

Code0 served as a development assistant throughout the project. Its suggestions were reviewed, and the relevant implementation and application behavior were independently checked.

### Code0 Development Activities

#### Activity 1: Backend Architecture Review

- **Task:** Understand the backend project structure and identify areas for improvement.
- **How Code0 helped:** Assisted in reviewing routes, controllers, models, middleware and API responsibilities.
- **Independent verification:** Reviewed the affected files and checked the proposed changes against the existing application architecture.
- **Outcome:** Improved understanding of the backend structure and identified areas requiring further improvements.

#### Activity 2: Authentication and Role-Based Authorization

- **Task:** Improve authentication and authorization for different user roles.
- **How Code0 helped:** Assisted with implementing and reviewing database-backed JWT authentication and protected routes.
- **Independent verification:** Checked authentication behavior through API requests, including requests with missing and valid tokens.
- **Outcome:** Improved access control for administrator, trainer and member operations.

#### Activity 3: Membership and Trainer Selection Workflows

- **Task:** Implement membership validation and trainer-change request workflows.
- **How Code0 helped:** Assisted with membership validation, duplicate active membership prevention, renewal date handling and administrator approval/rejection operations.
- **Independent verification:** Reviewed the relevant API logic and checked the available workflows and validation behavior.
- **Outcome:** Improved membership consistency and introduced a structured trainer-change approval process.

#### Activity 4: Attendance and Membership Plan Improvements

- **Task:** Improve attendance handling and membership plan management.
- **How Code0 helped:** Assisted with role-scoped attendance access, gym timezone-aware attendance dates and restrictions on deleting plans associated with active memberships.
- **Independent verification:** Reviewed the relevant controllers and routes and checked the implemented access restrictions.
- **Outcome:** Improved attendance handling and protected important membership data.

#### Activity 5: Testing, Debugging and Deployment

- **Task:** Review the backend implementation, identify issues and prepare the application for deployment.
- **How Code0 helped:** Assisted with syntax checks, mocked tests, debugging and code review.
- **Independent verification:** Reviewed test results, checked API responses, verified database connectivity and confirmed the deployed frontend and backend URLs.
- **Outcome:** The reported backend test run passed 22 out of 22 tests, and the application was successfully deployed using Render and Vercel.

### Reflection on AI-Assisted Development

Using Code0 helped accelerate development and improve the debugging and code review process. The experience highlighted the importance of reviewing AI-generated code, understanding the underlying logic, validating API behavior and independently checking database operations.

## 8. Testing and Debugging

The application was reviewed through:

- Backend syntax checks.
- Mocked backend test cases.
- Authentication and authorization checks.
- API request and response validation.
- Database connectivity verification.
- Membership and trainer-change workflow reviews.
- Deployment verification.

The reported backend test run completed with **22 out of 22 tests passing**.

Mocked tests do not replace complete end-to-end testing against a live database. Additional integration and concurrency testing can further strengthen the application.

## 9. Known Limitations

- Some workflows may require further end-to-end testing with different user roles.
- Additional UI improvements and broader browser testing can improve the user experience.
- More integration and concurrency tests would strengthen validation of database-dependent operations.

## 10. Future Improvements

- Payment gateway integration.
- Membership expiry notifications.
- Advanced gym analytics and reporting.
- Workout and fitness progress tracking.
- Improved mobile responsiveness.
- Automated end-to-end testing.

## Author

**Pavan Kalyan**

- GitHub Profile: https://github.com/Pavankalyan511
- Project Repository: https://github.com/Pavankalyan511/gym_management-FItManager-

---

**Developed as part of the Frigga Cloud Software Developer Intern Technical Assessment.**

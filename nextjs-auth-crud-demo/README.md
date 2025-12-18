# Next.js Authentication & CRUD Demo

A production-grade full-stack application built with Next.js 14, featuring JWT-based authentication, role-based access control, and complete CRUD operations for employee management.

## Features

### Authentication
- **Secure JWT Authentication** with HttpOnly cookies
- **User Registration** with email/password
- **User Login** with credential validation
- **Protected Routes** using Next.js middleware
- **Role-Based Access Control** (Admin, HR, Employee)

### Employee Management (CRUD)
- **Create** employees (Admin only)
- **Read** employee list with pagination, search, filter, and sort
- **Update** employees (Admin and HR)
- **Delete** employees (Admin only)
- **Export** data to CSV/Excel formats

### UI/UX Features
- **Responsive Design** - works on all devices
- **Dark Mode** - toggle between light and dark themes
- **Real-time Notifications** using react-hot-toast
- **Loading States** and error handling
- **Modern UI** with Tailwind CSS
- **Accessible Components** with proper ARIA labels

### Dashboard
- **Statistics Cards** - Total employees, recent hires, average salary
- **Department Distribution** - Visual representation of employees by department
- **Recent Employees** - Quick view of latest additions

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT with bcryptjs
- **State Management:** React Hooks
- **Notifications:** react-hot-toast
- **Export:** xlsx, file-saver

## Project Structure

```
nextjs-auth-crud-demo/
├── app/
│   ├── api/
│   │   ├── auth/           # Authentication endpoints
│   │   │   ├── register/
│   │   │   ├── login/
│   │   │   ├── logout/
│   │   │   └── me/
│   │   └── employees/      # CRUD endpoints
│   │       ├── route.ts
│   │       └── [id]/
│   ├── dashboard/          # Dashboard page
│   ├── employees/          # Employee pages
│   │   ├── page.tsx        # List view
│   │   ├── new/            # Create form
│   │   └── [id]/edit/      # Edit form
│   ├── login/              # Login page
│   ├── register/           # Registration page
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── layout/             # Layout components
│   │   ├── Navbar.tsx
│   │   ├── Sidebar.tsx
│   │   └── ThemeProvider.tsx
│   ├── ui/                 # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── SearchBar.tsx
│   │   ├── Pagination.tsx
│   │   └── Modal.tsx
│   └── employees/
│       └── EmployeeForm.tsx
├── lib/
│   └── mongodb.ts          # MongoDB connection
├── models/
│   ├── User.ts             # User schema
│   └── Employee.ts         # Employee schema
├── types/
│   └── index.ts            # TypeScript types
├── utils/
│   ├── jwt.ts              # JWT utilities
│   ├── auth.ts             # Auth helpers
│   └── permissions.ts      # Permission checks
├── middleware.ts           # Route protection
├── .env.local              # Environment variables
└── package.json

```

## Getting Started

### Prerequisites

- Node.js 18+ installed
- MongoDB installed and running locally, or a MongoDB Atlas account

### Installation

1. **Clone the repository**
   ```bash
   cd nextjs-auth-crud-demo
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

   Update the values in `.env.local`:
   ```env
   MONGODB_URI=mongodb://localhost:27017/nextjs-auth-crud-demo
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

4. **Start MongoDB**

   If running locally:
   ```bash
   mongod
   ```

   Or use MongoDB Atlas and update the `MONGODB_URI` accordingly.

5. **Seed the database** (optional)

   Run the seed script to create demo users:
   ```bash
   npm run seed
   ```

6. **Run the development server**
   ```bash
   npm run dev
   ```

7. **Open your browser**

   Navigate to [http://localhost:3000](http://localhost:3000)

## Demo Credentials

After seeding the database, you can use these credentials:

| Role     | Email                  | Password    |
|----------|------------------------|-------------|
| Admin    | admin@example.com      | password123 |
| HR       | hr@example.com         | password123 |
| Employee | employee@example.com   | password123 |

## Role Permissions

| Action          | Admin | HR  | Employee |
|-----------------|-------|-----|----------|
| View Employees  | ✅    | ✅  | ✅       |
| Create Employee | ✅    | ❌  | ❌       |
| Edit Employee   | ✅    | ✅  | ❌       |
| Delete Employee | ✅    | ❌  | ❌       |
| Export Data     | ✅    | ✅  | ✅       |

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Employees

- `GET /api/employees` - Get all employees (with pagination, search, filter, sort)
- `POST /api/employees` - Create new employee (Admin only)
- `GET /api/employees/[id]` - Get single employee
- `PUT /api/employees/[id]` - Update employee (Admin, HR)
- `DELETE /api/employees/[id]` - Delete employee (Admin only)

## Features in Detail

### Search & Filter
- Search by name, email, or department
- Filter by role
- Sort by name, joined date, or salary

### Pagination
- 10 employees per page
- Page navigation with first/last page buttons
- Total count display

### Export Functionality
- Export to CSV format
- Export to Excel (.xlsx) format
- Includes all employee data

### Dark Mode
- System preference detection
- Manual toggle
- Persistent across sessions

## Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
npm run seed     # Seed database with demo data
```

## Security Features

- **HttpOnly Cookies** - Prevents XSS attacks
- **JWT Tokens** - Secure authentication
- **Password Hashing** - Using bcryptjs with salt rounds
- **Input Validation** - Server-side validation
- **Route Protection** - Middleware-based auth
- **Role-Based Access** - Granular permissions

## Environment Variables

| Variable               | Description                      | Example                                    |
|------------------------|----------------------------------|--------------------------------------------|
| MONGODB_URI            | MongoDB connection string        | mongodb://localhost:27017/dbname           |
| JWT_SECRET             | Secret key for JWT signing       | your-secret-key                            |
| NEXT_PUBLIC_APP_URL    | Application URL                  | http://localhost:3000                      |

## Production Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables
4. Deploy

### Other Platforms

1. Build the project: `npm run build`
2. Set environment variables
3. Start the server: `npm run start`

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check the MONGODB_URI in .env.local
- Verify network connectivity

### JWT Error
- Ensure JWT_SECRET is set in .env.local
- Clear browser cookies and try again

### Build Errors
- Delete `.next` folder and `node_modules`
- Run `npm install` again
- Run `npm run build`

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the MIT License.

## Support

For issues and questions, please open an issue on GitHub.

## Acknowledgments

- Next.js team for the amazing framework
- Tailwind CSS for the styling system
- MongoDB for the database
- All open-source contributors

---

Built with ❤️ using Next.js 14

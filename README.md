# Rent Go - Vehicle Rental Management System

Rent Go is a comprehensive, modern Vehicle Rental Management System built with a full-stack JavaScript architecture (React, Express, Node.js, MongoDB).

## Key Features

- **Role-Based Access Control**:
  - **Customers**: Browse available vehicles, view details, make bookings, and manage their profiles.
  - **Agencies**: Manage their fleet of vehicles, view bookings, and manage operations.
  - **Administrators**: System-wide oversight, user management, and platform analytics.
- **Modern Tech Stack**:
  - Frontend: React 19, React Router v7, TailwindCSS v4, Vite.
  - Backend: Express, Node.js, TypeScript.
  - Database: MongoDB via Mongoose.
  - Authentication: JWT and bcryptjs.
- **Dynamic UI**: Featuring a sleek, responsive design with motion animations.

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MongoDB

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/YuvanChaudary/Rent-Go-Vehicle-Rental-Management-System-.git
   cd Rent-Go-Vehicle-Rental-Management-System-
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables:
   Create a `.env` file in the root directory based on `.env.example` and set up your variables (e.g., MongoDB URI, JWT Secret).

4. Start the development server:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev`: Starts the application locally using tsx.
- `npm run build`: Builds the client using Vite and bundles the server using esbuild.
- `npm run start`: Runs the compiled production build.
- `npm run lint`: Runs TypeScript type checking.

## License
Apache-2.0 license
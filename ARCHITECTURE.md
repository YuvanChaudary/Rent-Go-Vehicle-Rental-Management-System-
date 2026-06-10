# RentiGo – Vehicle Rental Management System
## Production-Ready System Architecture & Infrastructure Design Document

RentiGo is an enterprise-grade, high-availability full-stack vehicle rental management system that enables seamless multi-tenant operations. The system serves three critical user classes: **Customers** (who book two-wheelers and four-wheelers), **Vehicle Owners / Rental Agencies** (who list, monitor, and lease fleets), and **Platform Administrators** (who moderate, approve high-value transactions, verify documents, and view aggregated system metrics).

---

## 1. Complete Folder Structure (Monorepo Setup)

A monolithic repository structure allows shared typing and consistent environment management. The separation between client and server layers is strictly maintained.

```text
rentigo-workspace/
├── .env.example                # Global environment templates
├── README.md                   # Global execution guide
├── ARCHITECTURE.md             # This comprehensive architecture document
├── package_shared.json         # Shared build orchestration (optional)
│
├── backend/                    # Backend API (Node.js & Express)
│   ├── .env.example            # Backend local environment keys
│   ├── package.json            # Node.js dependencies & scripts
│   ├── tsconfig.json           # Backend compilation targets
│   ├── server.ts               # Express system bootstrapper
│   │
│   ├── src/
│   │   ├── config/             # DB & cloud service initializers
│   │   │   ├── db.ts           # Mongoose connect scripts & pools
│   │   │   └── cloudinary.ts   # Multer file storage configurations
│   │   │
│   │   ├── constants/          # Immutable enum arrays & messages
│   │   │   └── roles.ts        # Role enum strings
│   │   │
│   │   ├── controllers/        # Express handlers (orchestrate request->response)
│   │   │   ├── auth.controller.ts
│   │   │   ├── vehicle.controller.ts
│   │   │   ├── booking.controller.ts
│   │   │   └── admin.controller.ts
│   │   │
│   │   ├── dl/                 # Database Layer (Mongoose Models)
│   │   │   ├── User.ts
│   │   │   ├── Vehicle.ts
│   │   │   ├── Booking.ts
│   │   │   └── Review.ts
│   │   │
│   │   ├── middlewares/        # Express pipeline intercepts
│   │   │   ├── auth.middleware.ts      # Auth validation
│   │   │   ├── rbac.middleware.ts      # Permission validation
│   │   │   ├── upload.middleware.ts    # Multer photo handlers
│   │   │   └── error.middleware.ts     # Global central error catcher
│   │   │
│   │   ├── routes/             # Route mapping registers
│   │   │   ├── index.ts        # Main aggregator logic
│   │   │   ├── auth.routes.ts
│   │   │   ├── vehicle.routes.ts
│   │   │   ├── booking.routes.ts
│   │   │   └── admin.routes.ts
│   │   │
│   │   └── utils/              # Independent pure logic blocks
│   │       ├── logger.ts       # Winston logger configs
│   │       ├── validator.ts    # express-validator mappings
│   │       └── jwt.ts          # Sign/verify adapters
│   │
│   └── tests/                  # Integration and Unit tests
│
└── frontend/                   # Frontend SPA Client (React & Vite)
    ├── index.html
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── tailwind.config.js       # Modern Tailwind spacing and custom utilities
    │
    ├── src/
    │   ├── main.tsx            # React application mount
    │   ├── App.tsx             # Root Layout & Router setup
    │   ├── index.css           # Tailwind base styles
    │   │
    │   ├── assets/             # Static graphics (unmanaged items)
    │   │
    │   ├── components/         # Shared presentation blocks across apps
    │   │   ├── common/         # Atomic UI primitives
    │   │   │   ├── Button.tsx
    │   │   │   ├── Input.tsx
    │   │   │   ├── Card.tsx
    │   │   │   └── Modal.tsx
    │   │   │
    │   │   ├── layout/         # Frame wrappers (sidebars, footers)
    │   │   │   ├── Header.tsx
    │   │   │   ├── Sidebar.tsx
    │   │   │   └── Footer.tsx
    │   │   │
    │   │   └── modules/        # Domain-specific UI blocks
    │   │       ├── BookingSummary.tsx
    │   │       └── FleetCard.tsx
    │   │
    │   ├── context/            # React global Context state
    │   │   ├── AuthContext.tsx # User sessions & roles mapping
    │   │   └── FleetContext.tsx # Cached data for agency operators
    │   │
    │   ├── hooks/              # Custom reusable hooks
    │   │   ├── useAuth.ts
    │   │   └── useDebounce.ts
    │   │
    │   ├── layouts/            # Dashboard structured base shells
    │   │   ├── DashboardLayout.tsx
    │   │   └── RootLayout.tsx
    │   │
    │   ├── pages/              # Routing modules (containers)
    │   │   ├── common/
    │   │   │   ├── Login.tsx
    │   │   │   ├── Register.tsx
    │   │   │   └── Unauthorized.tsx
    │   │   ├── customer/
    │   │   │   ├── SearchBrowse.tsx
    │   │   │   ├── VehicleDetails.tsx
    │   │   │   ├── BookingHistory.tsx
    │   │   │   └── CustomerProfile.tsx
    │   │   ├── agency/
    │   │   │   ├── FleetDashboard.tsx
    │   │   │   ├── AddEditVehicle.tsx
    │   │   │   └── ManageBookings.tsx
    │   │   └── admin/
    │   │       ├── AdminDashboard.tsx
    │   │       ├── ManageUsersAgencies.tsx
    │   │       └── VehicleApproval.tsx
    │   │
    │   ├── services/           # Backend API interaction methods
    │   │   ├── api.ts          # Axios base instanciate config + interceptors
    │   │   ├── auth.service.ts
    │   │   ├── vehicle.service.ts
    │   │   └── booking.service.ts
    │   │
    │   ├── types/              # Static frontend Type definitions
    │   │   └── index.ts
    │   │
    │   └── utils/              # Conversion logic (dates, currencies)
    │       └── formatters.ts
```

---

## 2. Database Design (Mongoose & MongoDB Atlas)

We utilize highly flexible Mongo documents paired with structured application validation via Mongoose schemas. Document schemas are normalized dynamically below with relational checks.

```mermaid
erDiagram
    USER ||--o{ VEHICLE : "owns (as Owner)"
    USER ||--o{ BOOKING : "creates (as Customer)"
    VEHICLE ||--o{ BOOKING : "has"
    BOOKING ||--|| REVIEW : "gets"
```

### Schema 1: Users Collection (`users`)
Stores multi-role identity profile parameters, including driving identification records ensuring safety verification checks.
```typescript
import { Schema, model } from 'mongoose';

const UserSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true }, // Bcrypt encrypted hash
  role: { type: String, enum: ['Customer', 'Agency', 'Admin'], default: 'Customer' },
  phoneNumber: { type: String, required: true },
  status: { type: String, enum: ['PendingApproval', 'Active', 'Suspended'], default: 'Active' },
  kycDetails: {
    licenseNumber: { type: String, required: false },
    licenseExpiry: { type: Date, required: false },
    documentUrl: { type: String, required: false }, // Cloudinary link
    isVerified: { type: Boolean, default: false }
  },
  agencyDetails: {
    businessName: { type: String, required: false },
    taxId: { type: String, required: false },
    address: { type: String, required: false },
    isLicensed: { type: Boolean, default: false }
  }
}, { timestamps: true });

UserSchema.index({ email: 1 });
UserSchema.index({ role: 1 });
export const User = model('User', UserSchema);
```

### Schema 2: Vehicles Collection (`vehicles`)
Holds state configurations, engine categorization specifications, pricing, and dynamic visual image repositories.
```typescript
const VehicleSchema = new Schema({
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  make: { type: String, required: true },
  model: { type: String, required: true },
  year: { type: Number, required: true },
  licensePlate: { type: String, required: true, unique: true },
  type: { type: String, enum: ['2-wheeler', '4-wheeler'], required: true },
  category: { type: String, enum: ['Sedan', 'SUV', 'Hatchback', 'Scooter', 'Cruiser', 'Superbike'], required: true },
  transmission: { type: String, enum: ['Manual', 'Automatic', 'N/A'], required: true },
  fuelType: { type: String, enum: ['Petrol', 'Diesel', 'Electric', 'Hybrid'], required: true },
  images: [{ type: String, required: true }], // Dynamic array of photo links
  pricePerDay: { type: Number, required: true, min: 0 },
  deposit: { type: Number, required: true, min: 0 },
  availabilityStatus: { 
    type: String, 
    enum: ['Available', 'Booked', 'Maintenance', 'Inactive'], 
    default: 'Available' 
  },
  approvalStatus: { 
    type: String, 
    enum: ['Pending', 'Approved', 'Rejected'], 
    default: 'Pending' 
  },
  specs: {
    mileage: { type: String },
    engineDisplacement: { type: String },
    seatingCapacity: { type: Number }
  }
}, { timestamps: true });

VehicleSchema.index({ availabilityStatus: 1, approvalStatus: 1 });
VehicleSchema.index({ pricePerDay: 1 });
VehicleSchema.index({ type: 1, category: 1 });
export const Vehicle = model('Vehicle', VehicleSchema);
```

### Schema 3: Bookings Collection (`bookings`)
Orchestrates high-integrity booking transitions protecting payment logs, operational scheduling boundaries, and pick-up handshakes.
```typescript
const BookingSchema = new Schema({
  customer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  vehicle: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  totalPrice: { type: Number, required: true },
  securityDeposit: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['Pending', 'Approved', 'Paid', 'Active', 'Completed', 'Cancelled', 'Rejected'], 
    default: 'Pending' 
  },
  paymentDetails: {
    transactionId: { type: String },
    paymentStatus: { type: String, enum: ['Pending', 'Completed', 'Refunded'], default: 'Pending' },
    paymentMethod: { type: String }
  },
  logs: [{
    action: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    performedBy: { type: Schema.Types.ObjectId, ref: 'User' }
  }]
}, { timestamps: true });

BookingSchema.index({ customer: 1 });
BookingSchema.index({ vehicle: 1 });
BookingSchema.index({ startDate: 1, endDate: 1 });
export const Booking = model('Booking', BookingSchema);
```

---

## 3. API Architecture (REST Architecture Specifications)

All payload objects utilize strict HTTP semantics. Response structures remain unified across endpoints.

### Unified API Response Matrix
* **Success Format (2xx)**:
  ```json
  {
    "success": true,
    "message": "Resource queried successfully",
    "data": { ... }
  }
  ```
* **Error Format (4xx/5xx)**:
  ```json
  {
    "success": false,
    "error": {
      "code": "VALIDATION_FAILED",
      "message": "Malformed schema input fields detected",
      "details": [{ "field": "email", "issue": "Invalid email formatting expression" }]
    }
  }
  ```

### API Endpoint Registry

#### Authentication Endpoint Group
* `POST /api/v1/auth/register` - Create multi-role identity profile (validates email & schema parameters).
* `POST /api/v1/auth/login` - Verify password context, returns JWT secure bearer values inside cookies.
* `POST /api/v1/auth/logout` - Clear token payload references.
* `GET /api/v1/auth/me` - Authenticated self token profile query interface.

#### Vehicle Catalog Endpoint Group
* `GET /api/v1/vehicles` - Search query page with combined location, date limits, pricing tiers, and categorization filters components.
* `GET /api/v1/vehicles/:id` - Query a singular vehicle instance detailed configuration.
* `POST /api/v1/vehicles` - **[Role: Owner]** Register and configure asset listings. Utilizes multi-part parsing.
* `PUT /api/v1/vehicles/:id` - **[Role: Owner/Admin]** Modify asset profile specifications.
* `PATCH /api/v1/vehicles/:id/status` - **[Role: Owner/Admin]** Direct lock controller interface (Block for maintenance, unlist).

#### Booking Transaction Endpoint Group
* `POST /api/v1/bookings` - **[Role: Customer]** Initiate booking order reservation checks with date overlap locks.
* `GET /api/v1/bookings/customer` - **[Role: Customer]** User booking schedule tracking query.
* `GET /api/v1/bookings/agency` - **[Role: Owner]** Streamed pending bookings schedules.
* `PATCH /api/v1/bookings/:id/state` - **[Role: Owner/Customer]** Transit booking lifecycle (Approve, Reject, Active, Complete, Cancel).

#### Platform Admin Endpoint Group
* `GET /api/v1/admin/analytics` - Pull consolidated system operations records.
* `GET /api/v1/admin/verification-queue` - List of users & vehicles pending validation review.
* `PATCH /api/v1/admin/verify/:id` - Approve user credentials / authorize asset licensing limits.

---

## 4. Frontend Architecture (React SPA Structure)

RentiGo Client relies on static routing paths supported by highly encapsulated microstate providers. High-density components remain modular.

### Integrated Application Navigation Routing Maps
```text
RootLayout (Header/Footer Frame)
├── Public
│   ├── /                         -> SearchBrowse.tsx (High Density Landing Interface)
│   ├── /vehicles/:id             -> VehicleDetails.tsx
│   ├── /login                    -> Login.tsx
│   └── /register                 -> Register.tsx
│
├── Customer Private (Protected via ProtectedRoute(role: 'Customer'))
│   ├── /profile                  -> CustomerProfile.tsx
│   └── /bookings                 -> BookingHistory.tsx
│
└── DashboardLayout (Sidebar navigation frame)
    ├── Agency Protected (Protected via ProtectedRoute(role: 'Agency'))
    │   ├── /agency/dashboard     -> FleetDashboard.tsx (Aggregated usage)
    │   ├── /agency/vehicles      -> AddEditVehicle.tsx (Listing Manager Grid)
    │   └── /agency/bookings      -> ManageBookings.tsx (Approve/Reject console)
    │
    └── Admin Protected (Protected via ProtectedRoute(role: 'Admin'))
        ├── /admin/dashboard      -> AdminDashboard.tsx (Analytics overview dials)
        ├── /admin/verification   -> VehicleApproval.tsx (KYC verification logs)
        └── /admin/users          -> ManageUsersAgencies.tsx (Permissions matrices)
```

### Global Context Core System Diagram
```text
[AppStateProvider]
   ├── [AuthContext] -> Session tracking user entity details, JWT payload maps, status tags.
   └── [FleetContext] -> Asset search result caches, filter parameters, and map pins.
```

---

## 5. Backend Architecture (Express Execution Lifecycles)

API flow runs as structural step executions designed for predictable scaling:

```text
[Incoming Payload (Request)]
          │
          ▼
[Rate Limiter (express-rate-limit)]
          │
          ▼
[Helmet & CORS Security Headers Policy Validation]
          │
          ▼
[Middlewares Layer: Authentication checking & Role Guard validations]
          │
          ▼
[Parsing Layer: Express JSON body formatting OR Multer multi-part parser]
          │
          ▼
[Validation Layer: Schema check using express-validator] ───(Fail)───► [Return HTTP 400 Json error details]
          │
          ▼
[Controller Boundary logic]
          │
          ▼
[Entity manipulation or Database execution queries (Mongoose)]
          │
          ▼
[Success Response generation] ───(Database/Runtime Error)───► [Central Express Error handler Middleware]
```

### Validation Matrix Pattern via `express-validator`
Integrated declarative verification maps secure DB calls from dirty requests:
```typescript
import { body } from 'express-validator';

export const vehicleValidationRules = [
  body('make').notEmpty().withMessage('Manufacturer reference is required'),
  body('model').notEmpty().withMessage('Vehicle model description is required'),
  body('pricePerDay').isNumeric().withMessage('Numeric pricing field required').custom(v => v >= 0),
  body('type').isIn(['2-wheeler', '4-wheeler']).withMessage('Invalid vehicle taxonomy classification')
];
```

---

## 6. Authentication Flow (JWT & Secure Cookie Architecture)

To maximize protection against Cross-Site Scripting (XSS) and Cross-Site Request Forgery (CSRF), RentiGo uses an enterprise **Hybrid Token Architecture**.

```text
Customer Browser Client                                     RentiGo Web APIs (Backend)
        │                                                               │
        ├──(1) POST /api/v1/auth/login ────────────────────────────────►│ (Verifies credentials)
        │                                                               │
        ◄──(2) HTTP Response Header (Set-Cookie: token=[HttpOnly, ...])─┤ (Generates payload JWT)
        │                                                               │
        │                                                               │
        ├──(3) GET /api/v1/bookings/customer (Attaches Cookie automatically)─►│ (Authenticates JWT token)
        │                                                               │
        ◄──(4) HTTP Response Secure Metadata ───────────────────────────┤ (Returns query success)
```

### Secure Identity Management Parameters
1. **Access Tokens**: Short-lived payload models (30 Minutes). Packed as JWT. Includes user metadata objects and system role strings.
2. **Session Storage Matrix**:
   * **Transmission Medium**: Secured using **HTTPOnly Http Request cookies** flags:
     * `HttpOnly`: Block access by client javascript execution scripts (negating basic XSS exploits).
     * `Secure`: Transmit strictly validation packets via HTTPS secured communication tunnels.
     * `SameSite=Strict`: Restrict transmissions from cross-site origins (canceling CSRF pathways).

---

## 7. Role-Based Access Control (RBAC) Architecture

RentiGo implements deep, system-wide RBAC at both the UI routing level and API controller level to block unauthorized requests.

### Permissions Assignment Grid
| Platform Operation | Guest / Viewer | Customer | Vehicle Owner / Agency | Platform Admin |
| :--- | :---: | :---: | :---: | :---: |
| Search & Browse Vehicles | ✅ | ✅ | ✅ | ✅ |
| Initiate Rental Bookings | ❌ | ✅ | ❌ | ❌ |
| List Vehicles to Fleet | ❌ | ❌ | ✅ | ❌ |
| Manage Listed Fleet Availability | ❌ | ❌ | ✅ | ✅ |
| Approve / Reject Bookings | ❌ | ❌ | ✅ | ❌ |
| System User Configuration control | ❌ | ❌ | ❌ | ✅ |
| Approve New Vehicle Verifications | ❌ | ❌ | ❌ | ✅ |

### Backend API RBAC Middleware Guard Pattern
An chain validation middleware checks user classifications inside request headers:
```typescript
import { Request, Response, NextFunction } from 'express';

export const authorizeRoles = (...allowedRoles: string[]) => {
  return (req: any, res: Response, next: NextFunction) => {
    // req.user has been validated and attached beforehand by authMiddleware
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Access Denied: Insufficient systems authorization limits'
        }
      });
    }
    next();
  };
};
```

---

## 8. Customer Workflow Diagram

```text
Browse & Register           Vehicle Inspection          Reservation & Confirm          Active Operations
      │                             │                             │                             │
 [Browse Landing]             [View vehicle specs]         [Select pick dates]           [Awaiting Agency pickup]
      │                             │                             │                             │
      ▼                             ▼                             ▼                             ▼
 [Register Account] ────────► [Upload Driving KYC] ───────► [Submit Booking Proposal] ──► [Inspect & Drive]
                                                                  │                             │
                                                     [Complete online payment log]              ▼
                                                                                           [Return Vehicle]
```

---

## 9. Rental Agency / Fleet Owner Workflow

```text
Enterprise Listing           Availability Settings          Dispatch Controller          Operational Logging
         │                             │                             │                            │
  [Submit Vehicle KYC]          [Configure Pricing]           [Receive booking alert]      [Review active usage]
         │                             │                             │                            │
         ▼                             ▼                             ▼                            ▼
  [Awaiting Admin Approval] ──► [Configure off-days] ──────► [Verify customer KYC logs]──► [Declare maintenance block]
                                                                     │                            │
                                                           [Approve rental schedule]              ▼
                                                                                           [Inspect vehicle return]
```

---

## 10. Admin Workflow
The Platform Administrator orchestrates security and performance.
1. **User and Operations Audits**: Inspects transaction volumes, tracks disputed bookings, and suspends accounts violating terms.
2. **Asset Authorization Check**: Performs vehicle authentication steps: checks insurance documents, confirms license plates match registrar details, and updates listing approval tags.
3. **Analytics Dashboard Engine**: Tracks system-wide vital signs, including:
   * **Active Utilization Rate**: $\text{Active Bookings} / \text{Total Listings}$
   * **Gross Transaction Volume**: Aggregate booking values and security deposits.
   * **Asset Category Velocity**: Booking frequency comparisons for two-wheelers vs. four-wheelers.

---

## 11. Deployment & Infrastructure Architecture

```text
[Global Edge CDN (Cloudflare DNS)]
               │
               ├────────────────────────────────────────┐
               ▼                                        ▼
[Frontend Static Assets (Vercel CD)]     [Backend Application Server (Railway Engine)]
               │                                        │
           (Dynamic)                                    ├─► [Distributed Logging Queue (Winston/Axiom)]
               │                                        │
               ▼                                        ▼
      [HTTPS API Proxies] ──────────────────────► [Primary Datastore cluster (MongoDB Atlas)]
                                                        │
                                                        ▼
                                             [Image Storage (Cloudinary Storage)]
```

### Deployment Pipeline
* **Frontend hosting platform**: **Vercel** with automatic deployment hooks mapped directly to safe repository divisions.
* **Backend target platform**: **Railway PM2 container clusters** ensuring self-healing deployments and persistent environmental logs.
* **Storage Distribution Layer**: **MongoDB Atlas multi-region cluster replicas** protecting high-integrity transaction collections.
* **Dynamic Static Multi-media files storage API**: **Cloudinary CDN assets** providing automated compression optimizations.

---

## 12. Security & Compliance Plan

RentiGo implements defense-in-depth measures to secure financial and user data:
* **Database Encryption at Rest**: Enabled natively on MongoDB Atlas using AES-256 keys.
* **Strict Transport Security (HSTS)**: Configured in the Express framework via Helmet middleware to enforce secure client connections.
* **OWASP Vulnerability Protections**: 
  - Prevents SQL Injection (via MongoDB query sterilization logic and Schema enforcement).
  - Sanitizes user input against Cross-Site Scripting (XSS).
  - Implements API Request Rate Limiting to mitigate denial-of-service attempts.
* **Customer Data Privacy**: Encrypts personal KYC documentation (such as driver's licenses) during transport and restricts viewer access strictly to authorized administrators.

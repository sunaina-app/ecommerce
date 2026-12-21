# E-Commerce Backend API

A RESTful e-commerce backend application built using **NestJS, TypeScript, MongoDB, and Mongoose**. The application provides APIs for user authentication, user management, product management, shopping cart operations, order management, and role-based access control.

## Features

- **Authentication and Authorization**
  - User authentication using JWT (JSON Web Tokens)
  - Passport.js integration for authentication
  - Protected routes using authentication guards
  - Role-based access control (RBAC)
  - Dynamic roles and permissions

- **User Management**
  - User registration and login
  - User profile management
  - Profile photo upload
  - Role-based access to user information
  - Password hashing using bcrypt

- **Product Management**
  - Create and manage products
  - Product image uploads
  - Product details and pricing
  - Admin-only product creation

- **Shopping Cart**
  - Add products to the cart
  - Manage cart items and quantities
  - Update and remove cart items

- **Order Management**
  - Create and manage orders
  - Store shipping address and order totals
  - Track order status

- **Validation and Error Handling**
  - DTO-based request validation
  - Global validation using `ValidationPipe`
  - Standardized API responses
  - Exception handling

- **API Documentation**
  - Swagger API documentation
  - Bearer token authentication support for protected endpoints

## Tech Stack

| Technology | Purpose |
|---|---|
| NestJS | Backend framework |
| TypeScript | Programming language |
| Node.js | JavaScript runtime |
| MongoDB | NoSQL database |
| Mongoose | MongoDB object modeling |
| Passport.js | Authentication integration |
| JWT | Token-based authentication |
| bcrypt | Password hashing |
| class-validator | Request validation |
| class-transformer | Data transformation |
| Swagger | API documentation |

## Prerequisites

Before running the project, make sure you have installed:

- Node.js
- npm
- MongoDB (local installation or a MongoDB Atlas connection)

## Project Setup

### 1. Clone the Repository

```bash
git clone <your-repository-url>
```

Navigate to the project directory:

```bash
cd ecommerce
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root directory.

Example configuration:

```env
PORT=3000

MONGODB_URI=mongodb://127.0.0.1:27017/ecommerce

JWT_SECRET=your_access_token_secret
JWT_EXPIRES_IN=60m

JWT_REFRESH_SECRET=your_refresh_token_secret
```

**Important:**

- Replace the example secrets with secure values.
- Use the actual environment variable names expected by your application.
- Never commit your real `.env` file or production secrets to GitHub.
- Keep an `.env.example` file containing placeholder values for other developers.

### 4. Run the Application

Development mode:

```bash
npm run start
```

Watch mode:

```bash
npm run start:dev
```

Production mode:

```bash
npm run build
npm run start:prod
```

The application runs on the port configured in your environment variables. If the port is `3000`, the base URL is:

```text
http://localhost:3000
```

## API Documentation

The application uses Swagger to document API endpoints.

If Swagger is configured at `/api`, open:

```text
http://localhost:3000/api
```

Use the **Authorize** option in Swagger to provide a JWT bearer token when testing protected endpoints.

> Note: Update the URL if your Swagger path or global API prefix is configured differently.

## API Modules

The backend is organized into modules to separate application responsibilities.

| Module | Responsibility |
|---|---|
| Auth | Authentication and JWT token handling |
| Users | User registration and profile management |
| Roles | Role management |
| Permissions | Permission management |
| Products | Product management and image uploads |
| Cart | Shopping cart operations |
| Orders | Order management |

The exact modules and endpoints depend on the current project implementation.

## Authentication

Protected endpoints use JWT-based authentication.

Include the access token in the request header:

```http
Authorization: Bearer <your-access-token>
```

Authentication guards verify the token, while role and permission guards restrict access according to the user's assigned role and permissions.

## File Uploads

The application supports image uploads for user profiles and products.

Uploaded files may be served from the configured uploads directory. Check the application's static file configuration for the correct public URL.

Do not expose sensitive files or allow unrestricted file uploads in production.

## Validation and API Responses

The application uses Data Transfer Objects (DTOs) to validate incoming requests.

Validation can be configured to reject unknown properties and transform incoming values.

API responses may follow a standardized structure, such as:

```json
{
  "success": true,
  "message": "Request successful",
  "data": {}
}
```

The exact response structure depends on the endpoint and configured interceptors.

## Running Tests

Run unit tests:

```bash
npm run test
```

Run end-to-end tests:

```bash
npm run test:e2e
```

Generate test coverage:

```bash
npm run test:cov
```

## Build

Compile the application:

```bash
npm run build
```

The compiled output is generated according to the project's TypeScript configuration.

## Security Notes

- Keep database credentials and JWT secrets in environment variables.
- Hash passwords before saving them to the database.
- Validate incoming request data.
- Protect private endpoints using authentication and authorization guards.
- Restrict file upload types and sizes.
- Configure CORS appropriately for the frontend application.
- Use HTTPS in production.
- Avoid committing `.env` files, uploaded private files, or other sensitive information.

## License

This project is intended for learning and development purposes. Add the appropriate license information if the project is distributed publicly.
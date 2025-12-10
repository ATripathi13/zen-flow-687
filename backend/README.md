# Express Backend Service

A production-ready Node.js Express backend service with MongoDB integration.

## Features

- **Express.js** - Fast, unopinionated web framework
- **MongoDB** with **Mongoose** - Database and ODM
- **Security** - Helmet for security headers
- **CORS** - Cross-origin resource sharing
- **Logging** - Morgan HTTP request logger
- **Error Handling** - Comprehensive error handling middleware
- **Health Check** - Built-in health check endpoint
- **Environment Configuration** - dotenv for environment variables

## Quick Start

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd express-backend-service
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` file with your configuration:
   ```env
   NODE_ENV=development
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/express-backend
   ```

4. **Start the server**
   ```bash
   # Development mode (with nodemon)
   npm run dev
   
   # Production mode
   npm start
   ```

## Project Structure

```
src/
├── web.js              # Main application file
├── routes/             # Route definitions
├── controllers/        # Business logic
└── models/             # Database models
```

## API Endpoints

### Health Check
- **GET** `/health` - Check server status

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `3000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/express-backend` |

## Scripts

- `npm start` - Start the production server
- `npm run dev` - Start the development server with nodemon
- `npm test` - Run tests (placeholder)

## Error Handling

The application includes comprehensive error handling for:
- Validation errors
- Database cast errors
- Duplicate key errors
- 404 Not Found
- General server errors

## Security

- **Helmet** - Sets various HTTP headers
- **CORS** - Configurable cross-origin resource sharing
- **Input Validation** - JSON body parsing with size limits

## Development

To add new functionality:

1. **Models** - Add Mongoose models in `src/models/`
2. **Controllers** - Add business logic in `src/controllers/`
3. **Routes** - Add route definitions in `src/routes/`
4. **Register Routes** - Import and use routes in `src/web.js`

## License

ISC License

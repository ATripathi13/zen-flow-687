# YogaVrita API Documentation

## Overview

Welcome to the YogaVrita API. This API provides endpoints for a comprehensive yoga application that offers class scheduling, user profile management, and streak tracking. The API is designed to support a tranquil and serene user experience that aligns with the YogaVrita brand.

## Authentication

YogaVrita uses token-based authentication to secure API endpoints. To access protected endpoints, you must include a valid authentication token in your request headers.

```
Authorization: Bearer YOUR_TOKEN_HERE
```

## Data Models

### UserProfile

The UserProfile model stores information about registered users.

| Field | Type | Description |
|-------|------|-------------|
| name | String | User's full name |
| email | String | User's email address (used for login) |
| password | String | User's hashed password |
| streaks | Number | Count of consecutive days the user has participated in classes |
| joinedClasses | Array | List of classes the user has joined |

**Relationships:**
- Has many `Class` instances (classes that the user has joined)

### Class

The Class model represents yoga classes available in the schedule.

| Field | Type | Description |
|-------|------|-------------|
| title | String | Name of the yoga class |
| day | String | Day of the week when the class is held |
| sequence | Array | Ordered list of poses/asanas included in the class |
| instructor | String | Name of the class instructor |
| duration | Number | Length of the class in minutes |

**Relationships:**
- Belongs to `UserProfile` (the instructor of the class)

## API Endpoints

### User Management

#### GET /api/users

Fetches all user profiles from the database.

**Response Example:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "60d21b4667d0d8992e610c85",
      "name": "Jane Doe",
      "email": "jane.doe@example.com",
      "streaks": 15,
      "joinedClasses": ["60d21b4667d0d8992e610c90", "60d21b4667d0d8992e610c91"]
    },
    {
      "_id": "60d21b4667d0d8992e610c86",
      "name": "John Smith",
      "email": "john.smith@example.com",
      "streaks": 7,
      "joinedClasses": ["60d21b4667d0d8992e610c92"]
    }
  ]
}
```

#### POST /api/users

Creates a new user profile in the database.

**Request Body:**
```json
{
  "name": "Sara Johnson",
  "email": "sara.johnson@example.com",
  "password": "securePassword123"
}
```

**Response Example:**
```json
{
  "success": true,
  "data": {
    "_id": "60d21b4667d0d8992e610c87",
    "name": "Sara Johnson",
    "email": "sara.johnson@example.com",
    "streaks": 0,
    "joinedClasses": []
  }
}
```

### Class Management

#### GET /api/classes

Retrieves a list of scheduled yoga classes.

**Response Example:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "60d21b4667d0d8992e610c90",
      "title": "Morning Flow",
      "day": "Monday",
      "sequence": ["Mountain Pose", "Downward Dog", "Warrior I", "Triangle Pose"],
      "instructor": "Jane Doe",
      "duration": 60
    },
    {
      "_id": "60d21b4667d0d8992e610c91",
      "title": "Gentle Yoga",
      "day": "Wednesday",
      "sequence": ["Child's Pose", "Cat-Cow Stretch", "Seated Forward Bend"],
      "instructor": "John Smith",
      "duration": 45
    }
  ]
}
```

#### POST /api/classes

Adds a new yoga class to the schedule.

**Request Body:**
```json
{
  "title": "Evening Relaxation",
  "day": "Friday",
  "sequence": ["Corpse Pose", "Legs Up the Wall", "Reclined Butterfly"],
  "instructor": "Sara Johnson",
  "duration": 30
}
```

**Response Example:**
```json
{
  "success": true,
  "data": {
    "_id": "60d21b4667d0d8992e610c93",
    "title": "Evening Relaxation",
    "day": "Friday",
    "sequence": ["Corpse Pose", "Legs Up the Wall", "Reclined Butterfly"],
    "instructor": "Sara Johnson",
    "duration": 30
  }
}
```

### Session Management

#### POST /api/session/start

Initiates a yoga class session.

**Request Body:**
```json
{
  "classId": "60d21b4667d0d8992e610c90",
  "userId": "60d21b4667d0d8992e610c85"
}
```

**Response Example:**
```json
{
  "success": true,
  "data": {
    "sessionId": "60d21b4667d0d8992e610d01",
    "classDetails": {
      "_id": "60d21b4667d0d8992e610c90",
      "title": "Morning Flow",
      "sequence": ["Mountain Pose", "Downward Dog", "Warrior I", "Triangle Pose"],
      "instructor": "Jane Doe",
      "duration": 60
    },
    "startTime": "2023-11-01T08:00:00.000Z",
    "status": "active"
  }
}
```

---

This documentation provides a comprehensive guide to the YogaVrita API. For any questions or support, please contact our development team.
# BODIMAK Backend (NestJS + Prisma + PostgreSQL + WebSockets)

Production-ready backend API service for **BODIMAK** ("බෝඩිමක්") — Sri Lanka's student boarding places and homemade catering services finder.

---

## 🏗️ Architecture & Features

This backend is mapped directly from the BODIMAK Flutter mobile UI and Figma designs:

1. **Authentication & User Management**:
   - Register with Email & Password + Role (`STUDENT`, `LANDLORD`, `FOOD_PROVIDER`).
   - 4-digit OTP verification (matches Flutter's `OtpVerificationController`).
   - Resend OTP & Password Reset with OTP.
   - JWT authentication (`accessToken` + `refreshToken`).
   - Profile retrieval and update (`/users/me`).

2. **Properties (Boarding Accommodations)**:
   - Full compatibility with Flutter's `BoardingPlaceModel` and `BodimDetailModel`.
   - Filters by district (Colombo, Gampaha, etc.), area/landmark ("Near SLIIT", "Malabe"), tags ("Boys Only", "Girls Only", "AC", "Wi-Fi"), price, and property type.
   - Publishing flow matching `AddPropertyDetailsPage` (capacity, room counts, landmarks, tags, rules, upfront deposit).
   - Saved favorites toggling.

3. **Meal & Catering Services**:
   - Matches `AddMealCateringPage` and `MealServiceModel`.
   - Menus (Breakfast, Lunch, Dinner), dish pricing (Chicken, Egg, Veg, Fish), delivery options ("Delivery to Room" or "Pick-up Only"), and serviceable areas.

4. **Reviews & Ratings**:
   - Matches `StudentReviewModel` (rating, comments, and real room photo gallery).
   - Automatically recalculates aggregate rating and review counts on each property.

5. **Messages & Real-time Chat**:
   - Matches `ConversationModel` (categories: `boarding`, `foodService`).
   - **REST API** for listing conversations, fetching message history, and sending messages.
   - **Socket.IO WebSocket Gateway** (`/chat`) for real-time instant messaging (`joinConversation`, `sendMessage`, `newMessage`, `typing`).

6. **File Uploads**:
   - Multipart file upload supporting single images (avatars) and batch uploads (up to 5 property photos / menu flyers).
   - Static asset serving via `/uploads/...`.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js**: v18+ (Node v20+ recommended)
- **PostgreSQL**: Local PostgreSQL instance OR Docker Desktop

### 2. Install Dependencies
```bash
cd backend
npm install
# or
pnpm install
```

### 3. Start Database (Using Docker)
If you have Docker running:
```bash
npm run docker:up
```
*(Or use your existing local PostgreSQL instance by configuring `.env`)*

### 4. Database Setup & Seeding
Generate Prisma Client and apply migrations:
```bash
npm run prisma:generate
npx prisma db push
```

Seed the database with the exact mock data from your Flutter app:
```bash
npm run prisma:seed
```
*This populates test users (Kavindu Perera, Mrs. Perera, Mr. Fernando, Aunty Sunitha), listings (`Sapna Bodima`, `Emerald Heights`, `Royal View Villa`), catering menus, reviews, and conversations.*

### 5. Run the Server
```bash
# Development mode with hot-reload
npm run start:dev

# Production build
npm run build
npm run start:prod
```

The server will start at:
- **API Base URL**: `http://localhost:3000/api/v1`
- **Interactive Swagger Docs**: `http://localhost:3000/api/docs`
- **Prisma Studio (GUI Database Viewer)**: `npm run prisma:studio` -> `http://localhost:5555`

---

## 📡 API Endpoints Overview

### Authentication (`/api/v1/auth`)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/register` | Register new user (returns 4-digit OTP) |
| `POST` | `/auth/verify-otp` | Verify OTP code & activate account |
| `POST` | `/auth/resend-otp` | Resend 4-digit OTP |
| `POST` | `/auth/login` | Sign in with email and password |
| `POST` | `/auth/forgot-password`| Request password reset OTP |
| `POST` | `/auth/reset-password` | Reset password using OTP |

### Users & Profile (`/api/v1/users`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/users/me` | Get logged-in user profile |
| `PATCH`| `/users/me` | Update name, phone, whatsapp, avatar |

### Properties / Boarding Places (`/api/v1/properties`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/properties` | List properties with query filters (`search`, `district`, `location`, `tag`, `maxPrice`, `propertyType`, `page`, `limit`) |
| `GET` | `/properties/:id` | Full details matching `BodimDetailModel` (landlord, meal service, reviews, coordinates) |
| `POST`| `/properties` | Publish new property (Auth required) |
| `PATCH`| `/properties/:id`| Update property listing |
| `DELETE`| `/properties/:id`| Delete property listing |
| `GET` | `/properties/my/listings` | Get user's published listings |
| `POST`| `/properties/:id/favorite`| Toggle favorite on/off |
| `GET` | `/properties/user/favorites` | Get saved favorite properties |

### Meal & Catering Services (`/api/v1/meal-services`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/meal-services` | List catering services (filters: `search`, `area`, `deliveryOption`) |
| `GET` | `/meal-services/:id` | Get catering service details |
| `POST`| `/meal-services` | Publish catering service (Auth required) |
| `PATCH`| `/meal-services/:id`| Update catering service |
| `DELETE`| `/meal-services/:id`| Delete catering service |
| `GET` | `/meal-services/my/listings` | Get user's catering listings |

### Student Reviews (`/api/v1/reviews`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/reviews/property/:propertyId` | Get all reviews for a property |
| `POST`| `/reviews` | Submit a review with rating and real photos |

### Messages & Conversations (`/api/v1/conversations`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/conversations` | List user's conversations (`filter=boarding` or `foodService`) |
| `GET` | `/conversations/:id/messages` | Get message history and mark as read |
| `POST`| `/conversations` | Start a chat with a landlord or food provider |
| `POST`| `/conversations/messages` | Send a message via REST |

### Uploads (`/api/v1/uploads`)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/uploads/image` | Upload single photo (avatar or cover photo) |
| `POST` | `/uploads/images` | Upload up to 5 photos (property gallery or flyers) |

---

## 💬 WebSocket Real-Time Chat

- **Gateway URL**: `ws://localhost:3000/chat`
- **Authentication**: Pass bearer token in handshake auth:
  ```json
  {
    "auth": {
      "token": "<YOUR_JWT_ACCESS_TOKEN>"
    }
  }
  ```
- **Events**:
  - `joinConversation`: `{ "conversationId": "conv_1" }`
  - `leaveConversation`: `{ "conversationId": "conv_1" }`
  - `sendMessage`: `{ "conversationId": "conv_1", "text": "Hello!" }`
  - `newMessage` (Server broadcast): Returns sent message payload
  - `typing`: `{ "conversationId": "conv_1", "isTyping": true }`

---

## 📱 Connecting from Flutter App

When connecting your Flutter app:
- **Physical Device**: Use your machine's local IP address (e.g. `http://192.168.1.100:3000/api/v1`)
- **Android Emulator**: Use `http://10.0.2.2:3000/api/v1`
- **iOS Simulator / Web / Desktop**: Use `http://localhost:3000/api/v1`

Sample test credentials:
- **Student**: `kavindu.p@gmail.com` / `Password123!` (OTP default: `1234`)
- **Landlord**: `landlord.perera@gmail.com` / `Password123!`
- **Meal Caterer**: `sunitha.catering@gmail.com` / `Password123!`


# PrepWise – Aptitude & Interview Preparation Platform

PrepWise is a full-stack aptitude and interview preparation platform built with Next.js, MongoDB, and Redis. It helps users practice topic-wise questions, take timed mock tests, track their performance, and review detailed results.

## Features

### User Authentication
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- HTTP-only authentication cookies.

### Practice Module
- Browse aptitude and programming categories.
- Explore topics within categories.
- Practice multiple-choice questions.
- View answers and explanations.
- Navigate between questions.

### Mock Tests
- Multiple mock tests across different categories.
- Timed test sessions.
- Countdown timer with automatic submission.
- Manual test submission.
- Question navigation and answer tracking.
- Session-based answer persistence.

### Dashboard
- View test statistics.
- Track completed attempts.
- Review previous test results.
- Monitor performance.

### Bookmarks
- Bookmark questions for later revision.
- View and manage saved questions.

### Performance and Optimization
- Redis caching for frequently accessed data.
- MongoDB connection reuse.
- API-level cache invalidation.
- Responsive user interface.
- Smooth scrolling with Lenis.
- Motion-based animations.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Full-stack React framework |
| React 19 | User interface |
| TypeScript | Type safety |
| Tailwind CSS 4 | Styling |
| MongoDB | Database |
| Mongoose | ODM and schema management |
| Redis (Upstash) | Caching |
| ioredis | Redis client |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Zod | Data validation |
| Lucide React | Icons |
| Motion | Animations |
| Lenis | Smooth scrolling |

## Project Structure

```text
prepwise/
├── .env.example
├── scripts/
│   └── seed.ts
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   ├── bookmarks/
│   │   │   ├── categories/
│   │   │   ├── dashboard/
│   │   │   ├── questions/
│   │   │   ├── tests/
│   │   │   └── topics/
│   │   ├── categories/
│   │   ├── dashboard/
│   │   ├── login/
│   │   ├── register/
│   │   ├── test-results/
│   │   ├── tests/
│   │   └── topics/
│   ├── components/
│   │   ├── home/
│   │   └── practice/
│   ├── lib/
│   │   ├── auth.ts
│   │   ├── cache.ts
│   │   ├── mongodb.ts
│   │   ├── redis.ts
│   │   └── requireAuth.ts
│   └── models/
│       ├── Bookmark.ts
│       ├── Category.ts
│       ├── Question.ts
│       ├── Test.ts
│       ├── TestAttempt.ts
│       ├── TestSession.ts
│       ├── Topic.ts
│       └── User.ts
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js 20 or later
- npm
- MongoDB Atlas account or a MongoDB instance
- Upstash Redis account or a compatible Redis instance

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd prepwise
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root.

Use `.env.example` as a reference.

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000

MONGODB_URI=your_mongodb_connection_string

REDIS_URL=your_redis_connection_string

JWT_SECRET=your_secure_jwt_secret

JWT_EXPIRES_IN=7d
```

Replace the placeholder values with your actual credentials.

**Important:** Never commit `.env.local` or expose database credentials and JWT secrets publicly.

### 4. Database Seeding

Populate MongoDB with initial categories, topics, questions, and mock tests:

```bash
npm run seed
```

The seeder uses upsert operations so that existing records can be updated without repeatedly creating duplicate seed records.

### 5. Run the Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run seed` | Seed the database |

## API Documentation

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in |
| POST | `/api/auth/logout` | Log out |
| GET | `/api/auth/me` | Get authenticated user |

### Categories and Practice

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/categories` | Get categories |
| GET | `/api/topics?category=slug` | Get topics |
| GET | `/api/questions?topic=slug` | Get practice questions |
| POST | `/api/questions/[id]/answer` | Submit an answer |

### Mock Tests

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tests` | Get available tests |
| GET | `/api/tests/[slug]` | Get test details |
| POST | `/api/tests/[slug]/start` | Start a test session |
| POST | `/api/tests/[slug]/submit` | Submit a test |
| GET | `/api/tests/sessions/[id]` | Get test session |
| PATCH | `/api/tests/sessions/[id]/answers` | Save a test answer |
| GET | `/api/tests/attempts` | Get test history |
| GET | `/api/tests/attempts/[id]` | Get attempt details |

### Dashboard and Bookmarks

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard` | Get dashboard statistics |
| GET | `/api/bookmarks` | Get bookmarks |
| POST | `/api/bookmarks` | Add a bookmark |
| DELETE | `/api/bookmarks` | Remove a bookmark |

### Health Check

```text
GET /api/health
```

Checks application, MongoDB, and Redis connectivity.

## Database Models

The application uses Mongoose models to organize and manage data:

- **User:** Stores user accounts and authentication details.
- **Category:** Stores practice categories.
- **Topic:** Stores topics associated with categories.
- **Question:** Stores MCQs, options, answers, and explanations.
- **Test:** Stores mock test configuration and question references.
- **TestSession:** Tracks active test sessions, expiry, and saved answers.
- **TestAttempt:** Stores submitted test results and performance.
- **Bookmark:** Stores users' bookmarked questions.

## Caching Strategy

Redis is used to improve API performance by caching frequently requested data.

- Frequently accessed categories, topics, questions, and test data can be cached.
- Cache entries use configurable expiration times.
- Relevant cache entries are invalidated when underlying data changes.
- MongoDB remains the primary data source.

## Authentication and Security

- Passwords are hashed using bcryptjs.
- JWT tokens are used for authentication.
- Authentication cookies are HTTP-only.
- Protected API endpoints verify the authenticated user.
- Test sessions are associated with users and validated before submission.
- Server-side validation is used for important operations.

## Production Build

To create and run a production build:

```bash
npm run build
npm run start
```

## Future Improvements

- Advanced performance analytics.
- More practice questions and mock tests.
- Leaderboards and progress comparisons.
- Additional question categories.
- Personalized learning recommendations.

## Author

**Komal Harbola**

- GitHub: https://github.com/komalharbola
- LinkedIn: https://linkedin.com/in/komalharbola

---

Built as a full-stack learning and assessment platform using Next.js, MongoDB, and Redis.
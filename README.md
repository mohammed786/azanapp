# Azaan Management System

A complete, production-ready web application for managing Azaan assignments in a mosque/jamaat. Built with Next.js 15, TypeScript, Tailwind CSS, and Prisma.

## Features

### User Portal
- **Authentication**: Login with Jamaat ID and password
- **Dashboard**: View application status and upcoming assignments
- **Apply for Azaan**: Record audio and submit applications with preferred prayer slot
- **My Applications**: Track application status (pending, approved, rejected)
- **My Assignments**: View scheduled Azaan assignments with 3-hour reminders
- **Notifications**: In-app notifications for approvals, rejections, and assignments
- **Mobile-Friendly**: Fully responsive PWA-ready design

### Admin Portal
- **Application Review**: Listen to audio samples and approve/reject applications
- **Calendar Management**: Monthly calendar view with assignment management
- **One-Click Assignment**: Assign approved users to specific dates and slots
- **Automatic Reminders**: 3-hour pre-Azaan notifications via cron job
- **Dashboard**: Overview of pending applications and assignments

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **Database**: Prisma ORM + SQLite
- **Audio**: MediaRecorder API for in-browser recording
- **Forms**: React Hook Form + Zod validation
- **Notifications**: react-hot-toast + Web Push API
- **Scheduling**: node-cron for reminder jobs
- **Icons**: lucide-react
- **Auth**: JWT-based authentication with bcryptjs

## Project Structure

```
azaan-system/
├── app/
│   ├── (user)/                 # User portal routes
│   │   ├── login/
│   │   ├── dashboard/
│   │   ├── apply/
│   │   ├── applications/
│   │   ├── assignments/
│   │   └── notifications/
│   ├── admin/                  # Admin portal routes
│   │   ├── login/
│   │   ├── dashboard/
│   │   ├── applications/
│   │   └── calendar/
│   ├── api/                    # API routes
│   │   ├── auth/
│   │   ├── applications/
│   │   ├── assignments/
│   │   ├── admin/
│   │   ├── notifications/
│   │   └── cron/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/                     # shadcn/ui components
│   ├── audio-recorder.tsx
│   └── admin-calendar.tsx
├── lib/
│   ├── auth.ts                 # JWT authentication
│   ├── db.ts                   # Prisma client
│   ├── validation.ts           # Zod schemas
│   ├── utils.ts                # Utility functions
│   └── cron.ts                 # Reminder cron job
├── prisma/
│   ├── schema.prisma           # Database schema
│   └── seed.js                 # Database seeding
├── public/
│   └── uploads/azan/           # Audio file storage
├── .env.local                  # Environment variables
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js 18+ and npm/yarn
- SQLite (included with Prisma)

### Installation

1. **Clone and install dependencies**
   ```bash
   npm install
   ```

2. **Setup environment variables**
   ```bash
   # .env.local is already created with defaults
   # Update if needed:
   DATABASE_URL="file:./prisma/dev.db"
   NEXTAUTH_SECRET="your-secret-key-change-in-production"
   NEXTAUTH_URL="http://localhost:3000"
   CRON_SECRET="your-cron-secret"
   ```

3. **Setup database**
   ```bash
   # Run migrations
   npm run prisma:migrate

   # Seed with sample data
   npm run prisma:seed
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Demo Credentials

### User Portal
- **Jamaat ID**: JAM001
- **Password**: user123

### Admin Portal
- **Jamaat ID**: ADMIN001
- **Password**: admin123

## Usage

### For Users

1. **Login**: Use your Jamaat ID and password
2. **Apply**: Go to "Apply for Azaan" and record your audio sample
3. **Track**: Monitor your application status in "My Applications"
4. **Assignments**: View your scheduled Azaan slots in "My Assignments"
5. **Notifications**: Receive instant notifications for approvals and reminders

### For Admins

1. **Login**: Use admin credentials
2. **Review**: Go to "Applications" to review pending submissions
3. **Approve/Reject**: Listen to audio and approve or reject with feedback
4. **Assign**: Use the "Calendar" to assign approved users to specific dates
5. **Monitor**: Dashboard shows overview of all applications and assignments

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Applications
- `POST /api/applications/submit` - Submit new application
- `GET /api/applications/list` - Get user's applications

### Assignments
- `GET /api/assignments/list` - Get user's assignments

### Admin
- `GET /api/admin/applications/pending` - Get pending applications
- `POST /api/admin/applications/approve` - Approve application
- `POST /api/admin/applications/reject` - Reject application
- `POST /api/admin/assignments/create` - Create assignment
- `GET /api/admin/calendar` - Get calendar data

### Notifications
- `GET /api/notifications/list` - Get user notifications

### Cron
- `GET /api/cron/reminders` - Trigger reminder job (requires CRON_SECRET)

## Database Schema

### User
- `id`: Unique identifier
- `jamaatId`: Unique Jamaat ID
- `name`: User's full name
- `email`: Email address
- `passwordHash`: Hashed password
- `isAdmin`: Admin flag

### AzaanApplication
- `id`: Unique identifier
- `userId`: Reference to User
- `preferredSlot`: Prayer slot (Fajr, Zuhr, Maghrib)
- `audioUrl`: Path to audio file
- `status`: pending, approved, rejected
- `rejectionReason`: Reason for rejection

### AzaanAssignment
- `id`: Unique identifier
- `userId`: Reference to User
- `applicationId`: Reference to Application
- `slot`: Prayer slot
- `azaanDateTime`: UTC datetime of Azaan
- `reminderSent`: Whether 3-hour reminder was sent

### Notification
- `id`: Unique identifier
- `userId`: Reference to User
- `type`: approval, rejection, assignment, reminder
- `title`: Notification title
- `message`: Notification message
- `read`: Read status

## Features to Extend

### Add Asr and Isha Prayer Times
1. Update `lib/utils.ts` - Add times to `getSlotTime()` function
2. Update `prisma/schema.prisma` - Enum values (if using enum)
3. Update UI components - Add options to select dropdowns
4. Update `prisma/seed.js` - Add sample data for new slots

### Add Email Notifications
1. Install email library: `npm install nodemailer`
2. Create `lib/email.ts` with email sending logic
3. Update API routes to send emails on approval/rejection/assignment

### Add SMS Reminders
1. Integrate Twilio or similar SMS service
2. Update cron job to send SMS reminders
3. Add phone number field to User model

### Add Multiple Admins
1. Create Admin model with separate credentials
2. Update authentication to support admin roles
3. Add admin management page

## Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Connect repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Manual Server
1. Install Node.js on server
2. Clone repository
3. Install dependencies: `npm install`
4. Build: `npm run build`
5. Start: `npm start`

## Troubleshooting

### Database Issues
```bash
# Reset database
rm prisma/dev.db
npm run prisma:migrate
npm run prisma:seed
```

### Audio Upload Issues
- Ensure `/public/uploads/azan/` directory exists
- Check file permissions
- Verify file size limits (max 10MB)

### Authentication Issues
- Clear browser cookies
- Check JWT secret in `.env.local`
- Verify token expiration (7 days)

## Security Considerations

- Passwords are hashed with bcryptjs
- JWT tokens expire after 7 days
- Audio files are stored in public directory (consider cloud storage for production)
- Admin routes require authentication and admin flag
- CORS and CSRF protection should be added for production
- Use HTTPS in production
- Rotate NEXTAUTH_SECRET regularly

## Performance Optimization

- Database queries are indexed on userId and azaanDateTime
- Notifications are paginated (50 per request)
- Audio files should be served from CDN in production
- Consider caching calendar data
- Implement pagination for large datasets

## License

MIT

## Support

For issues or questions, please create an issue in the repository.

## Changelog

### v1.0.0 (Initial Release)
- User portal with application submission
- Admin portal with application review
- Calendar-based assignment management
- 3-hour reminder notifications
- Audio recording and playback
- Mobile-responsive design
- JWT authentication
- SQLite database with Prisma ORM

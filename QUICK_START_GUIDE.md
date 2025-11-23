# 🚀 Quick Start Guide - Phase 2 MVP

## Prerequisites
- Node.js 16+ and npm
- Python 3.9+
- MongoDB running locally or connection string
- OpenAI API key
- Gmail account (for email service)
- Cloudinary account (for image uploads)

---

## 1. Environment Setup

### Backend (.env)
Create `mindease-backend/.env`:
```env
MONGODB_URI=mongodb://localhost:27017/mindease
JWT_SECRET=your_super_secret_jwt_key_change_this
PORT=5000

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email
EMAIL_SERVICE=gmail
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_gmail_app_password

# Web Push
VAPID_PUBLIC_KEY=generate_with_command_below
VAPID_PRIVATE_KEY=generate_with_command_below

APP_URL=http://localhost:3000
```

### Frontend (.env)
Create `mindease-frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_AI_URL=http://localhost:8000
REACT_APP_VAPID_PUBLIC_KEY=same_as_backend_public_key
```

### AI Service (.env)
Create `mindease-ai/.env`:
```env
OPENAI_API_KEY=sk-your-openai-api-key
```

---

## 2. Generate VAPID Keys for Push Notifications

```bash
npx web-push generate-vapid-keys
```

Copy the output:
- **Public Key** → Backend `.env` (VAPID_PUBLIC_KEY) + Frontend `.env` (REACT_APP_VAPID_PUBLIC_KEY)
- **Private Key** → Backend `.env` (VAPID_PRIVATE_KEY)

---

## 3. Get Gmail App Password

1. Go to Google Account → Security
2. Enable 2-Factor Authentication
3. Go to App Passwords
4. Select "Mail" and "Windows Computer"
5. Copy the 16-character password
6. Use in `EMAIL_PASSWORD` in backend `.env`

---

## 4. Get Cloudinary Credentials

1. Sign up at https://cloudinary.com
2. Go to Dashboard
3. Copy:
   - Cloud Name
   - API Key
   - API Secret
4. Add to backend `.env`

---

## 5. Install Dependencies

### Backend
```bash
cd mindease-backend
npm install
npm install web-push nodemailer handlebars node-schedule cloudinary multer multer-storage-cloudinary
```

### Frontend
```bash
cd mindease-frontend
npm install
```

### AI Service
```bash
cd mindease-ai
pip install -r requirements.txt
```

---

## 6. Start Services

### Terminal 1 - MongoDB (if local)
```bash
mongod
```

### Terminal 2 - Backend
```bash
cd mindease-backend
npm run dev
```
Output:
```
🔔 Initializing notification scheduler...
📧 Initializing email service...
✅ Connected to MongoDB
✅ Server running on port 5000
```

### Terminal 3 - AI Service
```bash
cd mindease-ai
uvicorn main:app --reload
```
Output:
```
INFO: Uvicorn running on http://127.0.0.1:8000
INFO: Application startup complete.
```

### Terminal 4 - Frontend
```bash
cd mindease-frontend
npm start
```
Output:
```
webpack compiled successfully
```

---

## 7. Access Application

Open browser: http://localhost:3000

---

## 8. Test Features

### A. Register & Login
1. Go to `/register`
2. Create account
3. Check email for welcome message
4. Login at `/login`

### B. Enable Notifications
1. Go to `/settings/notifications`
2. Click "Enable Notifications"
3. Grant browser permission
4. Click "Send Test"
5. See desktop notification

### C. Upload Avatar
1. Go to `/profile`
2. Click camera icon on avatar
3. Select image (max 5MB)
4. See uploaded avatar

### D. Earn Badges
1. Go to `/journal`
2. Create first entry → Earn "First Entry" badge
3. Go to `/forum`
4. Create post → Earn "Community Voice" badge
5. Go to `/profile` → See badges

### E. Test AI Chat
1. Go to `/ai-chat`
2. Send message: "I'm feeling anxious"
3. See AI response with resources
4. Check conversation history

### F. Book Appointment
1. Go to `/counseling`
2. Browse counselors
3. Click "Book Appointment"
4. Select date and time
5. Submit booking
6. Check `/appointments`

### G. Use Breathing Exercise
1. Go to `/wellness/breathing`
2. Select technique (4-7-8)
3. Click "Start Exercise"
4. Follow animated breathing circle
5. Complete session

---

## 9. Admin Access

### Set Admin Role
MongoDB:
```javascript
db.users.updateOne(
  { email: "your_email@example.com" },
  { $set: { role: "admin" } }
)
```

Access admin dashboard: `/admin`

---

## 10. Check Scheduled Jobs

Backend console will show:
```
⏰ Checking for upcoming appointments...
🌅 Sending daily wellness reminders...
📊 Sending weekly digests...
🧹 Cleaning up inactive subscriptions...
```

---

## 11. Troubleshooting

### Service Worker Not Registering
- Check browser console for errors
- Ensure running on http://localhost (not 127.0.0.1)
- Clear browser cache and reload

### Notifications Not Working
- Check VAPID keys match in frontend and backend
- Verify notification permission granted
- Check browser supports notifications (Chrome, Firefox, Edge)
- HTTPS required in production (localhost OK for dev)

### Email Not Sending
- Verify Gmail App Password (not regular password)
- Check 2FA enabled on Google account
- Look for errors in backend console
- Test SMTP connection

### Image Upload Failing
- Verify Cloudinary credentials
- Check file size < 5MB
- Ensure file type is image (jpg, png, gif, webp)
- Check backend logs for Cloudinary errors

### Database Connection Error
- Ensure MongoDB is running
- Check connection string in `.env`
- Verify database name is correct

---

## 12. File Structure Reference

```
mindease/
├── mindease-backend/
│   ├── models/
│   │   ├── User.js (updated)
│   │   ├── JournalEntry.js
│   │   └── NotificationSubscription.js
│   ├── routes/
│   │   ├── journal.js
│   │   ├── admin.js
│   │   ├── notifications.js
│   │   └── profile.js
│   ├── services/
│   │   ├── emailService.js
│   │   └── notificationScheduler.js
│   ├── templates/
│   │   └── email/
│   │       ├── appointment-reminder.hbs
│   │       ├── daily-tips.hbs
│   │       ├── weekly-digest.hbs
│   │       ├── welcome.hbs
│   │       └── password-reset.hbs
│   └── middleware/
│       └── adminAuth.js
├── mindease-frontend/
│   ├── public/
│   │   └── service-worker.js
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Chat/
│   │   │   │   └── EnhancedAIChat.jsx
│   │   │   ├── Counseling/
│   │   │   │   ├── CounselorList.jsx
│   │   │   │   └── BookingForm.jsx
│   │   │   ├── Forum/
│   │   │   │   ├── ForumHome.jsx
│   │   │   │   ├── PostDetail.jsx
│   │   │   │   └── CreatePost.jsx
│   │   │   ├── Appointments/
│   │   │   │   └── MyAppointments.jsx
│   │   │   ├── Wellness/
│   │   │   │   └── BreathingExercise.jsx
│   │   │   ├── Journal/
│   │   │   │   └── JournalEntry.jsx
│   │   │   ├── Admin/
│   │   │   │   └── AdminDashboard.jsx
│   │   │   └── Profile/
│   │   │       └── UserProfile.jsx
│   │   ├── components/
│   │   │   └── NotificationManager.jsx
│   │   ├── utils/
│   │   │   └── notificationService.js
│   │   └── App.jsx (updated)
└── mindease-ai/
    └── app/services/
        └── langchain_service.py
```

---

## 13. Common Commands

### Generate New VAPID Keys
```bash
npx web-push generate-vapid-keys
```

### Test Push Notification (Backend)
```javascript
// In Node.js console or route
const webpush = require('web-push');
webpush.setVapidDetails(/*...*/);
webpush.sendNotification(subscription, payload);
```

### Clear Service Worker Cache
```javascript
// Browser console
navigator.serviceWorker.getRegistrations().then(registrations => {
  registrations.forEach(r => r.unregister());
});
caches.keys().then(names => {
  names.forEach(name => caches.delete(name));
});
```

### MongoDB Commands
```javascript
// Show users
db.users.find().pretty()

// Set user as admin
db.users.updateOne({email: "user@example.com"}, {$set: {role: "admin"}})

// Check notification subscriptions
db.notificationsubscriptions.find().pretty()

// View journal entries
db.journalentries.find().pretty()
```

---

## 14. Production Deployment Checklist

- [ ] Change all `localhost` URLs to production domains
- [ ] Use strong JWT_SECRET (32+ random characters)
- [ ] Enable HTTPS (required for push notifications)
- [ ] Set up CORS properly
- [ ] Use production MongoDB (MongoDB Atlas)
- [ ] Use SendGrid/AWS SES instead of Gmail
- [ ] Set up Cloudinary production environment
- [ ] Add rate limiting to API endpoints
- [ ] Enable compression middleware
- [ ] Set up logging (Winston, Morgan)
- [ ] Configure PM2 for process management
- [ ] Set up monitoring (Sentry, New Relic)
- [ ] Add backup strategy for MongoDB
- [ ] Secure environment variables (AWS Secrets Manager)
- [ ] Set up CI/CD pipeline
- [ ] Configure CDN for static assets

---

## 15. Support & Documentation

- **Full Documentation:** `PHASE_2_IMPLEMENTATION_COMPLETE.md`
- **API Endpoints:** Check backend route files
- **Component Props:** Check JSDoc comments in components
- **Email Templates:** Located in `mindease-backend/templates/email/`
- **Service Worker:** `mindease-frontend/public/service-worker.js`

---

## 🎉 You're Ready!

All Phase 2 features are now set up and running. Enjoy building with MindEase!

**Next Steps:**
1. Test all features systematically
2. Customize email templates
3. Add more badge achievements
4. Enhance notification triggers
5. Deploy to production

Happy coding! 🚀

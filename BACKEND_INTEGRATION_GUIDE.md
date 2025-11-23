# Backend Server Integration Guide

## Services to Initialize

Add these to your main backend server file (e.g., `server.js` or `app.js`):

```javascript
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');

// Import routes
const authRoutes = require('./routes/auth');
const counsellorRoutes = require('./routes/counsellor');
const appointmentRoutes = require('./routes/appointment');
const forumRoutes = require('./routes/forum');
const journalRoutes = require('./routes/journal');
const adminRoutes = require('./routes/admin');
const notificationRoutes = require('./routes/notifications');
const profileRoutes = require('./routes/profile');

// Import services
const emailService = require('./services/emailService');
const notificationScheduler = require('./services/notificationScheduler');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Initialize services
async function initializeServices() {
  try {
    // Initialize email service
    await emailService.init();
    
    // Initialize notification scheduler
    notificationScheduler.init();
    
    console.log('✅ All services initialized');
  } catch (error) {
    console.error('❌ Service initialization error:', error);
  }
}

initializeServices();

// Socket.io connection
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);
  
  socket.on('join-forum', (forumId) => {
    socket.join(`forum-${forumId}`);
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Make io accessible to routes
app.set('io', io);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/counsellors', counsellorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/forum', forumRoutes);
app.use('/api/journal', journalRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/users', profileRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    services: {
      database: mongoose.connection.readyState === 1,
      email: emailService.transporter !== null,
      scheduler: Object.keys(notificationScheduler.jobs).length > 0
    },
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  notificationScheduler.shutdown();
  server.close(() => {
    console.log('HTTP server closed');
    mongoose.connection.close(false, () => {
      console.log('MongoDB connection closed');
      process.exit(0);
    });
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

module.exports = { app, io };
```

---

## Required Package.json Dependencies

Make sure these are in your `mindease-backend/package.json`:

```json
{
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^7.0.0",
    "cors": "^2.8.5",
    "dotenv": "^16.0.3",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.0",
    "socket.io": "^4.6.1",
    "web-push": "^3.6.6",
    "nodemailer": "^6.9.7",
    "handlebars": "^4.7.8",
    "node-schedule": "^2.1.1",
    "cloudinary": "^1.41.0",
    "multer": "^1.4.5-lts.1",
    "multer-storage-cloudinary": "^4.0.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

Install all:
```bash
npm install
```

---

## Appointment Model Update

Add reminder tracking to your Appointment model:

```javascript
const appointmentSchema = new mongoose.Schema({
  // ... existing fields ...
  
  reminders: {
    sent24h: {
      type: Boolean,
      default: false
    },
    sent1h: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: true
});
```

---

## Environment Variables Checklist

Create `.env` file with:

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/mindease

# JWT
JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters_long

# Client URL
CLIENT_URL=http://localhost:3000

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email (Gmail)
EMAIL_SERVICE=gmail
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_gmail_app_password

# Web Push VAPID Keys (generate with: npx web-push generate-vapid-keys)
VAPID_PUBLIC_KEY=BJxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
VAPID_PRIVATE_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# App URL
APP_URL=http://localhost:3000
```

---

## Testing Integration

### 1. Start Server
```bash
cd mindease-backend
npm run dev
```

### 2. Check Console Output
You should see:
```
📧 Initializing email service...
✅ Email service initialized successfully
✅ Loaded 5 email templates
🔔 Initializing notification scheduler...
✅ Notification scheduler initialized
✅ Connected to MongoDB
🚀 Server running on port 5000
```

### 3. Test Health Endpoint
```bash
curl http://localhost:5000/health
```

Response:
```json
{
  "status": "healthy",
  "services": {
    "database": true,
    "email": true,
    "scheduler": true
  },
  "timestamp": "2024-12-06T10:30:00.000Z"
}
```

---

## Socket.io Events for Forum

In your forum routes, emit events:

```javascript
// When new post created
router.post('/posts', auth, async (req, res) => {
  // ... create post logic ...
  
  const io = req.app.get('io');
  io.to('forum-home').emit('new-post', post);
  
  res.json(post);
});

// When post upvoted
router.patch('/posts/:id/upvote', auth, async (req, res) => {
  // ... upvote logic ...
  
  const io = req.app.get('io');
  io.to(`forum-${post._id}`).emit('post-updated', post);
  
  res.json(post);
});

// When reply added
router.post('/posts/:id/replies', auth, async (req, res) => {
  // ... add reply logic ...
  
  const io = req.app.get('io');
  io.to(`forum-${post._id}`).emit('new-reply', reply);
  
  // Send notification to post author
  const notificationScheduler = require('../services/notificationScheduler');
  await notificationScheduler.notifyForumReply(
    post.author._id,
    req.user.name,
    post.title,
    post._id
  );
  
  res.json(reply);
});
```

---

## Notification Triggers

### Trigger Welcome Email
In auth register route:
```javascript
const emailService = require('../services/emailService');

router.post('/register', async (req, res) => {
  // ... create user logic ...
  
  await emailService.sendWelcomeEmail(user);
  
  res.json({ user, token });
});
```

### Trigger Appointment Email
In appointment booking route:
```javascript
router.post('/appointments', auth, async (req, res) => {
  // ... create appointment logic ...
  
  await emailService.sendAppointmentReminder(
    user,
    appointment,
    counsellor,
    24 // hours until appointment
  );
  
  res.json(appointment);
});
```

---

## Cron Job Schedule

The notification scheduler runs:

| Job | Schedule | Description |
|-----|----------|-------------|
| Appointment Reminders | Every hour | Checks appointments in next 24h and 1h |
| Daily Tips | 9:00 AM daily | Sends wellness tips to subscribed users |
| Weekly Digest | Sunday 6:00 PM | Sends weekly progress summary |
| Cleanup | Midnight daily | Removes inactive subscriptions (30+ days) |

---

## Monitoring Commands

### View Active Jobs
```javascript
const notificationScheduler = require('./services/notificationScheduler');
console.log(Object.keys(notificationScheduler.jobs));
// Output: ['appointmentReminders', 'dailyReminders', 'weeklyDigest', 'cleanup']
```

### Manually Trigger Job (for testing)
```javascript
// In Node.js REPL or debug route
const notificationScheduler = require('./services/notificationScheduler');
await notificationScheduler.scheduleAppointmentReminders.fireOnTick();
```

### Check Email Service
```javascript
const emailService = require('./services/emailService');
console.log('Transporter:', !!emailService.transporter);
console.log('Templates:', Object.keys(emailService.templates));
```

---

## Production Considerations

### PM2 Process Management
```bash
npm install -g pm2
pm2 start server.js --name "mindease-backend"
pm2 logs mindease-backend
pm2 restart mindease-backend
```

### Nginx Configuration
```nginx
server {
    listen 80;
    server_name api.mindease.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### SSL Configuration (Let's Encrypt)
```bash
sudo certbot --nginx -d api.mindease.com
```

---

## Troubleshooting

### Service Not Starting
- Check MongoDB is running: `mongod --version`
- Verify all env variables are set
- Check port 5000 is not in use: `lsof -i :5000`

### Email Service Fails
- Verify Gmail App Password (not regular password)
- Check 2FA is enabled
- Try SendGrid for production

### Scheduler Not Running
- Check console for initialization message
- Verify node-schedule installed
- Check system time is correct

### Socket.io Connection Issues
- Verify CORS settings
- Check firewall rules
- Ensure client URL matches

---

## Complete Example Server.js

See the integration code at the top of this document for a complete, production-ready server setup that includes:
- ✅ All route imports
- ✅ Service initialization
- ✅ Socket.io setup
- ✅ Error handling
- ✅ Graceful shutdown
- ✅ Health check endpoint

---

**Integration Complete!** Your backend is now ready to handle all Phase 2 features. 🎉

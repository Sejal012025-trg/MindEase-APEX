# Phase 2 API Reference

## 🔐 Authentication
All protected endpoints require `Authorization: Bearer <token>` header.

---

## 👨‍⚕️ Counsellor Endpoints

### Get All Counsellors
```http
GET /api/counsellors
Query Params:
  - specialization: string (optional)
  - isActive: boolean (optional)
  - minRating: number (optional)
  - limit: number (default: 20)

Response: {
  success: true,
  count: number,
  counsellors: Counsellor[]
}
```

### Get Single Counsellor
```http
GET /api/counsellors/:id

Response: {
  success: true,
  counsellor: Counsellor
}
```

### Get Counsellor Availability
```http
GET /api/counsellors/:id/availability

Response: {
  success: true,
  counsellorName: string,
  sessionDuration: number,
  availability: [{
    day: string,
    slots: [{ startTime: string, endTime: string }]
  }]
}
```

### Get Counsellors by Specialization
```http
GET /api/counsellors/specialization/:spec
Params:
  - spec: "Anxiety & Stress" | "Depression" | "Academic Pressure" | ...

Response: {
  success: true,
  count: number,
  specialization: string,
  counsellors: Counsellor[]
}
```

### Seed Counsellors (Admin Only)
```http
POST /api/counsellors/seed
Headers: Authorization: Bearer <admin_token>

Response: {
  success: true,
  message: string,
  count: number,
  counsellors: Counsellor[]
}
```

---

## 📅 Appointment Endpoints

### Book Appointment
```http
POST /api/appointments
Headers: Authorization: Bearer <user_token>
Body: {
  counsellorId: string (required),
  date: string (required, YYYY-MM-DD),
  day: string (required, e.g., "Monday"),
  startTime: string (required, e.g., "09:00"),
  endTime: string (required, e.g., "10:00"),
  reason: string (required),
  emotionTag: string (required),
  meetingType: "video" | "audio" | "chat" | "in-person" (required)
}

Response: {
  success: true,
  message: "Appointment booked successfully",
  appointment: Appointment
}
```

### Get User's Appointments
```http
GET /api/appointments/my-appointments
Headers: Authorization: Bearer <user_token>
Query Params:
  - status: string (optional)
  - limit: number (default: 50)

Response: {
  success: true,
  count: number,
  appointments: Appointment[]
}
```

### Get Upcoming Appointments
```http
GET /api/appointments/upcoming
Headers: Authorization: Bearer <user_token>

Response: {
  success: true,
  count: number,
  appointments: Appointment[]
}
```

### Get Past Appointments
```http
GET /api/appointments/past
Headers: Authorization: Bearer <user_token>

Response: {
  success: true,
  count: number,
  appointments: Appointment[]
}
```

### Get Single Appointment
```http
GET /api/appointments/:id
Headers: Authorization: Bearer <user_token>

Response: {
  success: true,
  appointment: Appointment
}
```

### Cancel Appointment
```http
PUT /api/appointments/:id/cancel
Headers: Authorization: Bearer <user_token>
Body: {
  cancellationReason: string (optional)
}

Response: {
  success: true,
  message: "Appointment cancelled successfully",
  appointment: Appointment
}

Note: Must be cancelled at least 24 hours before scheduled time
```

### Complete Appointment with Rating
```http
PUT /api/appointments/:id/complete
Headers: Authorization: Bearer <user_token>
Body: {
  rating: number (required, 1-5),
  feedback: string (optional)
}

Response: {
  success: true,
  message: "Appointment completed and rating submitted successfully",
  appointment: Appointment
}
```

---

## 💬 Forum Endpoints

### Create Post
```http
POST /api/forum/posts
Headers: Authorization: Bearer <user_token>
Body: {
  title: string (required),
  content: string (required),
  emotionTag: string[] (required),
  category: string (required),
  isAnonymous: boolean (optional, default: false)
}

Response: {
  success: true,
  message: "Post created successfully",
  post: ForumPost
}
```

### Get All Posts
```http
GET /api/forum/posts
Query Params:
  - category: string (optional)
  - emotionTag: string (optional)
  - sortBy: "recent" | "trending" | "popular" (default: "recent")
  - limit: number (default: 20)
  - page: number (default: 1)

Response: {
  success: true,
  count: number,
  total: number,
  page: number,
  pages: number,
  posts: ForumPost[]
}
```

### Get Trending Posts
```http
GET /api/forum/posts/trending
Query Params:
  - limit: number (default: 10)

Response: {
  success: true,
  count: number,
  posts: ForumPost[]
}
```

### Search Posts
```http
GET /api/forum/posts/search?q=<query>
Query Params:
  - q: string (required)
  - limit: number (default: 20)

Response: {
  success: true,
  query: string,
  count: number,
  posts: ForumPost[]
}
```

### Get Posts by Emotion
```http
GET /api/forum/posts/emotion/:emotion
Query Params:
  - limit: number (default: 20)

Response: {
  success: true,
  emotion: string,
  count: number,
  posts: ForumPost[]
}
```

### Get Posts by Category
```http
GET /api/forum/posts/category/:category
Query Params:
  - limit: number (default: 20)

Response: {
  success: true,
  category: string,
  count: number,
  posts: ForumPost[]
}
```

### Get Single Post
```http
GET /api/forum/posts/:id

Response: {
  success: true,
  post: ForumPost (with populated replies)
}

Note: Increments view count
```

### Add Reply to Post
```http
POST /api/forum/posts/:id/replies
Headers: Authorization: Bearer <user_token>
Body: {
  content: string (required),
  isAnonymous: boolean (optional, default: false)
}

Response: {
  success: true,
  message: "Reply added successfully",
  post: ForumPost
}
```

### Upvote Post
```http
PUT /api/forum/posts/:id/upvote
Headers: Authorization: Bearer <user_token>

Response: {
  success: true,
  message: "Post upvoted successfully",
  upvotes: number
}

Note: Toggles upvote (upvote/remove upvote)
```

### Upvote Reply
```http
PUT /api/forum/posts/:id/replies/:replyId/upvote
Headers: Authorization: Bearer <user_token>

Response: {
  success: true,
  message: "Reply upvoted successfully"
}
```

### Update Post
```http
PUT /api/forum/posts/:id
Headers: Authorization: Bearer <user_token>
Body: {
  title: string (optional),
  content: string (optional),
  emotionTag: string[] (optional),
  category: string (optional)
}

Response: {
  success: true,
  message: "Post updated successfully",
  post: ForumPost
}

Note: Only post author can update
```

### Delete Post
```http
DELETE /api/forum/posts/:id
Headers: Authorization: Bearer <user_token>

Response: {
  success: true,
  message: "Post deleted successfully"
}

Note: Only post author can delete
```

### Hide Post (Moderator)
```http
PUT /api/forum/posts/:id/hide
Headers: Authorization: Bearer <admin_token>
Body: {
  reason: string (required)
}

Response: {
  success: true,
  message: "Post hidden successfully"
}
```

### Hide Reply (Moderator)
```http
PUT /api/forum/posts/:id/replies/:replyId/hide
Headers: Authorization: Bearer <admin_token>
Body: {
  reason: string (required)
}

Response: {
  success: true,
  message: "Reply hidden successfully"
}
```

### Get User's Posts
```http
GET /api/forum/posts/user/my-posts
Headers: Authorization: Bearer <user_token>
Query Params:
  - limit: number (default: 20)

Response: {
  success: true,
  count: number,
  posts: ForumPost[]
}
```

---

## 📊 Admin Dashboard Endpoints

All admin endpoints require admin role.

### Get Dashboard Stats
```http
GET /api/admin/stats
Headers: Authorization: Bearer <admin_token>

Response: {
  success: true,
  stats: {
    users: {
      total: number,
      active: number,
      growth: [{ _id: { year, month }, count }]
    },
    appointments: {
      total: number,
      upcoming: number,
      completed: number,
      trends: [...]
    },
    forum: {
      totalPosts: number,
      totalReplies: number
    },
    counsellors: {
      total: number,
      active: number
    }
  }
}
```

### Get Emotion Analytics
```http
GET /api/admin/analytics/emotions
Headers: Authorization: Bearer <admin_token>
Query Params:
  - startDate: string (optional, YYYY-MM-DD)
  - endDate: string (optional, YYYY-MM-DD)

Response: {
  success: true,
  analytics: {
    bySource: {
      appointments: [...],
      forum: [...],
      journal: [...]
    },
    combined: [{ emotion, count }]
  }
}
```

### Get Appointment Metrics
```http
GET /api/admin/analytics/appointments
Headers: Authorization: Bearer <admin_token>

Response: {
  success: true,
  metrics: {
    distribution: {
      byStatus: [...],
      byMeetingType: [...],
      bySpecialization: [...]
    },
    performance: {
      averageRating: string,
      totalRatings: number,
      cancellationRate: string,
      completionRate: string
    },
    topCounsellors: [...]
  }
}
```

### Get Forum Analytics
```http
GET /api/admin/analytics/forum
Headers: Authorization: Bearer <admin_token>

Response: {
  success: true,
  analytics: {
    distribution: {
      byCategory: [...],
      byEmotion: [...]
    },
    engagement: {
      totalPosts: number,
      totalUpvotes: number,
      totalReplies: number,
      totalViews: number,
      averageUpvotes: number,
      averageReplies: number,
      averageViews: number
    },
    activity: {
      byHour: [...]
    },
    anonymity: [...]
  }
}
```

### Get User Engagement
```http
GET /api/admin/analytics/engagement
Headers: Authorization: Bearer <admin_token>

Response: {
  success: true,
  engagement: {
    activeUsers: {
      daily: number,
      weekly: number,
      monthly: number
    },
    featureUsage: {
      journal: number,
      forum: number,
      appointments: number
    }
  }
}
```

---

## 🔌 Socket.io Events

### Client → Server Events

#### Join Forum
```javascript
socket.emit('forum:join');
```

#### Leave Forum
```javascript
socket.emit('forum:leave');
```

#### Join Post Room
```javascript
socket.emit('post:join', postId);
```

#### Leave Post Room
```javascript
socket.emit('post:leave', postId);
```

#### Typing Indicator
```javascript
socket.emit('post:typing', { postId, isTyping: true/false });
```

---

### Server → Client Events

#### New Post Created
```javascript
socket.on('forum:new-post', (data) => {
  // data: { post, timestamp }
});
```

#### Post Updated
```javascript
socket.on('forum:post-updated', (data) => {
  // data: { post, timestamp }
});
```

#### Post Deleted
```javascript
socket.on('forum:post-deleted', (data) => {
  // data: { postId, timestamp }
});
```

#### New Reply
```javascript
socket.on('post:new-reply', (data) => {
  // data: { postId, reply, timestamp }
});
```

#### Post Upvoted
```javascript
socket.on('post:upvote', (data) => {
  // data: { postId, upvotes, timestamp }
});
```

#### Reply Upvoted
```javascript
socket.on('post:reply-upvote', (data) => {
  // data: { postId, replyId, upvotes, timestamp }
});
```

#### User Typing
```javascript
socket.on('post:user-typing', (data) => {
  // data: { userId, userName, isTyping }
});
```

#### Online Count
```javascript
socket.on('forum:online-count', (data) => {
  // data: { count, timestamp }
});
```

---

## 📝 Data Models

### Counsellor
```typescript
{
  _id: string,
  name: string,
  email: string,
  specialization: string[],
  qualification: string,
  experience: number,
  bio: string,
  rating: number,
  totalSessions: number,
  isVerified: boolean,
  isActive: boolean,
  languages: string[],
  imageUrl: string,
  availability: [{
    day: "Monday" | "Tuesday" | ...,
    slots: [{
      startTime: string,
      endTime: string,
      isBooked: boolean
    }]
  }],
  sessionDuration: number
}
```

### Appointment
```typescript
{
  _id: string,
  userId: string,
  counsellorId: string,
  date: Date,
  day: string,
  startTime: string,
  endTime: string,
  status: "pending" | "confirmed" | "completed" | "cancelled" | "no-show",
  reason: string,
  emotionTag: string,
  meetingType: "video" | "audio" | "chat" | "in-person",
  meetingLink: string,
  rating: number,
  feedback: string,
  cancellationReason: string
}
```

### ForumPost
```typescript
{
  _id: string,
  authorId: string,
  title: string,
  content: string,
  emotionTag: string[],
  category: string,
  isAnonymous: boolean,
  upvotes: number,
  views: number,
  replyCount: number,
  replies: [{
    _id: string,
    authorId: string,
    content: string,
    upvotes: number,
    isAnonymous: boolean,
    createdAt: Date
  }],
  isHidden: boolean,
  hiddenReason: string,
  lastActivityAt: Date
}
```

---

## 🎨 Emotion Tags
```javascript
[
  "anxiety",
  "stress",
  "depression",
  "happiness",
  "joy",
  "sadness",
  "anger",
  "fear",
  "loneliness",
  "gratitude",
  "hope",
  "confusion",
  "overwhelmed"
]
```

## 📂 Categories
```javascript
[
  "Academic Stress",
  "Relationships",
  "Mental Health",
  "Career & Future",
  "Family Issues",
  "Self-improvement",
  "Success Stories",
  "General Support"
]
```

## 🩺 Specializations
```javascript
[
  "Anxiety & Stress",
  "Depression",
  "Academic Pressure",
  "Relationship Issues",
  "Self-esteem & Confidence",
  "Trauma & PTSD",
  "Eating Disorders",
  "Career Counseling",
  "General Mental Health"
]
```

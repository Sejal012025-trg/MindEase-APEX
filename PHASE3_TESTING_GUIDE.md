# 🧪 Phase 3 Testing Guide
## MindEase - Analytics, Mood Tracking, and AI Recommendations

---

## 🎯 Testing Objectives

This guide will help you test all Phase 3 features:
1. **Admin Analytics Dashboard** - 8 visualization components
2. **Mood Tracking System** - Logging, history, and insights
3. **AI Recommendations** - Personalized resource suggestions
4. **Docker Deployment** - Containerized services

---

## ⚙️ Pre-Testing Setup

### Step 1: Verify Environment

Make sure your `.env` file is configured:

```bash
# Backend .env (mindease-backend/.env)
MONGO_URI=mongodb+srv://shubhambadgujari076_db_user:password@mindease-cluster.lh2fjar.mongodb.net/test
JWT_SECRET=mindease-super-secret-key-2024
PORT=5000
AI_SERVICE_URL=http://localhost:8000
FRONTEND_URL=http://localhost:3000
```

### Step 2: Install All Dependencies

```powershell
# Backend
cd mindease-backend
npm install

# Frontend (with Phase 3 dependencies)
cd ../mindease-frontend
npm install
# Verify: recharts, framer-motion, date-fns should be installed

# AI Service (with sentence-transformers)
cd ../mindease-ai
pip install -r requirements.txt
# Verify: sentence-transformers, transformers, torch installed
```

### Step 3: Start All Services

**Option A: Using Docker (Recommended)**

```powershell
# Build images (first time only)
docker-compose build

# Start all services
docker-compose up -d

# Check logs
docker-compose logs -f backend
docker-compose logs -f ai
docker-compose logs -f frontend

# Verify all services are running
docker-compose ps
```

**Option B: Local Development**

```powershell
# Terminal 1: Backend
cd mindease-backend
npm run dev

# Terminal 2: AI Service
cd mindease-ai
python start_ai_service.py

# Terminal 3: Frontend
cd mindease-frontend
npm run dev
```

### Step 4: Verify Services Are Running

```powershell
# Check Backend
curl http://localhost:5000/api/health

# Check AI Service
curl http://localhost:8000/health

# Check Frontend
# Open browser: http://localhost:3000
```

---

## 🧪 Test Suite 1: Admin Analytics Dashboard

### Prerequisites
- Login as admin: `admin@mindease.com` / `admin123`
- Navigate to: **Dashboard → Admin Analytics** or `/admin/analytics`

### Test 1.1: Page Load & Initial Data Fetch

**What to test:**
- Page loads without errors
- Loading spinners appear during data fetch
- All 8 charts render after loading
- No console errors

**Expected behavior:**
```
✅ Page shows "Admin Analytics Dashboard" heading
✅ Date range selector shows "Last 30 Days"
✅ Export and Refresh buttons are visible
✅ All 8 chart sections load:
   1. Emotion Trends (Line Chart)
   2. Mood Distribution (Pie Chart)
   3. User Growth (Area Chart)
   4. Sentiment Heatmap (Bar Chart)
   5. Active Users (Bar Chart)
   6. Counselling Metrics (Cards)
   7. AI Usage Stats (Stat Cards)
   8. Resource Engagement (Table)
```

**How to test:**
1. Open `/admin/analytics` in browser
2. Watch for loading animation
3. Wait for all charts to populate
4. Check browser console for errors (F12)

**Screenshot checkpoints:**
- [ ] All charts visible on screen
- [ ] No red error messages
- [ ] Data appears in charts (not empty)

---

### Test 1.2: Emotion Trends Chart

**What to test:**
- Line chart displays emotion trends over time
- Multiple colored lines for different emotions
- Hover tooltips show exact values
- Legend displays emotion names with colors

**Expected behavior:**
```
✅ Chart shows emotion names: joy, sadness, anger, fear, surprise, disgust, neutral
✅ Each emotion has unique color:
   - joy: green (#10B981)
   - sadness: blue (#3B82F6)
   - anger: red (#EF4444)
   - fear: purple (#8B5CF6)
   - surprise: yellow (#F59E0B)
   - disgust: gray (#6B7280)
   - neutral: slate (#64748B)
✅ X-axis shows dates
✅ Y-axis shows count
✅ Hovering shows tooltip with emotion + count
```

**How to test:**
1. Scroll to "Emotion Trends" section
2. Verify all emotion lines are visible
3. Hover over data points
4. Check legend at bottom

**Test data:**
- If no data: "No emotion data available"
- If data: Lines should vary (not flat)

---

### Test 1.3: Mood Distribution Pie Chart

**What to test:**
- Pie chart shows percentage breakdown
- Color-coded slices for each emotion
- Summary table below chart
- Total count displayed

**Expected behavior:**
```
✅ Pie chart renders with colored slices
✅ Hover shows emotion name + percentage
✅ Table below shows:
   - Emotion name
   - Count
   - Percentage
   - Color indicator
✅ Total mood entries displayed
```

**How to test:**
1. Find "Mood Distribution" section
2. Check pie chart renders
3. Hover over slices
4. Verify table matches chart data

---

### Test 1.4: User Growth Chart

**What to test:**
- Area chart shows new + cumulative users
- Two stacked areas with gradient
- Smooth curve interpolation
- Date range on X-axis

**Expected behavior:**
```
✅ Blue area: New users per day
✅ Green area: Cumulative total users
✅ Gradient fills for both areas
✅ Smooth curves (not jagged)
✅ X-axis: Dates
✅ Y-axis: User count
```

**How to test:**
1. Scroll to "User Growth" section
2. Verify two colored areas
3. Check gradient effect
4. Hover for tooltips

---

### Test 1.5: Date Range Selector

**What to test:**
- Clicking date buttons fetches new data
- Active button highlighted
- All charts update after selection
- Loading state during refetch

**Expected behavior:**
```
✅ 4 date range options:
   - 7 Days
   - 30 Days
   - 90 Days
   - 365 Days
✅ Clicking button:
   - Shows loading spinner
   - Re-fetches all 8 endpoints
   - Updates all charts
   - Highlights active button
```

**How to test:**
1. Click "7 Days" button
2. Wait for loading
3. Verify charts update (check date ranges)
4. Repeat for 90 Days, 365 Days
5. Check all charts reflect new date range

**Validation:**
```powershell
# Check browser Network tab (F12 → Network)
# After clicking date button, you should see 8 API calls:
GET /api/admin-insights/emotion-trends?days=7
GET /api/admin-insights/mood-distribution?days=7
GET /api/admin-insights/user-growth?days=7
GET /api/admin-insights/sentiment-heatmap?days=7
GET /api/admin-insights/active-users?days=7
GET /api/admin-insights/counselling-metrics?days=7
GET /api/admin-insights/ai-usage?days=7
GET /api/admin-insights/resource-engagement?days=7
```

---

### Test 1.6: Export Data Feature

**What to test:**
- Export button downloads JSON file
- File contains all analytics data
- File named with timestamp
- Valid JSON format

**Expected behavior:**
```
✅ Clicking "Export Data" button:
   - Downloads file: analytics_YYYY-MM-DD_HH-MM-SS.json
   - File size: ~10-100KB (depending on data)
   - Opens in text editor as valid JSON
✅ JSON structure:
   {
     "emotionTrends": [...],
     "moodDistribution": [...],
     "userGrowth": [...],
     "sentimentHeatmap": [...],
     "activeUsers": [...],
     "counsellingMetrics": {...},
     "aiUsage": {...},
     "resourceEngagement": [...]
   }
```

**How to test:**
1. Click "Export Data" button
2. Check Downloads folder
3. Open JSON file in text editor
4. Verify structure and data

---

### Test 1.7: Refresh Button

**What to test:**
- Refresh re-fetches all data
- Loading state appears
- Charts update with new data
- No page reload

**Expected behavior:**
```
✅ Clicking "Refresh" button:
   - Shows loading spinner
   - Re-fetches all 8 endpoints
   - Updates charts
   - Keeps current date range
   - No full page refresh
```

**How to test:**
1. Click "Refresh" button
2. Watch loading animation
3. Verify charts update
4. Check Network tab for API calls

---

### Test 1.8: Responsive Design

**What to test:**
- Layout adapts to different screen sizes
- Charts remain readable on mobile
- Grid adjusts for tablet/desktop
- No horizontal scrolling

**Expected behavior:**
```
✅ Desktop (>1024px): 2-column grid
✅ Tablet (768-1024px): 1-2 column grid
✅ Mobile (<768px): 1-column stack
✅ Charts resize proportionally
✅ Text remains legible
✅ Buttons accessible
```

**How to test:**
1. Open DevTools (F12)
2. Toggle device toolbar (Ctrl+Shift+M)
3. Test breakpoints:
   - iPhone 12 (390px)
   - iPad (768px)
   - Desktop (1920px)
4. Check all charts render properly

---

## 🧪 Test Suite 2: Mood Tracking System

### Prerequisites
- Login as any user (e.g., `student@test.com` / `test123`)
- Navigate to: **Dashboard → Mood Journal** or `/mood-journal`

### Test 2.1: Mood Logging Form

**What to test:**
- Emotion selector displays 12 emotions
- Intensity slider works (1-10)
- Note textarea accepts input (500 char max)
- Triggers input accepts comma-separated tags
- Submit logs mood to database

**Expected behavior:**
```
✅ 12 emotion buttons with emojis:
   😊 Joy, 😢 Sadness, 😠 Anger, 😨 Fear
   😲 Surprise, 🤢 Disgust, 😐 Neutral, 😰 Anxiety
   😔 Depression, 😤 Frustration, 😌 Contentment, 😴 Fatigue
✅ Clicking button highlights it (active state)
✅ Intensity slider: 1-10 scale with visual feedback
✅ Note textarea: 500 character limit with counter
✅ Triggers input: Shows tags as pills after typing comma
✅ Submit button enabled only when emotion selected
✅ Success toast after logging: "Mood logged successfully!"
```

**How to test:**
1. Click emotion button (e.g., 😊 Joy)
2. Drag intensity slider to 8
3. Type note: "Had a great study session today!"
4. Add triggers: "study, success, achievement"
5. Click "Log Mood" button
6. Verify success message
7. Check "Today's Moods" section updates

**Validation:**
```powershell
# Check Network tab (F12)
POST /api/mood/log
Request Body:
{
  "emotion": "joy",
  "intensity": 8,
  "note": "Had a great study session today!",
  "triggers": ["study", "success", "achievement"]
}

Response: 201 Created
{
  "success": true,
  "data": {
    "id": "...",
    "emotion": "joy",
    "intensity": 8,
    "timestamp": "2024-11-12T10:30:00.000Z",
    ...
  }
}
```

---

### Test 2.2: Today's Moods Display

**What to test:**
- Shows moods logged today
- Displays emotion emoji + intensity
- Shows time of logging
- Updates after new mood logged

**Expected behavior:**
```
✅ Banner section: "Today's Moods"
✅ Each mood entry shows:
   - Emotion emoji
   - Intensity (1-10)
   - Time (e.g., "10:30 AM")
   - Intensity bar visualization
✅ Multiple moods displayed if logged
✅ Empty state: "No moods logged today yet. Start tracking!"
✅ Auto-refreshes after logging new mood
```

**How to test:**
1. Log first mood of the day
2. Verify it appears in "Today's Moods"
3. Log second mood
4. Check both moods displayed
5. Verify chronological order (newest first)

---

### Test 2.3: Mood History Chart

**What to test:**
- Line chart displays past moods
- Emotion-colored dots on line
- Hover shows mood details
- Date range filter works

**Expected behavior:**
```
✅ Line chart with dots representing moods
✅ X-axis: Dates
✅ Y-axis: Intensity (0-10)
✅ Dots colored by emotion:
   - Joy: green
   - Sadness: blue
   - Anger: red
   - Etc.
✅ Hover tooltip shows:
   - Date & time
   - Emotion name
   - Intensity
   - Note preview
✅ Date range buttons: 7d, 30d, 90d
```

**How to test:**
1. Scroll to "Mood History" section
2. Verify chart displays past moods
3. Hover over dots for tooltips
4. Click "7 Days" - check date range
5. Click "30 Days" - verify more data loads
6. Click "90 Days" - verify full history

**Test with multiple moods:**
1. Log 5-10 different moods over time
2. Change emotions and intensities
3. Verify chart reflects variety
4. Check color coding matches emotions

---

### Test 2.4: Mood Summary Card

**What to test:**
- Shows 7-day summary
- Displays dominant emotion
- Lists all emotions with counts
- Provides AI insights

**Expected behavior:**
```
✅ Card title: "7-Day Summary"
✅ Dominant emotion section:
   - Emoji
   - Emotion name
   - Percentage (e.g., "35% of entries")
✅ All emotions list:
   - Emotion name
   - Count
   - Percentage
   - Color-coded badge
✅ Insights section:
   - AI-generated insights
   - Patterns detected
   - Suggestions
```

**How to test:**
1. Find "7-Day Summary" card
2. Verify dominant emotion calculation
3. Check all emotions listed
4. Read insights for relevance

**Expected insights examples:**
- "You experienced mostly positive emotions this week!"
- "Anxiety was highest on Monday mornings."
- "Your mood improves after exercise (trigger detected)."

---

### Test 2.5: Mood Deletion

**What to test:**
- Delete button appears on hover
- Confirmation dialog appears
- Mood removed from list after deletion
- Chart updates

**Expected behavior:**
```
✅ Hover over mood entry shows delete (🗑️) button
✅ Clicking delete shows confirmation:
   "Are you sure you want to delete this mood entry?"
✅ Confirm → mood removed
✅ Cancel → nothing happens
✅ Success toast: "Mood deleted successfully"
✅ Today's Moods list updates
✅ Chart refreshes
```

**How to test:**
1. Hover over mood entry
2. Click delete button
3. Click "Cancel" - verify no change
4. Click delete again
5. Click "Confirm" - verify removal
6. Check chart updates

**Validation:**
```powershell
# Network tab
DELETE /api/mood/:id
Response: 200 OK
{
  "success": true,
  "message": "Mood entry deleted successfully"
}
```

---

### Test 2.6: Empty States

**What to test:**
- Empty state messages when no data
- Helpful prompts to start tracking
- Icons/illustrations for empty states

**Expected behavior:**
```
✅ No moods today:
   "No moods logged today yet. Start tracking!"
   
✅ No history (new user):
   "Start logging your moods to see patterns over time."
   
✅ No data in selected date range:
   "No mood entries found for the last 7 days. Try a longer range."
```

**How to test:**
1. Create new user account
2. Navigate to `/mood-journal`
3. Verify empty states appear
4. Log first mood
5. Check empty states disappear

---

### Test 2.7: Validation & Error Handling

**What to test:**
- Form validation prevents invalid submissions
- Error messages display for failures
- Character limits enforced
- Network errors handled gracefully

**Expected behavior:**
```
✅ Emotion required: Button disabled if not selected
✅ Note character limit: Counter shows remaining (500 max)
✅ Typing beyond limit: Prevented with warning
✅ Network error: Toast shows "Failed to log mood. Please try again."
✅ Duplicate prevention: Can log multiple moods per day
```

**How to test:**
1. Try submitting without selecting emotion (should be disabled)
2. Type 600 characters in note (should stop at 500)
3. Disconnect internet
4. Try logging mood
5. Check error message appears

---

## 🧪 Test Suite 3: AI Recommendations

### Prerequisites
- Login as user with chat history (e.g., `student@test.com`)
- Navigate to: **Dashboard → Recommendations** or `/recommendations`

### Test 3.1: Personalized Recommendations Load

**What to test:**
- Page loads personalized resources
- Relevance scores displayed
- Resources sorted by relevance
- Loading state appears

**Expected behavior:**
```
✅ Page title: "Personalized Recommendations"
✅ Info banner: "Resources recommended based on your emotions and chat history"
✅ Resource grid displays 5-10 resources
✅ Each resource card shows:
   - Relevance score badge (e.g., "85% Match")
   - Resource title
   - Category icon + name
   - Description (truncated)
   - Emotion tags
   - View count
   - Helpful count
   - "View Resource" button
   - "Mark as Helpful" button
✅ Resources sorted by relevance (highest first)
```

**How to test:**
1. Navigate to `/recommendations`
2. Wait for loading
3. Count displayed resources (5-10)
4. Verify relevance scores (should be >60%)
5. Check sorted order (95% > 85% > 75%)

**Validation:**
```powershell
# Network tab
GET /api/recommendations
Response: 200 OK
{
  "success": true,
  "data": [
    {
      "resource": {
        "id": "...",
        "title": "Managing Anxiety",
        "category": "article",
        "description": "...",
        "emotions": ["anxiety", "stress"],
        "views": 150,
        "helpfulCount": 45
      },
      "relevanceScore": 0.85,
      "reason": "Matches your recent conversations about stress management"
    },
    ...
  ]
}
```

---

### Test 3.2: Emotion Filtering

**What to test:**
- Emotion filter buttons work
- Clicking filter fetches emotion-specific resources
- Active filter highlighted
- "All" button resets to personalized

**Expected behavior:**
```
✅ Filter buttons displayed:
   😰 Anxiety | 😢 Sadness | 😤 Stress | 😠 Anger | 😨 Fear | All
✅ Clicking emotion button:
   - Highlights button (active state)
   - Shows loading spinner
   - Fetches emotion-specific resources
   - Updates resource grid
✅ Clicking "All" button:
   - Resets to personalized recommendations
   - Shows all emotions
✅ Badge count on each button (optional)
```

**How to test:**
1. Click "😰 Anxiety" button
2. Verify resources change
3. Check all resources have "anxiety" tag
4. Click "😢 Sadness" button
5. Verify different resources load
6. Click "All" button
7. Verify returns to personalized mix

**Validation:**
```powershell
# Clicking Anxiety button
GET /api/recommendations/emotion/anxiety
Response: 200 OK
{
  "success": true,
  "data": [
    {
      "resource": {...},
      "relevanceScore": 0.90,
      "reason": "Recommended for anxiety management"
    },
    ...
  ]
}
```

---

### Test 3.3: Resource Cards Display

**What to test:**
- Card layout and styling
- Hover animations (Framer Motion)
- Badge colors based on relevance
- Category icons display

**Expected behavior:**
```
✅ Relevance badge colors:
   - >80%: Green (bg-green-100, text-green-800)
   - 60-80%: Yellow (bg-yellow-100, text-yellow-800)
   - <60%: Gray (bg-gray-100, text-gray-800)
✅ Category icons:
   - article: 📄
   - video: 🎥
   - podcast: 🎧
   - exercise: 🧘
   - guide: 📚
✅ Hover effect:
   - Card scales up slightly (1.02x)
   - Shadow increases
   - Smooth transition (200ms)
✅ Description truncated to 150 chars with "...Read more"
✅ Emotion tags: Max 3 displayed, "+ X more" if exceeds
```

**How to test:**
1. Hover over resource card
2. Verify smooth scale animation
3. Check badge color matches score
4. Verify category icon displays
5. Read truncated description
6. Count emotion tags (max 3 visible)

---

### Test 3.4: "Why Recommended" Tooltip

**What to test:**
- Info (ℹ️) icon appears
- Hovering shows tooltip
- Tooltip explains recommendation reason
- Tooltip positioning correct

**Expected behavior:**
```
✅ Info icon (ℹ️) next to relevance badge
✅ Hover shows tooltip:
   - Background: dark gray
   - Text: white
   - Rounded corners
   - Drop shadow
✅ Tooltip content examples:
   - "Matches your recent conversations about stress management"
   - "Similar to resources you found helpful before"
   - "Recommended for anxiety relief based on your mood patterns"
✅ Tooltip auto-positions (above if space, below otherwise)
```

**How to test:**
1. Find info icon on resource card
2. Hover over icon
3. Read tooltip text
4. Verify tooltip makes sense
5. Move mouse away - tooltip disappears

---

### Test 3.5: "Mark as Helpful" Feature

**What to test:**
- Clicking button marks resource as helpful
- Button changes to checkmark state
- Helpful count increments
- State persists on page reload

**Expected behavior:**
```
✅ Initial state: "Mark as Helpful" button (gray)
✅ Click button:
   - Changes to "✓ Marked Helpful" (green)
   - Helpful count +1
   - API call to mark helpful
   - Success toast (optional)
✅ Reload page:
   - Button still shows "✓ Marked Helpful"
   - Count remains incremented
✅ Cannot mark same resource twice
```

**How to test:**
1. Find "Mark as Helpful" button
2. Note current helpful count (e.g., 45)
3. Click button
4. Verify button changes to green checkmark
5. Verify count increments (e.g., 46)
6. Reload page (F5)
7. Check button still shows checkmark
8. Try clicking again - should be disabled or show "Already marked"

**Validation:**
```powershell
# Network tab
POST /api/resources/:id/helpful
Response: 200 OK
{
  "success": true,
  "data": {
    "resourceId": "...",
    "helpfulCount": 46,
    "markedByUser": true
  }
}
```

---

### Test 3.6: "View Resource" Button

**What to test:**
- Clicking navigates to resource detail page
- View count increments
- Back button returns to recommendations

**Expected behavior:**
```
✅ Click "View Resource" button:
   - Navigates to `/resources/:id` or opens resource modal
   - View count +1
   - Back button navigates back
   - Recommendations page state preserved
```

**How to test:**
1. Note view count (e.g., 150 views)
2. Click "View Resource" button
3. Verify resource details page opens
4. Check view count incremented (151 views)
5. Click back button
6. Verify recommendations page still shows same filters

---

### Test 3.7: Refresh Recommendations

**What to test:**
- Refresh button re-fetches recommendations
- New resources may appear
- Relevance scores may change
- Loading state appears

**Expected behavior:**
```
✅ Refresh button (🔄) visible
✅ Clicking refresh:
   - Shows loading spinner
   - Re-fetches recommendations
   - Updates resource grid
   - May show different resources if user activity changed
✅ Keeps current emotion filter active
```

**How to test:**
1. Note current recommendations list
2. Click refresh button
3. Wait for loading
4. Compare new list to old list
5. Verify some resources may change

---

### Test 3.8: New User Experience (No Chat History)

**What to test:**
- New users see popular resources
- Fallback recommendations work
- No errors for users without history

**Expected behavior:**
```
✅ New user (no chat history):
   - Sees message: "Based on popular resources"
   - Displays top 10 most viewed resources
   - Relevance scores based on popularity, not chat
   - Emotion filtering still works
✅ No error messages
✅ Smooth experience
```

**How to test:**
1. Create brand new user account
2. Register: `newuser@test.com` / `test123`
3. Navigate to `/recommendations`
4. Verify resources load (popular ones)
5. Check no "No recommendations" error
6. Click emotion filters
7. Verify emotion-based resources load

---

## 🧪 Test Suite 4: Docker Deployment

### Prerequisites
- Docker Desktop installed
- Docker Compose installed
- All services stopped locally

### Test 4.1: Build Docker Images

**What to test:**
- All 3 images build successfully
- No build errors
- Images tagged correctly

**Expected behavior:**
```
✅ 3 images built:
   - acode-backend:latest
   - acode-frontend:latest
   - acode-ai:latest
✅ Build time: 5-10 minutes (first time)
✅ No build errors in output
```

**How to test:**

```powershell
# Build all images
docker-compose build

# Check built images
docker images | findstr acode

# Expected output:
# acode-backend    latest    <image-id>    X minutes ago    XXX MB
# acode-frontend   latest    <image-id>    X minutes ago    XXX MB
# acode-ai         latest    <image-id>    X minutes ago    XXX MB
```

**Validation:**
- Backend image: ~200-300MB
- Frontend image: ~50-100MB (nginx)
- AI image: ~1.5-2GB (PyTorch + models)

---

### Test 4.2: Start Services

**What to test:**
- All containers start without errors
- Health checks pass
- Networks created
- Volumes mounted

**Expected behavior:**
```
✅ 3 containers running:
   - acode-backend-1
   - acode-frontend-1
   - acode-ai-1
✅ All containers: "Up" status
✅ Health checks: "healthy" (after 30-60 seconds)
```

**How to test:**

```powershell
# Start all services
docker-compose up -d

# Check status
docker-compose ps

# Expected output:
# NAME               STATUS                PORTS
# acode-backend-1    Up (healthy)          5000->5000
# acode-ai-1         Up (healthy)          8000->8000
# acode-frontend-1   Up (healthy)          3000->80

# Watch logs
docker-compose logs -f
```

---

### Test 4.3: Inter-Service Communication

**What to test:**
- Frontend can reach backend
- Backend can reach AI service
- Services communicate via Docker network

**Expected behavior:**
```
✅ Frontend → Backend: API calls work
✅ Backend → AI: Emotion detection works
✅ Backend → AI: Recommendations work
✅ No CORS errors
✅ No connection timeouts
```

**How to test:**

```powershell
# Test backend from inside frontend container
docker exec acode-frontend-1 wget -O- http://backend:5000/api/health

# Test AI from inside backend container
docker exec acode-backend-1 curl http://ai:8000/health

# Expected: HTTP 200 responses
```

**From browser:**
1. Open http://localhost:3000
2. Login
3. Navigate to chat
4. Send message - verify AI response
5. Check recommendations - verify AI suggestions

---

### Test 4.4: Volume Persistence

**What to test:**
- AI models persist across restarts
- Models don't re-download on restart
- Volume data retained

**Expected behavior:**
```
✅ First startup: AI downloads models (~500MB)
✅ Restart: AI uses cached models (no download)
✅ Volume mounted: /root/.cache/huggingface
```

**How to test:**

```powershell
# Check volume exists
docker volume ls | findstr ai-models

# First startup - watch AI logs
docker-compose logs -f ai
# Should see: "Downloading model: bhadresh-savani/bert-base-go-emotion"
# Should see: "Downloading model: all-MiniLM-L6-v2"

# Stop services
docker-compose down

# Start again
docker-compose up -d

# Watch AI logs again
docker-compose logs -f ai
# Should see: "Loading cached model..." (no download)
```

---

### Test 4.5: Health Checks

**What to test:**
- Health endpoints return 200
- Containers marked healthy
- Unhealthy containers restart automatically

**Expected behavior:**
```
✅ Backend health: GET /api/health → 200 OK
✅ AI health: GET /health → 200 OK
✅ Frontend health: GET /health → 200 OK
✅ Docker shows: (healthy) status
```

**How to test:**

```powershell
# Check health status
docker-compose ps

# Test health endpoints
curl http://localhost:5000/api/health
curl http://localhost:8000/health
curl http://localhost:3000/health

# Simulate unhealthy container (stop AI)
docker stop acode-ai-1

# Wait 30 seconds
timeout /t 30

# Check if Docker restarts it
docker-compose ps
# Should show: acode-ai-1 Restarting...
```

---

### Test 4.6: Environment Variables

**What to test:**
- .env file loaded correctly
- Services read environment variables
- Secrets not exposed in logs

**Expected behavior:**
```
✅ Backend reads: MONGO_URI, JWT_SECRET
✅ AI reads: MODEL_NAME (if configured)
✅ Frontend builds with: VITE_API_URL
✅ Logs don't show sensitive data
```

**How to test:**

```powershell
# Check environment inside container
docker exec acode-backend-1 printenv | findstr MONGO_URI

# Should NOT show full URI in logs
docker-compose logs backend | findstr password
# Should be: No matches found

# Test with wrong credentials
# Edit .env, change MONGO_URI to invalid
docker-compose restart backend
# Check logs for connection error (not exposed password)
```

---

### Test 4.7: Stop and Cleanup

**What to test:**
- Containers stop gracefully
- Volumes can be removed
- Images can be removed

**Expected behavior:**
```
✅ Stop services: Graceful shutdown (no force kill)
✅ Remove containers: Cleanup successful
✅ Remove volumes: Data deleted
✅ Remove images: Free disk space
```

**How to test:**

```powershell
# Stop services (keep volumes)
docker-compose down

# Stop and remove volumes
docker-compose down -v

# Remove images
docker rmi acode-backend:latest acode-frontend:latest acode-ai:latest

# Verify cleanup
docker ps -a | findstr acode      # Should be empty
docker volume ls | findstr acode  # Should be empty
docker images | findstr acode     # Should be empty
```

---

## 🧪 Test Suite 5: End-to-End User Journey

### Journey 1: Student First Day

**Scenario:** New student user signs up and explores platform

**Steps:**
1. **Registration**
   - Navigate to `/register`
   - Fill form: name, email, password
   - Submit
   - Verify success redirect to dashboard

2. **First Chat**
   - Click "AI Chat Support" card
   - Type: "I'm feeling stressed about exams"
   - Verify AI responds with empathy
   - Check emotion detected: "stress" or "anxiety"

3. **Browse Resources**
   - Navigate to dashboard
   - Click "Resource Hub"
   - Verify resources load
   - Click on article
   - Verify view count increments

4. **Log First Mood**
   - Navigate to "Mood Journal"
   - Select: 😰 Anxiety
   - Set intensity: 7
   - Note: "Worried about upcoming midterms"
   - Triggers: "exams, studying, pressure"
   - Submit
   - Verify appears in "Today's Moods"

5. **Get Recommendations**
   - Navigate to "Recommendations"
   - Verify resources appear (based on chat + mood)
   - Click "😰 Anxiety" filter
   - Verify anxiety-specific resources
   - Click "Mark as Helpful" on one resource
   - Verify checkmark appears

6. **Track Progress**
   - Come back next day
   - Log new mood: 😊 Joy
   - Intensity: 8
   - Note: "Exam went well!"
   - View mood history chart
   - Verify 2 data points (yesterday + today)
   - Check 7-day summary updates

**Expected outcome:**
✅ Smooth onboarding experience
✅ All features work as expected
✅ Data persists across sessions
✅ Recommendations improve over time

---

### Journey 2: Admin Monitoring Platform

**Scenario:** Admin reviews platform health and user engagement

**Steps:**
1. **Login as Admin**
   - Navigate to `/login`
   - Email: `admin@mindease.com`
   - Password: `admin123`
   - Verify admin dashboard access

2. **View Analytics Dashboard**
   - Navigate to "Admin Analytics"
   - Review emotion trends
   - Check user growth
   - Analyze sentiment heatmap
   - Export data for reporting

3. **Identify Patterns**
   - Notice anxiety spike on Mondays
   - See high engagement with stress resources
   - Track counselling session completion rate
   - Monitor AI detection accuracy

4. **Take Action**
   - Note times of day with most activity
   - Plan content strategy based on emotion data
   - Identify popular resource types
   - Schedule more counselors for peak times

**Expected outcome:**
✅ Comprehensive insights available
✅ Charts update in real-time
✅ Data export for external analysis
✅ Actionable patterns identified

---

### Journey 3: Continuous Mood Tracking

**Scenario:** User logs moods consistently for 30 days

**Steps:**
1. **Week 1: High Stress Period**
   - Log moods daily: mostly 😰 Anxiety, 😤 Stress
   - Intensities: 6-8 range
   - Triggers: "deadlines, studying, lack of sleep"
   - Check recommendations: stress management resources appear

2. **Week 2: Seeking Help**
   - Continue logging moods
   - Chat with AI more frequently
   - Mark several stress resources as helpful
   - Notice slight mood improvement (intensity 5-7)

3. **Week 3: Applying Techniques**
   - Log moods: mix of 😰 Anxiety and 😌 Contentment
   - Intensities: 4-6 range
   - Triggers: "breathing exercises, journaling, better sleep"
   - View mood history: see downward trend in anxiety intensity

4. **Week 4: Recovery**
   - Log moods: mostly 😊 Joy, 😌 Contentment
   - Intensities: 7-9 range
   - Triggers: "exercise, social time, exam passed"
   - Check 30-day summary: see dramatic mood improvement

**Expected outcome:**
✅ Mood patterns clearly visualized
✅ AI recommendations adapt to changing needs
✅ User gains insights into triggers
✅ Platform helps track wellness journey

---

## 📊 Testing Checklist

### ✅ Phase 3 Features

**Admin Analytics:**
- [ ] Emotion trends chart loads
- [ ] Mood distribution pie chart renders
- [ ] User growth area chart displays
- [ ] Sentiment heatmap shows 24-hour data
- [ ] Active users bar chart displays
- [ ] Counselling metrics cards show stats
- [ ] AI usage stats display correctly
- [ ] Resource engagement table loads
- [ ] Date range selector works (7d, 30d, 90d, 365d)
- [ ] Export data button downloads JSON
- [ ] Refresh button re-fetches data
- [ ] Responsive design on mobile/tablet

**Mood Tracking:**
- [ ] 12 emotion buttons display and work
- [ ] Intensity slider (1-10) functions
- [ ] Note textarea accepts input (500 char limit)
- [ ] Triggers input works (comma-separated)
- [ ] Submit logs mood successfully
- [ ] Today's moods section updates
- [ ] Mood history chart displays
- [ ] Emotion-colored dots on chart
- [ ] Hover tooltips show details
- [ ] Date range filter (7d, 30d, 90d) works
- [ ] 7-day summary card displays
- [ ] Dominant emotion calculated correctly
- [ ] Delete mood button works
- [ ] Empty states display appropriately

**AI Recommendations:**
- [ ] Personalized recommendations load
- [ ] Relevance scores display (>60%)
- [ ] Resources sorted by relevance
- [ ] Emotion filter buttons work
- [ ] Clicking filter fetches emotion-specific resources
- [ ] "All" button resets to personalized
- [ ] Resource cards display correctly
- [ ] Hover animations (Framer Motion) work
- [ ] Badge colors match relevance scores
- [ ] Category icons display
- [ ] "Why recommended" tooltip shows
- [ ] "Mark as Helpful" button works
- [ ] Helpful count increments
- [ ] "View Resource" button navigates
- [ ] View count increments
- [ ] Refresh button re-fetches
- [ ] New user fallback (popular resources) works

**Docker Deployment:**
- [ ] All 3 images build successfully
- [ ] All containers start without errors
- [ ] Health checks pass (healthy status)
- [ ] Inter-service communication works
- [ ] Frontend → Backend API calls work
- [ ] Backend → AI service calls work
- [ ] AI models persist in volume
- [ ] Models don't re-download on restart
- [ ] Environment variables loaded correctly
- [ ] Logs don't expose secrets
- [ ] Containers stop gracefully
- [ ] Volumes can be removed
- [ ] Images can be removed

### ✅ Integration Tests

- [ ] Login/Registration flow works
- [ ] Dashboard displays Phase 3 cards
- [ ] Navigation between pages seamless
- [ ] Back button preserves state
- [ ] Data persists across sessions
- [ ] Multiple users can use platform simultaneously
- [ ] Admin sees all features, users see restricted features
- [ ] Error messages display appropriately
- [ ] Loading states appear during async operations
- [ ] Success toasts show after actions

### ✅ Performance Tests

- [ ] Page load time < 2 seconds
- [ ] Chart rendering < 500ms
- [ ] API response time < 500ms per endpoint
- [ ] AI inference time < 200ms
- [ ] No memory leaks (check DevTools)
- [ ] Smooth animations (60 FPS)
- [ ] No layout shift during load

### ✅ Cross-Browser Tests

- [ ] Chrome: All features work
- [ ] Firefox: All features work
- [ ] Edge: All features work
- [ ] Safari: All features work (if available)
- [ ] Mobile Chrome: Responsive design works
- [ ] Mobile Safari: Responsive design works

---

## 🐛 Known Issues / Limitations

### Phase 3 Limitations:
1. **Demo Data:** Need to seed demo data for full testing
2. **Dark Mode:** Not implemented yet
3. **Onboarding:** No first-time user flow
4. **Accessibility:** ARIA labels need to be added
5. **PDF Export:** Analytics only export as JSON (no PDF)
6. **Real-time Updates:** Charts don't auto-refresh (need manual refresh)

### Workarounds:
1. **Limited Data:** Create multiple test users and log moods manually
2. **Testing Recommendations:** Have test users chat extensively to build history
3. **Testing Analytics:** Log moods for multiple users to populate charts
4. **Docker Testing:** Use Docker Desktop dashboard to monitor containers

---

## 📝 Bug Reporting Template

If you find a bug, report it using this format:

```
### Bug Title: [Short description]

**Component:** [Admin Analytics / Mood Tracking / Recommendations / Docker]

**Steps to Reproduce:**
1. Navigate to...
2. Click on...
3. Observe...

**Expected Behavior:**
[What should happen]

**Actual Behavior:**
[What actually happens]

**Screenshots:**
[Attach if relevant]

**Console Errors:**
[Copy from browser DevTools]

**Environment:**
- Browser: [Chrome 120 / Firefox 121 / etc.]
- OS: [Windows 11 / macOS 14 / etc.]
- Deployment: [Docker / Local]
- User Role: [Admin / Student / New User]

**Additional Context:**
[Any other relevant details]
```

---

## 🎉 Success Criteria

Phase 3 is fully tested and ready when:

✅ **All 14 test suites pass** (Admin Analytics 1-8, Mood Tracking 1-7, Recommendations 1-8, Docker 1-7, E2E 1-3)
✅ **No critical bugs** (blocking features)
✅ **Performance meets targets** (< 2s page load, < 500ms API)
✅ **Cross-browser compatible** (Chrome, Firefox, Edge)
✅ **Responsive on all devices** (desktop, tablet, mobile)
✅ **Docker deployment works** (all services healthy)
✅ **Data persists correctly** (volumes, database)
✅ **Error handling graceful** (no crashes, helpful messages)

---

## 🚀 Next Steps After Testing

Once testing is complete:

1. **Fix any bugs found** during testing
2. **Seed demo data** for showcase
3. **Record demo video** (4-5 minutes)
4. **Deploy to production** (Render/Railway/AWS)
5. **Write submission** for hackathon
6. **Polish UI/UX** (optional enhancements)
7. **Submit and celebrate!** 🎉

---

*Happy Testing! 🧪✨*

*Generated: November 12, 2025*
*Testing Guide for Phase 3 - Complete Implementation*

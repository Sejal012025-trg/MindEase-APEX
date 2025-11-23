/**
 * Phase 2 Backend Test Suite
 * Quick verification of all new endpoints
 */

import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';
let adminToken = '';
let userToken = '';
let counsellorId = '';
let appointmentId = '';
let postId = '';

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m'
};

const log = {
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  info: (msg) => console.log(`${colors.cyan}ℹ${colors.reset} ${msg}`),
  section: (msg) => console.log(`\n${colors.yellow}▶${colors.reset} ${msg}\n`)
};

// Helper function for API calls
const apiCall = async (method, endpoint, data = null, token = null) => {
  try {
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: {}
    };
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    if (data) {
      config.data = data;
    }
    
    const response = await axios(config);
    return { success: true, data: response.data };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.message || error.message 
    };
  }
};

// Test functions
async function testHealthCheck() {
  log.section('Testing Health Check');
  const result = await apiCall('GET', '/health');
  if (result.success) {
    log.success('Health check passed');
  } else {
    log.error(`Health check failed: ${result.error}`);
  }
}

async function testAuth() {
  log.section('Testing Authentication');
  
  // Register admin
  const adminReg = await apiCall('POST', '/auth/register', {
    name: 'Admin User',
    email: 'admin@mindease.com',
    password: 'admin123',
    role: 'admin'
  });
  
  if (adminReg.success) {
    log.success('Admin registered');
    adminToken = adminReg.data.token;
  } else {
    log.info('Admin might already exist, trying login...');
    const adminLogin = await apiCall('POST', '/auth/login', {
      email: 'admin@mindease.com',
      password: 'admin123'
    });
    if (adminLogin.success) {
      adminToken = adminLogin.data.token;
      log.success('Admin logged in');
    }
  }
  
  // Register user
  const userReg = await apiCall('POST', '/auth/register', {
    name: 'Test Student',
    email: 'student@test.com',
    password: 'test123'
  });
  
  if (userReg.success) {
    log.success('Student registered');
    userToken = userReg.data.token;
  } else {
    log.info('Student might already exist, trying login...');
    const userLogin = await apiCall('POST', '/auth/login', {
      email: 'student@test.com',
      password: 'test123'
    });
    if (userLogin.success) {
      userToken = userLogin.data.token;
      log.success('Student logged in');
    }
  }
}

async function testCounsellors() {
  log.section('Testing Counsellor System');
  
  // Seed counsellors
  const seed = await apiCall('POST', '/counsellors/seed', null, adminToken);
  if (seed.success) {
    log.success(`Seeded ${seed.data.count} counsellors`);
  } else {
    log.error(`Seed failed: ${seed.error}`);
  }
  
  // Get all counsellors
  const list = await apiCall('GET', '/counsellors');
  if (list.success) {
    log.success(`Retrieved ${list.data.count} counsellors`);
    if (list.data.counsellors.length > 0) {
      counsellorId = list.data.counsellors[0]._id;
      log.info(`Using counsellor: ${list.data.counsellors[0].name}`);
    }
  } else {
    log.error(`List failed: ${list.error}`);
  }
  
  // Get counsellor availability
  if (counsellorId) {
    const availability = await apiCall('GET', `/counsellors/${counsellorId}/availability`);
    if (availability.success) {
      log.success('Retrieved counsellor availability');
    } else {
      log.error(`Availability failed: ${availability.error}`);
    }
  }
}

async function testAppointments() {
  log.section('Testing Appointment System');
  
  if (!counsellorId || !userToken) {
    log.error('Skipping appointment tests - no counsellor or user token');
    return;
  }
  
  // Get counsellor availability first
  const availability = await apiCall('GET', `/counsellors/${counsellorId}/availability`);
  
  if (!availability.success || !availability.data.availability || availability.data.availability.length === 0) {
    log.error('No availability found for counsellor');
    return;
  }
  
  // Find the first available day with slots
  const firstAvailableDay = availability.data.availability.find(day => day.slots && day.slots.length > 0);
  
  if (!firstAvailableDay || !firstAvailableDay.slots || firstAvailableDay.slots.length === 0) {
    log.error('No available slots found');
    return;
  }
  
  const firstSlot = firstAvailableDay.slots[0];
  
  // Calculate a date for the matching day of week next week
  const today = new Date();
  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const targetDayIndex = daysOfWeek.indexOf(firstAvailableDay.day);
  const currentDayIndex = today.getDay();
  
  // Calculate days until target day (minimum 1 week ahead)
  let daysToAdd = (targetDayIndex - currentDayIndex + 7) % 7;
  if (daysToAdd < 7) daysToAdd += 7; // Ensure at least 1 week ahead
  
  const appointmentDate = new Date(today);
  appointmentDate.setDate(today.getDate() + daysToAdd);
  const dateString = appointmentDate.toISOString().split('T')[0];
  
  log.info(`Booking for ${firstAvailableDay.day} (${dateString}) at ${firstSlot.startTime}-${firstSlot.endTime}`);
  
  // Book appointment with available slot
  const booking = await apiCall('POST', '/appointments', {
    counsellorId,
    date: dateString,
    day: firstAvailableDay.day,
    startTime: firstSlot.startTime,
    endTime: firstSlot.endTime,
    reason: 'Test appointment for exam anxiety',
    emotionTag: 'Anxiety',
    meetingType: 'video'
  }, userToken);
  
  if (booking.success) {
    log.success('Appointment booked successfully');
    appointmentId = booking.data.appointment._id;
  } else {
    log.error(`Booking failed: ${booking.error}`);
  }
  
  // Get user appointments
  const myAppointments = await apiCall('GET', '/appointments/my-appointments', null, userToken);
  if (myAppointments.success) {
    log.success(`Retrieved ${myAppointments.data.count} appointments`);
  } else {
    log.error(`Get appointments failed: ${myAppointments.error}`);
  }
  
  // Get upcoming appointments
  const upcoming = await apiCall('GET', '/appointments/upcoming', null, userToken);
  if (upcoming.success) {
    log.success(`Retrieved ${upcoming.data.count} upcoming appointments`);
  } else {
    log.error(`Get upcoming failed: ${upcoming.error}`);
  }
}

async function testForum() {
  log.section('Testing Forum System');
  
  if (!userToken) {
    log.error('Skipping forum tests - no user token');
    return;
  }
  
  // Create post
  const post = await apiCall('POST', '/forum/posts', {
    title: 'Struggling with exam stress',
    content: 'Finals are coming up and I am feeling really overwhelmed. Any advice?',
    emotionTag: ['anxiety', 'stress'],
    category: 'Academic Stress',
    isAnonymous: false
  }, userToken);
  
  if (post.success) {
    log.success('Forum post created');
    postId = post.data.post._id;
  } else {
    log.error(`Post creation failed: ${post.error}`);
  }
  
  // Get all posts
  const posts = await apiCall('GET', '/forum/posts');
  if (posts.success) {
    log.success(`Retrieved ${posts.data.count} forum posts`);
  } else {
    log.error(`Get posts failed: ${posts.error}`);
  }
  
  // Get trending posts
  const trending = await apiCall('GET', '/forum/posts/trending');
  if (trending.success) {
    log.success(`Retrieved ${trending.data.count} trending posts`);
  } else {
    log.error(`Get trending failed: ${trending.error}`);
  }
  
  // Add reply
  if (postId) {
    const reply = await apiCall('POST', `/forum/posts/${postId}/replies`, {
      content: 'Hang in there! Try breaking down your study schedule into smaller chunks.',
      isAnonymous: false
    }, userToken);
    
    if (reply.success) {
      log.success('Reply added to post');
    } else {
      log.error(`Add reply failed: ${reply.error}`);
    }
    
    // Upvote post
    const upvote = await apiCall('PUT', `/forum/posts/${postId}/upvote`, null, userToken);
    if (upvote.success) {
      log.success('Post upvoted');
    } else {
      log.error(`Upvote failed: ${upvote.error}`);
    }
  }
}

async function testAdmin() {
  log.section('Testing Admin Dashboard');
  
  if (!adminToken) {
    log.error('Skipping admin tests - no admin token');
    return;
  }
  
  // Get dashboard stats
  const stats = await apiCall('GET', '/admin/stats', null, adminToken);
  if (stats.success) {
    log.success('Retrieved dashboard statistics');
    log.info(`Total users: ${stats.data.stats.users.total}`);
    log.info(`Total appointments: ${stats.data.stats.appointments.total}`);
    log.info(`Total forum posts: ${stats.data.stats.forum.totalPosts}`);
  } else {
    log.error(`Get stats failed: ${stats.error}`);
  }
  
  // Get emotion analytics
  const emotions = await apiCall('GET', '/admin/analytics/emotions', null, adminToken);
  if (emotions.success) {
    log.success('Retrieved emotion analytics');
  } else {
    log.error(`Get emotions failed: ${emotions.error}`);
  }
  
  // Get appointment metrics
  const appointmentMetrics = await apiCall('GET', '/admin/analytics/appointments', null, adminToken);
  if (appointmentMetrics.success) {
    log.success('Retrieved appointment metrics');
  } else {
    log.error(`Get metrics failed: ${appointmentMetrics.error}`);
  }
  
  // Get forum analytics
  const forumAnalytics = await apiCall('GET', '/admin/analytics/forum', null, adminToken);
  if (forumAnalytics.success) {
    log.success('Retrieved forum analytics');
  } else {
    log.error(`Get forum analytics failed: ${forumAnalytics.error}`);
  }
}

// Run all tests
async function runTests() {
  console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   🧪 MindEase Phase 2 Backend Test Suite            ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
  `);
  
  try {
    await testHealthCheck();
    await testAuth();
    await testCounsellors();
    await testAppointments();
    await testForum();
    await testAdmin();
    
    console.log(`\n${colors.green}╔═══════════════════════════════════════════════════════╗${colors.reset}`);
    console.log(`${colors.green}║           ✓ All Tests Completed!                      ║${colors.reset}`);
    console.log(`${colors.green}╚═══════════════════════════════════════════════════════╝${colors.reset}\n`);
  } catch (error) {
    log.error(`Test suite failed: ${error.message}`);
  }
}

// Check if server is running
const checkServer = async () => {
  try {
    await axios.get(`${BASE_URL}/health`);
    return true;
  } catch (error) {
    return false;
  }
};

// Main execution
(async () => {
  const serverRunning = await checkServer();
  
  if (!serverRunning) {
    console.log(`${colors.red}❌ Server is not running!${colors.reset}`);
    console.log(`${colors.yellow}Please start the server first:${colors.reset}`);
    console.log(`   cd mindease-backend`);
    console.log(`   npm run dev\n`);
    process.exit(1);
  }
  
  await runTests();
})();

## 🔐 APEX Login Troubleshooting Guide

### Quick Solutions for Login Issues:

#### 1. **First Time User? Register First:**
```
Email: test@apex.com
Password: apex123
Name: Test User
```

#### 2. **Default Test Credentials:**
Try these if you've registered before:
```
Email: test@example.com
Password: password123
```

#### 3. **Common Issues & Solutions:**

**🚨 "Invalid Credentials" Error:**
- Make sure email and password are correct
- Password is case-sensitive
- Check for extra spaces
- Try registering a new account first

**🚨 "Network Error":**
- Backend running? Check: http://localhost:5000
- Frontend running? Check: http://localhost:3000
- Try refreshing the page

**🚨 "Loading Forever":**
- Clear browser cache and cookies
- Try incognito/private mode
- Check browser developer console (F12)

#### 4. **Quick Fix Steps:**

1. **Clear Browser Data:**
   - Press Ctrl+Shift+Delete
   - Clear cookies and site data
   - Refresh page

2. **Register New Account:**
   - Use a different email
   - Password must be 6+ characters
   - Fill all required fields

3. **Check Services:**
   ```
   Frontend: http://localhost:3000
   Backend API: http://localhost:5000
   ```

#### 5. **Emergency Login Method:**
If still having issues, try these test credentials:

**Option A:** Create new account
```
Name: APEX User
Email: apex-user@test.com  
Password: apex2024
```

**Option B:** Use demo account
```
Email: demo@apex.com
Password: demo123
```

### 🔧 Technical Solutions:

1. **Browser Issues:**
   - Try different browser
   - Disable ad blockers
   - Enable JavaScript

2. **Network Issues:**
   - Check internet connection
   - Disable VPN if active
   - Try different network

3. **Server Issues:**
   - Wait 30 seconds and retry
   - Close and restart application
   - Check server logs

### 🆘 Still Not Working?

1. Try the demo mode (if available)
2. Use anonymous chat feature
3. Check browser console for error messages
4. Verify all required fields are filled

### ✅ Success Indicators:
- Page redirects to dashboard
- You see welcome message
- Chat interface loads
- Profile shows your name

---
*If none of these work, the issue may be temporary. Try again in a few minutes.*
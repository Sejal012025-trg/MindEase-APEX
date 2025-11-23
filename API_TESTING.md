# MindEase API Testing Guide

## PowerShell Testing Commands

### 🔐 Authentication Endpoints

#### 1. Register New User
```powershell
$registerBody = @{
    name = "John Doe"
    email = "john@example.com"
    password = "password123"
} | ConvertTo-Json

$registerResponse = Invoke-RestMethod `
    -Uri "http://localhost:5000/api/auth/register" `
    -Method Post `
    -Body $registerBody `
    -ContentType "application/json"

# Save token for later use
$token = $registerResponse.token
Write-Host "Token: $token"
```

#### 2. Login User
```powershell
$loginBody = @{
    email = "john@example.com"
    password = "password123"
} | ConvertTo-Json

$loginResponse = Invoke-RestMethod `
    -Uri "http://localhost:5000/api/auth/login" `
    -Method Post `
    -Body $loginBody `
    -ContentType "application/json"

$token = $loginResponse.token
Write-Host "Token: $token"
```

#### 3. Get Current User (Protected)
```powershell
$headers = @{
    Authorization = "Bearer $token"
}

$userResponse = Invoke-RestMethod `
    -Uri "http://localhost:5000/api/auth/me" `
    -Method Get `
    -Headers $headers

$userResponse | ConvertTo-Json
```

---

### 💬 Chat Endpoints

#### 1. Send Message (Anonymous)
```powershell
$chatBody = @{
    message = "I feel very anxious about my upcoming exams"
} | ConvertTo-Json

$chatResponse = Invoke-RestMethod `
    -Uri "http://localhost:5000/api/chat" `
    -Method Post `
    -Body $chatBody `
    -ContentType "application/json"

# Save session ID
$sessionId = $chatResponse.sessionId
Write-Host "Session ID: $sessionId"
Write-Host "Detected Emotion: $($chatResponse.userMessage.emotion)"
Write-Host "Bot Response: $($chatResponse.botResponse.text)"
```

#### 2. Send Message (Authenticated)
```powershell
$headers = @{
    Authorization = "Bearer $token"
}

$chatBody = @{
    message = "I'm feeling much better now"
    sessionId = $sessionId
} | ConvertTo-Json

$chatResponse = Invoke-RestMethod `
    -Uri "http://localhost:5000/api/chat" `
    -Method Post `
    -Body $chatBody `
    -ContentType "application/json" `
    -Headers $headers

$chatResponse | ConvertTo-Json
```

#### 3. Get Chat History
```powershell
$historyResponse = Invoke-RestMethod `
    -Uri "http://localhost:5000/api/chat/history/$sessionId" `
    -Method Get

$historyResponse.chat.messages | ForEach-Object {
    Write-Host "[$($_.sender)]: $($_.text)"
}
```

#### 4. Get User Chat Sessions (Protected)
```powershell
$headers = @{
    Authorization = "Bearer $token"
}

$sessionsResponse = Invoke-RestMethod `
    -Uri "http://localhost:5000/api/chat/sessions" `
    -Method Get `
    -Headers $headers

$sessionsResponse.sessions | ConvertTo-Json
```

---

### 📚 Resource Endpoints

#### 1. Get All Resources
```powershell
$resourcesResponse = Invoke-RestMethod `
    -Uri "http://localhost:5000/api/resources" `
    -Method Get

Write-Host "Total Resources: $($resourcesResponse.count)"
$resourcesResponse.resources | Select-Object title, category | Format-Table
```

#### 2. Filter Resources by Emotion
```powershell
$anxietyResources = Invoke-RestMethod `
    -Uri "http://localhost:5000/api/resources?emotion=anxiety" `
    -Method Get

Write-Host "Anxiety Resources: $($anxietyResources.count)"
$anxietyResources.resources | Select-Object title, emotionTag | Format-Table
```

#### 3. Filter Resources by Category
```powershell
$meditationResources = Invoke-RestMethod `
    -Uri "http://localhost:5000/api/resources?category=meditation" `
    -Method Get

$meditationResources.resources | Select-Object title, readTime | Format-Table
```

#### 4. Filter with Multiple Parameters
```powershell
$filteredResources = Invoke-RestMethod `
    -Uri "http://localhost:5000/api/resources?emotion=anxiety&category=breathing&limit=5" `
    -Method Get

$filteredResources.resources | ConvertTo-Json
```

#### 5. Get Single Resource
```powershell
# First get all resources to get an ID
$allResources = Invoke-RestMethod -Uri "http://localhost:5000/api/resources" -Method Get
$firstResourceId = $allResources.resources[0]._id

$singleResource = Invoke-RestMethod `
    -Uri "http://localhost:5000/api/resources/$firstResourceId" `
    -Method Get

$singleResource.resource | ConvertTo-Json
```

#### 6. Seed Resources
```powershell
$seedResponse = Invoke-RestMethod `
    -Uri "http://localhost:5000/api/resources/seed" `
    -Method Post

Write-Host "Seeded $($seedResponse.count) resources"
```

---

### 🤖 AI Service Endpoints

#### 1. Detect Emotion
```powershell
$emotionBody = @{
    message = "I feel so happy and excited about the future!"
} | ConvertTo-Json

$emotionResponse = Invoke-RestMethod `
    -Uri "http://localhost:8000/emotion/" `
    -Method Post `
    -Body $emotionBody `
    -ContentType "application/json"

Write-Host "Detected Emotion: $($emotionResponse.emotion)"
Write-Host "Confidence: $($emotionResponse.confidence * 100)%"
Write-Host "`nTop 5 Emotions:"
$emotionResponse.all_emotions | ForEach-Object {
    Write-Host "  - $($_.emotion): $($_.confidence * 100)%"
}
```

#### 2. Test Multiple Emotions
```powershell
$testMessages = @(
    "I'm so stressed about my exams",
    "I feel incredibly happy today!",
    "I'm really angry about this situation",
    "I'm scared and worried",
    "I feel grateful for my friends"
)

foreach ($msg in $testMessages) {
    $body = @{ message = $msg } | ConvertTo-Json
    $response = Invoke-RestMethod `
        -Uri "http://localhost:8000/emotion/" `
        -Method Post `
        -Body $body `
        -ContentType "application/json"
    
    Write-Host "`nMessage: $msg"
    Write-Host "Emotion: $($response.emotion) ($([math]::Round($response.confidence * 100, 2))%)"
}
```

#### 3. Health Check
```powershell
$healthResponse = Invoke-RestMethod `
    -Uri "http://localhost:8000/health" `
    -Method Get

$healthResponse | ConvertTo-Json
```

#### 4. Root Endpoint
```powershell
$rootResponse = Invoke-RestMethod `
    -Uri "http://localhost:8000/" `
    -Method Get

$rootResponse | ConvertTo-Json
```

---

### 🏥 Health Check Endpoints

#### Backend Health
```powershell
$backendHealth = Invoke-RestMethod `
    -Uri "http://localhost:5000/api/health" `
    -Method Get

$backendHealth | ConvertTo-Json
```

#### Backend Root
```powershell
$backendRoot = Invoke-RestMethod `
    -Uri "http://localhost:5000/" `
    -Method Get

$backendRoot | ConvertTo-Json
```

---

## Complete Test Suite

### Full Flow Test
```powershell
# Test complete user flow
Write-Host "=== MindEase API Test Suite ===" -ForegroundColor Cyan

# 1. Register
Write-Host "`n1. Testing Registration..." -ForegroundColor Yellow
$registerBody = @{
    name = "Test User"
    email = "test_$(Get-Random)@example.com"
    password = "test123"
} | ConvertTo-Json

try {
    $registerResponse = Invoke-RestMethod `
        -Uri "http://localhost:5000/api/auth/register" `
        -Method Post `
        -Body $registerBody `
        -ContentType "application/json"
    
    $token = $registerResponse.token
    Write-Host "✓ Registration successful" -ForegroundColor Green
} catch {
    Write-Host "✗ Registration failed: $_" -ForegroundColor Red
    exit
}

# 2. Send Chat Message
Write-Host "`n2. Testing Chat..." -ForegroundColor Yellow
$chatBody = @{
    message = "I'm feeling anxious about my studies"
} | ConvertTo-Json

try {
    $chatResponse = Invoke-RestMethod `
        -Uri "http://localhost:5000/api/chat" `
        -Method Post `
        -Body $chatBody `
        -ContentType "application/json" `
        -Headers @{ Authorization = "Bearer $token" }
    
    Write-Host "✓ Chat successful" -ForegroundColor Green
    Write-Host "  Emotion: $($chatResponse.userMessage.emotion)"
    Write-Host "  Response: $($chatResponse.botResponse.text.Substring(0, 50))..."
    
    $sessionId = $chatResponse.sessionId
} catch {
    Write-Host "✗ Chat failed: $_" -ForegroundColor Red
}

# 3. Get Resources
Write-Host "`n3. Testing Resources..." -ForegroundColor Yellow
try {
    $resourcesResponse = Invoke-RestMethod `
        -Uri "http://localhost:5000/api/resources?emotion=anxiety&limit=3" `
        -Method Get
    
    Write-Host "✓ Resources retrieved: $($resourcesResponse.count)" -ForegroundColor Green
    $resourcesResponse.resources | Select-Object title | ForEach-Object {
        Write-Host "  - $($_.title)"
    }
} catch {
    Write-Host "✗ Resources failed: $_" -ForegroundColor Red
}

# 4. Get Chat History
Write-Host "`n4. Testing Chat History..." -ForegroundColor Yellow
try {
    $historyResponse = Invoke-RestMethod `
        -Uri "http://localhost:5000/api/chat/history/$sessionId" `
        -Method Get
    
    Write-Host "✓ History retrieved: $($historyResponse.chat.messages.Count) messages" -ForegroundColor Green
} catch {
    Write-Host "✗ History failed: $_" -ForegroundColor Red
}

# 5. AI Service Direct Test
Write-Host "`n5. Testing AI Service..." -ForegroundColor Yellow
$emotionBody = @{
    message = "I feel great today!"
} | ConvertTo-Json

try {
    $emotionResponse = Invoke-RestMethod `
        -Uri "http://localhost:8000/emotion/" `
        -Method Post `
        -Body $emotionBody `
        -ContentType "application/json"
    
    Write-Host "✓ Emotion detection successful" -ForegroundColor Green
    Write-Host "  Detected: $($emotionResponse.emotion) ($([math]::Round($emotionResponse.confidence * 100, 2))%)"
} catch {
    Write-Host "✗ Emotion detection failed: $_" -ForegroundColor Red
}

Write-Host "`n=== All Tests Complete ===" -ForegroundColor Cyan
```

---

## Error Testing

### Test Invalid Credentials
```powershell
$invalidLogin = @{
    email = "wrong@example.com"
    password = "wrongpassword"
} | ConvertTo-Json

try {
    Invoke-RestMethod `
        -Uri "http://localhost:5000/api/auth/login" `
        -Method Post `
        -Body $invalidLogin `
        -ContentType "application/json"
} catch {
    Write-Host "Expected error: $_" -ForegroundColor Yellow
}
```

### Test Invalid Token
```powershell
$headers = @{
    Authorization = "Bearer invalid_token_here"
}

try {
    Invoke-RestMethod `
        -Uri "http://localhost:5000/api/auth/me" `
        -Method Get `
        -Headers $headers
} catch {
    Write-Host "Expected error: $_" -ForegroundColor Yellow
}
```

### Test Empty Message
```powershell
$emptyMessage = @{
    message = ""
} | ConvertTo-Json

try {
    Invoke-RestMethod `
        -Uri "http://localhost:5000/api/chat" `
        -Method Post `
        -Body $emptyMessage `
        -ContentType "application/json"
} catch {
    Write-Host "Expected error: $_" -ForegroundColor Yellow
}
```

---

## Bulk Testing

### Test 10 Random Messages
```powershell
$messages = @(
    "I'm so happy!",
    "I feel sad and lonely",
    "This makes me angry",
    "I'm scared about the future",
    "I'm grateful for everything",
    "I feel anxious all the time",
    "I love my life right now",
    "I'm disappointed with the results",
    "I'm optimistic about tomorrow",
    "I feel surprised by this news"
)

Write-Host "Testing $($messages.Count) messages..." -ForegroundColor Cyan

foreach ($msg in $messages) {
    $body = @{ message = $msg } | ConvertTo-Json
    $response = Invoke-RestMethod `
        -Uri "http://localhost:8000/emotion/" `
        -Method Post `
        -Body $body `
        -ContentType "application/json"
    
    Write-Host "`n'$msg'"
    Write-Host "→ $($response.emotion) ($([math]::Round($response.confidence * 100, 2))%)" -ForegroundColor Green
}
```

---

## Performance Testing

### Measure Response Time
```powershell
$stopwatch = [System.Diagnostics.Stopwatch]::StartNew()

$body = @{ message = "I feel anxious" } | ConvertTo-Json
$response = Invoke-RestMethod `
    -Uri "http://localhost:8000/emotion/" `
    -Method Post `
    -Body $body `
    -ContentType "application/json"

$stopwatch.Stop()
Write-Host "Response Time: $($stopwatch.ElapsedMilliseconds)ms"
```

---

## Save Test Results

### Export to JSON
```powershell
$testResults = @{
    timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    tests = @()
}

# Run tests and save results
$messages = @("I'm happy", "I'm sad", "I'm angry")

foreach ($msg in $messages) {
    $body = @{ message = $msg } | ConvertTo-Json
    $response = Invoke-RestMethod `
        -Uri "http://localhost:8000/emotion/" `
        -Method Post `
        -Body $body `
        -ContentType "application/json"
    
    $testResults.tests += @{
        message = $msg
        emotion = $response.emotion
        confidence = $response.confidence
    }
}

$testResults | ConvertTo-Json -Depth 10 | Out-File "test-results.json"
Write-Host "Results saved to test-results.json"
```

---

**Use these commands to test your MindEase API thoroughly!**

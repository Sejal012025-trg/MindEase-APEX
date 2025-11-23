# 🏥 Health-Focused RAG Chatbot with Medical Information Retrieval

## Overview

This is a specialized **Health-Focused Retrieval-Augmented Generation (RAG)** chatbot that:
1. Searches verified medical sources in real-time for current health information
2. Uses OpenAI GPT-4o to generate evidence-based health answers
3. Focuses on physical health, mental health, wellness, and medical conditions
4. Always includes disclaimers and recommends professional consultation when needed
5. Sources from Mayo Clinic, Healthline, NHS, WebMD, and NIH databases

## Features

✅ **Medical Source Priority**: Searches Mayo Clinic, Healthline, NHS, WebMD, NIH, PubMed
✅ **Health Specialization**: Optimized for physical health, mental health, and wellness
✅ **Evidence-Based**: GPT-4o generates answers only from verified medical sources
✅ **Professional Disclaimers**: Includes recommendations for healthcare provider consultation
✅ **Mental Health Focus**: Special emphasis on mental health and psychological wellness
✅ **Current Information**: Real-time search ensures latest medical guidelines
✅ **Error Handling**: Comprehensive error handling for API failures
✅ **Interactive CLI**: Easy-to-use command-line interface
✅ **API Key Validation**: Checks all required credentials before starting

## Prerequisites

- Python 3.8+
- Active Google Cloud Project with Custom Search API enabled
- OpenAI API key
- Internet connection for real-time searches

## Setup Instructions

### Step 1: Install Dependencies

```bash
cd C:\Users\pradn\OneDrive\Desktop\MindEase_new\Acode
pip install -r requirements-rag.txt
```

### Step 2: Get Google API Credentials

1. **Create Google Cloud Project:**
   - Go to https://console.cloud.google.com/
   - Create a new project
   - Enable the "Custom Search API"

2. **Get API Key:**
   - Go to "Credentials" → "Create Credentials" → "API Key"
   - Copy the API key

3. **Create Custom Search Engine (CSE):**
   - Go to https://programmablesearchengine.google.com/
   - Create a new search engine (search entire web)
   - Copy the "Search Engine ID" (cx parameter)

### Step 3: Get OpenAI API Key

1. Visit https://platform.openai.com/api-keys
2. Create a new API key
3. Copy the key (starts with `sk-`)

### Step 4: Configure Environment Variables

**Option A: Create .env file (Recommended)**
```bash
# Copy template
cp .env.rag .env.rag

# Edit .env.rag and add your keys:
OPENAI_API_KEY=sk-your-key-here
GOOGLE_API_KEY=your-google-api-key
GOOGLE_CSE_ID=your-search-engine-id
```

**Option B: Set as system environment variables**
```powershell
# PowerShell
$env:OPENAI_API_KEY="sk-your-key-here"
$env:GOOGLE_API_KEY="your-google-api-key"
$env:GOOGLE_CSE_ID="your-search-engine-id"
```

## Usage

### Run the Chatbot

```bash
python rag_chatbot.py
```

### Example Interaction

```
❓ Ask a health question: What are the symptoms of anxiety?

🔍 Searching medical sources for: 'What are the symptoms of anxiety?'...
  ✓ Found source 1: Anxiety Disorders - Mayo Clinic
  ✓ Found source 2: Anxiety Symptoms - Healthline
  ✓ Found source 3: Generalized Anxiety Disorder - NHS
  ✓ Found source 4: Anxiety - NIH/PubMed
  ✓ Found source 5: Anxiety Disorders Guide - WebMD

🤖 Generating health-informed answer from OpenAI...
✅ Health information generated successfully

📋 HEALTH INFORMATION:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Based on mental health resources, anxiety disorders present with 
various symptoms that can affect physical and emotional well-being.

Physical symptoms include:
- Rapid heartbeat and chest pain
- Trembling or shaking
- Excessive sweating
- Difficulty breathing

Psychological symptoms include:
- Persistent worry or fear
- Difficulty concentrating
- Sleep disturbances
- Irritability

Source: Mayo Clinic, NHS, WebMD

⚠️ DISCLAIMER: This information is for educational purposes. 
If you're experiencing anxiety symptoms, please consult a mental 
health professional or your healthcare provider for personalized 
guidance and treatment options.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## How It Works

### 1. **API Key Validation**
- Loads from `.env` file using `load_dotenv()`
- Checks for OPENAI_API_KEY, GOOGLE_API_KEY, GOOGLE_CSE_ID
- Exits if any key is missing

### 2. **Medical Source Search**
```python
get_google_search_results(query)
├── Prioritizes medical sources:
│   ├── site:mayo.edu (Mayo Clinic)
│   ├── site:healthline.com
│   ├── site:webmd.com
│   ├── site:nhs.uk (UK National Health Service)
│   ├── site:medlineplus.gov
│   └── site:ncbi.nlm.nih.gov (NIH/PubMed)
├── Executes search with top 5 results
├── Extracts titles, links, and snippets
└── Returns combined medical context string
```

### 3. **Health-Informed Answer Generation**
```python
get_answer_from_context(question, context)
├── Creates health-specific system prompt:
│   ├── Ensures evidence-based responses
│   ├── Prevents medical advice from replacing professional care
│   ├── Emphasizes mental health support importance
│   └── Includes medical disclaimers
├── Adds medical context as input
├── Adds user health question
├── Calls GPT-4o (temperature=0.5 for factual accuracy)
└── Returns evidence-based health answer with disclaimer
```

### 4. **Main Loop**
```
while user != exit:
├── Get user health question
├── Search verified medical sources
├── Generate evidence-based answer
├── Display formatted result with sources
└── Include professional consultation disclaimer
```

## Architecture

```
User Health Question
    ↓
[Validation Check]
    ↓
[Google Custom Search with Medical Source Priority]
    ↓ (Get snippets from Mayo, NHS, WebMD, etc.)
    ↓
[OpenAI GPT-4o with Health-Specific System Prompt]
    ↓ (with medical context + temperature=0.5 for accuracy)
    ↓
Evidence-Based Answer + Medical Disclaimers + Sources
    ↓
Display to User
```

## Medical Sources Prioritized

The chatbot searches these trusted medical sources:
- 🏥 **Mayo Clinic** (mayo.edu) - Top medical institution
- 🏥 **WebMD** (webmd.com) - Comprehensive health information
- 🏥 **NHS** (nhs.uk) - UK National Health Service (evidence-based)
- 🏥 **Healthline** (healthline.com) - Medical reviews and information
- 🏥 **MedlinePlus** (medlineplus.gov) - US National Library of Medicine
- 🏥 **NIH/PubMed** (ncbi.nlm.nih.gov) - Scientific research database

## Error Handling

The script includes comprehensive error handling for:
- Missing API keys (fatal error, exit gracefully)
- Google Search API errors (HttpError)
- OpenAI API errors (APIError)
- Network issues (general Exception)
- Invalid user input

## Example Queries

The health-focused RAG chatbot works best for:

### ✅ **Physical Health Questions**
- "What are the symptoms of diabetes?"
- "How is hypertension treated?"
- "What are the side effects of aspirin?"
- "What is the common cold treatment?"
- "What are signs of heart disease?"

### ✅ **Mental Health Questions**
- "What are symptoms of depression?"
- "How can I manage anxiety?"
- "What is bipolar disorder?"
- "What therapies help with PTSD?"
- "How can I improve my mental health?"

### ✅ **Wellness & Prevention**
- "What are the benefits of exercise?"
- "How much sleep do I need?"
- "What foods are good for brain health?"
- "How can I reduce stress?"
- "What are good sleep hygiene practices?"

### ✅ **Medical Conditions**
- "What is rheumatoid arthritis?"
- "How is COVID-19 diagnosed?"
- "What are treatment options for asthma?"
- "What causes migraines?"
- "How is type 2 diabetes managed?"

### ✅ **Medications & Treatments**
- "How do antidepressants work?"
- "What is cognitive behavioral therapy?"
- "What are options for pain management?"
- "How does physical therapy help?"
- "What are non-invasive treatments?"

### ❌ **Not Ideal For**
- Personal medical diagnosis (needs professional exam)
- Emergency medical advice (seek immediate care)
- Personalized treatment plans (needs doctor consultation)
- Drug interactions for specific medications (ask pharmacist)
- Surgical decisions (needs surgeon consultation)

**IMPORTANT:** This chatbot provides information only. For any personal health concerns, always consult a healthcare provider.

## Important Medical Disclaimers

### ⚠️ **This chatbot is for informational purposes only**

**NEVER:**
- Use this to diagnose yourself (needs professional medical exam)
- Delay seeking emergency care (call 911 or go to ER for emergencies)
- Stop medications without doctor approval
- Use this as a substitute for professional mental health care
- Rely on this for serious symptoms

**ALWAYS:**
- Consult a healthcare provider for personal medical concerns
- Seek immediate care for emergency symptoms
- Work with mental health professionals for psychological issues
- Verify information from your doctor
- Report serious side effects to medical professionals

### Mental Health Crisis Support

If you're in crisis:
- **National Suicide Prevention Lifeline**: 988 (call or text)
- **Crisis Text Line**: Text HOME to 741741
- **International Association for Suicide Prevention**: https://www.iasp.info/resources/Crisis_Centres/
- **Go to nearest emergency room** for immediate help

### When to Seek Professional Help

Seek immediate professional medical attention for:
- Chest pain or difficulty breathing
- Severe allergic reactions
- Loss of consciousness
- Severe bleeding
- Sudden vision changes
- Suicidal thoughts
- Severe mental health symptoms

## Troubleshooting

### Error: "OPENAI_API_KEY not found"
- Check `.env.rag` file exists in script directory
- Verify API key is correctly copied
- No spaces around the `=` sign
- Must have valid OpenAI account with API access

### Error: "GOOGLE_API_KEY not found"
- Ensure Google Cloud API key is generated
- Check Custom Search API is enabled in Cloud Console
- Verify you have quota remaining (free tier: 100/day)

### Error: "GOOGLE_CSE_ID not found"
- Create Custom Search Engine at https://programmablesearchengine.google.com/
- Copy the "Search Engine ID" (cx parameter)
- Ensure it's searching the entire web, not specific sites

### Error: "No medical sources found for this query"
- Query may be too specific or use medical jargon not in our sources
- Try simpler phrasing: "anxiety symptoms" instead of "generalized anxiety disorder with comorbid depression"
- Some medical topics may not be well-covered in free search results

### Error: "Rate limit exceeded"
- OpenAI: Wait a few seconds before next query (rate limit: 3 requests/minute on free tier)
- Google: Custom Search free tier allows 100 queries/day
- Upgrade to paid plans for higher limits

### Error: "403 Forbidden - Custom Search API"
- Check your Google Cloud quota
- Verify API is enabled in Cloud Console
- Ensure correct API key is being used

## Upgrade to Production

For production use:

1. **Use environment variables** instead of .env file
2. **Add rate limiting** to prevent abuse
3. **Implement caching** for frequent queries
4. **Add logging** for audit trails
5. **Use API key rotation** for security
6. **Monitor API costs** (especially OpenAI)
7. **Add result validation** for accuracy
8. **Add medical disclaimer widget** to UI
9. **Implement crisis detection** for suicide/harm keywords
10. **Add symptom triage logic** to recommend ER vs doctor

## API Costs

- **Google Custom Search**: Free tier (100 queries/day), then $5 per 1000 queries
- **OpenAI GPT-4o**: ~$0.03 per 1K input tokens, ~$0.06 per 1K output tokens
- Typical health query: $0.002 - $0.02 per response (depends on context length)

## Files

- `rag_chatbot.py` - Main health-focused chatbot script
- `requirements-rag.txt` - Python dependencies
- `.env.rag` - Environment variable template (copy to `.env`)
- `RAG_CHATBOT_README.md` - This documentation

## Next Steps

1. ✅ Set up Google API credentials
2. ✅ Get OpenAI API key
3. ✅ Install dependencies: `pip install -r requirements-rag.txt`
4. ✅ Configure `.env` file with your API keys
5. ✅ Run the chatbot: `python rag_chatbot.py`
6. ✅ Ask health questions and explore!

## Integration with MindEase App

To integrate this health RAG chatbot with the MindEase web app:

1. **Create a REST API endpoint** in your Node.js backend
2. **Route requests** to the Python RAG service via subprocess or HTTP
3. **Display results** in the Chat.jsx component
4. **Add health badge** to distinguish from APEX chatbot responses
5. **Show medical source citations** in chat bubbles

Example integration point:
```javascript
// chatController.js
router.post('/api/chat/health', async (req, res) => {
  // Call Python RAG chatbot
  // Return health-informed response with sources
});
```

## Support & Issues

For problems:
- Check all API keys are valid and in `.env` file
- Verify internet connection is active
- Review error messages carefully
- Check API quota limits in Google Cloud Console
- Ensure dependencies installed: `pip install -r requirements-rag.txt`
- Test with simple queries first (e.g., "What is diabetes?")

## Medical Liability Notice

This tool is provided for educational and informational purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always consult with a qualified healthcare provider for medical concerns.

---

**Built with:** Python 3.8+, Google Custom Search API, OpenAI GPT-4o, python-dotenv
**Version:** 1.0 (Health-Focused)
**Status:** Production Ready ✅
**Last Updated:** November 14, 2025

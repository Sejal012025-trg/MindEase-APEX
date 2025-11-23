# ═══════════════════════════════════════════════════════════════════════════
# APEX Integrated Chatbot - Environment Configuration
# ═══════════════════════════════════════════════════════════════════════════
# 
# This file contains all configuration needed to run the APEX integrated 
# mental health chatbot with OpenAI and HuggingFace integration.
#
# Copy this to .env and fill in your actual API keys for full functionality.
#

# ═══════════════════════════════════════════════════════════════════════════
# AI/LLM SERVICE KEYS
# ═══════════════════════════════════════════════════════════════════════════

# OpenAI API Key - Required for advanced conversational AI and emotion-aware responses
# Get yours at: https://platform.openai.com/api-keys
OPENAI_API_KEY=

# HuggingFace Hub API Token - For transformer models and advanced NLP
# Get yours at: https://huggingface.co/settings/tokens
HUGGINGFACEHUB_API_TOKEN=
# ═══════════════════════════════════════════════════════════════════════════
# FLASK CONFIGURATION
# ═══════════════════════════════════════════════════════════════════════════

FLASK_ENV=development
FLASK_DEBUG=True
FLASK_PORT=8002

# ═══════════════════════════════════════════════════════════════════════════
# SERVER & CORS CONFIGURATION
# ═══════════════════════════════════════════════════════════════════════════

# CORS origins allowed to access the chatbot API
# Add your frontend URLs here
CORS_ORIGINS=http://localhost:3000,http://localhost:3001,http://localhost:5173

# Backend server configuration
BACKEND_URL=http://localhost:5000
BACKEND_API_URL=http://localhost:5000/api

# ═══════════════════════════════════════════════════════════════════════════
# AI MODEL CONFIGURATION
# ═══════════════════════════════════════════════════════════════════════════

# Emotion detection model (HuggingFace model ID)
EMOTION_MODEL=bhadresh-savani/distilbert-base-uncased-emotion

# LLM model configuration
LLM_MODEL=gpt-3.5-turbo-instruct
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=150

# Memory configuration for conversation context
MEMORY_TYPE=ConversationBufferMemory
MEMORY_CONTEXT_WINDOW=4

# ═══════════════════════════════════════════════════════════════════════════
# CHATBOT BEHAVIOR CONFIGURATION
# ═══════════════════════════════════════════════════════════════════════════

# Response generation parameters
RESPONSE_TIMEOUT=5
MAX_CONVERSATION_MEMORY=50
MIN_CONFIDENCE_THRESHOLD=0.3
HIGH_STRESS_THRESHOLD=0.7
CRISIS_DETECTION_ENABLED=True

# ═══════════════════════════════════════════════════════════════════════════
# LOGGING CONFIGURATION
# ═══════════════════════════════════════════════════════════════════════════

LOG_LEVEL=INFO
LOG_FILE=apex_chatbot.log
LOG_FORMAT=%(asctime)s - %(name)s - %(levelname)s - %(message)s

# ═══════════════════════════════════════════════════════════════════════════
# DATABASE CONFIGURATION (Optional)
# ═══════════════════════════════════════════════════════════════════════════

# MongoDB connection for conversation history and user profiles
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mindease
MONGODB_DB_NAME=mindease_chatbot

# Redis connection for caching (optional)
REDIS_URL=redis://localhost:6379/0

# ═══════════════════════════════════════════════════════════════════════════
# EXTERNAL INTEGRATION CONFIGURATION
# ═══════════════════════════════════════════════════════════════════════════

# GitHub repository for chatbot models
# Source: pandeyanuradha/Chatbot-for-mental-health
EXTERNAL_REPO_PATH=./chatbot_models

# Dataset configuration
DATASET_SOURCE=https://www.kaggle.com/datasets/narendrasingh12/mental-health-faq-chatbot-dataset
DATASET_CACHE_DIR=./datasets

# ═══════════════════════════════════════════════════════════════════════════
# CRISIS & SAFETY CONFIGURATION
# ═══════════════════════════════════════════════════════════════════════════

# Emergency contact information by region
CRISIS_CONTACT_US=988
CRISIS_CONTACT_UK=116 123
CRISIS_CONTACT_INDIA=+91-22-27546669

# Enable/disable crisis intervention features
CRISIS_INTERVENTION_ENABLED=True
PROFESSIONAL_HELP_SUGGESTION_ENABLED=True

# ═══════════════════════════════════════════════════════════════════════════
# SECURITY CONFIGURATION
# ═══════════════════════════════════════════════════════════════════════════

# API rate limiting
RATE_LIMIT_ENABLED=True
RATE_LIMIT_REQUESTS=100
RATE_LIMIT_WINDOW=3600

# Authentication (optional)
API_KEY_REQUIRED=False
API_KEY=your-secret-api-key-here

# ═══════════════════════════════════════════════════════════════════════════
# DEVELOPMENT & TESTING CONFIGURATION
# ═══════════════════════════════════════════════════════════════════════════

# Enable test mode with predefined responses
TEST_MODE=False

# Mock external API calls (for testing without actual API keys)
MOCK_EXTERNAL_APIS=False

# ═══════════════════════════════════════════════════════════════════════════
# NOTES
# ═══════════════════════════════════════════════════════════════════════════
#
# 1. SECURITY WARNING: Never commit actual API keys to version control!
#    This .env.example file is just a template.
#
# 2. OpenAI API Key:
#    - Sign up at https://platform.openai.com
#    - Go to API keys section
#    - Create a new secret key
#    - Add cost limits in your account settings for safety
#
# 3. HuggingFace Token:
#    - Create account at https://huggingface.co
#    - Go to https://huggingface.co/settings/tokens
#    - Create a read token for model access
#
# 4. For production deployment:
#    - Use environment variables instead of .env file
#    - Implement proper API key rotation
#    - Use secrets management system (AWS Secrets Manager, Azure Key Vault, etc.)
#    - Enable rate limiting and authentication
#
# 5. CORS Origins:
#    - Add your frontend URLs for development and production
#    - Use wildcards carefully in production
#
# 6. Database:
#    - MongoDB is optional but recommended for conversation history
#    - Redis improves response caching and performance
#
# 7. Crisis Features:
#    - Always keep crisis detection enabled in production
#    - Ensure emergency contact information is up-to-date
#    - Test crisis detection regularly with safe keywords
#

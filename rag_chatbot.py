#!/usr/bin/env python3
"""
Health-focused Real-time Retrieval-Augmented Generation (RAG) Chatbot
Specialized for health, medical, and mental health questions
Uses Google Custom Search API for real-time medical information retrieval
and OpenAI GPT-4o for accurate health-related answer generation
"""

import os
import sys
from dotenv import load_dotenv
import openai
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError

# ==================== PART 1: API KEY LOADING & VALIDATION ====================

def load_and_validate_api_keys():
    """
    Load API keys from .env file and validate all required keys are present
    """
    # Load environment variables from .env file
    load_dotenv()
    
    # Get API keys
    openai_api_key = os.getenv('OPENAI_API_KEY')
    google_api_key = os.getenv('GOOGLE_API_KEY')
    google_cse_id = os.getenv('GOOGLE_CSE_ID')
    
    # Validate all keys are present
    missing_keys = []
    
    if not openai_api_key:
        missing_keys.append('OPENAI_API_KEY')
    if not google_api_key:
        missing_keys.append('GOOGLE_API_KEY')
    if not google_cse_id:
        missing_keys.append('GOOGLE_CSE_ID')
    
    if missing_keys:
        print("\n❌ FATAL ERROR: Missing required API keys!")
        print(f"Please set the following environment variables in your .env file:")
        for key in missing_keys:
            print(f"  - {key}")
        print("\nCreate a .env file in the same directory as this script with:")
        print("  OPENAI_API_KEY=your_openai_key")
        print("  GOOGLE_API_KEY=your_google_api_key")
        print("  GOOGLE_CSE_ID=your_custom_search_engine_id")
        sys.exit(1)
    
    # Set OpenAI API key
    openai.api_key = openai_api_key
    
    print("✅ All API keys loaded successfully!")
    return openai_api_key, google_api_key, google_cse_id

# ==================== PART 2: GOOGLE SEARCH FUNCTION ====================

def get_google_search_results(query_string, google_api_key, google_cse_id):
    """
    Get real-time health & medical information from Google Custom Search API
    Optimized search for medical, health, and mental health topics
    
    Args:
        query_string: The health/medical search query
        google_api_key: Google API key
        google_cse_id: Custom Search Engine ID
        
    Returns:
        context: String containing search results snippets from medical sources
    """
    try:
        # Build the Google Custom Search service
        service = build("customsearch", "v1", developerKey=google_api_key)
        
        # Enhance query with medical sources filter
        enhanced_query = f"{query_string} site:mayo.edu OR site:healthline.com OR site:webmd.com OR site:nhs.uk OR site:medlineplus.gov OR site:ncbi.nlm.nih.gov"
        
        # Execute the search with medical sources priority
        print(f"\n🔍 Searching medical sources for: '{query_string}'...")
        result = service.cse().list(
            q=enhanced_query,
            cx=google_cse_id,
            num=5  # Get top 5 results for better medical context
        ).execute()
        
        # Extract snippets from results
        snippets = []
        if 'items' in result:
            for idx, item in enumerate(result['items'], 1):
                snippet = item.get('snippet', '')
                title = item.get('title', '')
                link = item.get('link', '')
                
                snippets.append(f"Source {idx}:\nTitle: {title}\nLink: {link}\nSnippet: {snippet}")
                print(f"  ✓ Found source {idx}: {title}")
        else:
            print("  ⚠️  No medical sources found for this query")
            snippets.append("No medical sources found for the given query.")
        
        # Combine all snippets into context
        context = "\n\n".join(snippets)
        return context
        
    except HttpError as e:
        print(f"❌ Google Search API Error: {e}")
        return "Error: Could not retrieve search results. Please check your API keys and quota."
    except Exception as e:
        print(f"❌ Unexpected error during search: {e}")
        return f"Error: {str(e)}"

# ==================== PART 3: OPENAI ANSWER FUNCTION ====================

def get_answer_from_context(question, context):
    """
    Use OpenAI GPT-4o to generate a health-informed answer based on medical context
    Specialized for health, medical, and mental health questions
    
    Args:
        question: The user's health/medical question
        context: Search results context from medical sources
        
    Returns:
        answer: Medically accurate answer from OpenAI
    """
    try:
        print("\n🤖 Generating health-informed answer from OpenAI...")
        
        # Create the messages for OpenAI with health-specific system prompt
        messages = [
            {
                "role": "system",
                "content": """You are a helpful health information assistant. Your role is to provide accurate, evidence-based health information based on medical sources.

IMPORTANT GUIDELINES:
1. Answer ONLY based on the medical sources provided in the Context
2. Do NOT provide personal medical advice or replace professional medical consultation
3. Always include a disclaimer if the user should see a healthcare provider
4. For mental health questions, emphasize the importance of professional mental health support
5. Be clear about the limitations of online health information
6. Cite the sources when providing medical information
7. If context is insufficient, say so clearly and recommend professional consultation
8. Keep answers accurate, evidence-based, and easy to understand

START YOUR ANSWER WITH:
- For physical health: "Based on medical sources..."
- For mental health: "Based on mental health resources..."
- Then provide the evidence-based information
- END WITH: "⚠️ DISCLAIMER: This information is for educational purposes. Please consult a healthcare provider for personal medical advice."
"""
            },
            {
                "role": "user",
                "content": f"Medical Context from trusted sources:\n{context}"
            },
            {
                "role": "user",
                "content": f"Health Question:\n{question}"
            }
        ]
        
        # Call OpenAI API
        response = openai.chat.completions.create(
            model="gpt-4o",
            messages=messages,
            temperature=0.5,  # Lower temperature for factual medical accuracy
            max_tokens=600
        )
        
        # Extract and return the answer
        answer = response.choices[0].message.content
        print("✅ Health information generated successfully")
        return answer
        
    except openai.APIError as e:
        print(f"❌ OpenAI API Error: {e}")
        return f"Error: Could not generate answer. {str(e)}"
    except Exception as e:
        print(f"❌ Unexpected error during answer generation: {e}")
        return f"Error: {str(e)}"

# ==================== PART 4: MAIN LOOP ====================

def main():
    """
    Main interactive loop for the Health-focused RAG chatbot
    """
    print("\n" + "="*70)
    print("🏥 Health-focused RAG Chatbot with Medical Information Retrieval")
    print("="*70)
    print("\nThis chatbot specializes in:")
    print("  🏥 Physical health & medical conditions")
    print("  🧠 Mental health & psychological wellness")
    print("  💊 Medications & treatments")
    print("  🧘 Wellness & preventive health")
    print("\nHow it works:")
    print("  1. Searches verified medical sources (Mayo, Healthline, NHS, WebMD, etc.)")
    print("  2. Uses OpenAI to provide evidence-based answers")
    print("  3. Always recommends professional consultation when needed")
    print("\n⚠️  DISCLAIMER: This is informational, not a substitute for professional medical advice.")
    print("Please consult a healthcare provider for personal medical concerns.")
    print("\nType 'exit' to quit\n")
    
    # Load and validate API keys
    try:
        openai_api_key, google_api_key, google_cse_id = load_and_validate_api_keys()
    except SystemExit:
        return
    
    # Main conversation loop
    while True:
        try:
            # Get user input
            user_input = input("\n❓ Ask a health question (or type 'exit' to quit): ").strip()
            
            # Check for exit command
            if user_input.lower() in ['exit', 'quit', 'bye']:
                print("\n👋 Thank you for using the Health RAG Chatbot. Stay healthy!")
                break
            
            # Validate input
            if not user_input:
                print("⚠️  Please enter a health question.")
                continue
            
            # Get search results from medical sources
            context = get_google_search_results(user_input, google_api_key, google_cse_id)
            
            # Get health-informed answer from OpenAI based on medical context
            final_answer = get_answer_from_context(user_input, context)
            
            # Display the answer
            print("\n" + "-"*70)
            print("📋 HEALTH INFORMATION:")
            print("-"*70)
            print(final_answer)
            print("-"*70)
            
        except KeyboardInterrupt:
            print("\n\n👋 Interrupted. Thank you for using the Health RAG Chatbot!")
            break
        except Exception as e:
            print(f"\n❌ An error occurred: {e}")
            print("Please try again or type 'exit' to quit.")

if __name__ == "__main__":
    main()

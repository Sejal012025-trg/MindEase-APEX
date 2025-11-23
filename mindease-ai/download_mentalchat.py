"""
MentalChat16K Dataset Integration for APEX AI
Downloads and processes mental health conversation dataset for natural responses
"""

from datasets import load_dataset
import pandas as pd
import json
import random
from pathlib import Path
from typing import Dict, List, Tuple

def download_mentalchat_dataset():
    """Download and process MentalChat16K dataset"""
    print("🔄 Loading MentalChat16K dataset...")
    
    try:
        # Load the dataset
        ds = load_dataset("ShenLab/MentalChat16K")
        print(f"✅ Dataset loaded successfully!")
        print(f"📊 Dataset info: {ds}")
        
        # Convert to pandas for easier processing
        if 'train' in ds:
            df = ds['train'].to_pandas()
        else:
            # If no train split, use the first available split
            split_name = list(ds.keys())[0]
            df = ds[split_name].to_pandas()
            
        print(f"📈 Dataset shape: {df.shape}")
        print(f"🏷️ Columns: {list(df.columns)}")
        
        # Show sample data
        print("\n📋 Sample conversation:")
        if len(df) > 0:
            print(df.iloc[0])
        
        return df
        
    except Exception as e:
        print(f"❌ Error loading dataset: {e}")
        return None

def process_conversations(df):
    """Process conversations to extract patterns and responses"""
    if df is None:
        return None
        
    processed_data = {
        "conversations": [],
        "response_templates": {},
        "common_scenarios": [],
        "supportive_phrases": []
    }
    
    try:
        # Process each conversation
        for idx, row in df.iterrows():
            if idx > 100:  # Limit for initial processing
                break
                
            conversation = {
                "id": idx,
                "user_input": "",
                "ai_response": "",
                "context": ""
            }
            
            # Extract conversation data based on column names
            columns = df.columns.tolist()
            
            # Look for common column patterns
            if 'input' in columns:
                conversation["user_input"] = str(row['input'])
            elif 'question' in columns:
                conversation["user_input"] = str(row['question'])
            elif 'human' in columns:
                conversation["user_input"] = str(row['human'])
                
            if 'output' in columns:
                conversation["ai_response"] = str(row['output'])
            elif 'answer' in columns:
                conversation["ai_response"] = str(row['answer'])
            elif 'assistant' in columns:
                conversation["ai_response"] = str(row['assistant'])
                
            if 'instruction' in columns:
                conversation["context"] = str(row['instruction'])
            elif 'context' in columns:
                conversation["context"] = str(row['context'])
                
            if conversation["user_input"] and conversation["ai_response"]:
                processed_data["conversations"].append(conversation)
        
        print(f"✅ Processed {len(processed_data['conversations'])} conversations")
        
        # Extract supportive phrases from AI responses
        supportive_phrases = set()
        for conv in processed_data["conversations"]:
            response = conv["ai_response"]
            if response:
                # Extract supportive opening phrases
                sentences = response.split('.')[:2]  # First 2 sentences
                for sentence in sentences:
                    if len(sentence.strip()) > 10 and len(sentence.strip()) < 100:
                        supportive_phrases.add(sentence.strip())
        
        processed_data["supportive_phrases"] = list(supportive_phrases)[:50]  # Top 50
        
        # Create response templates based on common patterns
        processed_data["response_templates"] = {
            "empathy": [
                "I understand that you're going through a difficult time.",
                "It sounds like you're feeling overwhelmed, and that's completely understandable.",
                "Thank you for sharing this with me. Your feelings are valid.",
                "I can hear the pain in your words, and I want you to know you're not alone."
            ],
            "validation": [
                "What you're experiencing is a normal response to stress.",
                "Many people face similar challenges, and it's okay to ask for help.",
                "Your feelings are important and deserve attention.",
                "It takes courage to reach out when you're struggling."
            ],
            "support": [
                "I'm here to support you through this.",
                "Let's work together to find some strategies that might help.",
                "You don't have to face this alone.",
                "There are resources and people who want to help."
            ]
        }
        
        return processed_data
        
    except Exception as e:
        print(f"⚠️ Error processing conversations: {e}")
        return processed_data

def save_conversation_data(processed_data):
    """Save processed conversation data"""
    try:
        data_dir = Path("data")
        data_dir.mkdir(exist_ok=True)
        
        # Save conversations
        with open(data_dir / "mental_conversations.json", "w", encoding='utf-8') as f:
            json.dump(processed_data, f, indent=2, ensure_ascii=False)
        
        # Create a quick lookup for similar conversations
        conversation_lookup = {}
        for conv in processed_data.get("conversations", []):
            # Create keywords from user input
            keywords = conv["user_input"].lower().split()
            key_phrases = [word for word in keywords if len(word) > 3][:5]
            
            for phrase in key_phrases:
                if phrase not in conversation_lookup:
                    conversation_lookup[phrase] = []
                conversation_lookup[phrase].append({
                    "response": conv["ai_response"],
                    "context": conv["context"]
                })
        
        with open(data_dir / "conversation_lookup.json", "w", encoding='utf-8') as f:
            json.dump(conversation_lookup, f, indent=2, ensure_ascii=False)
        
        print("✅ Conversation data saved successfully!")
        
    except Exception as e:
        print(f"❌ Error saving data: {e}")

if __name__ == "__main__":
    print("💬 APEX AI - MentalChat16K Dataset Integration")
    print("=" * 60)
    
    # Download dataset
    df = download_mentalchat_dataset()
    
    if df is not None:
        # Process conversations
        processed_data = process_conversations(df)
        
        if processed_data:
            # Save processed data
            save_conversation_data(processed_data)
            
            print("\n📋 Dataset Integration Complete!")
            print(f"✅ {len(processed_data.get('conversations', []))} conversations processed")
            print(f"✅ {len(processed_data.get('supportive_phrases', []))} supportive phrases extracted")
            print(f"✅ Response templates created for natural conversations")
            print("\n🚀 Ready to enhance APEX AI with natural mental health conversations!")
        else:
            print("\n❌ Failed to process conversation data")
    else:
        print("\n❌ Failed to load dataset")
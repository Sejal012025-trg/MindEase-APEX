#!/usr/bin/env python3
"""
Excel Data Integration Script for APEX Chatbot
Reads the mental health Excel file and integrates it with the existing APEX chatbot
"""

import pandas as pd
import json
import os
from datetime import datetime
import numpy as np

def read_excel_data(excel_path):
    """Read and analyze the Excel file"""
    print("📊 Reading Excel file...")
    
    try:
        # Read the Excel file
        df = pd.read_excel(excel_path)
        
        print(f"✅ Excel file loaded successfully")
        print(f"📋 Shape: {df.shape}")
        print(f"📋 Columns: {list(df.columns)}")
        
        # Display first few rows
        print("\n📄 First 5 rows:")
        print(df.head())
        
        # Display data types and info
        print("\n📊 Data Info:")
        print(df.info())
        
        # Check for missing values
        print("\n❓ Missing values:")
        print(df.isnull().sum())
        
        return df
        
    except Exception as e:
        print(f"❌ Error reading Excel file: {e}")
        return None

def analyze_data_structure(df):
    """Analyze the structure and content of the data"""
    print("\n🔍 Analyzing data structure...")
    
    # Look for potential Q&A pairs, conversation data, or mental health content
    for col in df.columns:
        print(f"\n📋 Column '{col}':")
        print(f"   Type: {df[col].dtype}")
        print(f"   Unique values: {df[col].nunique()}")
        print(f"   Sample values:")
        
        # Show sample non-null values
        sample_values = df[col].dropna().head(3).tolist()
        for i, val in enumerate(sample_values):
            print(f"     {i+1}. {str(val)[:100]}{'...' if len(str(val)) > 100 else ''}")

def convert_to_chatbot_format(df):
    """Convert the Excel data to formats suitable for the APEX chatbot"""
    print("\n🔄 Converting data for APEX chatbot integration...")
    
    # Initialize converted data structures
    csv_data = []
    json_intents = []
    
    # Try to identify the structure and convert accordingly
    if len(df.columns) >= 2:
        # Assume first two columns might be Question-Answer pairs
        question_col = df.columns[0]
        answer_col = df.columns[1]
        
        print(f"📝 Treating '{question_col}' as questions and '{answer_col}' as answers")
        
        # Convert to CSV format (like the GitHub repo format)
        for idx, row in df.iterrows():
            question = str(row[question_col]).strip() if pd.notna(row[question_col]) else ""
            answer = str(row[answer_col]).strip() if pd.notna(row[answer_col]) else ""
            
            if question and answer and question != "nan" and answer != "nan":
                csv_data.append({
                    'Question_ID': f'excel_{idx+1}',
                    'Questions': question,
                    'Answers': answer
                })
        
        # Create intent categories for JSON format
        # Group similar questions into intents
        intent_map = {
            'anxiety': ['anxiety', 'anxious', 'worry', 'worried', 'stress', 'nervous'],
            'depression': ['depression', 'depressed', 'sad', 'sadness', 'lonely', 'hopeless'],
            'therapy': ['therapy', 'therapist', 'counseling', 'counselor', 'treatment'],
            'medication': ['medication', 'medicine', 'pills', 'prescription', 'drug'],
            'support': ['support', 'help', 'assistance', 'family', 'friends'],
            'symptoms': ['symptoms', 'signs', 'feelings', 'experience', 'feel'],
            'general': []  # catch-all for others
        }
        
        # Categorize questions into intents
        intent_data = {}
        for intent in intent_map:
            intent_data[intent] = {'patterns': [], 'responses': []}
        
        for item in csv_data:
            question = item['Questions'].lower()
            answer = item['Answers']
            
            # Find the best intent category
            best_intent = 'general'
            max_matches = 0
            
            for intent, keywords in intent_map.items():
                matches = sum(1 for keyword in keywords if keyword in question)
                if matches > max_matches:
                    max_matches = matches
                    best_intent = intent
            
            intent_data[best_intent]['patterns'].append(question)
            intent_data[best_intent]['responses'].append(answer)
        
        # Convert to JSON format
        for intent, data in intent_data.items():
            if data['patterns']:  # Only include intents with data
                json_intents.append({
                    'tag': f'excel_{intent}',
                    'patterns': data['patterns'],
                    'responses': data['responses'],
                    'context': ['']
                })
    
    return csv_data, json_intents

def save_integrated_data(csv_data, json_intents):
    """Save the converted data in formats compatible with APEX chatbot"""
    print("\n💾 Saving integrated data...")
    
    base_path = r"c:\Users\Advance Solution\Desktop\achal\Acode"
    
    # Save as CSV format (compatible with existing rule-based model)
    if csv_data:
        csv_df = pd.DataFrame(csv_data)
        csv_path = os.path.join(base_path, "excel_mental_health_data.csv")
        csv_df.to_csv(csv_path, index=False)
        print(f"✅ CSV data saved: {csv_path}")
        print(f"📊 Records: {len(csv_data)}")
    
    # Save as JSON format (compatible with existing retrieval model)
    if json_intents:
        json_data = {'intents': json_intents}
        json_path = os.path.join(base_path, "excel_mental_health_data.json")
        with open(json_path, 'w', encoding='utf-8') as f:
            json.dump(json_data, f, indent=2, ensure_ascii=False)
        print(f"✅ JSON data saved: {json_path}")
        print(f"🏷️ Intent categories: {len(json_intents)}")
    
    return csv_path if csv_data else None, json_path if json_intents else None

def update_apex_chatbot(csv_path, json_path):
    """Update the APEX chatbot to include the new Excel data"""
    print("\n🤖 Updating APEX chatbot integration...")
    
    # Update the integrated chatbot to include Excel data
    apex_file = os.path.join(r"c:\Users\Advance Solution\Desktop\achal\Acode", "integrated_apex_chatbot.py")
    
    if not os.path.exists(apex_file):
        print("❌ APEX chatbot file not found")
        return False
    
    # Create an enhanced version that includes Excel data
    enhanced_file = os.path.join(r"c:\Users\Advance Solution\Desktop\achal\Acode", "enhanced_apex_chatbot.py")
    
    print("📝 Creating enhanced APEX chatbot with Excel data...")
    
    # Read the original file
    with open(apex_file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Modify the load_datasets function to include Excel data
    excel_integration = f'''
    def load_excel_data(self):
        """Load additional data from Excel file"""
        try:
            excel_csv_path = r"{csv_path if csv_path else ''}"
            excel_json_path = r"{json_path if json_path else ''}"
            
            # Load Excel CSV data
            if excel_csv_path and os.path.exists(excel_csv_path):
                excel_df = pd.read_csv(excel_csv_path)
                # Append to existing mental health data
                self.mental_health_df = pd.concat([self.mental_health_df, excel_df], ignore_index=True)
                logging.info(f"Loaded {{len(excel_df)}} additional entries from Excel CSV")
            
            # Load Excel JSON data  
            if excel_json_path and os.path.exists(excel_json_path):
                with open(excel_json_path, 'r', encoding='utf-8') as f:
                    excel_intents = json.load(f)
                # Append to existing intents
                self.intents_data['intents'].extend(excel_intents.get('intents', []))
                logging.info(f"Loaded {{len(excel_intents.get('intents', []))}} additional intents from Excel JSON")
                
        except Exception as e:
            logging.error(f"Error loading Excel data: {{e}}")
    '''
    
    # Insert the new method after the original load_datasets method
    if "def load_datasets(self):" in content:
        # Find the end of load_datasets method
        lines = content.split('\n')
        new_lines = []
        in_load_datasets = False
        indent_level = 0
        
        for i, line in enumerate(lines):
            new_lines.append(line)
            
            if "def load_datasets(self):" in line:
                in_load_datasets = True
                indent_level = len(line) - len(line.lstrip())
                
            elif in_load_datasets and line.strip() and len(line) - len(line.lstrip()) <= indent_level and not line.strip().startswith('#'):
                # We've reached the end of the load_datasets method
                new_lines.append(excel_integration)
                in_load_datasets = False
        
        # Add call to load Excel data in __init__
        init_call = "        self.load_excel_data()"
        for i, line in enumerate(new_lines):
            if "self.setup_emotion_detection()" in line:
                new_lines.insert(i + 1, init_call)
                break
        
        enhanced_content = '\n'.join(new_lines)
        
        # Write enhanced version
        with open(enhanced_file, 'w', encoding='utf-8') as f:
            f.write(enhanced_content)
        
        print(f"✅ Enhanced APEX chatbot created: {enhanced_file}")
        return True
    
    return False

def create_test_script():
    """Create a test script for the enhanced chatbot"""
    test_script = '''#!/usr/bin/env python3
"""
Test script for Enhanced APEX Chatbot with Excel data
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from enhanced_apex_chatbot import IntegratedAPEXChatbot

def test_excel_integration():
    """Test the Excel data integration"""
    print("🧪 Testing Enhanced APEX Chatbot with Excel Data")
    print("=" * 60)
    
    try:
        # Initialize enhanced chatbot
        chatbot = IntegratedAPEXChatbot()
        
        print(f"📊 Total FAQ entries: {len(chatbot.mental_health_df)}")
        print(f"🏷️ Total intent categories: {len(chatbot.intents_data.get('intents', []))}")
        
        # Test with various questions
        test_questions = [
            "How are you feeling today?",
            "What is anxiety?",
            "Can you help me with depression?",
            "I need support",
            "What are the symptoms?",
        ]
        
        print("\\n🧪 Testing responses:")
        for question in test_questions:
            response = chatbot.generate_response(question)
            print(f"\\nQ: {question}")
            print(f"A: {response['response'][:150]}...")
            print(f"Type: {response['response_type']}, Confidence: {response['confidence']:.2f}")
        
        print("\\n✅ Excel integration test complete!")
        
    except Exception as e:
        print(f"❌ Test failed: {e}")

if __name__ == "__main__":
    test_excel_integration()
'''
    
    test_path = os.path.join(r"c:\Users\Advance Solution\Desktop\achal\Acode", "test_excel_integration.py")
    with open(test_path, 'w', encoding='utf-8') as f:
        f.write(test_script)
    
    print(f"✅ Test script created: {test_path}")
    return test_path

def main():
    """Main function to process Excel data and integrate with APEX chatbot"""
    print("🚀 Excel Data Integration for APEX Chatbot")
    print("=" * 60)
    print(f"📅 Date: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print()
    
    # Path to the Excel file
    excel_path = r"c:\Users\Advance Solution\Desktop\achal\Acode\mindease-ai\app\services\mentalhealth.xlsx"
    
    if not os.path.exists(excel_path):
        print(f"❌ Excel file not found: {excel_path}")
        return
    
    # Step 1: Read Excel data
    df = read_excel_data(excel_path)
    if df is None:
        return
    
    # Step 2: Analyze data structure
    analyze_data_structure(df)
    
    # Step 3: Convert to chatbot formats
    csv_data, json_intents = convert_to_chatbot_format(df)
    
    # Step 4: Save integrated data
    csv_path, json_path = save_integrated_data(csv_data, json_intents)
    
    # Step 5: Update APEX chatbot
    if csv_path or json_path:
        success = update_apex_chatbot(csv_path, json_path)
        if success:
            # Step 6: Create test script
            test_path = create_test_script()
            
            print("\\n🎉 Integration Complete!")
            print("=" * 60)
            print("📋 Summary:")
            if csv_path:
                print(f"✅ CSV data: {len(csv_data)} Q&A pairs")
            if json_path:
                print(f"✅ JSON intents: {len(json_intents)} categories")
            print("✅ Enhanced APEX chatbot created")
            print("✅ Test script generated")
            print()
            print("🚀 Next steps:")
            print("1. Run: python enhanced_apex_chatbot.py")
            print("2. Test: python test_excel_integration.py")
            print("3. Compare with original APEX chatbot performance")
        else:
            print("❌ Failed to update APEX chatbot")
    else:
        print("❌ No valid data found in Excel file")

if __name__ == "__main__":
    main()
"""
Mental Health Dataset Integration for APEX AI
Downloads and processes OSMI Mental Health in Tech Survey data
"""

import kagglehub
import pandas as pd
import json
import os
from pathlib import Path

def download_and_process_dataset():
    """Download and process the mental health dataset"""
    print("🔄 Downloading OSMI Mental Health dataset...")
    
    try:
        # Download latest version
        path = kagglehub.dataset_download("osmi/mental-health-in-tech-survey")
        print(f"✅ Dataset downloaded to: {path}")
        
        # Find CSV files in the downloaded directory
        dataset_files = list(Path(path).glob("*.csv"))
        print(f"📁 Found {len(dataset_files)} CSV files:")
        
        for file in dataset_files:
            print(f"  - {file.name}")
        
        # Process the main survey file (usually the largest one)
        if dataset_files:
            main_file = max(dataset_files, key=lambda x: x.stat().st_size)
            print(f"📊 Processing main file: {main_file.name}")
            
            # Load the data
            df = pd.read_csv(main_file)
            print(f"📈 Dataset shape: {df.shape}")
            print(f"🏷️ Columns: {list(df.columns[:10])}{'...' if len(df.columns) > 10 else ''}")
            
            # Create mental health insights
            insights = create_mental_health_insights(df)
            
            # Save processed data
            save_processed_data(insights, df)
            
            return insights, df
        else:
            print("❌ No CSV files found in dataset")
            return None, None
            
    except Exception as e:
        print(f"❌ Error downloading dataset: {e}")
        return None, None

def create_mental_health_insights(df):
    """Extract mental health insights from the dataset"""
    insights = {
        "common_conditions": [],
        "workplace_factors": [],
        "treatment_responses": [],
        "support_resources": [],
        "wellness_tips": []
    }
    
    try:
        # Analyze mental health conditions
        if 'mental_health_consequence' in df.columns:
            consequences = df['mental_health_consequence'].value_counts()
            insights["workplace_factors"] = consequences.to_dict()
        
        # Analyze treatment seeking behavior
        if 'seek_help' in df.columns:
            help_seeking = df['seek_help'].value_counts()
            insights["treatment_responses"] = help_seeking.to_dict()
        
        # Common wellness recommendations
        insights["wellness_tips"] = [
            "Consider speaking with a mental health professional",
            "Practice mindfulness and stress management techniques",
            "Maintain work-life balance",
            "Build a support network",
            "Regular exercise and healthy lifestyle",
            "Open communication about mental health",
            "Seek workplace accommodations when needed"
        ]
        
        insights["support_resources"] = [
            "Employee Assistance Program (EAP)",
            "National Suicide Prevention Lifeline: 988",
            "Crisis Text Line: Text HOME to 741741",
            "Mental Health America: https://mhanational.org",
            "NAMI (National Alliance on Mental Illness): https://nami.org",
            "BetterHelp Online Therapy: https://betterhelp.com",
            "Headspace for meditation and mindfulness"
        ]
        
    except Exception as e:
        print(f"⚠️ Error creating insights: {e}")
    
    return insights

def save_processed_data(insights, df):
    """Save processed data for APEX AI to use"""
    try:
        # Create data directory
        data_dir = Path("data")
        data_dir.mkdir(exist_ok=True)
        
        # Save insights as JSON
        with open(data_dir / "mental_health_insights.json", "w") as f:
            json.dump(insights, f, indent=2)
        
        # Save key statistics
        if df is not None:
            stats = {
                "total_responses": len(df),
                "columns": list(df.columns),
                "sample_size": len(df)
            }
            
            with open(data_dir / "dataset_stats.json", "w") as f:
                json.dump(stats, f, indent=2)
        
        print("✅ Processed data saved to data/ directory")
        
    except Exception as e:
        print(f"❌ Error saving data: {e}")

if __name__ == "__main__":
    print("🧠 APEX AI - Mental Health Dataset Integration")
    print("=" * 50)
    
    insights, df = download_and_process_dataset()
    
    if insights:
        print("\n📋 Dataset Integration Complete!")
        print(f"✅ Mental health insights extracted")
        print(f"✅ Wellness tips prepared")
        print(f"✅ Support resources compiled")
        print("\n🚀 Ready to enhance APEX AI responses!")
    else:
        print("\n❌ Dataset integration failed")
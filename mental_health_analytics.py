#!/usr/bin/env python3
"""
Mental Health Progress Dashboard - Data Model
Handles emotion data storage, retrieval, and analytics for APEX chatbot
"""

import sqlite3
import json
import pandas as pd
from datetime import datetime, timedelta
from typing import Dict, List, Tuple, Optional
import os
from dataclasses import dataclass

@dataclass
class EmotionLog:
    """Data class for emotion log entries"""
    timestamp: str
    user_id: str
    user_message: str
    detected_emotion: str
    confidence: float
    stress_level: str
    response_type: str
    session_id: str

class EmotionDatabase:
    """SQLite database handler for emotion tracking"""
    
    def __init__(self, db_path: str = "mental_health_progress.db"):
        self.db_path = db_path
        self.init_database()
    
    def init_database(self):
        """Initialize the emotion tracking database"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Create emotion_logs table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS emotion_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT NOT NULL,
                user_id TEXT NOT NULL,
                user_message TEXT,
                detected_emotion TEXT NOT NULL,
                confidence REAL NOT NULL,
                stress_level TEXT,
                response_type TEXT,
                session_id TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Create user_sessions table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS user_sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                session_id TEXT NOT NULL,
                start_time DATETIME DEFAULT CURRENT_TIMESTAMP,
                end_time DATETIME,
                total_messages INTEGER DEFAULT 0,
                dominant_emotion TEXT,
                avg_confidence REAL,
                stress_index REAL
            )
        ''')
        
        # Create indexes for better performance
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_user_id ON emotion_logs(user_id)')
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_timestamp ON emotion_logs(timestamp)')
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_emotion ON emotion_logs(detected_emotion)')
        
        conn.commit()
        conn.close()
        
        print(f"✅ Emotion database initialized: {self.db_path}")
    
    def log_emotion(self, emotion_log: EmotionLog) -> bool:
        """Log a new emotion entry to the database"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            cursor.execute('''
                INSERT INTO emotion_logs 
                (timestamp, user_id, user_message, detected_emotion, confidence, 
                 stress_level, response_type, session_id)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                emotion_log.timestamp,
                emotion_log.user_id,
                emotion_log.user_message,
                emotion_log.detected_emotion,
                emotion_log.confidence,
                emotion_log.stress_level,
                emotion_log.response_type,
                emotion_log.session_id
            ))
            
            conn.commit()
            conn.close()
            return True
            
        except Exception as e:
            print(f"❌ Error logging emotion: {e}")
            return False
    
    def get_user_emotions(self, user_id: str, days: int = 30) -> pd.DataFrame:
        """Get emotion logs for a specific user within the last N days"""
        try:
            conn = sqlite3.connect(self.db_path)
            
            # Calculate date range
            end_date = datetime.now()
            start_date = end_date - timedelta(days=days)
            
            query = '''
                SELECT timestamp, detected_emotion, confidence, stress_level, 
                       user_message, response_type, session_id
                FROM emotion_logs 
                WHERE user_id = ? AND timestamp >= ? AND timestamp <= ?
                ORDER BY timestamp ASC
            '''
            
            df = pd.read_sql_query(query, conn, params=(
                user_id, 
                start_date.isoformat(), 
                end_date.isoformat()
            ))
            
            conn.close()
            
            if not df.empty:
                df['timestamp'] = pd.to_datetime(df['timestamp'])
                
            return df
            
        except Exception as e:
            print(f"❌ Error retrieving emotions: {e}")
            return pd.DataFrame()
    
    def get_emotion_summary(self, user_id: str, days: int = 7) -> Dict:
        """Get emotion summary and analytics for a user"""
        df = self.get_user_emotions(user_id, days)
        
        if df.empty:
            return {
                'total_sessions': 0,
                'emotions': {},
                'stress_index': 0,
                'average_confidence': 0,
                'trend': 'no_data',
                'improvement': 0
            }
        
        # Calculate emotion distribution
        emotion_counts = df['detected_emotion'].value_counts().to_dict()
        
        # Calculate stress index (sadness + fear + anger percentages)
        total_emotions = len(df)
        negative_emotions = ['sadness', 'fear', 'anger', 'disgust']
        stress_count = sum(emotion_counts.get(emotion, 0) for emotion in negative_emotions)
        stress_index = round((stress_count / total_emotions) * 100, 2) if total_emotions > 0 else 0
        
        # Calculate average confidence
        avg_confidence = round(df['confidence'].mean() * 100, 2) if not df.empty else 0
        
        # Determine trend (compare first half vs second half)
        trend = self._calculate_trend(df)
        
        # Calculate improvement percentage
        improvement = self._calculate_improvement(user_id, days)
        
        # Count unique sessions
        total_sessions = df['session_id'].nunique() if 'session_id' in df.columns else len(df)
        
        return {
            'total_sessions': total_sessions,
            'emotions': emotion_counts,
            'stress_index': stress_index,
            'average_confidence': avg_confidence,
            'trend': trend,
            'improvement': improvement,
            'most_frequent_emotion': max(emotion_counts, key=emotion_counts.get) if emotion_counts else 'neutral',
            'total_messages': len(df)
        }
    
    def _calculate_trend(self, df: pd.DataFrame) -> str:
        """Calculate emotional trend (improving, declining, stable)"""
        if len(df) < 4:
            return 'insufficient_data'
        
        # Split data into first half and second half
        mid_point = len(df) // 2
        first_half = df.iloc[:mid_point]
        second_half = df.iloc[mid_point:]
        
        # Calculate stress index for each half
        negative_emotions = ['sadness', 'fear', 'anger', 'disgust']
        
        first_half_stress = sum(1 for emotion in first_half['detected_emotion'] 
                               if emotion in negative_emotions) / len(first_half)
        second_half_stress = sum(1 for emotion in second_half['detected_emotion'] 
                                if emotion in negative_emotions) / len(second_half)
        
        difference = first_half_stress - second_half_stress
        
        if difference > 0.1:
            return 'improving'
        elif difference < -0.1:
            return 'declining'
        else:
            return 'stable'
    
    def _calculate_improvement(self, user_id: str, current_days: int) -> float:
        """Calculate improvement percentage compared to previous period"""
        try:
            # Get current period data
            current_df = self.get_user_emotions(user_id, current_days)
            
            # Get previous period data
            previous_start = datetime.now() - timedelta(days=current_days * 2)
            previous_end = datetime.now() - timedelta(days=current_days)
            
            conn = sqlite3.connect(self.db_path)
            
            query = '''
                SELECT detected_emotion FROM emotion_logs 
                WHERE user_id = ? AND timestamp >= ? AND timestamp <= ?
            '''
            
            previous_df = pd.read_sql_query(query, conn, params=(
                user_id,
                previous_start.isoformat(),
                previous_end.isoformat()
            ))
            
            conn.close()
            
            if current_df.empty or previous_df.empty:
                return 0
            
            # Calculate stress index for both periods
            negative_emotions = ['sadness', 'fear', 'anger', 'disgust']
            
            current_stress = sum(1 for emotion in current_df['detected_emotion'] 
                               if emotion in negative_emotions) / len(current_df)
            previous_stress = sum(1 for emotion in previous_df['detected_emotion'] 
                                if emotion in negative_emotions) / len(previous_df)
            
            # Calculate improvement percentage
            if previous_stress > 0:
                improvement = ((previous_stress - current_stress) / previous_stress) * 100
                return round(improvement, 2)
            else:
                return 0
                
        except Exception as e:
            print(f"❌ Error calculating improvement: {e}")
            return 0
    
    def get_timeline_data(self, user_id: str, days: int = 30) -> List[Dict]:
        """Get timeline data for emotion visualization"""
        df = self.get_user_emotions(user_id, days)
        
        if df.empty:
            return []
        
        # Group by date and calculate daily emotion summary
        df['date'] = df['timestamp'].dt.date
        
        timeline_data = []
        for date, group in df.groupby('date'):
            emotion_counts = group['detected_emotion'].value_counts().to_dict()
            avg_confidence = group['confidence'].mean()
            
            # Calculate daily stress index
            negative_emotions = ['sadness', 'fear', 'anger', 'disgust']
            stress_count = sum(emotion_counts.get(emotion, 0) for emotion in negative_emotions)
            stress_index = (stress_count / len(group)) * 100 if len(group) > 0 else 0
            
            timeline_data.append({
                'date': date.isoformat(),
                'emotions': emotion_counts,
                'avg_confidence': round(avg_confidence * 100, 2),
                'stress_index': round(stress_index, 2),
                'total_messages': len(group),
                'dominant_emotion': max(emotion_counts, key=emotion_counts.get) if emotion_counts else 'neutral'
            })
        
        return sorted(timeline_data, key=lambda x: x['date'])
    
    def export_to_csv(self, user_id: str, days: int = 30, filename: str = None) -> str:
        """Export user emotion data to CSV for counselor review"""
        df = self.get_user_emotions(user_id, days)
        
        if df.empty:
            print("❌ No data found for export")
            return ""
        
        # Generate filename if not provided
        if not filename:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"emotion_data_{user_id}_{timestamp}.csv"
        
        # Add analysis columns
        df['is_negative_emotion'] = df['detected_emotion'].apply(
            lambda x: x in ['sadness', 'fear', 'anger', 'disgust']
        )
        
        df['confidence_percent'] = (df['confidence'] * 100).round(2)
        
        # Save to CSV
        df.to_csv(filename, index=False)
        print(f"✅ Data exported to {filename}")
        
        return filename
    
    def get_weekly_summary(self, user_id: str, weeks: int = 4) -> List[Dict]:
        """Get weekly emotion summaries for trend analysis"""
        weekly_data = []
        
        for week in range(weeks):
            start_date = datetime.now() - timedelta(weeks=week+1)
            end_date = datetime.now() - timedelta(weeks=week)
            
            conn = sqlite3.connect(self.db_path)
            
            query = '''
                SELECT detected_emotion, confidence FROM emotion_logs 
                WHERE user_id = ? AND timestamp >= ? AND timestamp <= ?
            '''
            
            df = pd.read_sql_query(query, conn, params=(
                user_id,
                start_date.isoformat(),
                end_date.isoformat()
            ))
            
            conn.close()
            
            if not df.empty:
                emotion_counts = df['detected_emotion'].value_counts().to_dict()
                avg_confidence = df['confidence'].mean() * 100
                
                # Calculate stress index
                negative_emotions = ['sadness', 'fear', 'anger', 'disgust']
                stress_count = sum(emotion_counts.get(emotion, 0) for emotion in negative_emotions)
                stress_index = (stress_count / len(df)) * 100 if len(df) > 0 else 0
                
                weekly_data.append({
                    'week_start': start_date.strftime('%Y-%m-%d'),
                    'week_end': end_date.strftime('%Y-%m-%d'),
                    'emotions': emotion_counts,
                    'avg_confidence': round(avg_confidence, 2),
                    'stress_index': round(stress_index, 2),
                    'total_messages': len(df),
                    'week_number': week + 1
                })
            else:
                weekly_data.append({
                    'week_start': start_date.strftime('%Y-%m-%d'),
                    'week_end': end_date.strftime('%Y-%m-%d'),
                    'emotions': {},
                    'avg_confidence': 0,
                    'stress_index': 0,
                    'total_messages': 0,
                    'week_number': week + 1
                })
        
        return list(reversed(weekly_data))

# Test the database functionality
if __name__ == "__main__":
    # Initialize database
    db = EmotionDatabase()
    
    # Test with sample data
    sample_log = EmotionLog(
        timestamp=datetime.now().isoformat(),
        user_id="test_user",
        user_message="I feel sad today",
        detected_emotion="sadness",
        confidence=0.85,
        stress_level="medium",
        response_type="supportive",
        session_id="session_001"
    )
    
    # Log sample emotion
    success = db.log_emotion(sample_log)
    print(f"✅ Sample log created: {success}")
    
    # Get summary
    summary = db.get_emotion_summary("test_user")
    print(f"📊 Emotion summary: {json.dumps(summary, indent=2)}")
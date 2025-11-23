#!/usr/bin/env python3
"""
Mental Health Progress Dashboard - Flask Analytics API
Provides REST endpoints for emotion analytics and dashboard data
"""

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import json
import os
from datetime import datetime
import matplotlib
matplotlib.use('Agg')  # Use non-GUI backend
import matplotlib.pyplot as plt
import seaborn as sns
from io import BytesIO
import base64

# Import our analytics module
from mental_health_analytics import EmotionDatabase, EmotionLog

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Initialize database
emotion_db = EmotionDatabase()

# Configure matplotlib style
plt.style.use('seaborn-v0_8')
sns.set_palette("husl")

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'Mental Health Analytics API',
        'timestamp': datetime.now().isoformat()
    })

@app.route('/api/emotions/log', methods=['POST'])
def log_emotion():
    """Log a new emotion entry"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['user_id', 'detected_emotion', 'confidence']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        # Create emotion log entry
        emotion_log = EmotionLog(
            timestamp=data.get('timestamp', datetime.now().isoformat()),
            user_id=data['user_id'],
            user_message=data.get('user_message', ''),
            detected_emotion=data['detected_emotion'],
            confidence=float(data['confidence']),
            stress_level=data.get('stress_level', 'unknown'),
            response_type=data.get('response_type', 'unknown'),
            session_id=data.get('session_id', f"session_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
        )
        
        # Log to database
        success = emotion_db.log_emotion(emotion_log)
        
        if success:
            return jsonify({
                'success': True,
                'message': 'Emotion logged successfully',
                'timestamp': emotion_log.timestamp
            })
        else:
            return jsonify({'error': 'Failed to log emotion'}), 500
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/analytics/summary/<user_id>', methods=['GET'])
def get_emotion_summary(user_id):
    """Get emotion summary for a user"""
    try:
        days = request.args.get('days', 7, type=int)
        summary = emotion_db.get_emotion_summary(user_id, days)
        
        return jsonify({
            'success': True,
            'user_id': user_id,
            'period_days': days,
            'data': summary,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/analytics/timeline/<user_id>', methods=['GET'])
def get_emotion_timeline(user_id):
    """Get emotion timeline data for visualization"""
    try:
        days = request.args.get('days', 30, type=int)
        timeline_data = emotion_db.get_timeline_data(user_id, days)
        
        return jsonify({
            'success': True,
            'user_id': user_id,
            'period_days': days,
            'timeline': timeline_data,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/analytics/weekly/<user_id>', methods=['GET'])
def get_weekly_summary(user_id):
    """Get weekly emotion summaries"""
    try:
        weeks = request.args.get('weeks', 4, type=int)
        weekly_data = emotion_db.get_weekly_summary(user_id, weeks)
        
        return jsonify({
            'success': True,
            'user_id': user_id,
            'weeks': weeks,
            'weekly_data': weekly_data,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/analytics/chart/<user_id>/<chart_type>', methods=['GET'])
def generate_chart(user_id, chart_type):
    """Generate visualization charts"""
    try:
        days = request.args.get('days', 30, type=int)
        
        if chart_type == 'emotion_distribution':
            chart_data = create_emotion_pie_chart(user_id, days)
        elif chart_type == 'stress_timeline':
            chart_data = create_stress_timeline_chart(user_id, days)
        elif chart_type == 'confidence_trend':
            chart_data = create_confidence_trend_chart(user_id, days)
        elif chart_type == 'weekly_progress':
            chart_data = create_weekly_progress_chart(user_id)
        else:
            return jsonify({'error': 'Invalid chart type'}), 400
        
        return jsonify({
            'success': True,
            'chart_type': chart_type,
            'chart_data': chart_data,
            'user_id': user_id
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/export/<user_id>', methods=['GET'])
def export_user_data(user_id):
    """Export user emotion data to CSV"""
    try:
        days = request.args.get('days', 30, type=int)
        filename = emotion_db.export_to_csv(user_id, days)
        
        if filename and os.path.exists(filename):
            return send_file(filename, as_attachment=True, download_name=filename)
        else:
            return jsonify({'error': 'No data to export'}), 404
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def create_emotion_pie_chart(user_id: str, days: int) -> str:
    """Create emotion distribution pie chart"""
    summary = emotion_db.get_emotion_summary(user_id, days)
    emotions = summary.get('emotions', {})
    
    if not emotions:
        return ""
    
    # Create pie chart
    fig, ax = plt.subplots(figsize=(10, 8))
    
    # Define colors for emotions
    emotion_colors = {
        'joy': '#FFD700',
        'sadness': '#4682B4', 
        'anger': '#DC143C',
        'fear': '#9370DB',
        'surprise': '#FF6347',
        'disgust': '#32CD32',
        'neutral': '#D3D3D3'
    }
    
    labels = list(emotions.keys())
    sizes = list(emotions.values())
    colors = [emotion_colors.get(emotion, '#808080') for emotion in labels]
    
    wedges, texts, autotexts = ax.pie(
        sizes, labels=labels, colors=colors, autopct='%1.1f%%',
        startangle=90, textprops={'fontsize': 12}
    )
    
    ax.set_title(f'Emotion Distribution - Last {days} Days', fontsize=16, fontweight='bold')
    
    # Convert to base64
    img_buffer = BytesIO()
    plt.savefig(img_buffer, format='png', bbox_inches='tight', dpi=150)
    img_buffer.seek(0)
    chart_data = base64.b64encode(img_buffer.getvalue()).decode()
    plt.close()
    
    return chart_data

def create_stress_timeline_chart(user_id: str, days: int) -> str:
    """Create stress index timeline chart"""
    timeline_data = emotion_db.get_timeline_data(user_id, days)
    
    if not timeline_data:
        return ""
    
    # Extract data for plotting
    dates = [item['date'] for item in timeline_data]
    stress_indices = [item['stress_index'] for item in timeline_data]
    
    # Create line chart
    fig, ax = plt.subplots(figsize=(12, 6))
    
    ax.plot(dates, stress_indices, marker='o', linewidth=2, markersize=6, color='#FF6B6B')
    ax.fill_between(dates, stress_indices, alpha=0.3, color='#FF6B6B')
    
    ax.set_title('Stress Index Over Time', fontsize=16, fontweight='bold')
    ax.set_xlabel('Date', fontsize=12)
    ax.set_ylabel('Stress Index (%)', fontsize=12)
    ax.grid(True, alpha=0.3)
    
    # Rotate x-axis labels for better readability
    plt.xticks(rotation=45)
    
    # Convert to base64
    img_buffer = BytesIO()
    plt.savefig(img_buffer, format='png', bbox_inches='tight', dpi=150)
    img_buffer.seek(0)
    chart_data = base64.b64encode(img_buffer.getvalue()).decode()
    plt.close()
    
    return chart_data

def create_confidence_trend_chart(user_id: str, days: int) -> str:
    """Create confidence trend chart"""
    timeline_data = emotion_db.get_timeline_data(user_id, days)
    
    if not timeline_data:
        return ""
    
    # Extract data
    dates = [item['date'] for item in timeline_data]
    confidences = [item['avg_confidence'] for item in timeline_data]
    
    # Create line chart
    fig, ax = plt.subplots(figsize=(12, 6))
    
    ax.plot(dates, confidences, marker='s', linewidth=2, markersize=6, color='#4ECDC4')
    ax.fill_between(dates, confidences, alpha=0.3, color='#4ECDC4')
    
    ax.set_title('Confidence Levels Over Time', fontsize=16, fontweight='bold')
    ax.set_xlabel('Date', fontsize=12)
    ax.set_ylabel('Average Confidence (%)', fontsize=12)
    ax.set_ylim(0, 100)
    ax.grid(True, alpha=0.3)
    
    plt.xticks(rotation=45)
    
    # Convert to base64
    img_buffer = BytesIO()
    plt.savefig(img_buffer, format='png', bbox_inches='tight', dpi=150)
    img_buffer.seek(0)
    chart_data = base64.b64encode(img_buffer.getvalue()).decode()
    plt.close()
    
    return chart_data

def create_weekly_progress_chart(user_id: str) -> str:
    """Create weekly progress bar chart"""
    weekly_data = emotion_db.get_weekly_summary(user_id, 4)
    
    if not weekly_data:
        return ""
    
    # Extract data
    weeks = [f"Week {item['week_number']}" for item in weekly_data]
    stress_indices = [item['stress_index'] for item in weekly_data]
    confidences = [item['avg_confidence'] for item in weekly_data]
    
    # Create bar chart
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(15, 6))
    
    # Stress index bars
    bars1 = ax1.bar(weeks, stress_indices, color='#FF9999', alpha=0.7)
    ax1.set_title('Weekly Stress Index', fontsize=14, fontweight='bold')
    ax1.set_ylabel('Stress Index (%)', fontsize=12)
    ax1.set_ylim(0, 100)
    
    # Add value labels on bars
    for bar in bars1:
        height = bar.get_height()
        ax1.text(bar.get_x() + bar.get_width()/2., height,
                f'{height:.1f}%', ha='center', va='bottom')
    
    # Confidence bars
    bars2 = ax2.bar(weeks, confidences, color='#99CCFF', alpha=0.7)
    ax2.set_title('Weekly Average Confidence', fontsize=14, fontweight='bold')
    ax2.set_ylabel('Confidence (%)', fontsize=12)
    ax2.set_ylim(0, 100)
    
    # Add value labels on bars
    for bar in bars2:
        height = bar.get_height()
        ax2.text(bar.get_x() + bar.get_width()/2., height,
                f'{height:.1f}%', ha='center', va='bottom')
    
    plt.tight_layout()
    
    # Convert to base64
    img_buffer = BytesIO()
    plt.savefig(img_buffer, format='png', bbox_inches='tight', dpi=150)
    img_buffer.seek(0)
    chart_data = base64.b64encode(img_buffer.getvalue()).decode()
    plt.close()
    
    return chart_data

@app.route('/api/analytics/insights/<user_id>', methods=['GET'])
def get_insights(user_id):
    """Generate personalized insights based on emotion data"""
    try:
        days = request.args.get('days', 7, type=int)
        summary = emotion_db.get_emotion_summary(user_id, days)
        
        insights = generate_insights(summary, days)
        
        return jsonify({
            'success': True,
            'user_id': user_id,
            'insights': insights,
            'period_days': days,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def generate_insights(summary: dict, days: int) -> list:
    """Generate personalized insights from emotion data"""
    insights = []
    
    stress_index = summary.get('stress_index', 0)
    trend = summary.get('trend', 'stable')
    improvement = summary.get('improvement', 0)
    most_frequent = summary.get('most_frequent_emotion', 'neutral')
    avg_confidence = summary.get('average_confidence', 0)
    
    # Stress level insights
    if stress_index < 30:
        insights.append({
            'type': 'positive',
            'icon': '😌',
            'message': f"Great news! Your stress index is low at {stress_index:.1f}%. You're managing stress well.",
            'category': 'stress_level'
        })
    elif stress_index < 60:
        insights.append({
            'type': 'neutral',
            'icon': '😐',
            'message': f"Your stress index is moderate at {stress_index:.1f}%. Consider relaxation techniques.",
            'category': 'stress_level'
        })
    else:
        insights.append({
            'type': 'concern',
            'icon': '😟',
            'message': f"Your stress index is high at {stress_index:.1f}%. Consider talking to a professional.",
            'category': 'stress_level'
        })
    
    # Trend insights
    if trend == 'improving':
        insights.append({
            'type': 'positive',
            'icon': '📈',
            'message': "Your emotional state is showing improvement! Keep up the positive momentum.",
            'category': 'trend'
        })
    elif trend == 'declining':
        insights.append({
            'type': 'concern',
            'icon': '📉',
            'message': "Your mood seems to be declining recently. Consider reaching out for support.",
            'category': 'trend'
        })
    else:
        insights.append({
            'type': 'neutral',
            'icon': '➡️',
            'message': "Your emotional state has been stable. Consistency is good!",
            'category': 'trend'
        })
    
    # Improvement insights
    if improvement > 20:
        insights.append({
            'type': 'positive',
            'icon': '🌟',
            'message': f"Excellent progress! You've improved by {improvement:.1f}% compared to last period.",
            'category': 'improvement'
        })
    elif improvement > 0:
        insights.append({
            'type': 'positive',
            'icon': '⬆️',
            'message': f"You're making progress with a {improvement:.1f}% improvement. Keep going!",
            'category': 'improvement'
        })
    
    # Emotion pattern insights
    emotion_messages = {
        'joy': "Joy is your dominant emotion - you're in a great mental space! 😊",
        'neutral': "You're maintaining emotional balance, which is healthy. 😌",
        'sadness': "Sadness has been prevalent. Remember, it's okay to feel sad sometimes. 💙",
        'fear': "You've been experiencing fear. Consider grounding techniques to help. 🤗",
        'anger': "Anger has been common. Try deep breathing or physical exercise to manage it. 😤"
    }
    
    if most_frequent in emotion_messages:
        insights.append({
            'type': 'insight',
            'icon': '💭',
            'message': emotion_messages[most_frequent],
            'category': 'emotion_pattern'
        })
    
    # Confidence insights
    if avg_confidence > 80:
        insights.append({
            'type': 'positive',
            'icon': '🎯',
            'message': f"High confidence in emotion detection ({avg_confidence:.1f}%) - your expressions are clear!",
            'category': 'confidence'
        })
    
    return insights

if __name__ == '__main__':
    print("🚀 Starting Mental Health Analytics API...")
    print("📊 Dashboard Analytics Server")
    print("🔗 Available at: http://localhost:8003")
    print("📈 Endpoints:")
    print("   GET  /api/health")
    print("   POST /api/emotions/log")
    print("   GET  /api/analytics/summary/<user_id>")
    print("   GET  /api/analytics/timeline/<user_id>") 
    print("   GET  /api/analytics/weekly/<user_id>")
    print("   GET  /api/analytics/chart/<user_id>/<chart_type>")
    print("   GET  /api/analytics/insights/<user_id>")
    print("   GET  /api/export/<user_id>")
    
    app.run(host='0.0.0.0', port=8003, debug=False)
"""
Enhanced Conversation Service using MentalChat16K Dataset
Provides natural, human-like mental health conversations
Now with advanced learning capabilities!
"""

import json
import random
from pathlib import Path
from typing import Dict, List, Optional, Tuple
import re
from collections import defaultdict, Counter
import os

class MentalChatService:
    """Mental health conversation service using real conversation data"""
    
    def __init__(self):
        self.data_dir = Path("data")
        self.conversations = self.load_conversations()
        self.conversation_lookup = self.load_conversation_lookup()
        self.response_templates = self.load_response_templates()
        
        # Enhanced learning capabilities
        self.conversation_patterns = self.analyze_conversation_patterns()
        self.topic_clusters = self.create_topic_clusters()
        self.response_quality_scores = self.calculate_response_quality()
        self.user_feedback_data = self.load_user_feedback()
        
        print(f"🧠 Learning System Initialized:")
        print(f"   📊 {len(self.conversations)} conversations analyzed")
        print(f"   🎯 {len(self.topic_clusters)} topic clusters identified")
        print(f"   ⭐ Response quality metrics calculated")
        
    def load_conversations(self) -> List[Dict]:
        """Load processed conversations from MentalChat16K"""
        try:
            file_path = self.data_dir / "mental_conversations.json"
            if file_path.exists():
                with open(file_path, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    return data.get("conversations", [])
        except Exception as e:
            print(f"Warning: Could not load conversations: {e}")
        return []
    
    def load_conversation_lookup(self) -> Dict:
        """Load conversation lookup for quick matching"""
        try:
            file_path = self.data_dir / "conversation_lookup.json"
            if file_path.exists():
                with open(file_path, 'r', encoding='utf-8') as f:
                    return json.load(f)
        except Exception as e:
            print(f"Warning: Could not load conversation lookup: {e}")
        return {}
    
    def load_response_templates(self) -> Dict:
        """Load response templates"""
        try:
            file_path = self.data_dir / "mental_conversations.json"
            if file_path.exists():
                with open(file_path, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    return data.get("response_templates", {})
        except Exception as e:
            print(f"Warning: Could not load response templates: {e}")
        
        # Fallback templates with much better mental health responses
        return {
            "empathy": [
                "I can sense the pain you're experiencing, and I want you to know that your feelings are completely valid.",
                "What you're going through sounds incredibly difficult, and I'm here to support you through this.",
                "Thank you for trusting me with your feelings. It takes courage to reach out when you're struggling.",
                "I hear the weight of what you're carrying, and I want you to know you don't have to bear this alone.",
                "Your experiences matter, and I'm honored that you've shared them with me."
            ],
            "validation": [
                "These feelings are a normal response to the challenges you're facing.",
                "It's completely understandable to feel this way given what you're going through.",
                "Many people struggle with similar issues, and seeking support shows incredible strength.",
                "Your feelings are important and deserve attention and care.",
                "There's nothing wrong with you for feeling this way - you're human, and this is part of being human."
            ],
            "support": [
                "I'm here to walk through this journey with you, one step at a time.",
                "Together, we can explore strategies and coping skills that might help.",
                "You have more strength than you realize, and I'll help you discover it.",
                "Let's work together to find some relief and hope in this situation.",
                "I believe in your ability to get through this, and I'm here to support you every step of the way."
            ],
            "coping_strategies": [
                "When feelings become overwhelming, try the 5-4-3-2-1 grounding technique: notice 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, and 1 you can taste.",
                "Deep breathing can help calm your nervous system: breathe in for 4 counts, hold for 4, and exhale for 6.",
                "Consider creating a 'comfort kit' with things that bring you peace - photos, music, tea, a soft blanket.",
                "Sometimes writing down your thoughts can help get them out of your head and onto paper where they feel more manageable.",
                "Gentle movement like walking or stretching can help process difficult emotions through your body."
            ],
            "hope": [
                "Even though things feel dark right now, there are people and resources available to help.",
                "You've made it through difficult times before, and that shows your incredible resilience.",
                "Small steps forward are still steps forward - progress doesn't have to be dramatic to be meaningful.",
                "There are many paths to feeling better, and we can explore what works best for you.",
                "Your current state isn't permanent - with support and time, things can and do get better."
            ]
        }
    
    def find_similar_conversation(self, user_input: str) -> Optional[Dict]:
        """Find a similar conversation from the dataset using enhanced matching"""
        user_input_lower = user_input.lower()
        
        # Extract keywords and phrases
        keywords = self.extract_meaningful_keywords(user_input_lower)
        phrases = self.extract_key_phrases(user_input_lower)
        
        # Find matches using multiple strategies
        matches = []
        
        # Strategy 1: Keyword matching with weights
        keyword_matches = self.find_keyword_matches(keywords)
        matches.extend([(match, score * 0.6) for match, score in keyword_matches])
        
        # Strategy 2: Phrase matching
        phrase_matches = self.find_phrase_matches(phrases)
        matches.extend([(match, score * 0.8) for match, score in phrase_matches])
        
        # Strategy 3: Topic cluster matching
        cluster_matches = self.find_cluster_matches(user_input_lower)
        matches.extend([(match, score * 0.7) for match, score in cluster_matches])
        
        # Strategy 4: Emotion pattern matching
        emotion_matches = self.find_emotion_pattern_matches(user_input_lower)
        matches.extend([(match, score * 0.5) for match, score in emotion_matches])
        
        if not matches:
            return None
            
        # Combine and rank matches
        match_scores = defaultdict(float)
        for match, score in matches:
            match_id = match.get('id', str(match))
            match_scores[match_id] += score
        
        # Get best match
        best_match_id = max(match_scores, key=match_scores.get)
        best_match = next((m for m, _ in matches if m.get('id', str(m)) == best_match_id), None)
        
        return best_match if best_match else None
    
    def generate_natural_response(self, user_input: str, emotion: str = "neutral") -> Dict:
        """Generate natural response using conversation data and templates"""
        
        # Find similar conversation
        similar_conv = self.find_similar_conversation(user_input)
        
        response_data = {
            "response": "",
            "source": "template",  # "dataset" or "template"
            "confidence": 0.5
        }
        
        if similar_conv:
            # Use dataset response as base - use correct field name
            base_response = similar_conv.get("ai_response", "")
            if base_response and len(base_response) > 20:
                response_data["response"] = self.adapt_response(base_response, emotion)
                response_data["source"] = "dataset"
                response_data["confidence"] = 0.8
                return response_data
        
        # Fallback to template-based response
        response_data["response"] = self.create_template_response(user_input, emotion)
        return response_data
    
    def adapt_response(self, base_response: str, emotion: str) -> str:
        """Adapt a dataset response to the current emotion context"""
        # Basic adaptation - can be enhanced with more sophisticated NLP
        adaptations = {
            "sadness": "I can sense the sadness in your words. ",
            "anxiety": "I understand you're feeling anxious. ",
            "anger": "I hear the frustration in what you're sharing. ",
            "fear": "It's natural to feel scared sometimes. ",
            "stress": "Stress can be really overwhelming. "
        }
        
        prefix = adaptations.get(emotion, "")
        
        # Clean up the base response
        cleaned_response = base_response.strip()
        if cleaned_response.startswith("I understand") and prefix:
            # Replace generic opening with emotion-specific one
            parts = cleaned_response.split(". ", 1)
            if len(parts) > 1:
                cleaned_response = prefix + parts[1]
        else:
            cleaned_response = prefix + cleaned_response
        
        return cleaned_response
    
    def create_template_response(self, user_input: str, emotion: str) -> str:
        """Create response using templates when no dataset match found"""
        
        # Enhanced template responses based on emotion and content
        if emotion in ["sadness", "grief", "disappointment"]:
            empathy = random.choice(self.response_templates.get("empathy", ["I understand."]))
            validation = random.choice(self.response_templates.get("validation", ["Your feelings are valid."]))
            coping = random.choice(self.response_templates.get("coping_strategies", ["Take things one day at a time."]))
            hope = random.choice(self.response_templates.get("hope", ["Things can get better."]))
            
            return f"{empathy} {validation} {coping} {hope}"
            
        elif emotion in ["anxiety", "nervousness", "fear"]:
            empathy = "I can sense the anxiety and worry you're experiencing right now."
            validation = "Anxiety is your mind's way of trying to protect you, but it can become overwhelming."
            coping = random.choice(self.response_templates.get("coping_strategies", []))
            support = "Remember, you have the strength to get through this moment, even if it doesn't feel like it."
            
            return f"{empathy} {validation} {coping} {support}"
            
        elif emotion in ["anger", "annoyance", "frustration"]:
            empathy = "I can hear the frustration and anger in your words, and those feelings are completely understandable."
            validation = "It's natural to feel angry when things aren't going the way you need them to."
            coping = "Try taking some deep breaths or going for a walk to help process these intense feelings in a healthy way."
            support = "Once you've had a moment to breathe, we can explore what's driving these feelings and how to address the underlying issues."
            
            return f"{empathy} {validation} {coping} {support}"
            
        elif "overwhelmed" in user_input.lower():
            return "When everything feels overwhelming, it can help to break things down into smaller, manageable pieces. You don't have to solve everything at once. What's one small thing you could focus on right now? I'm here to help you work through this step by step."
            
        elif any(word in user_input.lower() for word in ["anxious", "anxiety", "panic", "worried"]):
            return "Anxiety can feel all-consuming, but there are ways to find relief. Try the 4-7-8 breathing technique: breathe in for 4, hold for 7, exhale for 8. Focus on what you can control right now, rather than all the 'what-ifs.' You're safe in this moment, and this feeling will pass."
            
        elif any(word in user_input.lower() for word in ["depressed", "hopeless", "empty", "worthless"]):
            return "Depression can make everything feel heavy and hopeless, but please know that these feelings, while real and valid, are not permanent. You matter, your life has value, and there are people who want to help. Have you been able to reach out to a mental health professional? Even small steps toward self-care can make a difference."
            
        elif any(word in user_input.lower() for word in ["lonely", "isolated", "alone"]):
            return "Loneliness can be one of the most painful feelings, but reaching out here shows incredible courage. Connection is a basic human need, and you deserve to feel supported. Are there any small ways you might be able to connect with others - perhaps a text to a friend, a call to family, or joining an online community? I'm here with you right now."
            
        else:
            # General supportive response
            empathy = random.choice(self.response_templates.get("empathy", ["I hear you."]))
            support = random.choice(self.response_templates.get("support", ["I'm here to help."]))
            practical_advice = self.get_enhanced_practical_advice(user_input, emotion)
            
            return f"{empathy} {support} {practical_advice}".strip()
    
    def get_practical_advice(self, emotion: str) -> str:
        """Get practical advice based on emotion"""
        advice_map = {
            "anxiety": "Consider trying deep breathing exercises or grounding techniques when you feel overwhelmed.",
            "sadness": "It might help to reach out to someone you trust or engage in activities that usually bring you comfort.",
            "anger": "Physical exercise or journaling can be healthy ways to channel these intense feelings.",
            "stress": "Breaking tasks into smaller steps and taking regular breaks can help manage stress levels.",
            "fear": "Talking through your fears with someone or practicing relaxation techniques might provide relief."
        }
        
        return advice_map.get(emotion, "Consider speaking with a mental health professional who can provide personalized strategies.")
    
    def get_enhanced_practical_advice(self, user_input: str, emotion: str) -> str:
        """Get enhanced practical advice based on user input and emotion"""
        
        # Context-specific advice based on user input
        if "work" in user_input.lower() or "job" in user_input.lower():
            return "Work stress is very common. Consider setting boundaries, taking regular breaks, and talking to HR or a supervisor if you're comfortable. Remember that your mental health is just as important as your productivity."
            
        elif "relationship" in user_input.lower() or "family" in user_input.lower():
            return "Relationship challenges can be especially painful because they involve people we care about. Consider having an open, honest conversation when emotions are calm, or perhaps couples/family therapy could provide a safe space to work through issues."
            
        elif "sleep" in user_input.lower() or "tired" in user_input.lower():
            return "Sleep and mental health are deeply connected. Try creating a calming bedtime routine, limiting screens before bed, and keeping your bedroom cool and dark. If sleep problems persist, consider speaking with a healthcare provider."
            
        elif any(crisis_word in user_input.lower() for crisis_word in ["suicide", "kill myself", "end it all", "no point"]):
            return "I'm very concerned about you right now. Please reach out to a crisis helpline immediately: National Suicide Prevention Lifeline at 988, or Crisis Text Line by texting HOME to 741741. You matter, and there are people who want to help you through this crisis."
            
        else:
            # General emotion-based advice
            advice_map = {
                "anxiety": "For anxiety, try grounding techniques like deep breathing, progressive muscle relaxation, or the 5-4-3-2-1 sensory method. Regular exercise and limiting caffeine can also help.",
                "sadness": "When feeling sad, gentle self-care is important. Consider reaching out to a trusted friend, doing something that usually brings you comfort, or engaging in light physical activity.",
                "anger": "For anger, physical outlets like exercise, punching a pillow, or going for a walk can help. Journaling about what's triggering the anger can also provide insight and relief.",
                "stress": "Stress management can include breaking tasks into smaller steps, practicing mindfulness, saying no to additional commitments, and making sure you're getting enough rest and nutrition.",
                "fear": "When fear feels overwhelming, remind yourself what you can control right now. Talking through fears with someone you trust or a counselor can help put things in perspective."
            }
            
            return advice_map.get(emotion, "Remember that seeking help from a mental health professional is a sign of strength, not weakness. They can provide personalized strategies that work specifically for your situation.")
    
    def get_conversation_stats(self) -> Dict:
        """Get statistics about loaded conversation data"""
        return {
            "total_conversations": len(self.conversations),
            "lookup_keywords": len(self.conversation_lookup),
            "template_categories": len(self.response_templates),
            "dataset_available": len(self.conversations) > 0,
            "topic_clusters": len(self.topic_clusters),
            "conversation_patterns": len(self.conversation_patterns),
            "learning_features": [
                "keyword_extraction",
                "phrase_matching", 
                "topic_clustering",
                "emotion_patterns",
                "response_quality_scoring",
                "adaptive_learning"
            ]
        }

    # ==================== ENHANCED LEARNING METHODS ====================
    
    def analyze_conversation_patterns(self) -> Dict:
        """Analyze patterns in successful conversations"""
        patterns = {
            "common_openings": Counter(),
            "response_lengths": [],
            "question_types": Counter(),
            "empathy_indicators": Counter(),
            "solution_approaches": Counter()
        }
        
        empathy_words = ["understand", "feel", "hear", "sense", "imagine", "sorry", "difficult"]
        question_words = ["what", "how", "why", "when", "where", "could", "would", "have you"]
        
        for conv in self.conversations:
            response = conv.get("response", "").lower()
            if not response:
                continue
                
            # Analyze response patterns
            patterns["response_lengths"].append(len(response.split()))
            
            # Check for empathy indicators
            for word in empathy_words:
                if word in response:
                    patterns["empathy_indicators"][word] += 1
                    
            # Check for questions
            for qword in question_words:
                if qword in response:
                    patterns["question_types"][qword] += 1
                    
            # Analyze opening phrases (first 10 words)
            opening = " ".join(response.split()[:3])
            if opening:
                patterns["common_openings"][opening] += 1
        
        return patterns
    
    def create_topic_clusters(self) -> Dict:
        """Create topic clusters from conversation themes"""
        clusters = defaultdict(list)
        
        # Define topic keywords
        topic_keywords = {
            "anxiety": ["anxiety", "anxious", "worried", "nervous", "panic", "stress", "overwhelmed"],
            "depression": ["depressed", "sad", "down", "hopeless", "empty", "worthless", "helpless"],
            "relationships": ["relationship", "partner", "boyfriend", "girlfriend", "marriage", "family", "caregiving"],
            "work_stress": ["work", "job", "boss", "colleague", "deadline", "career", "workplace"],
            "self_esteem": ["confidence", "self-worth", "insecure", "doubt", "failure", "inadequate"],
            "trauma": ["trauma", "abuse", "accident", "loss", "grief", "death", "ptsd"],
            "sleep": ["sleep", "insomnia", "tired", "exhausted", "rest", "fatigue"],
            "social": ["friends", "social", "lonely", "isolated", "rejection", "boundaries"],
            "focus": ["focus", "concentrate", "attention", "distracted", "scattered", "mind"],
            "therapy": ["therapy", "counseling", "treatment", "medication", "cbt", "cognitive"]
        }
        
        for conv in self.conversations:
            # Use the correct field names from the actual data structure
            user_input = conv.get("user_input", "").lower()
            ai_response = conv.get("ai_response", "").lower()
            text = f"{user_input} {ai_response}"
            
            # Assign to clusters based on keyword presence
            for topic, keywords in topic_keywords.items():
                if any(keyword in text for keyword in keywords):
                    clusters[topic].append(conv)
        
        return dict(clusters)
    
    def calculate_response_quality(self) -> Dict:
        """Calculate quality scores for responses based on various factors"""
        quality_scores = {}
        
        for i, conv in enumerate(self.conversations):
            # Use the correct field name from the actual data structure
            response = conv.get("ai_response", "")
            if not response:
                continue
                
            score = 0.0
            
            # Length appropriateness (50-200 words is good)
            word_count = len(response.split())
            if 50 <= word_count <= 200:
                score += 2.0
            elif 30 <= word_count <= 250:
                score += 1.0
            
            # Empathy indicators
            empathy_words = ["understand", "feel", "hear", "sorry", "difficult", "imagine"]
            empathy_count = sum(1 for word in empathy_words if word in response.lower())
            score += empathy_count * 0.5
            
            # Question engagement (asking clarifying questions)
            question_count = response.count("?")
            score += min(question_count, 2) * 0.5  # Max 1.0 from questions
            
            # Support language
            support_words = ["help", "support", "together", "here for you", "not alone"]
            support_count = sum(1 for word in support_words if word in response.lower())
            score += support_count * 0.3
            
            # Avoid overly clinical language (negative score)
            clinical_words = ["diagnosis", "disorder", "pathology", "symptom"]
            clinical_count = sum(1 for word in clinical_words if word in response.lower())
            score -= clinical_count * 0.5
            
            quality_scores[str(i)] = max(0.0, score)  # Ensure non-negative
        
        return quality_scores
    
    def load_user_feedback(self) -> Dict:
        """Load user feedback data if available"""
        try:
            feedback_file = self.data_dir / "user_feedback.json"
            if feedback_file.exists():
                with open(feedback_file, 'r', encoding='utf-8') as f:
                    return json.load(f)
        except Exception as e:
            print(f"No user feedback data found: {e}")
        
        return {}
    
    def extract_meaningful_keywords(self, text: str) -> List[str]:
        """Extract meaningful keywords from user input"""
        # Remove common stop words
        stop_words = {
            "i", "me", "my", "myself", "we", "our", "ours", "ourselves", "you", "your", 
            "yours", "yourself", "he", "him", "his", "himself", "she", "her", "hers",
            "herself", "it", "its", "itself", "they", "them", "their", "theirs", 
            "themselves", "what", "which", "who", "whom", "this", "that", "these",
            "those", "am", "is", "are", "was", "were", "be", "been", "being", "have",
            "has", "had", "having", "do", "does", "did", "doing", "a", "an", "the",
            "and", "but", "if", "or", "because", "as", "until", "while", "of", "at",
            "by", "for", "with", "through", "during", "before", "after", "above",
            "below", "up", "down", "in", "out", "on", "off", "over", "under", "again",
            "further", "then", "once"
        }
        
        # Extract words that are 3+ characters and not stop words
        words = re.findall(r'\b\w{3,}\b', text.lower())
        meaningful_words = [w for w in words if w not in stop_words]
        
        # Add weight to mental health related terms
        mental_health_terms = {
            "stress", "anxiety", "depression", "sad", "worried", "scared", "angry",
            "upset", "overwhelmed", "tired", "exhausted", "lonely", "isolated",
            "help", "support", "therapy", "counseling", "treatment"
        }
        
        weighted_keywords = []
        for word in meaningful_words:
            if word in mental_health_terms:
                weighted_keywords.extend([word] * 3)  # Triple weight
            else:
                weighted_keywords.append(word)
        
        return weighted_keywords
    
    def extract_key_phrases(self, text: str) -> List[str]:
        """Extract key phrases from user input"""
        # Common mental health phrases
        key_phrases = [
            "feeling anxious", "feeling depressed", "feeling sad", "feeling overwhelmed",
            "can't sleep", "having trouble", "don't know what to do", "feeling stuck",
            "need help", "feeling alone", "relationship problems", "work stress",
            "panic attack", "anxiety attack", "feeling hopeless", "suicidal thoughts",
            "self harm", "eating disorder", "substance abuse", "family issues"
        ]
        
        found_phrases = []
        for phrase in key_phrases:
            if phrase in text:
                found_phrases.append(phrase)
        
        return found_phrases
    
    def find_keyword_matches(self, keywords: List[str]) -> List[Tuple[Dict, float]]:
        """Find conversations matching keywords"""
        matches = []
        
        for keyword in set(keywords):  # Remove duplicates
            if keyword in self.conversation_lookup:
                for conv in self.conversation_lookup[keyword]:
                    # Calculate match score based on keyword frequency
                    score = keywords.count(keyword) / len(keywords)
                    matches.append((conv, score))
        
        return matches
    
    def find_phrase_matches(self, phrases: List[str]) -> List[Tuple[Dict, float]]:
        """Find conversations matching key phrases"""
        matches = []
        
        for conv in self.conversations:
            # Use correct field names
            text = f"{conv.get('user_input', '')} {conv.get('ai_response', '')}".lower()
            
            for phrase in phrases:
                if phrase in text:
                    # Phrase matches get high scores
                    score = 0.9
                    matches.append((conv, score))
        
        return matches
    
    def find_cluster_matches(self, user_input: str) -> List[Tuple[Dict, float]]:
        """Find conversations from relevant topic clusters"""
        matches = []
        
        for topic, conversations in self.topic_clusters.items():
            # Check if user input relates to this topic
            topic_score = self.calculate_topic_relevance(user_input, topic)
            
            if topic_score > 0.3:  # Threshold for relevance
                # Select best conversations from this cluster
                for conv in conversations[:3]:  # Top 3 from each relevant cluster
                    score = topic_score * 0.8
                    matches.append((conv, score))
        
        return matches
    
    def find_emotion_pattern_matches(self, user_input: str) -> List[Tuple[Dict, float]]:
        """Find conversations matching emotional patterns"""
        matches = []
        
        # Detect emotional indicators in user input
        emotion_indicators = {
            "anxiety": ["worried", "nervous", "anxious", "panic", "stress"],
            "sadness": ["sad", "down", "depressed", "hopeless", "empty"],
            "anger": ["angry", "mad", "frustrated", "annoyed", "upset"],
            "fear": ["scared", "afraid", "terrified", "fearful"],
        }
        
        detected_emotions = []
        for emotion, indicators in emotion_indicators.items():
            if any(indicator in user_input for indicator in indicators):
                detected_emotions.append(emotion)
        
        # Find conversations that handled similar emotions well
        for conv in self.conversations:
            # Use correct field name
            response = conv.get("ai_response", "").lower()
            
            for emotion in detected_emotions:
                if emotion in response or any(ind in response for ind in emotion_indicators[emotion]):
                    # Check if this was a high-quality response
                    conv_id = str(self.conversations.index(conv))
                    quality_score = self.response_quality_scores.get(conv_id, 0)
                    
                    if quality_score > 3.0:  # High quality threshold
                        score = quality_score / 10.0  # Normalize to 0-1
                        matches.append((conv, score))
        
        return matches
    
    def calculate_topic_relevance(self, user_input: str, topic: str) -> float:
        """Calculate how relevant user input is to a topic"""
        topic_keywords = {
            "anxiety": ["anxiety", "anxious", "worried", "nervous", "panic", "stress", "overwhelmed"],
            "depression": ["depressed", "sad", "down", "hopeless", "empty", "worthless", "suicidal"],
            "relationships": ["relationship", "partner", "boyfriend", "girlfriend", "marriage", "family", "dating"],
            "work_stress": ["work", "job", "boss", "colleague", "deadline", "career", "workplace"],
            "self_esteem": ["confidence", "self-worth", "insecure", "doubt", "failure", "inadequate"],
            "trauma": ["trauma", "abuse", "accident", "loss", "grief", "death", "ptsd"],
            "sleep": ["sleep", "insomnia", "tired", "exhausted", "rest", "nightmare"],
            "social": ["friends", "social", "lonely", "isolated", "rejection", "social anxiety"]
        }
        
        if topic not in topic_keywords:
            return 0.0
        
        keywords = topic_keywords[topic]
        matches = sum(1 for keyword in keywords if keyword in user_input)
        
        return min(1.0, matches / 3.0)  # Normalize to 0-1
    
    def learn_from_feedback(self, conversation_id: str, feedback_score: float, user_comment: str = ""):
        """Learn from user feedback to improve responses"""
        feedback_data = {
            "conversation_id": conversation_id,
            "score": feedback_score,
            "comment": user_comment,
            "timestamp": os.path.getmtime(__file__)  # Simple timestamp
        }
        
        # Store feedback
        if conversation_id not in self.user_feedback_data:
            self.user_feedback_data[conversation_id] = []
        
        self.user_feedback_data[conversation_id].append(feedback_data)
        
        # Update response quality scores based on feedback
        if conversation_id in self.response_quality_scores:
            current_score = self.response_quality_scores[conversation_id]
            # Weighted average with feedback
            new_score = (current_score * 0.7) + (feedback_score * 0.3)
            self.response_quality_scores[conversation_id] = new_score
        
        # Save feedback data
        try:
            feedback_file = self.data_dir / "user_feedback.json"
            with open(feedback_file, 'w', encoding='utf-8') as f:
                json.dump(self.user_feedback_data, f, indent=2)
        except Exception as e:
            print(f"Warning: Could not save feedback: {e}")
    
    def get_learning_insights(self) -> Dict:
        """Get insights about what the system has learned"""
        insights = {
            "most_successful_patterns": {},
            "topic_coverage": {},
            "response_quality_distribution": {},
            "improvement_suggestions": []
        }
        
        # Analyze successful patterns
        high_quality_convs = [
            conv_id for conv_id, score in self.response_quality_scores.items() 
            if score > 4.0
        ]
        
        insights["most_successful_patterns"] = {
            "high_quality_count": len(high_quality_convs),
            "average_quality": sum(self.response_quality_scores.values()) / len(self.response_quality_scores) if self.response_quality_scores else 0
        }
        
        # Topic coverage analysis
        insights["topic_coverage"] = {
            topic: len(convs) for topic, convs in self.topic_clusters.items()
        }
        
        # Quality distribution
        quality_ranges = {"low": 0, "medium": 0, "high": 0}
        for score in self.response_quality_scores.values():
            if score < 2.0:
                quality_ranges["low"] += 1
            elif score < 4.0:
                quality_ranges["medium"] += 1
            else:
                quality_ranges["high"] += 1
        
        insights["response_quality_distribution"] = quality_ranges
        
        # Generate improvement suggestions
        if quality_ranges["low"] > quality_ranges["high"]:
            insights["improvement_suggestions"].append("Focus on more empathetic language")
        
        if len(self.topic_clusters.get("anxiety", [])) < 10:
            insights["improvement_suggestions"].append("Need more anxiety-related conversation examples")
        
        return insights

# Global instance
mental_chat_service = MentalChatService()
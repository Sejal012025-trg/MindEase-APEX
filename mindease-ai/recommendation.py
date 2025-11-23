"""
AI Recommendation Engine - Phase 3
Using sentence-transformers for semantic similarity
"""

from sentence_transformers import SentenceTransformer
import numpy as np
from typing import List, Dict
import json

class RecommendationEngine:
    def __init__(self):
        print("Loading sentence-transformers model...")
        self.model = SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2')
        print("Recommendation model loaded successfully!")
    
    def get_embeddings(self, texts: List[str]) -> np.ndarray:
        """Generate embeddings for a list of texts"""
        return self.model.encode(texts, convert_to_numpy=True)
    
    def calculate_similarity(self, embedding1: np.ndarray, embedding2: np.ndarray) -> float:
        """Calculate cosine similarity between two embeddings"""
        return float(np.dot(embedding1, embedding2) / (np.linalg.norm(embedding1) * np.linalg.norm(embedding2)))
    
    def recommend_resources(
        self,
        user_chat_history: List[str],
        available_resources: List[Dict],
        top_k: int = 5
    ) -> List[Dict]:
        """
        Recommend resources based on user chat history
        
        Args:
            user_chat_history: List of user's chat messages
            available_resources: List of resource dicts with 'title', 'description', '_id'
            top_k: Number of recommendations to return
        
        Returns:
            List of recommended resources with similarity scores
        """
        if not user_chat_history or not available_resources:
            return []
        
        # Combine user chat history into a single text profile
        user_profile = " ".join(user_chat_history[-10:])  # Use last 10 messages
        user_embedding = self.get_embeddings([user_profile])[0]
        
        # Generate embeddings for resources
        resource_texts = [
            f"{r.get('title', '')} {r.get('description', '')}"
            for r in available_resources
        ]
        resource_embeddings = self.get_embeddings(resource_texts)
        
        # Calculate similarities
        similarities = []
        for idx, resource in enumerate(available_resources):
            similarity = self.calculate_similarity(user_embedding, resource_embeddings[idx])
            similarities.append({
                'resource': resource,
                'similarity': similarity,
                'relevance_score': round(similarity * 100, 2)
            })
        
        # Sort by similarity and return top K
        similarities.sort(key=lambda x: x['similarity'], reverse=True)
        return similarities[:top_k]
    
    def get_emotional_resources(
        self,
        emotion: str,
        available_resources: List[Dict],
        top_k: int = 3
    ) -> List[Dict]:
        """
        Get resources specifically for an emotion
        
        Args:
            emotion: Primary emotion to address
            available_resources: List of resource dicts
            top_k: Number of recommendations
        
        Returns:
            List of emotion-specific resources
        """
        emotion_query = f"resources for dealing with {emotion} emotion mental health support"
        query_embedding = self.get_embeddings([emotion_query])[0]
        
        resource_texts = [
            f"{r.get('title', '')} {r.get('description', '')} {' '.join(r.get('emotion', []))}"
            for r in available_resources
        ]
        resource_embeddings = self.get_embeddings(resource_texts)
        
        similarities = []
        for idx, resource in enumerate(available_resources):
            similarity = self.calculate_similarity(query_embedding, resource_embeddings[idx])
            similarities.append({
                'resource': resource,
                'similarity': similarity,
                'relevance_score': round(similarity * 100, 2)
            })
        
        similarities.sort(key=lambda x: x['similarity'], reverse=True)
        return similarities[:top_k]

# Global instance
recommendation_engine = None

def get_recommendation_engine():
    """Get or create the recommendation engine singleton"""
    global recommendation_engine
    if recommendation_engine is None:
        recommendation_engine = RecommendationEngine()
    return recommendation_engine

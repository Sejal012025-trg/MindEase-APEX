/**
 * Chat Controller
 * Handles chat messages and AI integration with trained student mental health support
 */

import axios from 'axios';
import Chat from '../models/Chat.js';
import { v4 as uuidv4 } from 'uuid';
import chatbotTrainer from '../services/chatbotTrainer.js';

// APEX Platform-Integrated Emotion Responses
const emotionResponses = {
  joy: [
    "That's wonderful to hear! Your happiness is contagious. Would you like to capture this feeling in your Vault Mode journal, or explore more activities that bring you joy in our Focus on Interests section?",
    "I'm so glad you're feeling joyful! Let's make this moment last - try writing about it in Vault Mode or find ways to share this positive energy through our platform.",
    "Your joy is beautiful! Want to explore what activities make you happiest? Check out Focus on Interests to discover more mood-boosting activities.",
  ],
  sadness: [
    "I hear that you're feeling sad, and that's completely valid. I have some tools that might help. Would you like to (1) try a 3-minute guided breathing exercise in CalmSpace, or (2) write about your feelings privately in Vault Mode?",
    "I understand you're going through a difficult time. Let's find some gentle support for you. Try (1) a loving-kindness meditation in CalmSpace, or (2) some gentle stretches in our Yoga/Exercise section to help your body release tension.",
    "Your feelings are valid. Let me offer you some immediate comfort: (1) soothing audio from CalmSpace, (2) private journaling in Vault Mode, or (3) a calming yoga flow. What sounds most appealing?",
  ],
  anger: [
    "I can sense your frustration. Let's channel that energy healthily. Would you like to (1) try an anger-release yoga flow, or (2) use the 4-7-8 breathing technique in CalmSpace to cool down these intense emotions?",
    "Your anger is valid. Let's work through this together. Try (1) writing out everything you're feeling in Vault Mode (your private space), or (2) some physical movement in Yoga/Exercise to release that tension.",
    "I hear your frustration. Let's find a healthy outlet: (1) energetic stretches in Yoga/Exercise, (2) grounding breathing in CalmSpace, or (3) private venting in Vault Mode. What feels right?",
  ],
  fear: [
    "I understand you're feeling anxious or fearful. Let's ground you in this moment. Would you like to (1) try our 5-4-3-2-1 grounding exercise in CalmSpace, or (2) explore gentle yoga poses that help with anxiety?",
    "Fear can be overwhelming, but you're brave for acknowledging it. Try (1) calming breathing techniques in CalmSpace, or (2) write about your concerns in Vault Mode to get them out of your head.",
    "You're not alone with these feelings. Let me offer immediate support: (1) guided meditation in CalmSpace, (2) gentle yoga for anxiety relief, or (3) private reflection in Vault Mode.",
  ],
  anxiety: [
    "I can feel your anxiety. Let's find calm together. Would you like to (1) start with a 3-minute box breathing exercise in CalmSpace, or (2) try some anxiety-relief stretches in our Yoga/Exercise section?",
    "Anxiety is challenging, but I have tools that can help right now. Try (1) our guided anxiety meditation in CalmSpace, (2) soothing nature sounds, or (3) gentle movement in Yoga/Exercise.",
    "Your concerns are valid. Let's work on immediate relief: (1) CalmSpace breathing techniques, (2) relaxing audio to shift your focus, or (3) writing your worries in Vault Mode. What appeals to you?",
  ],
  love: [
    "Love is a beautiful emotion! Want to capture this feeling? Try (1) writing about what you're grateful for in Vault Mode, or (2) explore activities that nurture this positive energy in Focus on Interests.",
    "It's wonderful that you're feeling love and connection. Consider (1) practicing loving-kindness meditation in CalmSpace, or (2) journaling about these beautiful feelings in Vault Mode.",
    "Love and connection are so important. Let's celebrate this: (1) write about this experience in Vault Mode, or (2) explore ways to cultivate more connection through Focus on Interests.",
  ],
  surprise: [
    "Life's surprises can be quite something! Whether this feels positive or unsettling, try (1) processing it through journaling in Vault Mode, or (2) grounding yourself with breathing exercises in CalmSpace.",
    "Surprises can bring up lots of feelings. Would you like to (1) write about this experience in Vault Mode to sort through your thoughts, or (2) try calming meditation in CalmSpace?",
    "Unexpected situations can stir up emotions. Let's help you process this: (1) private reflection in Vault Mode, (2) grounding techniques in CalmSpace, or (3) gentle movement in Yoga/Exercise.",
  ],
  neutral: [
    "I'm here to listen. How can I best support you today? Feel free to explore (1) CalmSpace for relaxation, (2) Vault Mode for private reflection, or (3) Focus on Interests to discover something new.",
    "Thank you for being here. What sounds good to you right now? (1) Some peaceful meditation in CalmSpace, (2) gentle movement in Yoga/Exercise, or (3) exploring new activities in Focus on Interests?",
    "I'm here for you. Would you like to (1) try some breathing exercises in CalmSpace, (2) write about your day in Vault Mode, or (3) discover something inspiring in Focus on Interests?",
  ],
  admiration: [
    "It's wonderful that you're feeling admiration! Want to explore this positive feeling more? Try (1) writing about what inspires you in Vault Mode, or (2) discover new interests that spark admiration in Focus on Interests.",
    "Admiration is a lovely emotion. Consider (1) journaling about what you appreciate in Vault Mode, or (2) exploring activities that cultivate appreciation in Focus on Interests.",
  ],
  gratitude: [
    "Gratitude is such a healing emotion! Want to deepen this feeling? Try (1) gratitude journaling in Vault Mode, or (2) a gratitude meditation in CalmSpace to really savor this positive energy.",
    "Your sense of gratitude is wonderful. Consider (1) writing about what you're thankful for in Vault Mode, or (2) practicing loving-kindness meditation in CalmSpace.",
  ],
  disappointment: [
    "Disappointment can be tough. Let me offer some gentle support: (1) process these feelings through writing in Vault Mode, or (2) try some comforting breathing exercises in CalmSpace.",
    "I understand you're feeling let down. Would you like to (1) write about this experience in Vault Mode, or (2) try some gentle yoga stretches to help your body release this disappointment?",
  ],
  optimism: [
    "Your optimism is inspiring! Want to build on this positive energy? Try (1) writing about your hopes in Vault Mode, or (2) explore activities that fuel your optimism in Focus on Interests.",
    "I love your positive perspective! Consider (1) capturing these hopeful thoughts in Vault Mode, or (2) discovering new sources of inspiration in Focus on Interests.",
  ],
};

// Get emotion-based response with APEX platform integration, trained dataset, and BERT emotions
const getEmotionResponse = (emotion, message = '', bertEmotions = null) => {
  const emotionKey = emotion.toLowerCase();
  const lowerMessage = message.toLowerCase();
  
  // First, try to get a trained response with BERT emotion integration
  const trainedResponse = chatbotTrainer.getEnhancedResponse(message, emotion, bertEmotions);
  if (trainedResponse && trainedResponse.confidence > 0.4) {
    console.log(`Using trained response for intent: ${trainedResponse.intent} (confidence: ${trainedResponse.confidence})`);
    return trainedResponse.response;
  }
  
  // Check for specific intent keywords first
  const relaxationKeywords = ['suggest relaxation', 'relax', 'relaxation steps', 'calm down', 'help me relax'];
  const helpKeywords = ['help', 'what should i do', 'suggest', 'advice', 'solution', 'fix', 'cope'];
  
  // Handle relaxation requests specifically
  if (relaxationKeywords.some(keyword => lowerMessage.includes(keyword))) {
    return "I'd love to help you find some relaxation! Here are some immediate options in APEX:\n\n🧘 **(1) CalmSpace guided breathing** - Try our 4-7-8 breathing technique for instant calm\n\n🎵 **(2) Relaxing audio** - Listen to soothing nature sounds or calming music\n\n🧘‍♀️ **(3) Gentle yoga flow** - A 5-10 minute relaxation-focused yoga session\n\nWhich of these sounds most appealing to you right now? I can guide you to any of them immediately.";
  }
  
  // Handle general help requests
  if (helpKeywords.some(keyword => lowerMessage.includes(keyword))) {
    return "I'm here to help! APEX has several tools designed to support your mental wellness:\n\n🧘 **(1) CalmSpace** - Breathing exercises, meditation, and relaxing audio\n📝 **(2) Vault Mode** - Private journaling for processing thoughts and feelings\n🧘‍♀️ **(3) Yoga/Exercise** - Gentle movement to boost mood and reduce stress\n🎨 **(4) Focus on Interests** - Explore hobbies and activities that bring you joy\n\nWhat type of support sounds most helpful right now?";
  }
  
  // Use emotion-specific responses
  const responses = emotionResponses[emotionKey] || emotionResponses.neutral;
  return responses[Math.floor(Math.random() * responses.length)];
};

// @desc    Send message and get AI response
// @route   POST /api/chat
// @access  Public (with optional auth)
export const sendMessage = async (req, res) => {
  try {
    const { message, sessionId } = req.body;
    const userId = req.user ? req.user._id : null;
    const isAnonymous = !userId;

    // Validation
    if (!message || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Message cannot be empty',
      });
    }

    // Generate session ID if not provided
    const currentSessionId = sessionId || uuidv4();

    // Call AI service for enhanced chat response (emotion detection + conversational AI)
    let emotionData = null;
    let aiResponse = "I'm here to listen. Please tell me more.";
    let suggestedResources = [];
    let crisisDetected = false;

    try {
      const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
      
      // Try enhanced chat endpoint first
      try {
        const chatResponse = await axios.post(
          `${aiServiceUrl}/chat`,
          { 
            message,
            user_id: userId || `anonymous_${currentSessionId}`,
            context: { sessionId: currentSessionId }
          },
          { timeout: 15000 }
        );

        const chatData = chatResponse.data;
        aiResponse = chatData.response;
        emotionData = { emotion: chatData.emotion_detected };
        suggestedResources = chatData.suggested_resources || [];
        crisisDetected = chatData.crisis_detected || false;
        
      } catch (chatError) {
        console.warn('Enhanced chat service not available, falling back to emotion detection:', chatError.message);
        
        // Fallback to emotion detection only
        const emotionResponse = await axios.post(
          `${aiServiceUrl}/emotion/`,
          { message },
          { timeout: 10000 }
        );

        emotionData = emotionResponse.data;
        
        // Generate empathetic response based on emotion with enhanced training
        if (emotionData && emotionData.emotion) {
          // Pass BERT emotion data to trainer for better matching
          const bertEmotions = emotionData.all_emotions || [];
          aiResponse = getEmotionResponse(emotionData.emotion, message, bertEmotions);
        }
      }
      
    } catch (error) {
      console.error('AI Service Error:', error.message);
      
      // Try trained chatbot first with comprehensive approach, then enhanced fallback
      const trainedResponse = chatbotTrainer.getEnhancedResponse(message, null, null);
      if (trainedResponse && trainedResponse.confidence > 0.3) {
        aiResponse = trainedResponse.response;
        emotionData = { emotion: trainedResponse.emotion };
        console.log(`Using trained response for intent: ${trainedResponse.intent} (confidence: ${trainedResponse.confidence})`);
      } else {
        // Enhanced fallback with mental health support
        aiResponse = getEnhancedMentalHealthResponse(message);
        emotionData = { emotion: detectEmotionFromText(message) };
      }
    }

    // Find or create chat session
    let chat = await Chat.findOne({ sessionId: currentSessionId });

    if (!chat) {
      chat = new Chat({
        userId: userId,
        isAnonymous: isAnonymous,
        sessionId: currentSessionId,
        messages: [],
      });
    }

    // Add user message
    chat.messages.push({
      sender: 'user',
      text: message,
      emotion: emotionData?.emotion || null,
      confidence: emotionData?.confidence || null,
    });

    // Add bot response
    chat.messages.push({
      sender: 'bot',
      text: aiResponse,
      suggestedResources: suggestedResources,
      crisisDetected: crisisDetected,
    });

    // Save chat (only if not anonymous or user is logged in)
    if (!isAnonymous || process.env.SAVE_ANONYMOUS_CHATS === 'true') {
      await chat.save();
    }

    res.status(200).json({
      success: true,
      sessionId: currentSessionId,
      userMessage: {
        text: message,
        emotion: emotionData?.emotion || 'neutral',
        confidence: emotionData?.confidence || 0,
        allEmotions: emotionData?.all_emotions || [],
      },
      botResponse: {
        text: aiResponse,
        suggestedResources: suggestedResources,
        crisisDetected: crisisDetected,
      },
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing message',
      error: error.message,
    });
  }
};

// @desc    Get chat history
// @route   GET /api/chat/history/:sessionId
// @access  Public (with optional auth)
export const getChatHistory = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const chat = await Chat.findOne({ sessionId });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat session not found',
      });
    }

    // Check if user has access to this chat
    if (chat.userId && req.user && chat.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this chat',
      });
    }

    res.status(200).json({
      success: true,
      chat: {
        sessionId: chat.sessionId,
        messages: chat.messages,
        createdAt: chat.createdAt,
      },
    });
  } catch (error) {
    console.error('Get chat history error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching chat history',
    });
  }
};

// @desc    Get all chat sessions for user
// @route   GET /api/chat/sessions
// @access  Private
export const getUserSessions = async (req, res) => {
  try {
    const chats = await Chat.find({ userId: req.user._id })
      .select('sessionId createdAt lastMessageAt messages')
      .sort({ lastMessageAt: -1 });

    const sessions = chats.map(chat => ({
      sessionId: chat.sessionId,
      messageCount: chat.messages.length,
      lastMessage: chat.messages[chat.messages.length - 1]?.text.substring(0, 100),
      createdAt: chat.createdAt,
      lastMessageAt: chat.lastMessageAt,
    }));

    res.status(200).json({
      success: true,
      count: sessions.length,
      sessions,
    });
  } catch (error) {
    console.error('Get user sessions error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching chat sessions',
    });
  }
};

// @desc    Clear/delete a chat session
// @route   DELETE /api/chat/:sessionId
// @access  Public (optional auth) - if chat belongs to another user, requires auth
export const clearChat = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const chat = await Chat.findOne({ sessionId });

    if (!chat) {
      return res.status(404).json({ success: false, message: 'Chat session not found' });
    }

    // If the chat is associated with a user, ensure requester owns it
    if (chat.userId) {
      if (!req.user || chat.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to delete this chat' });
      }
    }

    await Chat.deleteOne({ sessionId });

    return res.status(200).json({ success: true, message: 'Chat session cleared' });
  } catch (error) {
    console.error('Clear chat error:', error);
    return res.status(500).json({ success: false, message: 'Error clearing chat', error: error.message });
  }
};

// Enhanced APEX Platform Mental Health Response Functions
function getEnhancedMentalHealthResponse(message) {
  const lowerMessage = message.toLowerCase();
  
  // Crisis detection
  const crisisKeywords = ['suicide', 'kill myself', 'end it all', 'no point living', 'want to die', 'hurt myself'];
  if (crisisKeywords.some(keyword => lowerMessage.includes(keyword))) {
    return "I'm very concerned about you right now. Your life has value and meaning. Please reach out immediately: National Suicide Prevention Lifeline at 988, or Crisis Text Line by texting HOME to 741741. You matter, and there are people who want to help you through this. I'm here with you.";
  }
  
  // Check for help-seeking intent (explicit requests for help or solutions)
  const helpKeywords = ['help', 'what should i do', 'suggest', 'advice', 'solution', 'fix', 'cope', 'deal with', 'handle', 'manage'];
  const isSeekingHelp = helpKeywords.some(keyword => lowerMessage.includes(keyword));
  
  // Anxiety and stress responses with APEX platform solutions
  if (lowerMessage.includes('anxious') || lowerMessage.includes('anxiety') || lowerMessage.includes('worried') || lowerMessage.includes('panic') || lowerMessage.includes('stress')) {
    return "I can feel your anxiety, and that's completely valid. I have some tools right here in APEX that can help you find calm right now. Would you like to:\n\n🧘 **(1) Try CalmSpace** - Start with a 3-minute guided breathing exercise (box breathing works great for anxiety)\n\n🎵 **(2) Listen to relaxing audio** - We have soothing nature sounds and calming music in CalmSpace\n\n🧘‍♀️ **(3) Try gentle yoga** - A 5-minute anxiety-relief yoga session can help release tension\n\nWhich sounds most appealing to you right now? I can guide you to any of these tools immediately.";
  }
  
  // Sadness and depression responses with platform solutions
  if (lowerMessage.includes('sad') || lowerMessage.includes('depressed') || lowerMessage.includes('hopeless') || lowerMessage.includes('empty') || lowerMessage.includes('down') || lowerMessage.includes('worthless')) {
    return "I hear that you're feeling really sad, and those feelings are completely valid. Sometimes when we're struggling, small actions can help lift our spirits. I have a few tools in APEX that might help:\n\n📝 **(1) Use Vault Mode** - Write freely about your feelings in a private, safe space (journaling can be surprisingly healing)\n\n🧘 **(2) Try CalmSpace meditation** - A gentle 5-minute loving-kindness meditation designed for when you're feeling low\n\n🎨 **(3) Focus on Interests** - Explore a hobby or creative activity that used to bring you joy\n\nWhat feels most manageable for you right now? Even small steps count.";
  }
  
  // Anger and frustration responses with platform solutions
  if (lowerMessage.includes('angry') || lowerMessage.includes('frustrated') || lowerMessage.includes('mad') || lowerMessage.includes('furious') || lowerMessage.includes('rage')) {
    return "I can sense your anger and frustration - those are really intense feelings. Let's channel that energy in a healthy way. I have some immediate tools that can help:\n\n🏃 **(1) Physical release with Yoga/Exercise** - Try an anger-release yoga flow or some energetic stretches to let that tension out\n\n🧘 **(2) CalmSpace breathing** - Use our 4-7-8 breathing technique specifically designed to cool down intense emotions\n\n📝 **(3) Vault Mode journaling** - Write out everything you're feeling without judgment - it's your private space to vent safely\n\nWhich approach sounds like it might help you process these feelings right now?";
  }
  
  // Overwhelmed responses with platform solutions
  if (lowerMessage.includes('overwhelmed') || lowerMessage.includes('too much') || lowerMessage.includes("can't cope") || lowerMessage.includes('pressure')) {
    return "When everything feels like too much, taking small, manageable steps can help you regain control. Let me offer you some immediate relief through APEX:\n\n🧘 **(1) CalmSpace grounding** - Try our 5-4-3-2-1 grounding exercise to bring you back to the present moment\n\n📝 **(2) Vault Mode brain dump** - Write down everything that's overwhelming you to get it out of your head and onto paper\n\n🧘‍♀️ **(3) Gentle yoga** - A 10-minute stress-relief flow to help your body release the tension\n\nSometimes when everything feels chaotic, one small action can start to restore calm. What sounds most helpful right now?";
  }
  
  // Sleep issues with platform solutions
  if (lowerMessage.includes('sleep') || lowerMessage.includes('insomnia') || lowerMessage.includes('tired') || lowerMessage.includes('exhausted') || lowerMessage.includes("can't sleep")) {
    return "Sleep troubles can make everything else feel harder. I understand how exhausting that is. APEX has some tools that many people find helpful for better rest:\n\n🌙 **(1) CalmSpace sleep meditations** - Guided relaxation specifically designed to help you drift off peacefully\n\n🎵 **(2) Relaxing audio** - Gentle rain sounds, white noise, or soft music to create a calming sleep environment\n\n📝 **(3) Vault Mode sleep journal** - Write down racing thoughts before bed to clear your mind\n\nWhich of these sounds like it might help you get the rest you need tonight?";
  }
  
  // Loneliness responses with platform solutions
  if (lowerMessage.includes('lonely') || lowerMessage.includes('alone') || lowerMessage.includes('isolated') || lowerMessage.includes('no friends')) {
    return "Loneliness is such a difficult feeling, but reaching out here shows real courage. You're not as alone as you feel. Let me suggest some gentle ways to reconnect:\n\n📝 **(1) Vault Mode reflection** - Write about positive connections you've had or would like to have\n\n🎨 **(2) Focus on Interests** - Explore hobbies that might connect you with like-minded people\n\n🧘 **(3) CalmSpace loving-kindness meditation** - Practice self-compassion and sending good wishes to others\n\nSometimes connecting with ourselves first helps us feel more ready to connect with others. What feels right for you?";
  }
  
  // Help-seeking or solution-oriented responses
  if (isSeekingHelp || lowerMessage.includes('what to do') || lowerMessage.includes('how to feel better')) {
    return "I'm so glad you're asking for help - that takes real strength. APEX has several tools designed exactly for moments like this:\n\n🧘 **(1) CalmSpace** - Immediate relief through breathing exercises, meditation, or relaxing sounds\n\n� **(2) Vault Mode** - A private space to process your thoughts and feelings through journaling\n\n🧘‍♀️ **(3) Yoga/Exercise** - Gentle movement to shift your energy and mood\n\n🎨 **(4) Focus on Interests** - Engage with activities that bring you joy and meaning\n\nWhich of these tools appeals to you most right now? I can guide you to any of them immediately.";
  }
  
  // General supportive response with platform solutions
  return "Thank you for sharing with me. Your feelings are completely valid. Sometimes the best way forward is taking one small, caring action for yourself. APEX has tools designed to support you:\n\n🧘 **(1) CalmSpace** - For breathing, meditation, or soothing audio\n� **(2) Vault Mode** - For private journaling and reflection\n🧘‍♀️ **(3) Yoga/Exercise** - For gentle movement and stress relief\n🎨 **(4) Focus on Interests** - For exploring activities that bring you joy\n\nWhat sounds most helpful to you right now? Even just 3-5 minutes with any of these tools can make a meaningful difference.";
}

function detectEmotionFromText(message) {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('anxious') || lowerMessage.includes('worried') || lowerMessage.includes('nervous')) {
    return 'anxiety';
  } else if (lowerMessage.includes('sad') || lowerMessage.includes('depressed') || lowerMessage.includes('hopeless')) {
    return 'sadness';
  } else if (lowerMessage.includes('angry') || lowerMessage.includes('frustrated') || lowerMessage.includes('mad')) {
    return 'anger';
  } else if (lowerMessage.includes('scared') || lowerMessage.includes('afraid') || lowerMessage.includes('fear')) {
    return 'fear';
  } else if (lowerMessage.includes('happy') || lowerMessage.includes('joy') || lowerMessage.includes('excited')) {
    return 'joy';
  } else if (lowerMessage.includes('love') || lowerMessage.includes('grateful') || lowerMessage.includes('thankful')) {
    return 'love';
  } else {
    return 'neutral';
  }
}

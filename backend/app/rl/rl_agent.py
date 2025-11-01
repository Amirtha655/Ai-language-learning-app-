import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim
from typing import Dict, List, Tuple, Any
import json
from dataclasses import dataclass
from enum import Enum

class ActionType(Enum):
    INCREASE_DIFFICULTY = "increase_difficulty"
    DECREASE_DIFFICULTY = "decrease_difficulty"
    PROVIDE_HINT = "provide_hint"
    MICRO_LESSON = "micro_lesson"
    PRACTICE_DRILL = "practice_drill"
    ENCOURAGEMENT = "encouragement"
    NO_ACTION = "no_action"

@dataclass
class RLState:
    """Represents the current learning state of a user"""
    user_id: int
    current_difficulty: float
    recent_accuracy: float  # Accuracy over last N exercises
    response_time_avg: float  # Average response time
    streak_count: int
    mistake_pattern: Dict[str, int]  # Grammar/vocab mistake frequencies
    session_progress: float  # Progress within current session
    fatigue_level: float  # Estimated user fatigue (0-1)
    
    def to_vector(self) -> np.ndarray:
        """Convert state to feature vector for RL model"""
        mistake_features = [
            self.mistake_pattern.get("grammar", 0),
            self.mistake_pattern.get("vocabulary", 0),
            self.mistake_pattern.get("pronunciation", 0),
            self.mistake_pattern.get("listening", 0)
        ]
        
        return np.array([
            self.current_difficulty,
            self.recent_accuracy,
            min(self.response_time_avg / 60.0, 1.0),  # Normalize to 0-1
            min(self.streak_count / 10.0, 1.0),  # Normalize to 0-1
            self.session_progress,
            self.fatigue_level,
            *mistake_features
        ], dtype=np.float32)

class DQNNetwork(nn.Module):
    """Deep Q-Network for RL decision making"""
    
    def __init__(self, state_size: int = 10, action_size: int = 7, hidden_size: int = 128):
        super(DQNNetwork, self).__init__()
        self.fc1 = nn.Linear(state_size, hidden_size)
        self.fc2 = nn.Linear(hidden_size, hidden_size)
        self.fc3 = nn.Linear(hidden_size, hidden_size)
        self.fc4 = nn.Linear(hidden_size, action_size)
        self.dropout = nn.Dropout(0.2)
        
    def forward(self, x):
        x = torch.relu(self.fc1(x))
        x = self.dropout(x)
        x = torch.relu(self.fc2(x))
        x = self.dropout(x)
        x = torch.relu(self.fc3(x))
        x = self.fc4(x)
        return x

class RLAgent:
    """Reinforcement Learning agent for adaptive language learning"""
    
    def __init__(self, state_size: int = 10, action_size: int = 7, learning_rate: float = 0.001):
        self.state_size = state_size
        self.action_size = action_size
        self.memory = []
        self.epsilon = 0.1  # Exploration rate
        self.epsilon_decay = 0.995
        self.epsilon_min = 0.01
        self.learning_rate = learning_rate
        
        # Neural networks
        self.q_network = DQNNetwork(state_size, action_size)
        self.target_network = DQNNetwork(state_size, action_size)
        self.optimizer = optim.Adam(self.q_network.parameters(), lr=learning_rate)
        
        # Update target network
        self.update_target_network()
        
    def update_target_network(self):
        """Copy weights from main network to target network"""
        self.target_network.load_state_dict(self.q_network.state_dict())
        
    def remember(self, state: np.ndarray, action: int, reward: float, 
                 next_state: np.ndarray, done: bool):
        """Store experience in replay memory"""
        self.memory.append((state, action, reward, next_state, done))
        if len(self.memory) > 10000:  # Limit memory size
            self.memory.pop(0)
    
    def act(self, state: np.ndarray) -> int:
        """Choose action using epsilon-greedy policy"""
        if np.random.random() <= self.epsilon:
            return np.random.choice(self.action_size)
        
        state_tensor = torch.FloatTensor(state).unsqueeze(0)
        q_values = self.q_network(state_tensor)
        return np.argmax(q_values.cpu().data.numpy())
    
    def replay(self, batch_size: int = 32):
        """Train the model on a batch of experiences"""
        if len(self.memory) < batch_size:
            return
            
        batch = np.random.choice(len(self.memory), batch_size, replace=False)
        states = torch.FloatTensor([self.memory[i][0] for i in batch])
        actions = torch.LongTensor([self.memory[i][1] for i in batch])
        rewards = torch.FloatTensor([self.memory[i][2] for i in batch])
        next_states = torch.FloatTensor([self.memory[i][3] for i in batch])
        dones = torch.BoolTensor([self.memory[i][4] for i in batch])
        
        current_q_values = self.q_network(states).gather(1, actions.unsqueeze(1))
        next_q_values = self.target_network(next_states).max(1)[0].detach()
        target_q_values = rewards + (0.99 * next_q_values * ~dones)
        
        loss = nn.MSELoss()(current_q_values.squeeze(), target_q_values)
        
        self.optimizer.zero_grad()
        loss.backward()
        self.optimizer.step()
        
        if self.epsilon > self.epsilon_min:
            self.epsilon *= self.epsilon_decay

class AdaptiveDifficultyManager:
    """Manages difficulty scaling based on RL decisions"""
    
    def __init__(self):
        self.difficulty_bounds = (0.1, 0.9)  # Min and max difficulty
        self.adjustment_rate = 0.1
        
    def adjust_difficulty(self, current_difficulty: float, action: ActionType) -> float:
        """Adjust difficulty based on RL action"""
        if action == ActionType.INCREASE_DIFFICULTY:
            new_difficulty = min(current_difficulty + self.adjustment_rate, 
                               self.difficulty_bounds[1])
        elif action == ActionType.DECREASE_DIFFICULTY:
            new_difficulty = max(current_difficulty - self.adjustment_rate, 
                               self.difficulty_bounds[0])
        else:
            new_difficulty = current_difficulty
            
        return new_difficulty
    
    def calculate_reward(self, user_response: Dict[str, Any], 
                        previous_state: RLState, action: ActionType) -> float:
        """Calculate reward based on user response and action taken"""
        base_reward = 0.0
        
        # Reward for correct answers
        if user_response.get("is_correct", False):
            base_reward += 1.0
            
            # Bonus for maintaining good performance at higher difficulty
            if previous_state.current_difficulty > 0.7:
                base_reward += 0.5
        else:
            base_reward -= 0.5
            
        # Reward for appropriate difficulty adjustments
        if action == ActionType.DECREASE_DIFFICULTY and not user_response.get("is_correct"):
            base_reward += 0.2  # Good decision to decrease difficulty after mistake
        elif action == ActionType.INCREASE_DIFFICULTY and user_response.get("is_correct"):
            base_reward += 0.2  # Good decision to increase difficulty after success
            
        # Penalty for inappropriate actions
        if action == ActionType.INCREASE_DIFFICULTY and not user_response.get("is_correct"):
            base_reward -= 0.3  # Bad decision to increase difficulty after mistake
            
        # Reward for engagement (reasonable response time)
        response_time = user_response.get("response_time", 0)
        if 5 <= response_time <= 30:  # Sweet spot for engagement
            base_reward += 0.1
        elif response_time > 60:  # Too slow, might indicate disengagement
            base_reward -= 0.1
            
        return base_reward

class FeedbackGenerator:
    """Generates personalized feedback based on RL decisions"""
    
    def __init__(self):
        self.feedback_templates = {
            ActionType.PROVIDE_HINT: {
                "grammar": "Try focusing on the {rule} rule. Remember: {explanation}",
                "vocabulary": "The word you're looking for means '{meaning}' in English",
                "pronunciation": "Pay attention to the {sound} sound in this word"
            },
            ActionType.MICRO_LESSON: {
                "grammar": {
                    "title": "Quick Grammar Review: {topic}",
                    "content": "Let's review {topic}. {explanation} Here are some examples: {examples}"
                },
                "vocabulary": {
                    "title": "Vocabulary Boost: {theme}",
                    "content": "These words are related to {theme}: {word_list}"
                }
            },
            ActionType.ENCOURAGEMENT: [
                "Great job! You're making excellent progress!",
                "Keep it up! Your consistency is paying off!",
                "Well done! You're getting stronger every day!",
                "Fantastic! Your hard work is showing!"
            ]
        }
    
    def generate_feedback(self, action: ActionType, mistake_context: Dict[str, Any]) -> Dict[str, Any]:
        """Generate appropriate feedback based on action and context"""
        if action == ActionType.PROVIDE_HINT:
            mistake_type = mistake_context.get("type", "grammar")
            template = self.feedback_templates[action].get(mistake_type, "")
            return {
                "type": "hint",
                "content": template.format(**mistake_context),
                "visual_cue": "highlight_error"
            }
            
        elif action == ActionType.MICRO_LESSON:
            topic = mistake_context.get("topic", "grammar")
            lesson_template = self.feedback_templates[action].get(topic, {})
            return {
                "type": "micro_lesson",
                "title": lesson_template.get("title", "").format(**mistake_context),
                "content": lesson_template.get("content", "").format(**mistake_context),
                "interactive": True
            }
            
        elif action == ActionType.PRACTICE_DRILL:
            return {
                "type": "practice_drill",
                "exercises": self._generate_practice_exercises(mistake_context),
                "target_skill": mistake_context.get("skill", "grammar")
            }
            
        elif action == ActionType.ENCOURAGEMENT:
            import random
            message = random.choice(self.feedback_templates[action])
            return {
                "type": "encouragement",
                "content": message,
                "animation": "celebration"
            }
            
        return {"type": "none", "content": ""}
    
    def _generate_practice_exercises(self, context: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generate targeted practice exercises based on mistake context"""
        skill = context.get("skill", "grammar")
        difficulty = context.get("difficulty", 0.5)
        
        # This would integrate with exercise database to generate relevant exercises
        return [
            {
                "id": f"drill_{skill}_{i}",
                "type": "fill_blank",
                "content": f"Practice exercise {i+1} for {skill}",
                "difficulty": difficulty - 0.1  # Slightly easier for practice
            }
            for i in range(3)
        ]

import { io, Socket } from 'socket.io-client';
import { store } from '../store/store';
import { setFeedback, updateDifficulty } from '../store/slices/rlSlice';

class WebSocketService {
  private socket: Socket | null = null;
  private userId: string | null = null;

  connect(userId: string) {
    this.userId = userId;
    this.socket = io(`ws://localhost:8000/ws/${userId}`, {
      transports: ['websocket'],
    });

    this.socket.on('connect', () => {
      console.log('Connected to WebSocket server');
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from WebSocket server');
    });

    this.socket.on('rl_feedback', (data) => {
      store.dispatch(setFeedback(data.data));
    });

    this.socket.on('difficulty_update', (data) => {
      store.dispatch(updateDifficulty(data.new_difficulty));
    });

    this.socket.on('achievement', (data) => {
      // Handle achievement notifications
      this.showAchievement(data.achievement);
    });

    this.socket.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  sendMessage(type: string, data: any) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('message', { type, data });
    }
  }

  private showAchievement(achievement: any) {
    // Create achievement notification
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-yellow-400 text-black p-4 rounded-lg shadow-lg z-50 animate-bounce';
    notification.innerHTML = `
      <div class="flex items-center space-x-2">
        <span class="text-2xl">🏆</span>
        <div>
          <h4 class="font-bold">${achievement.title}</h4>
          <p class="text-sm">${achievement.description}</p>
        </div>
      </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 5000);
  }
}

export const websocketService = new WebSocketService();

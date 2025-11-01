import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Translator } from './components/Translator.tsx';
import { FeedbackDemo } from './components/RealTimeFeedback.tsx';
import { ExerciseInterface } from './components/ExerciseInterface.tsx';
import { LessonList } from './components/LessonList.tsx';
import { LessonViewer } from './components/LessonViewer.tsx';
import { Lesson } from './data/lessons.ts';

// Simple components for demonstration
const SimpleLogin = () => (
  <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow-md">
    <h2 className="text-2xl font-bold mb-6 text-center">Login</h2>
    <form className="space-y-4">
      <input type="email" placeholder="Email" className="w-full p-3 border rounded-lg" />
      <input type="password" placeholder="Password" className="w-full p-3 border rounded-lg" />
      <button className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700">
        Sign In
      </button>
    </form>
    <p className="text-center mt-4">
      Don't have an account? <a href="/register" className="text-blue-600">Register</a>
    </p>
  </div>
);

const SimpleRegister = () => (
  <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow-md">
    <h2 className="text-2xl font-bold mb-6 text-center">Register</h2>
    <form className="space-y-4">
      <input type="text" placeholder="Full Name" className="w-full p-3 border rounded-lg" />
      <input type="email" placeholder="Email" className="w-full p-3 border rounded-lg" />
      <input type="password" placeholder="Password" className="w-full p-3 border rounded-lg" />
      <select className="w-full p-3 border rounded-lg">
        <option>Select Language to Learn</option>
        <option>Spanish</option>
        <option>French</option>
        <option>German</option>
      </select>
      <button className="w-full bg-green-600 text-white p-3 rounded-lg hover:bg-green-700">
        Create Account
      </button>
    </form>
    <p className="text-center mt-4">
      Already have an account? <a href="/login" className="text-blue-600">Login</a>
    </p>
  </div>
);

const SimpleDashboard = () => (
  <div className="space-y-6">
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h1 className="text-3xl font-bold mb-4">Welcome to AI Language Learning! 🧠</h1>
      <p className="text-gray-600 mb-6">Your personalized learning journey powered by reinforcement learning</p>
      
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-2">📊 Your Progress</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Lessons Completed:</span>
              <span className="font-bold">0/5</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-blue-600 h-2 rounded-full" style={{width: '0%'}}></div>
            </div>
          </div>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg">
          <h3 className="font-semibold text-green-800 mb-2">🎯 Current Level</h3>
          <p className="text-2xl font-bold text-green-600">Beginner</p>
          <p className="text-sm text-green-700">Ready to start your journey!</p>
        </div>
      </div>
    </div>
    
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4">🚀 Quick Actions</h2>
      <div className="grid md:grid-cols-3 gap-4">
        <a href="/lessons" className="bg-blue-600 text-white p-4 rounded-lg hover:bg-blue-700 text-center block">
          Browse Lessons
        </a>
        <a href="/lessons" className="bg-purple-600 text-white p-4 rounded-lg hover:bg-purple-700 text-center block">
          Practice Exercises
        </a>
        <a href="/translator" className="bg-orange-600 text-white p-4 rounded-lg hover:bg-orange-700 text-center block">
          Use Translator
        </a>
      </div>
    </div>
    
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4">🌟 Available Languages</h2>
      <div className="grid md:grid-cols-3 gap-4">
        <div className="text-center p-4 bg-red-50 rounded-lg">
          <div className="text-3xl mb-2">🇪🇸</div>
          <h3 className="font-semibold">Spanish</h3>
          <p className="text-sm text-gray-600">3 lessons available</p>
        </div>
        <div className="text-center p-4 bg-blue-50 rounded-lg">
          <div className="text-3xl mb-2">🇫🇷</div>
          <h3 className="font-semibold">French</h3>
          <p className="text-sm text-gray-600">1 lesson available</p>
        </div>
        <div className="text-center p-4 bg-yellow-50 rounded-lg">
          <div className="text-3xl mb-2">🇩🇪</div>
          <h3 className="font-semibold">German</h3>
          <p className="text-sm text-gray-600">1 lesson available</p>
        </div>
      </div>
    </div>
  </div>
);

const SimpleNavbar = () => (
  <nav className="bg-white shadow-md">
    <div className="container mx-auto px-4 py-3">
      <div className="flex justify-between items-center">
        <div className="text-xl font-bold text-blue-600">AI LangLearn</div>
        <div className="space-x-4">
          <a href="/dashboard" className="text-gray-700 hover:text-blue-600">Dashboard</a>
          <a href="/lessons" className="text-gray-700 hover:text-blue-600">Lessons</a>
          <a href="/translator" className="text-gray-700 hover:text-blue-600">Translator</a>
          <a href="/feedback" className="text-gray-700 hover:text-blue-600">Feedback Demo</a>
          <a href="/login" className="text-gray-700 hover:text-blue-600">Login</a>
          <a href="/register" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Register</a>
        </div>
      </div>
    </div>
  </nav>
);

function App() {
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);

  const LessonsPage = () => {
    if (selectedLesson) {
      return (
        <LessonViewer
          lesson={selectedLesson}
          onComplete={() => {
            setSelectedLesson(null);
            // Here you could add progress tracking
          }}
          onBack={() => setSelectedLesson(null)}
        />
      );
    }
    return <LessonList onSelectLesson={setSelectedLesson} />;
  };

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <SimpleNavbar />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/login" element={<SimpleLogin />} />
            <Route path="/register" element={<SimpleRegister />} />
            <Route path="/dashboard" element={<SimpleDashboard />} />
            <Route path="/lessons" element={<LessonsPage />} />
            <Route path="/exercise" element={<Navigate to="/lessons" replace />} />
            <Route path="/translator" element={<Translator />} />
            <Route path="/feedback" element={<FeedbackDemo />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;

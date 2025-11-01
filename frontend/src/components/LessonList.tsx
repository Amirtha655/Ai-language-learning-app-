import React, { useState } from 'react';
import { lessons, Lesson, getLessonsByLanguage, getLessonsByLevel } from '../data/lessons.ts';

interface LessonListProps {
  onSelectLesson: (lesson: Lesson) => void;
}

export const LessonList: React.FC<LessonListProps> = ({ onSelectLesson }) => {
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');

  const filteredLessons = lessons.filter(lesson => {
    const languageMatch = selectedLanguage === 'all' || lesson.language.toLowerCase() === selectedLanguage.toLowerCase();
    const levelMatch = selectedLevel === 'all' || lesson.level === selectedLevel;
    return languageMatch && levelMatch;
  });

  const languages = [...new Set(lessons.map(lesson => lesson.language))];
  const levels = ['beginner', 'intermediate', 'advanced'];

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'vocabulary': return '📚';
      case 'grammar': return '📝';
      case 'conversation': return '💬';
      case 'pronunciation': return '🗣️';
      default: return '📖';
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4">📚 Available Lessons</h2>
        
        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
            <select 
              value={selectedLanguage} 
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="border rounded-lg px-3 py-2"
            >
              <option value="all">All Languages</option>
              {languages.map(lang => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Level</label>
            <select 
              value={selectedLevel} 
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="border rounded-lg px-3 py-2"
            >
              <option value="all">All Levels</option>
              {levels.map(level => (
                <option key={level} value={level}>
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Lesson Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLessons.map(lesson => (
            <div 
              key={lesson.id} 
              className="border rounded-lg p-4 hover:shadow-lg transition-shadow cursor-pointer bg-gray-50 hover:bg-white"
              onClick={() => onSelectLesson(lesson)}
            >
              <div className="flex items-start justify-between mb-2">
                <span className="text-2xl">{getCategoryIcon(lesson.category)}</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getLevelColor(lesson.level)}`}>
                  {lesson.level}
                </span>
              </div>
              
              <h3 className="font-semibold text-lg mb-2">{lesson.title}</h3>
              <p className="text-gray-600 text-sm mb-3">{lesson.description}</p>
              
              <div className="flex justify-between items-center text-sm text-gray-500">
                <span>🌍 {lesson.language}</span>
                <span>⏱️ {lesson.estimatedTime} min</span>
              </div>
              
              <div className="mt-2 text-xs text-gray-400">
                {lesson.exercises.length} exercises
              </div>
            </div>
          ))}
        </div>

        {filteredLessons.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <p>No lessons found matching your criteria.</p>
            <p className="text-sm mt-2">Try adjusting your filters above.</p>
          </div>
        )}
      </div>
    </div>
  );
};

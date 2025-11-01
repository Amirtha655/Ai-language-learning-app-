export interface Lesson {
  id: string;
  title: string;
  description: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  language: string;
  category: 'vocabulary' | 'grammar' | 'conversation' | 'pronunciation';
  exercises: Exercise[];
  estimatedTime: number; // in minutes
}

export interface Exercise {
  id: string;
  type: 'multiple-choice' | 'fill-blank' | 'translation' | 'speaking' | 'listening' | 'pronunciation' | 'reading';
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  audioUrl?: string;
  paragraph?: string; // For reading exercises
  expectedWords?: string[]; // For pronunciation checking
}

export const lessons: Lesson[] = [
  {
    id: 'spanish-basics-1',
    title: 'Spanish Basics: Greetings',
    description: 'Learn essential Spanish greetings and introductions',
    level: 'beginner',
    language: 'Spanish',
    category: 'vocabulary',
    estimatedTime: 15,
    exercises: [
      {
        id: 'greeting-1',
        type: 'multiple-choice',
        question: 'How do you say "Hello" in Spanish?',
        options: ['Adiós', 'Hola', 'Gracias', 'Por favor'],
        correctAnswer: 'Hola',
        explanation: 'Hola is the most common way to say hello in Spanish.'
      },
      {
        id: 'greeting-2',
        type: 'translation',
        question: 'Translate: "Good morning"',
        correctAnswer: 'Buenos días',
        explanation: 'Buenos días is used to greet someone in the morning.'
      },
      {
        id: 'greeting-3',
        type: 'fill-blank',
        question: 'Complete: "Me _____ María" (My name is María)',
        correctAnswer: 'llamo',
        explanation: 'Me llamo means "my name is" or literally "I call myself".'
      },
      {
        id: 'greeting-4',
        type: 'multiple-choice',
        question: 'What does "Buenas noches" mean?',
        options: ['Good morning', 'Good afternoon', 'Good evening/night', 'Goodbye'],
        correctAnswer: 'Good evening/night',
        explanation: 'Buenas noches is used to say good evening or good night.'
      },
      {
        id: 'greeting-5',
        type: 'pronunciation',
        question: 'Read this greeting aloud',
        paragraph: 'Hola, me llamo Carlos. ¿Cómo estás?',
        correctAnswer: 'Hola, me llamo Carlos. ¿Cómo estás?',
        expectedWords: ['Hola', 'me', 'llamo', 'Carlos', 'Cómo', 'estás'],
        explanation: 'Practice pronouncing this common greeting. Pay attention to the rolled R in Carlos.'
      },
      {
        id: 'greeting-6',
        type: 'fill-blank',
        question: 'Complete: "¿_____ te llamas?" (What is your name?)',
        correctAnswer: 'Cómo',
        explanation: 'Cómo te llamas is how you ask someone their name in Spanish.'
      },
      {
        id: 'greeting-7',
        type: 'translation',
        question: 'Translate: "Nice to meet you"',
        correctAnswer: 'Mucho gusto',
        explanation: 'Mucho gusto is a polite way to say "nice to meet you".'
      },
      {
        id: 'greeting-8',
        type: 'reading',
        question: 'Read this conversation aloud and practice pronunciation',
        paragraph: 'Ana: Hola, buenos días. Me llamo Ana. Carlos: Mucho gusto, Ana. Yo soy Carlos. ¿Cómo estás? Ana: Muy bien, gracias. ¿Y tú?',
        correctAnswer: 'Ana: Hola, buenos días. Me llamo Ana. Carlos: Mucho gusto, Ana. Yo soy Carlos. ¿Cómo estás? Ana: Muy bien, gracias. ¿Y tú?',
        expectedWords: ['Hola', 'buenos', 'días', 'llamo', 'Ana', 'Mucho', 'gusto', 'Carlos', 'Cómo', 'estás', 'bien', 'gracias'],
        explanation: 'This is a typical greeting conversation. Focus on clear pronunciation of each word.'
      }
    ]
  },
  {
    id: 'spanish-basics-2',
    title: 'Spanish Numbers 1-20',
    description: 'Master counting from 1 to 20 in Spanish',
    level: 'beginner',
    language: 'Spanish',
    category: 'vocabulary',
    estimatedTime: 35,
    exercises: [
      {
        id: 'numbers-1',
        type: 'multiple-choice',
        question: 'What is "cinco" in English?',
        options: ['Three', 'Four', 'Five', 'Six'],
        correctAnswer: 'Five',
        explanation: 'Cinco means five in Spanish.'
      },
      {
        id: 'numbers-2',
        type: 'translation',
        question: 'Translate: "fifteen"',
        correctAnswer: 'quince',
        explanation: 'Quince is fifteen in Spanish.'
      },
      {
        id: 'numbers-3',
        type: 'fill-blank',
        question: 'Complete the sequence: uno, dos, tres, _____, cinco',
        correctAnswer: 'cuatro',
        explanation: 'Cuatro means four and comes after tres (three).'
      },
      {
        id: 'numbers-4',
        type: 'multiple-choice',
        question: 'How do you say "eleven" in Spanish?',
        options: ['diez', 'once', 'doce', 'trece'],
        correctAnswer: 'once',
        explanation: 'Once is eleven in Spanish.'
      },
      {
        id: 'numbers-5',
        type: 'pronunciation',
        question: 'Practice counting from 1 to 10',
        paragraph: 'uno, dos, tres, cuatro, cinco, seis, siete, ocho, nueve, diez',
        correctAnswer: 'uno, dos, tres, cuatro, cinco, seis, siete, ocho, nueve, diez',
        expectedWords: ['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'],
        explanation: 'Practice clear pronunciation of each number. Pay attention to the rolling R in cuatro.'
      },
      {
        id: 'numbers-6',
        type: 'fill-blank',
        question: 'Complete: "Tengo _____ años" (I am twenty years old)',
        correctAnswer: 'veinte',
        explanation: 'Veinte means twenty in Spanish.'
      },
      {
        id: 'numbers-7',
        type: 'translation',
        question: 'Translate: "I have thirteen books"',
        correctAnswer: 'Tengo trece libros',
        explanation: 'Trece is thirteen, and libros means books.'
      },
      {
        id: 'numbers-8',
        type: 'multiple-choice',
        question: 'What comes after "dieciocho"?',
        options: ['diecisiete', 'diecinueve', 'veinte', 'dieciseis'],
        correctAnswer: 'diecinueve',
        explanation: 'Diecinueve (nineteen) comes after dieciocho (eighteen).'
      },
      {
        id: 'numbers-9',
        type: 'reading',
        question: 'Read this math problem aloud',
        paragraph: 'Cinco más tres es igual a ocho. Diez menos cuatro es igual a seis. Dos por tres es igual a seis.',
        correctAnswer: 'Cinco más tres es igual a ocho. Diez menos cuatro es igual a seis. Dos por tres es igual a seis.',
        expectedWords: ['Cinco', 'más', 'tres', 'igual', 'ocho', 'Diez', 'menos', 'cuatro', 'seis', 'Dos', 'por'],
        explanation: 'Practice mathematical expressions in Spanish. Más=plus, menos=minus, por=times, igual=equals.'
      }
    ]
  },
  {
    id: 'french-basics-1',
    title: 'French Basics: Family Members',
    description: 'Learn to talk about family in French',
    level: 'beginner',
    language: 'French',
    category: 'vocabulary',
    estimatedTime: 18,
    exercises: [
      {
        id: 'family-1',
        type: 'multiple-choice',
        question: 'How do you say "mother" in French?',
        options: ['Père', 'Mère', 'Sœur', 'Frère'],
        correctAnswer: 'Mère',
        explanation: 'Mère means mother in French.'
      },
      {
        id: 'family-2',
        type: 'translation',
        question: 'Translate: "My father"',
        correctAnswer: 'Mon père',
        explanation: 'Mon père means "my father" in French.'
      },
      {
        id: 'family-3',
        type: 'fill-blank',
        question: 'Complete: "Ma _____ est gentille" (My sister is kind)',
        correctAnswer: 'sœur',
        explanation: 'Sœur means sister in French.'
      }
    ]
  },
  {
    id: 'german-basics-1',
    title: 'German Basics: Colors',
    description: 'Learn basic colors in German',
    level: 'beginner',
    language: 'German',
    category: 'vocabulary',
    estimatedTime: 12,
    exercises: [
      {
        id: 'colors-1',
        type: 'multiple-choice',
        question: 'What is "rot" in English?',
        options: ['Blue', 'Green', 'Red', 'Yellow'],
        correctAnswer: 'Red',
        explanation: 'Rot means red in German.'
      },
      {
        id: 'colors-2',
        type: 'translation',
        question: 'Translate: "blue"',
        correctAnswer: 'blau',
        explanation: 'Blau means blue in German.'
      },
      {
        id: 'colors-3',
        type: 'fill-blank',
        question: 'Complete: "Die Sonne ist _____" (The sun is yellow)',
        correctAnswer: 'gelb',
        explanation: 'Gelb means yellow in German.'
      }
    ]
  },
  {
    id: 'spanish-intermediate-1',
    title: 'Spanish Verbs: Present Tense',
    description: 'Learn present tense conjugation of regular verbs',
    level: 'intermediate',
    language: 'Spanish',
    category: 'grammar',
    estimatedTime: 25,
    exercises: [
      {
        id: 'verbs-1',
        type: 'multiple-choice',
        question: 'How do you conjugate "hablar" (to speak) for "yo" (I)?',
        options: ['hablo', 'hablas', 'habla', 'hablamos'],
        correctAnswer: 'hablo',
        explanation: 'For -ar verbs, "yo" form ends in -o: hablo (I speak).'
      },
      {
        id: 'verbs-2',
        type: 'fill-blank',
        question: 'Complete: "Nosotros _____ español" (We speak Spanish)',
        correctAnswer: 'hablamos',
        explanation: 'Nosotros form of hablar is hablamos.'
      },
      {
        id: 'verbs-3',
        type: 'translation',
        question: 'Translate: "She eats"',
        correctAnswer: 'Ella come',
        explanation: 'Ella come means "she eats" - comer conjugated for ella/él.'
      }
    ]
  }
];

export const getLessonsByLanguage = (language: string): Lesson[] => {
  return lessons.filter(lesson => lesson.language.toLowerCase() === language.toLowerCase());
};

export const getLessonsByLevel = (level: string): Lesson[] => {
  return lessons.filter(lesson => lesson.level === level);
};

export const getLessonById = (id: string): Lesson | undefined => {
  return lessons.find(lesson => lesson.id === id);
};

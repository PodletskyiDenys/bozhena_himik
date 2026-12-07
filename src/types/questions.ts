export interface Question {
  id: string;
  sourceNumber: number;
  question: string;
  /** Варіанти відповідей (перемішані) */
  options: string[];
  /** Індекси правильних відповідей у массиві options */
  correctAnswerIndices: number[];
  /** Тип питання: одна або кілька правильних відповідей */
  answerType: 'single' | 'multiple';
  /** Оригінальні відповіді з джерела (для перевірки) */
  sourceAnswers: string[];
  explanation: string | null;
}

export interface Topic {
  id: string;
  title: string;
  questions: Question[];
}

export interface QuestionsData {
  topics: Topic[];
}

export interface TestResultEntry {
  date: string;
  total: number;
  correct: number;
  percent: number;
}

export interface TopicProgress {
  currentQuestion: number; // індекс картки (0-based), на якій зупинилися
  completed: string[]; // id питань, відповідь на які вже бачили/оцінили
  testHistory: TestResultEntry[];
  incorrectQuestions: string[];
}

export interface LastResult {
  topicId: string | 'multi-topic';
  topicIds?: string[]; // Для мульти-топік квізів
  total: number;
  correct: number;
  wrongIds: string[];
  kind?: 'choice' | 'self';
}

export interface WrongAnswer {
  topicId: string;
  question: string;
  userAnswers: string[];
  correctAnswers: string[];
}

export interface Store {
  version: 1;
  lastVisited: { topicId: string } | null;
  lastResult: LastResult | null;
  topics: Record<string, TopicProgress>;
  selectedTopicsForQuiz?: string[]; // Теми для багатотемного тесту
  wrongAnswers: WrongAnswer[]; // Список неправильних відповідей для аналізу
}

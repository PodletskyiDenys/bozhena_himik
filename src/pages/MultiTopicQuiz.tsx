import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuestions } from '../hooks/useQuestions';
import { useProgress } from '../hooks/useProgress';

interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndices: number[];
  answerType: string;
  topicId: string;
  topicTitle: string;
}

interface Stats {
  [topicId: string]: {
    total: number;
    correct: number;
    wrong: number;
  };
}

export default function MultiTopicQuiz() {
  const navigate = useNavigate();
  const params = useParams<{ topicIds: string }>();
  const q = useQuestions();
  const { addWrongAnswer } = useProgress();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [stats, setStats] = useState<Stats>({});
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    if (q.status !== 'ready' || !params.topicIds) return;

    const topicIds = params.topicIds.split(',');
    const allQuestions: Question[] = [];
    const initialStats: Stats = {};

    q.data.topics.forEach((topic) => {
      if (topicIds.includes(topic.id)) {
        initialStats[topic.id] = { total: topic.questions.length, correct: 0, wrong: 0 };

        topic.questions.forEach((q) => {
          allQuestions.push({
            ...q,
            topicId: topic.id,
            topicTitle: topic.title,
          });
        });
      }
    });

    // Shuffle questions
    for (let i = allQuestions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allQuestions[i], allQuestions[j]] = [allQuestions[j], allQuestions[i]];
    }

    setQuestions(allQuestions);
    setStats(initialStats);
  }, [q.status, params.topicIds]);

  if (q.status !== 'ready' || questions.length === 0) return <div>Завантаження...</div>;

  const current = questions[currentIdx];
  const progress = ((currentIdx) / questions.length) * 100;

  const handleOptionToggle = (idx: number) => {
    const newSelected = new Set(selected);
    if (current.answerType === 'multiple') {
      if (newSelected.has(idx)) {
        newSelected.delete(idx);
      } else {
        newSelected.add(idx);
      }
    } else {
      newSelected.clear();
      newSelected.add(idx);
    }
    setSelected(newSelected);
  };

  const handleSubmit = () => {
    const correctSet = new Set(current.correctAnswerIndices);
    const isCorrect = selected.size === correctSet.size &&
      Array.from(selected).every(idx => correctSet.has(idx));

    // Update stats
    setStats(prev => ({
      ...prev,
      [current.topicId]: {
        ...prev[current.topicId],
        correct: prev[current.topicId].correct + (isCorrect ? 1 : 0),
        wrong: prev[current.topicId].wrong + (isCorrect ? 0 : 1),
      }
    }));

    // Track wrong answer
    if (!isCorrect) {
      addWrongAnswer({
        topicId: current.topicId,
        question: current.question,
        userAnswers: Array.from(selected).map(i => current.options[i]),
        correctAnswers: current.correctAnswerIndices.map(i => current.options[i]),
      });
    }

    // Move to next or finish
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setSelected(new Set());
    } else {
      setIsFinished(true);
    }
  };

  if (isFinished) {
    const totalCorrect = Object.values(stats).reduce((sum, s) => sum + s.correct, 0);
    const totalQuestions = questions.length;
    const percentage = Math.round((totalCorrect / totalQuestions) * 100);

    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        <div className="text-center">
          <div className="text-6xl font-bold text-brand-500 mb-2">{percentage}%</div>
          <h1 className="text-3xl font-bold">Тест завершено!</h1>
          <p className="text-slate-600 mt-2">{totalCorrect} з {totalQuestions} правильних</p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-bold">Статистика по темах:</h2>
          {Object.entries(stats).map(([topicId, stat]) => {
            const topicPercent = Math.round((stat.correct / stat.total) * 100);
            return (
              <div key={topicId} className="p-4 rounded-lg border border-slate-200">
                <div className="flex justify-between mb-2">
                  <span className="font-medium">{q.data.topics.find(t => t.id === topicId)?.title}</span>
                  <span className={topicPercent >= 70 ? 'text-green-600' : 'text-orange-600'}>
                    {stat.correct}/{stat.total} ({topicPercent}%)
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${topicPercent >= 70 ? 'bg-green-500' : 'bg-orange-500'}`}
                    style={{ width: `${topicPercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex gap-3">
          <button onClick={() => navigate('/')} className="btn bg-slate-200 text-slate-900 hover:bg-slate-300 flex-1">
            На домашню сторінку
          </button>
          <button onClick={() => navigate('/wrong-answers')} className="btn bg-orange-500 text-white hover:bg-orange-600 flex-1">
            Переглянути помилки
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span>Питання {currentIdx + 1} / {questions.length}</span>
          <span className="text-slate-600">
            Теми: {Object.keys(stats).length}
          </span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2">
          <div
            className="h-2 bg-brand-500 rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="bg-slate-50 p-4 rounded-lg">
        <p className="text-sm text-slate-600 mb-2">{current.topicTitle}</p>
        <h2 className="text-xl font-semibold">{current.question}</h2>
      </div>

      <div className="space-y-2">
        {current.options.map((option, idx) => {
          const isSelected = selected.has(idx);
          return (
            <button
              key={idx}
              onClick={() => handleOptionToggle(idx)}
              className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                isSelected
                  ? 'border-brand-500 bg-brand-50'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-6 h-6 rounded flex items-center justify-center flex-shrink-0 mt-1 ${
                  isSelected ? 'bg-brand-500 text-white' : 'border-2 border-slate-300'
                }`}>
                  {isSelected && (current.answerType === 'multiple' ? '✓' : '●')}
                </div>
                <span>{option}</span>
              </div>
            </button>
          );
        })}
      </div>

      <button
        onClick={handleSubmit}
        disabled={selected.size === 0}
        className="btn w-full bg-brand-500 text-white hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {currentIdx === questions.length - 1 ? 'Завершити' : 'Далі'}
      </button>
    </div>
  );
}

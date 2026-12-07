import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuestions } from '../hooks/useQuestions';
import { useProgress } from '../hooks/useProgress';

export default function WrongAnswers() {
  const navigate = useNavigate();
  const q = useQuestions();
  const { store } = useProgress();
  const [expandedTopic, setExpandedTopic] = useState<string | null>(null);

  if (q.status !== 'ready') return null;

  // Group wrong answers by topic
  const wrongByTopic: {
    [topicId: string]: {
      title: string;
      count: number;
      answers: typeof store.wrongAnswers;
    };
  } = {};

  store.wrongAnswers.forEach((wrong) => {
    if (!wrongByTopic[wrong.topicId]) {
      const topic = q.data.topics.find(t => t.id === wrong.topicId);
      wrongByTopic[wrong.topicId] = {
        title: topic?.title || 'Невідома тема',
        count: 0,
        answers: [],
      };
    }
    wrongByTopic[wrong.topicId].count++;
    wrongByTopic[wrong.topicId].answers.push(wrong);
  });

  const totalWrong = store.wrongAnswers.length;
  const topicsWithWrong = Object.keys(wrongByTopic).length;

  if (totalWrong === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-6">
        <div className="text-6xl">🎉</div>
        <h1 className="text-3xl font-bold">Привіт, дідосе!</h1>
        <p className="text-slate-600 text-lg">Ти поки що всі питання вирішував правильно!</p>
        <button
          onClick={() => navigate('/')}
          className="btn bg-brand-500 text-white hover:bg-brand-600 inline-block"
        >
          Повернутись на домашню сторінку
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Аналіз помилок</h1>
        <p className="text-slate-600 mt-2">
          Всього помилок: <span className="font-bold text-orange-600">{totalWrong}</span> по{' '}
          <span className="font-bold">{topicsWithWrong}</span> темах
        </p>
      </div>

      <div className="space-y-3">
        {Object.entries(wrongByTopic).map(([topicId, { title, count, answers }]) => {
          const isExpanded = expandedTopic === topicId;
          return (
            <div key={topicId} className="border border-slate-200 rounded-lg overflow-hidden">
              <button
                onClick={() => setExpandedTopic(isExpanded ? null : topicId)}
                className="w-full p-4 hover:bg-slate-50 transition-colors flex items-center justify-between"
              >
                <div className="flex-1 text-left">
                  <h2 className="font-semibold break-words">{title}</h2>
                  <p className="text-sm text-slate-600">{count} помилок</p>
                </div>
                <div className="text-2xl">{isExpanded ? '▼' : '▶'}</div>
              </button>

              {isExpanded && (
                <div className="border-t border-slate-200 p-4 space-y-6 bg-slate-50">
                  {answers.map((wrong, idx) => (
                    <div key={idx} className="space-y-2 pb-6 border-b border-slate-200 last:border-b-0 last:pb-0">
                      <p className="font-medium text-slate-900">{wrong.question}</p>

                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-green-700">✓ Правильна відповідь:</p>
                        {wrong.correctAnswers.map((ans, i) => (
                          <p key={i} className="text-sm text-green-600 ml-4">
                            • {ans}
                          </p>
                        ))}
                      </div>

                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-orange-700">✗ Твоя відповідь:</p>
                        {wrong.userAnswers.length > 0 ? (
                          wrong.userAnswers.map((ans, i) => (
                            <p key={i} className="text-sm text-orange-600 ml-4">
                              • {ans}
                            </p>
                          ))
                        ) : (
                          <p className="text-sm text-orange-600 ml-4">• (не вибрано)</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex gap-3">
        <button onClick={() => navigate('/')} className="btn bg-slate-200 text-slate-900 hover:bg-slate-300 flex-1">
          На домашню сторінку
        </button>
        <button onClick={() => navigate('/multi-topic')} className="btn bg-brand-500 text-white hover:bg-brand-600 flex-1">
          Пройти тест знову
        </button>
      </div>
    </div>
  );
}

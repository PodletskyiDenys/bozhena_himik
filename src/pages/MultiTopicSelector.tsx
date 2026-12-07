import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuestions } from '../hooks/useQuestions';

export default function MultiTopicSelector() {
  const navigate = useNavigate();
  const q = useQuestions();
  const [selected, setSelected] = useState<Set<string>>(new Set());

  if (q.status !== 'ready') return null;

  const topics = q.data.topics;
  const isAllSelected = selected.size === topics.length;
  const isNoneSelected = selected.size === 0;

  const toggleTopic = (id: string) => {
    const newSelected = new Set(selected);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelected(newSelected);
  };

  const toggleAll = () => {
    if (isAllSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(topics.map(t => t.id)));
    }
  };

  const startQuiz = () => {
    if (selected.size === 0) return;
    const topicIds = Array.from(selected).join(',');
    navigate(`/multi-topic/study/${topicIds}`);
  };

  const totalQuestions = Array.from(selected)
    .reduce((sum, id) => {
      const topic = topics.find(t => t.id === id);
      return sum + (topic?.questions.length || 0);
    }, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Тест по декількох темах</h1>
        <p className="mt-2 text-slate-600">Виберіть теми, по яких хочете пройти тестування</p>
      </div>

      <div className="flex gap-3">
        <button
          onClick={toggleAll}
          className="btn bg-slate-200 text-slate-900 hover:bg-slate-300"
        >
          {isAllSelected ? 'Скасувати всі' : 'Вибрати всі'}
        </button>
        <div className="flex-1 text-right text-sm text-slate-600">
          Вибрано: {selected.size} тем · {totalQuestions} питань
        </div>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {topics.map((topic) => (
          <label
            key={topic.id}
            className="flex items-center gap-3 p-4 rounded-lg border-2 border-slate-200 cursor-pointer hover:bg-slate-50 transition-colors"
          >
            <input
              type="checkbox"
              checked={selected.has(topic.id)}
              onChange={() => toggleTopic(topic.id)}
              className="w-5 h-5 cursor-pointer"
            />
            <div className="flex-1 min-w-0">
              <p className="font-medium break-words">{topic.title}</p>
              <p className="text-sm text-slate-600">{topic.questions.length} питань</p>
            </div>
          </label>
        ))}
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => navigate('/')}
          className="btn bg-slate-200 text-slate-900 hover:bg-slate-300 flex-1"
        >
          Скасувати
        </button>
        <button
          onClick={startQuiz}
          disabled={isNoneSelected}
          className="btn bg-brand-500 text-white hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed flex-1"
        >
          Почати тест ({totalQuestions} питань)
        </button>
      </div>
    </div>
  );
}

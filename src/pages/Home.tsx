import { Link } from 'react-router-dom';
import { useQuestions } from '../hooks/useQuestions';
import { useProgress } from '../hooks/useProgress';
import { getTopicProgress } from '../utils/storage';
import TopicCard from '../components/TopicCard';

export default function Home() {
  const q = useQuestions();
  const { store } = useProgress();
  if (q.status !== 'ready') return null;
  const topics = q.data.topics;
  const total = topics.reduce((s, t) => s + t.questions.length, 0);

  const last = store.lastVisited ? topics.find((t) => t.id === store.lastVisited!.topicId) : undefined;
  const lastIdx = last ? Math.min(getTopicProgress(store, last.id).currentQuestion, last.questions.length - 1) : 0;

  return (
    <div className="space-y-6 lg:space-y-8">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">Medical Quiz</h1>
        <p className="mt-1 text-slate-600">{topics.length} тем · {total} питань</p>
      </div>

      {last && (
        <section aria-labelledby="resume" className="rounded-2xl bg-brand-500 p-5 text-white shadow-md sm:p-6 lg:flex lg:items-center lg:justify-between lg:gap-8 lg:p-8">
          <div className="min-w-0">
          <h2 id="resume" className="text-sm font-semibold uppercase tracking-wider text-brand-100">Продовжити навчання</h2>
          <p className="mt-2 text-lg font-semibold leading-snug break-words">{last.title}</p>
          <p className="text-brand-100">Питання {lastIdx + 1} / {last.questions.length}</p>
          </div>
          <Link to={`/topic/${last.id}/study`} className="btn mt-4 w-full shrink-0 bg-white text-brand-700 hover:bg-brand-50 sm:w-auto lg:mt-0 lg:px-10">Продовжити</Link>
        </section>
      )}

      <section className="grid gap-3 sm:gap-4 md:grid-cols-2">
        <Link to="/multi-topic" className="rounded-2xl border-2 border-dashed border-brand-300 p-6 text-center transition-colors hover:bg-brand-50">
          <div className="text-3xl mb-2">🎯</div>
          <h3 className="font-semibold text-lg">Тест по декількох темах</h3>
          <p className="text-sm text-slate-600 mt-1">Обери теми і проходь питання в перемішку</p>
        </Link>
        <Link to="/wrong-answers" className="rounded-2xl border-2 border-dashed border-orange-300 p-6 text-center transition-colors hover:bg-orange-50">
          <div className="text-3xl mb-2">📊</div>
          <h3 className="font-semibold text-lg">Аналіз помилок</h3>
          <p className="text-sm text-slate-600 mt-1">Переглянь питання на які ти помилився</p>
        </Link>
      </section>

      <section aria-labelledby="topics-h">
        <h2 id="topics-h" className="mb-3 text-xl font-bold">Теми</h2>
        <div className="grid gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">{topics.map((t) => <TopicCard key={t.id} topic={t} />)}</div>
      </section>
    </div>
  );
}

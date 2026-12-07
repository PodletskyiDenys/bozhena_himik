import { useEffect, useState } from 'react';
import type { Question } from '../types/questions';

interface Props {
  question: Question;
  index: number;
  total: number;
  onSubmit: (selectedIndices: number[]) => void;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export default function ChoiceQuestion({ question, index, total, onSubmit }: Props) {
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [answered, setAnswered] = useState(false);

  const isSingleAnswer = question.answerType === 'single';
  const correctSet = new Set(question.correctAnswerIndices);
  const isCorrect = selected.size === correctSet.size &&
                   Array.from(selected).every(i => correctSet.has(i));

  // Клавіші 1-4 для вибору
  useEffect(() => {
    if (answered) return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= question.options.length) {
        if (isSingleAnswer) {
          setSelected(new Set([n - 1]));
        } else {
          setSelected(prev => {
            const newSet = new Set(prev);
            if (newSet.has(n - 1)) newSet.delete(n - 1);
            else newSet.add(n - 1);
            return newSet;
          });
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answered, isSingleAnswer, question.options.length]);

  const handleSelectOption = (index: number) => {
    if (isSingleAnswer) {
      setSelected(new Set([index]));
    } else {
      setSelected(prev => {
        const newSet = new Set(prev);
        if (newSet.has(index)) newSet.delete(index);
        else newSet.add(index);
        return newSet;
      });
    }
  };

  const handleSubmit = () => {
    setAnswered(true);
    onSubmit(Array.from(selected));
  };

  const tone = (i: number) => {
    if (!answered) {
      const isSelected = selected.has(i);
      return isSelected
        ? 'border-brand-600 bg-brand-50 text-slate-900'
        : 'border-slate-300 bg-white text-slate-900 hover:border-brand-500 hover:bg-brand-50';
    }
    if (correctSet.has(i)) return 'border-green-600 bg-green-50 text-green-950';
    if (selected.has(i)) return 'border-red-600 bg-red-50 text-red-950';
    return 'border-slate-200 bg-white text-slate-400';
  };

  const canSubmit = selected.size > 0 && !answered;

  return (
    <section className="card lg:p-8" aria-labelledby="q-text">
      <p className="text-sm font-semibold text-brand-700">Питання {index + 1} / {total}</p>
      {!isSingleAnswer && <p className="text-xs text-slate-500">⚠️ Може бути кілька правильних відповідей</p>}
      <p id="q-text" className="mt-3 text-lg leading-relaxed break-words sm:text-xl lg:text-2xl">{question.question}</p>

      <ul className="mt-5 grid gap-3">
        {question.options.map((text, i) => (
          <li key={i}>
            <button
              type="button"
              disabled={answered}
              onClick={() => handleSelectOption(i)}
              className={`flex min-h-[56px] w-full items-start gap-3 rounded-xl border-2 px-4 py-3 text-left text-base leading-relaxed break-words transition-colors disabled:cursor-default sm:text-lg ${tone(i)}`}
            >
              <span aria-hidden="true" className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-${isSingleAnswer ? 'full' : 'md'} border border-current text-sm font-bold`}>
                {answered && correctSet.has(i) ? '✓' : answered && selected.has(i) ? '✗' : LETTERS[i]}
              </span>
              <span>{text}</span>
            </button>
          </li>
        ))}
      </ul>

      {!answered && (
        <button
          onClick={handleSubmit}
          disabled={!canSubmit}
          className="mt-4 w-full rounded-lg bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
        >
          Відповісти ({selected.size}/{isSingleAnswer ? 1 : '...'})
        </button>
      )}

      <div aria-live="polite" className="mt-4 min-h-[1.5rem]">
        {answered && (isCorrect ? (
          <p className="text-lg font-bold text-green-700">✓ Правильно!</p>
        ) : (
          <div>
            <p className="text-lg font-bold text-red-700">✗ Неправильно</p>
            <p className="mt-2 text-sm text-slate-600">
              Правильна{question.correctAnswerIndices.length > 1 ? 'і' : ''} відповідь:
              {question.correctAnswerIndices.map((idx) => (
                <span key={idx} className="mt-1 block font-semibold text-green-800">
                  {LETTERS[idx]}. {question.options[idx]}
                </span>
              ))}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

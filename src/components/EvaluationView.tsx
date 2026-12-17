import { useMemo, useState } from 'react';
import { Award, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { QUIZ_BANK } from '../data/curriculumData';
import { SkillLevel } from '../types/routing';

interface EvaluationViewProps {
  savedAnswers: Record<string, number>;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  onResetEvaluation: () => void;
}

const LEVEL_FILTERS: Array<'Semua' | SkillLevel> = [
  'Semua',
  'Dasar',
  'Menengah',
  'Lanjut',
  'Mahir'
];

export function EvaluationView({
  savedAnswers,
  onSelectAnswer,
  onResetEvaluation
}: EvaluationViewProps) {
  const [levelFilter, setLevelFilter] = useState<'Semua' | SkillLevel>('Semua');

  const filteredQuestions = useMemo(() => {
    if (levelFilter === 'Semua') return QUIZ_BANK;
    return QUIZ_BANK.filter((q) => q.tingkat === levelFilter);
  }, [levelFilter]);

  const stats = useMemo(() => {
    const total = QUIZ_BANK.length;
    let answered = 0;
    let correct = 0;
    for (const q of QUIZ_BANK) {
      if (savedAnswers[q.id] !== undefined) {
        answered++;
        if (savedAnswers[q.id] === q.jawabanBenar) {
          correct++;
        }
      }
    }
    const score = total > 0 ? Math.round((correct / total) * 100) : 0;
    return { total, answered, correct, score };
  }, [savedAnswers]);

  return (
    <div className="space-y-6">
      {/* Summary & Filter Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-slate-500">
              Uji Kompetensi Terstruktur · Pertemuan 01 hingga 07
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900 mt-0.5">
              Evaluasi Penguasaan Routing TKJ
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 flex items-center gap-4 text-sm tabular-nums">
              <div>
                <span className="text-slate-500 text-xs block">Terjawab</span>
                <span className="font-mono font-bold text-slate-900">
                  {stats.answered}/{stats.total}
                </span>
              </div>
              <div className="h-7 w-px bg-slate-200" aria-hidden="true" />
              <div>
                <span className="text-slate-500 text-xs block">Skor Saat Ini</span>
                <span className="font-mono font-bold text-sky-700 flex items-center gap-1">
                  <Award className="w-4 h-4" aria-hidden="true" />
                  <span>{stats.score}%</span>
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onResetEvaluation}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ulangi Evaluasi</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
          {LEVEL_FILTERS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                levelFilter === lvl
                  ? 'bg-white text-sky-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Question List */}
      <div className="space-y-4">
        {filteredQuestions.map((q, idx) => {
          const chosen = savedAnswers[q.id];
          const hasAnswered = chosen !== undefined;
          const isCorrect = chosen === q.jawabanBenar;

          return (
            <section
              key={q.id}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  Soal {idx + 1} · Pertemuan 0{q.pertemuanId} · Tingkat {q.tingkat}
                </span>
                {hasAnswered && (
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      isCorrect ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>Benar</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" aria-hidden="true" />
                        <span>Perlu Ditinjau</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              <h3 className="text-base font-semibold text-slate-900 leading-relaxed">
                {q.pertanyaan}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {q.pilihan.map((opt, optIdx) => {
                  const isThisChosen = chosen === optIdx;
                  const isRightOption = optIdx === q.jawabanBenar;

                  let style =
                    'border-slate-200 bg-white text-slate-800 hover:bg-slate-50';
                  if (hasAnswered) {
                    if (isRightOption) {
                      style =
                        'border-emerald-500 bg-emerald-50 text-emerald-950 font-medium';
                    } else if (isThisChosen && !isCorrect) {
                      style = 'border-red-400 bg-red-50 text-red-900';
                    } else {
                      style = 'border-slate-200 bg-slate-50/40 text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => onSelectAnswer(q.id, optIdx)}
                      className={`text-left px-4 py-3 text-sm rounded-lg border transition-colors cursor-pointer ${style}`}
                    >
                      <span className="font-mono font-semibold mr-2">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {hasAnswered && (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm text-slate-700 leading-relaxed">
                  <span className="font-semibold text-slate-900">Pembahasan Guru: </span>
                  {q.pembahasan}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

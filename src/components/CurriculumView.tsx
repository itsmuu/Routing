import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  MonitorPlay,
  Terminal
} from 'lucide-react';
import { PERTEMUAN_LIST, QUIZ_BANK } from '../data/curriculumData';
import { SimulatorScenarioId } from '../types/routing';
import { SubnetDesigner } from './SubnetDesigner';

interface CurriculumViewProps {
  selectedPertemuanId: number;
  onSelectPertemuan: (id: number) => void;
  completedMeetings: number[];
  onToggleMeetingComplete: (id: number) => void;
  onOpenSimulator: (scenarioId: SimulatorScenarioId) => void;
  onOpenCliLab: (missionId: string) => void;
  teachingMode: boolean;
}

export function CurriculumView({
  selectedPertemuanId,
  onSelectPertemuan,
  completedMeetings,
  onToggleMeetingComplete,
  onOpenSimulator,
  onOpenCliLab,
  teachingMode
}: CurriculumViewProps) {
  const pertemuan =
    PERTEMUAN_LIST.find((p) => p.id === selectedPertemuanId) ?? PERTEMUAN_LIST[0];

  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  const meetingQuizzes = QUIZ_BANK.filter((q) => q.pertemuanId === pertemuan.id);
  const isCompleted = completedMeetings.includes(pertemuan.id);

  const nextMeeting = PERTEMUAN_LIST.find((p) => p.id === pertemuan.id + 1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Sidebar Silabus Pertemuan (Hidden in Projector Teaching Mode unless toggled or kept compact) */}
      {!teachingMode && (
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 space-y-3 lg:sticky lg:top-24">
          <div className="px-2 pb-2 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Silabus Pembelajaran (7 Pertemuan)
            </h2>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {completedMeetings.length}/{PERTEMUAN_LIST.length}
            </span>
          </div>

          <div className="space-y-1.5">
            {PERTEMUAN_LIST.map((item) => {
              const active = item.id === pertemuan.id;
              const done = completedMeetings.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectPertemuan(item.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-50/70 border-sky-600'
                      : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      {item.kode} · {item.tingkat} · {item.durasiMenit} mnt
                    </span>
                    {done && (
                      <CheckCircle2
                        className="w-4 h-4 text-emerald-600 shrink-0"
                        aria-label="Pertemuan selesai"
                      />
                    )}
                  </div>
                  <div
                    className={`text-sm font-semibold mt-1 leading-snug ${
                      active ? 'text-sky-900' : 'text-slate-900'
                    }`}
                  >
                    {item.judul}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      )}

      {/* Main Structured Lesson Content */}
      <article
        className={`${
          teachingMode ? 'lg:col-span-12 max-w-5xl mx-auto w-full' : 'lg:col-span-8'
        } space-y-8`}
      >
        {/* Teaching Mode Compact Switcher */}
        {teachingMode && (
          <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center gap-2 overflow-x-auto">
            {PERTEMUAN_LIST.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectPertemuan(item.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  item.id === pertemuan.id
                    ? 'bg-sky-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {item.kode}
              </button>
            ))}
          </div>
        )}

        {/* Lesson Hero Header */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="text-xs sm:text-sm font-medium text-slate-500">
              {pertemuan.kode} · Tingkat {pertemuan.tingkat} · Estimasi {pertemuan.durasiMenit} Menit
            </div>
            <h1
              className={`font-display font-bold text-slate-900 tracking-tight ${
                teachingMode ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              {pertemuan.judul}
            </h1>
            <p
              className={`text-slate-600 leading-relaxed max-w-3xl ${
                teachingMode ? 'text-lg' : 'text-base'
              }`}
            >
              {pertemuan.subjudul}
            </p>
          </div>

          {/* Action Bar for Practice */}
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => onOpenSimulator(pertemuan.simulatorSkenarioId)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-sky-600 hover:bg-sky-700 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MonitorPlay className="w-4 h-4" aria-hidden="true" />
              <span>Buka Simulator Pertemuan Ini</span>
            </button>

            {pertemuan.labMissionId && (
              <button
                type="button"
                onClick={() => onOpenCliLab(pertemuan.labMissionId!)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-slate-900 hover:bg-slate-800 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Terminal className="w-4 h-4" aria-hidden="true" />
                <span>Praktik Lab CLI</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onToggleMeetingComplete(pertemuan.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isCompleted
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>{isCompleted ? 'Pertemuan Selesai' : 'Tandai Selesai'}</span>
            </button>
          </div>

          {/* Tujuan Pembelajaran */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-sm font-semibold text-slate-900">
                Tujuan Pembelajaran
              </h2>
              <span className="text-xs text-slate-500">
                Prasyarat: {pertemuan.prasyarat}
              </span>
            </div>
            <ul className="space-y-2 text-sm text-slate-700">
              {pertemuan.tujuanPembelajaran.map((tujuan, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-sky-700 mt-0.5 tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span className={teachingMode ? 'text-base' : 'text-sm'}>{tujuan}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Lesson Content Blocks */}
        <div className="space-y-6">
          {pertemuan.materi.map((block) => (
            <section
              key={block.id}
              className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5"
            >
              <div className="space-y-2">
                <h2
                  className={`font-display font-bold text-slate-900 ${
                    teachingMode ? 'text-2xl' : 'text-xl'
                  }`}
                >
                  {block.judul}
                </h2>
                <p
                  className={`text-slate-700 leading-relaxed max-w-3xl ${
                    teachingMode ? 'text-lg' : 'text-[15px]'
                  }`}
                >
                  {block.ringkasan}
                </p>
              </div>

              <ul className="space-y-2.5">
                {block.poinKunci.map((poin, i) => (
                  <li
                    key={i}
                    className={`flex items-start gap-3 text-slate-700 leading-relaxed ${
                      teachingMode ? 'text-base' : 'text-[15px]'
                    }`}
                  >
                    <ChevronRight
                      className="w-4 h-4 text-sky-600 shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <span>{poin}</span>
                  </li>
                ))}
              </ul>

              {block.analogi && (
                <div className="bg-sky-50/60 border border-sky-200/80 rounded-lg p-4 sm:p-5 space-y-1.5">
                  <div className="text-xs font-semibold text-sky-900 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-sky-700" aria-hidden="true" />
                    <span>{block.analogi.judul}</span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {block.analogi.cerita}
                  </p>
                </div>
              )}

              {block.perbandingan && (
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-900">
                        <th className="py-3 px-4 font-semibold">Aspek</th>
                        <th className="py-3 px-4 font-semibold">
                          {block.perbandingan.judulKolomA}
                        </th>
                        <th className="py-3 px-4 font-semibold">
                          {block.perbandingan.judulKolomB}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {block.perbandingan.baris.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-slate-50/60">
                          <td className="py-3 px-4 font-medium text-slate-900">
                            {row.aspek}
                          </td>
                          <td className="py-3 px-4 text-slate-700">{row.kolomA}</td>
                          <td className="py-3 px-4 text-slate-700">{row.kolomB}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {block.perintah && (
                <div className="space-y-4">
                  {block.perintah.map((cmd, cIdx) => (
                    <div
                      key={cIdx}
                      className="border border-slate-200 rounded-lg overflow-hidden"
                    >
                      <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 text-xs font-semibold text-slate-800">
                        {cmd.label}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
                        <div className="p-4 bg-slate-900 text-slate-100 space-y-1.5">
                          <div className="text-xs font-medium text-sky-400">Cisco IOS</div>
                          <pre className="font-mono text-xs sm:text-[13px] whitespace-pre-wrap break-all leading-relaxed">
                            {cmd.cisco}
                          </pre>
                        </div>
                        <div className="p-4 bg-slate-900 text-slate-100 space-y-1.5">
                          <div className="text-xs font-medium text-emerald-400">
                            MikroTik RouterOS
                          </div>
                          <pre className="font-mono text-xs sm:text-[13px] whitespace-pre-wrap break-all leading-relaxed">
                            {cmd.mikrotik}
                          </pre>
                        </div>
                      </div>
                      <div className="px-4 py-2.5 bg-white border-t border-slate-200 text-xs text-slate-600">
                        {cmd.penjelasan}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {block.catatanGuru && (
                <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-4 text-sm text-amber-950">
                  <span className="font-semibold">Catatan Guru TKJ: </span>
                  {block.catatanGuru}
                </div>
              )}
            </section>
          ))}
        </div>

        {/* Embedded Subnet & VLSM Interactive Tool on Pertemuan 3 */}
        {pertemuan.alatPraktikUtama === 'subnet-designer' && <SubnetDesigner />}

        {/* Quick Check Pemahaman Per Pertemuan */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <div className="text-xs font-medium text-slate-500">
              Cek Pemahaman · {pertemuan.kode}
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
              Latihan Singkat Peserta Didik
            </h2>
          </div>

          <div className="space-y-6">
            {meetingQuizzes.map((q, qIdx) => {
              const chosen = selectedAnswers[q.id];
              const hasAnswered = chosen !== undefined;
              const isCorrect = chosen === q.jawabanBenar;

              return (
                <div key={q.id} className="space-y-3 pb-6 border-b border-slate-200 last:border-b-0 last:pb-0">
                  <p className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed">
                    {qIdx + 1}. {q.pertanyaan}
                  </p>

                  <div className="grid grid-cols-1 gap-2">
                    {q.pilihan.map((opt, optIdx) => {
                      const isThisChosen = chosen === optIdx;
                      const isRightOption = optIdx === q.jawabanBenar;

                      let btnStyle =
                        'border-slate-200 bg-white text-slate-800 hover:bg-slate-50';
                      if (hasAnswered) {
                        if (isRightOption) {
                          btnStyle =
                            'border-emerald-500 bg-emerald-50 text-emerald-950 font-medium';
                        } else if (isThisChosen && !isCorrect) {
                          btnStyle = 'border-red-400 bg-red-50 text-red-900';
                        } else {
                          btnStyle = 'border-slate-200 bg-slate-50/50 text-slate-500';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={`text-left px-4 py-3 text-sm rounded-lg border transition-colors cursor-pointer ${btnStyle}`}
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
                    <div
                      className={`p-3.5 rounded-lg text-xs sm:text-sm border ${
                        isCorrect
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-amber-50 border-amber-200 text-amber-950'
                      }`}
                    >
                      <span className="font-semibold">
                        {isCorrect ? 'Tepat! ' : 'Kurang Tepat. '}
                      </span>
                      {q.pembahasan}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {nextMeeting && (
            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="text-xs sm:text-sm text-slate-600">
                Lanjut ke <span className="font-semibold text-slate-900">{nextMeeting.kode}</span>: {nextMeeting.judul}
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectPertemuan(nextMeeting.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Pertemuan Berikutnya</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </section>
      </article>
    </div>
  );
}

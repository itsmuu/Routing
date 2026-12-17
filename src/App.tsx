/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { CliLabView } from './components/CliLabView';
import { CurriculumView } from './components/CurriculumView';
import { EvaluationView } from './components/EvaluationView';
import { Header } from './components/Header';
import { TopologySimulator } from './components/TopologySimulator';
import { CLI_MISSIONS, PERTEMUAN_LIST, QUIZ_BANK } from './data/curriculumData';
import { AppSection, SimulatorScenarioId } from './types/routing';

interface StoredProgress {
  completedMeetings: number[];
  completedMissions: string[];
  evaluationAnswers: Record<string, number>;
}

const STORAGE_KEY = 'ruang-tkj-routing-progress-v1';

function loadProgress(): StoredProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        completedMeetings: [],
        completedMissions: [],
        evaluationAnswers: {}
      };
    }
    const parsed = JSON.parse(raw) as Partial<StoredProgress>;
    return {
      completedMeetings: Array.isArray(parsed.completedMeetings) ? parsed.completedMeetings : [],
      completedMissions: Array.isArray(parsed.completedMissions) ? parsed.completedMissions : [],
      evaluationAnswers:
        parsed.evaluationAnswers && typeof parsed.evaluationAnswers === 'object'
          ? parsed.evaluationAnswers
          : {}
    };
  } catch {
    return {
      completedMeetings: [],
      completedMissions: [],
      evaluationAnswers: {}
    };
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('kurikulum');
  const [selectedPertemuanId, setSelectedPertemuanId] = useState<number>(1);
  const [simulatorScenario, setSimulatorScenario] =
    useState<SimulatorScenarioId>('direct-gateway');
  const [activeCliMission, setActiveCliMission] = useState<string>('mission-static-basic');
  const [teachingMode, setTeachingMode] = useState<boolean>(false);

  const [progress, setProgress] = useState<StoredProgress>(() => loadProgress());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [progress]);

  const handleToggleMeetingComplete = (id: number) => {
    setProgress((prev) => {
      const exists = prev.completedMeetings.includes(id);
      return {
        ...prev,
        completedMeetings: exists
          ? prev.completedMeetings.filter((m) => m !== id)
          : [...prev.completedMeetings, id]
      };
    });
  };

  const handleCompleteMission = (missionId: string) => {
    setProgress((prev) => {
      if (prev.completedMissions.includes(missionId)) return prev;
      return {
        ...prev,
        completedMissions: [...prev.completedMissions, missionId]
      };
    });
  };

  const handleSelectEvaluationAnswer = (questionId: string, optionIndex: number) => {
    setProgress((prev) => ({
      ...prev,
      evaluationAnswers: {
        ...prev.evaluationAnswers,
        [questionId]: optionIndex
      }
    }));
  };

  const handleResetEvaluation = () => {
    setProgress((prev) => ({
      ...prev,
      evaluationAnswers: {}
    }));
  };

  const handleOpenSimulatorFromLesson = (scenarioId: SimulatorScenarioId) => {
    setSimulatorScenario(scenarioId);
    setActiveSection('simulator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCliLabFromLesson = (missionId: string) => {
    setActiveCliMission(missionId);
    setActiveSection('lab-cli');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const correctQuizCount = QUIZ_BANK.filter(
    (q) => progress.evaluationAnswers[q.id] === q.jawabanBenar
  ).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        activeSection={activeSection}
        onSelectSection={(sec) => {
          setActiveSection(sec);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        teachingMode={teachingMode}
        onToggleTeachingMode={() => setTeachingMode((prev) => !prev)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Clean Contextual Overview Strip (Not in Top Bar) */}
        {activeSection === 'kurikulum' && !teachingMode && (
          <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-2xl">
              <div className="text-xs font-medium text-slate-500">
                Modul Ajar Teknik Komputer & Jaringan · Dasar hingga Mahir
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Pembelajaran Routing Terstruktur Per Pertemuan
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Pelajari konsep fundamental Layer 3, desain IP VLSM, konfigurasi Static & Floating Routing, hingga Dynamic Routing OSPF beserta simulasi paket langsung.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 sm:gap-6 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-200 lg:pl-6 shrink-0 tabular-nums">
              <div>
                <div className="text-xs text-slate-500">Pertemuan</div>
                <div className="font-mono text-lg font-bold text-slate-900 mt-0.5">
                  {progress.completedMeetings.length}/{PERTEMUAN_LIST.length}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Lab CLI</div>
                <div className="font-mono text-lg font-bold text-slate-900 mt-0.5">
                  {progress.completedMissions.length}/{CLI_MISSIONS.length}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Evaluasi</div>
                <div className="font-mono text-lg font-bold text-sky-700 mt-0.5">
                  {correctQuizCount}/{QUIZ_BANK.length}
                </div>
              </div>
            </div>
          </section>
        )}

        {activeSection === 'kurikulum' && (
          <CurriculumView
            selectedPertemuanId={selectedPertemuanId}
            onSelectPertemuan={setSelectedPertemuanId}
            completedMeetings={progress.completedMeetings}
            onToggleMeetingComplete={handleToggleMeetingComplete}
            onOpenSimulator={handleOpenSimulatorFromLesson}
            onOpenCliLab={handleOpenCliLabFromLesson}
            teachingMode={teachingMode}
          />
        )}

        {activeSection === 'simulator' && (
          <TopologySimulator initialScenario={simulatorScenario} />
        )}

        {activeSection === 'lab-cli' && (
          <CliLabView
            initialMissionId={activeCliMission}
            completedMissions={progress.completedMissions}
            onCompleteMission={handleCompleteMission}
          />
        )}

        {activeSection === 'evaluasi' && (
          <EvaluationView
            savedAnswers={progress.evaluationAnswers}
            onSelectAnswer={handleSelectEvaluationAnswer}
            onResetEvaluation={handleResetEvaluation}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>Ruang TKJ · Bahan Ajar Routing Teknik Komputer dan Jaringan</span>
          <span>7 Pertemuan Terstruktur · Cisco IOS & MikroTik RouterOS</span>
        </div>
      </footer>
    </div>
  );
}

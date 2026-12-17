import { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, Terminal } from 'lucide-react';
import { CLI_MISSIONS } from '../data/curriculumData';
import { RouteEntry } from '../types/routing';

interface CliLabViewProps {
  initialMissionId?: string;
  completedMissions: string[];
  onCompleteMission: (missionId: string) => void;
}

type Vendor = 'cisco' | 'mikrotik';

interface TerminalLine {
  id: string;
  kind: 'prompt' | 'output' | 'success' | 'error';
  text: string;
}

export function CliLabView({
  initialMissionId,
  completedMissions,
  onCompleteMission
}: CliLabViewProps) {
  const [selectedMissionId, setSelectedMissionId] = useState<string>(
    initialMissionId ?? CLI_MISSIONS[0].id
  );
  const [vendor, setVendor] = useState<Vendor>('cisco');
  const [commandInput, setCommandInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [missionRoutes, setMissionRoutes] = useState<RouteEntry[]>([]);
  const [missionSolved, setMissionSolved] = useState(false);
  const [history, setHistory] = useState<TerminalLine[]>([]);

  const mission =
    CLI_MISSIONS.find((m) => m.id === selectedMissionId) ?? CLI_MISSIONS[0];

  useEffect(() => {
    if (initialMissionId) {
      setSelectedMissionId(initialMissionId);
    }
  }, [initialMissionId]);

  useEffect(() => {
    const alreadyDone = completedMissions.includes(mission.id);
    setMissionRoutes(
      alreadyDone
        ? [...mission.initialRoutes, mission.successRoute]
        : [...mission.initialRoutes]
    );
    setMissionSolved(alreadyDone);
    setShowHint(false);
    setCommandInput('');
    setHistory([
      {
        id: 'init-1',
        kind: 'output',
        text:
          vendor === 'cisco'
            ? 'Cisco IOS Software — Router R1 Siap. Ketik perintah konfigurasi atau "show ip route" / "help".'
            : '[admin@R1-MikroTik] > Terminal siap. Ketik perintah konfigurasi atau "/ip route print" / "help".'
      }
    ]);
  }, [mission, vendor]);

  const promptPrefix =
    vendor === 'cisco'
      ? mission.id === 'mission-ospf-area0'
        ? 'R1(config-router)#'
        : 'R1(config)#'
      : '[admin@R1-MikroTik] >';

  const formatRouteTableText = (routes: RouteEntry[]) => {
    if (vendor === 'cisco') {
      const header = 'Codes: C - connected, S - static, S* - candidate default, O - OSPF\n';
      const lines = routes.map((r) => {
        const via =
          r.nextHop === 'Direct'
            ? `is directly connected, ${r.outInterface}`
            : `[${r.ad}/${r.metric}] via ${r.nextHop}, ${r.outInterface}`;
        return `${r.typeCode.padEnd(3)} ${r.destination}/${r.prefix} ${via}`;
      });
      return header + lines.join('\n');
    }

    const header = 'Flags: A - active, C - connect, S - static, O - ospf\n#   DST-ADDRESS        GATEWAY         DISTANCE';
    const lines = routes.map((r, i) => {
      const flag =
        r.typeCode === 'C'
          ? 'ADC'
          : r.typeCode === 'O'
            ? 'ADo'
            : r.ad > 1
              ? ' S '
              : 'A S';
      const dst = `${r.destination}/${r.prefix}`.padEnd(18);
      const gw = (r.nextHop === 'Direct' ? r.outInterface : r.nextHop).padEnd(15);
      return `${i} ${flag} ${dst} ${gw} ${r.ad}`;
    });
    return header + '\n' + lines.join('\n');
  };

  const handleRunCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commandInput.trim();
    if (!trimmed) return;

    const nextLines: TerminalLine[] = [
      ...history,
      { id: `cmd-${Date.now()}`, kind: 'prompt', text: `${promptPrefix} ${trimmed}` }
    ];

    const lower = trimmed.toLowerCase();

    if (lower === 'clear' || lower === 'cls') {
      setHistory([]);
      setCommandInput('');
      return;
    }

    if (lower === 'help' || lower === '?') {
      nextLines.push({
        id: `out-${Date.now()}`,
        kind: 'output',
        text:
          vendor === 'cisco'
            ? 'Perintah tersedia: ip route <net> <mask> <gw> [ad], network <net> <wildcard> area <id>, show ip route, ping <target>, clear'
            : 'Perintah tersedia: /ip route add dst-address=<net/cidr> gateway=<ip> [distance=<n>], /routing ospf network add network=<net/cidr> area=backbone, /ip route print, ping <target>, clear'
      });
      setHistory(nextLines);
      setCommandInput('');
      return;
    }

    if (lower === 'show ip route' || lower === '/ip route print' || lower === 'ip route print') {
      nextLines.push({
        id: `out-${Date.now()}`,
        kind: 'output',
        text: formatRouteTableText(missionRoutes)
      });
      setHistory(nextLines);
      setCommandInput('');
      return;
    }

    if (lower.startsWith('ping')) {
      if (missionSolved) {
        nextLines.push({
          id: `out-${Date.now()}`,
          kind: 'success',
          text: `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${mission.targetNetwork.split('/')[0]}:\n!!!!!\nSuccess rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms`
        });
      } else {
        nextLines.push({
          id: `out-${Date.now()}`,
          kind: 'error',
          text: `Sending 5, 100-byte ICMP Echos:\n.....\nSuccess rate is 0 percent (0/5) — Rute ke ${mission.targetNetwork} belum dikonfigurasi.`
        });
      }
      setHistory(nextLines);
      setCommandInput('');
      return;
    }

    const pattern =
      vendor === 'cisco'
        ? mission.ciscoExpectedPattern
        : mission.mikrotikExpectedPattern;

    if (pattern.test(trimmed)) {
      const updatedRoutes = [...mission.initialRoutes, mission.successRoute];
      setMissionRoutes(updatedRoutes);
      setMissionSolved(true);
      onCompleteMission(mission.id);
      nextLines.push({
        id: `out-${Date.now()}`,
        kind: 'success',
        text: `Konfigurasi diterima. ${mission.penjelasanVerifikasi}`
      });
    } else {
      nextLines.push({
        id: `out-${Date.now()}`,
        kind: 'error',
        text: `Sintaks belum sesuai target misi. Periksa alamat network, subnet/wildcard mask, atau gateway. Gunakan tombol "Tampilkan Petunjuk" jika butuh panduan.`
      });
    }

    setHistory(nextLines);
    setCommandInput('');
  };

  const handleResetMission = () => {
    setMissionRoutes([...mission.initialRoutes]);
    setMissionSolved(false);
    setCommandInput('');
    setHistory([
      {
        id: `reset-${Date.now()}`,
        kind: 'output',
        text: 'Konfigurasi laboratorium direset ke kondisi awal.'
      }
    ]);
  };

  return (
    <div className="space-y-6">
      {/* Header + Mission Selector */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-slate-500">
              Laboratorium Praktik CLI · {completedMissions.length} dari {CLI_MISSIONS.length} misi selesai
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
              Simulator Konfigurasi Router (Cisco IOS & MikroTik)
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start md:self-auto">
            <button
              type="button"
              onClick={() => setVendor('cisco')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                vendor === 'cisco'
                  ? 'bg-white text-sky-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cisco IOS
            </button>
            <button
              type="button"
              onClick={() => setVendor('mikrotik')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                vendor === 'mikrotik'
                  ? 'bg-white text-sky-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              MikroTik RouterOS
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {CLI_MISSIONS.map((m) => {
            const isSelected = m.id === mission.id;
            const isDone = completedMissions.includes(m.id);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMissionId(m.id)}
                className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-sky-600 bg-sky-50/50'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>Pertemuan 0{m.pertemuanId} · {m.tingkat}</span>
                  {isDone && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Selesai</span>
                    </span>
                  )}
                </div>
                <div className="text-sm font-semibold text-slate-900 mt-1 line-clamp-2">
                  {m.judul}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Two-Column Lab Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Brief + Live Routing Table */}
        <div className="lg:col-span-5 space-y-6 flex flex-col">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {mission.judul}
              </h3>
              {missionSolved && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Terverifikasi</span>
                </span>
              )}
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">{mission.deskripsiTugas}</p>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-1.5">
              <div className="text-xs font-semibold text-slate-800">Parameter Topologi</div>
              <ul className="space-y-1 text-xs font-mono text-slate-700">
                {mission.topologiRingkas.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowHint((prev) => !prev)}
                className="px-3 py-2 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                {showHint ? 'Sembunyikan Petunjuk' : 'Tampilkan Petunjuk'}
              </button>
              <button
                type="button"
                onClick={() =>
                  setCommandInput(
                    vendor === 'cisco'
                      ? mission.ciscoHintCommand
                      : mission.mikrotikHintCommand
                  )
                }
                className="px-3 py-2 text-xs font-medium bg-sky-50 hover:bg-sky-100 text-sky-800 rounded-lg transition-colors cursor-pointer"
              >
                Isi Contoh Perintah
              </button>
              <button
                type="button"
                onClick={handleResetMission}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Lab</span>
              </button>
            </div>

            {showHint && (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs space-y-1">
                <div className="font-semibold text-slate-800">
                  Sintaks {vendor === 'cisco' ? 'Cisco IOS' : 'MikroTik RouterOS'}:
                </div>
                <code className="block font-mono text-sky-800 break-all">
                  {vendor === 'cisco'
                    ? mission.ciscoHintCommand
                    : mission.mikrotikHintCommand}
                </code>
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 flex-1">
            <h4 className="font-display text-sm font-semibold text-slate-900 mb-3">
              Tabel Routing R1 (Live)
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="text-slate-500 border-b border-slate-200">
                    <th className="py-2 pr-2 font-medium">Kode</th>
                    <th className="py-2 px-2 font-medium">Network</th>
                    <th className="py-2 px-2 font-medium">Gateway</th>
                    <th className="py-2 pl-2 font-medium text-right">AD</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  {missionRoutes.map((r, idx) => (
                    <tr key={`${r.destination}-${idx}`}>
                      <td className="py-2 pr-2 font-semibold text-sky-700">{r.typeCode}</td>
                      <td className="py-2 px-2 text-slate-900">
                        {r.destination}/{r.prefix}
                      </td>
                      <td className="py-2 px-2 text-slate-600">{r.nextHop}</td>
                      <td className="py-2 pl-2 text-right text-slate-600">{r.ad}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Interactive Terminal */}
        <div className="lg:col-span-7 bg-slate-900 text-slate-100 rounded-xl border border-slate-800 flex flex-col min-h-[460px]">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <Terminal className="w-4 h-4 text-sky-400" aria-hidden="true" />
              <span>
                Console R1 — {vendor === 'cisco' ? 'Cisco IOS CLI' : 'MikroTik Terminal'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setCommandInput(vendor === 'cisco' ? 'show ip route' : '/ip route print')
                }
                className="px-2.5 py-1 text-xs font-mono text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded transition-colors cursor-pointer"
              >
                {vendor === 'cisco' ? 'show ip route' : '/ip route print'}
              </button>
              <button
                type="button"
                onClick={() => setCommandInput('ping 192.168.20.10')}
                className="px-2.5 py-1 text-xs font-mono text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded transition-colors cursor-pointer"
              >
                ping
              </button>
            </div>
          </div>

          <div className="flex-1 p-4 font-mono text-xs sm:text-sm space-y-2.5 overflow-y-auto max-h-[420px]">
            {history.map((line) => (
              <pre
                key={line.id}
                className={`whitespace-pre-wrap break-words leading-relaxed ${
                  line.kind === 'prompt'
                    ? 'text-sky-300 font-semibold'
                    : line.kind === 'success'
                      ? 'text-emerald-400'
                      : line.kind === 'error'
                        ? 'text-amber-300'
                        : 'text-slate-300'
                }`}
              >
                {line.text}
              </pre>
            ))}
          </div>

          <form
            onSubmit={handleRunCommand}
            className="p-3 border-t border-slate-800 bg-slate-950/60 rounded-b-xl flex items-center gap-2"
          >
            <span className="font-mono text-xs sm:text-sm text-sky-400 shrink-0">
              {promptPrefix}
            </span>
            <input
              type="text"
              value={commandInput}
              onChange={(e) => setCommandInput(e.target.value)}
              placeholder={
                vendor === 'cisco'
                  ? 'Ketik perintah Cisco IOS lalu tekan Enter...'
                  : 'Ketik perintah MikroTik lalu tekan Enter...'
              }
              className="flex-1 bg-transparent font-mono text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none"
              aria-label="Input perintah terminal router"
            />
            <button
              type="submit"
              className="px-3.5 py-1.5 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-md transition-colors cursor-pointer shrink-0"
            >
              Jalankan
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Calculator, RefreshCw } from 'lucide-react';

interface SegmentRequirement {
  id: string;
  nama: string;
  jenis: 'LAN' | 'Point-to-Point';
  kebutuhanHost: number;
}

interface AllocatedSubnet {
  id: string;
  nama: string;
  jenis: 'LAN' | 'Point-to-Point';
  kebutuhanHost: number;
  prefix: number;
  subnetMask: string;
  wildcardMask: string;
  networkAddress: string;
  firstHost: string;
  lastHost: string;
  broadcastAddress: string;
  kapasitasUsable: number;
  overflow: boolean;
}

function ipToInt(ip: string): number {
  const parts = ip.split('.').map((p) => Number(p));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return 0;
  }
  return ((parts[0] << 24) >>> 0) + (parts[1] << 16) + (parts[2] << 8) + parts[3];
}

function intToIp(num: number): string {
  return [
    (num >>> 24) & 255,
    (num >>> 16) & 255,
    (num >>> 8) & 255,
    num & 255
  ].join('.');
}

function prefixToMaskInt(prefix: number): number {
  if (prefix === 0) return 0;
  return (0xffffffff << (32 - prefix)) >>> 0;
}

const DEFAULT_SEGMENTS: SegmentRequirement[] = [
  { id: 'seg-1', nama: 'LAN Lab TKJ 1', jenis: 'LAN', kebutuhanHost: 50 },
  { id: 'seg-2', nama: 'LAN Lab TKJ 2', jenis: 'LAN', kebutuhanHost: 25 },
  { id: 'seg-3', nama: 'LAN Ruang Guru', jenis: 'LAN', kebutuhanHost: 12 },
  { id: 'seg-4', nama: 'Link R1 ke R2', jenis: 'Point-to-Point', kebutuhanHost: 2 },
  { id: 'seg-5', nama: 'Link R2 ke R3', jenis: 'Point-to-Point', kebutuhanHost: 2 }
];

export function SubnetDesigner() {
  const [baseNetwork, setBaseNetwork] = useState('192.168.10.0');
  const [basePrefix, setBasePrefix] = useState<number>(24);
  const [segments, setSegments] = useState<SegmentRequirement[]>(DEFAULT_SEGMENTS);

  const allocations = useMemo<AllocatedSubnet[]>(() => {
    const baseMask = prefixToMaskInt(basePrefix);
    const baseStart = (ipToInt(baseNetwork) & baseMask) >>> 0;
    const baseTotalAddresses = Math.pow(2, 32 - basePrefix);
    const baseEnd = baseStart + baseTotalAddresses - 1;

    // Aturan VLSM: urutkan dari kebutuhan host terbesar ke terkecil
    const sorted = [...segments].sort((a, b) => b.kebutuhanHost - a.kebutuhanHost);
    let cursor = baseStart;

    return sorted.map((seg) => {
      const neededTotal = Math.max(2, seg.kebutuhanHost) + 2; // + network & broadcast
      let hostBits = 2;
      while (Math.pow(2, hostBits) < neededTotal && hostBits < 30) {
        hostBits++;
      }
      const prefix = 32 - hostBits;
      const blockSize = Math.pow(2, hostBits);

      // Align cursor to blockSize boundary
      if (cursor % blockSize !== 0) {
        cursor = Math.ceil(cursor / blockSize) * blockSize;
      }

      const networkInt = cursor >>> 0;
      const broadcastInt = (networkInt + blockSize - 1) >>> 0;
      const maskInt = prefixToMaskInt(prefix);
      const wildcardInt = (~maskInt) >>> 0;
      const overflow = broadcastInt > baseEnd;

      cursor = broadcastInt + 1;

      return {
        id: seg.id,
        nama: seg.nama,
        jenis: seg.jenis,
        kebutuhanHost: seg.kebutuhanHost,
        prefix,
        subnetMask: intToIp(maskInt),
        wildcardMask: intToIp(wildcardInt),
        networkAddress: intToIp(networkInt),
        firstHost: intToIp(networkInt + 1),
        lastHost: intToIp(broadcastInt - 1),
        broadcastAddress: intToIp(broadcastInt),
        kapasitasUsable: blockSize - 2,
        overflow
      };
    });
  }, [baseNetwork, basePrefix, segments]);

  const handleHostChange = (id: string, value: number) => {
    const clamped = Math.max(2, Math.min(250, value));
    setSegments((prev) =>
      prev.map((s) => (s.id === id ? { ...s, kebutuhanHost: clamped } : s))
    );
  };

  const resetDefaults = () => {
    setBaseNetwork('192.168.10.0');
    setBasePrefix(24);
    setSegments(DEFAULT_SEGMENTS);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-slate-900 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-sky-600" aria-hidden="true" />
            <span>Laboratorium Desain IP VLSM & Wildcard Mask</span>
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            Ubah kebutuhan host tiap segmen untuk melihat alokasi blok VLSM berurutan tanpa tabrakan alamat.
          </p>
        </div>
        <button
          type="button"
          onClick={resetDefaults}
          className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset Desain</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block">
          <span className="text-xs font-medium text-slate-700 block mb-1.5">
            Blok Jaringan Induk (Base Network)
          </span>
          <input
            type="text"
            value={baseNetwork}
            onChange={(e) => setBaseNetwork(e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
            placeholder="192.168.10.0"
          />
        </label>

        <label className="block">
          <span className="text-xs font-medium text-slate-700 block mb-1.5">
            Prefix Induk: /{basePrefix} ({Math.pow(2, 32 - basePrefix)} Total IP)
          </span>
          <input
            type="range"
            min={22}
            max={25}
            value={basePrefix}
            onChange={(e) => setBasePrefix(Number(e.target.value))}
            className="w-full accent-sky-600 mt-2 cursor-pointer"
          />
        </label>

        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 flex flex-col justify-center">
          <span className="text-xs text-slate-500">Aturan Emas VLSM</span>
          <span className="text-xs font-medium text-slate-800 mt-0.5">
            Selalu hitung blok host terbesar dahulu, baru link /30 terakhir.
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {segments.map((seg) => (
          <div key={seg.id} className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2">
            <div className="text-xs font-semibold text-slate-900 truncate">{seg.nama}</div>
            <div className="text-xs text-slate-500">{seg.jenis}</div>
            <label className="block">
              <span className="text-xs text-slate-700 block mb-1">
                Kebutuhan: <strong className="font-mono">{seg.kebutuhanHost} host</strong>
              </span>
              <input
                type="range"
                min={2}
                max={seg.jenis === 'Point-to-Point' ? 2 : 120}
                disabled={seg.jenis === 'Point-to-Point'}
                value={seg.kebutuhanHost}
                onChange={(e) => handleHostChange(seg.id, Number(e.target.value))}
                className="w-full accent-sky-600 cursor-pointer disabled:opacity-50"
              />
            </label>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto border border-slate-200 rounded-lg">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
              <th className="py-2.5 px-3">Segmen (Urut Terbesar)</th>
              <th className="py-2.5 px-3">Kebutuhan</th>
              <th className="py-2.5 px-3">Network / Prefix</th>
              <th className="py-2.5 px-3">Rentang IP Host Valid</th>
              <th className="py-2.5 px-3">Subnet Mask</th>
              <th className="py-2.5 px-3">Wildcard (OSPF)</th>
              <th className="py-2.5 px-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {allocations.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                <td className="py-2.5 px-3 font-medium text-slate-900">{row.nama}</td>
                <td className="py-2.5 px-3 font-mono text-slate-700 tabular-nums">
                  {row.kebutuhanHost} / {row.kapasitasUsable}
                </td>
                <td className="py-2.5 px-3 font-mono font-semibold text-sky-700 tabular-nums">
                  {row.networkAddress}/{row.prefix}
                </td>
                <td className="py-2.5 px-3 font-mono text-slate-700 tabular-nums">
                  {row.firstHost} – {row.lastHost}
                </td>
                <td className="py-2.5 px-3 font-mono text-slate-600 tabular-nums">
                  {row.subnetMask}
                </td>
                <td className="py-2.5 px-3 font-mono text-slate-600 tabular-nums">
                  {row.wildcardMask}
                </td>
                <td className="py-2.5 px-3 whitespace-nowrap">
                  {row.overflow ? (
                    <span className="text-red-700 font-medium">Melebihi Blok /{basePrefix}</span>
                  ) : (
                    <span className="text-emerald-700 font-medium">Valid</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

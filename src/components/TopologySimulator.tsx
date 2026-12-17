import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Play,
  RotateCcw,
  Scissors,
  StepForward,
  Wifi
} from 'lucide-react';
import {
  PacketStep,
  RouteEntry,
  SimLink,
  SimNode,
  SimulatorScenarioId
} from '../types/routing';

interface TopologySimulatorProps {
  initialScenario?: SimulatorScenarioId;
}

interface ScenarioMeta {
  id: SimulatorScenarioId;
  judul: string;
  pertemuanLabel: string;
  ringkasan: string;
  catatanPembelajaran: string;
}

const SCENARIOS: ScenarioMeta[] = [
  {
    id: 'direct-gateway',
    pertemuanLabel: 'Pertemuan 01',
    judul: 'Dasar Gateway & Direct Routing',
    ringkasan: 'PC Lab 1 mengirim paket ke Server Lab 2 melewati 1 buah router (R1) yang terhubung langsung ke kedua subnet.',
    catatanPembelajaran:
      'Perhatikan bagaimana IP Address (192.168.10.10 -> 192.168.20.10) tetap sama dari awal sampai akhir, sedangkan MAC Address berubah setiap melewati router!'
  },
  {
    id: 'static-multihop',
    pertemuanLabel: 'Pertemuan 02 & 04',
    judul: 'Static Routing Multi-Hop (R1 → R2)',
    ringkasan: 'R1 dan R2 dihubungkan dengan link /30. Coba putuskan kabel R1 ↔ R2 untuk melihat mengapa static route standar tidak bisa memindahkan jalur otomatis.',
    catatanPembelajaran:
      'Static route bersifat kaku (AD = 1). Jika kabel utama R1 ↔ R2 putus, paket berhenti di R1 kecuali admin memasang rute cadangan.'
  },
  {
    id: 'floating-failover',
    pertemuanLabel: 'Pertemuan 05',
    judul: 'Floating Static Route (Backup AD = 10)',
    ringkasan: 'Terdapat jalur utama R1 ↔ R2 (AD = 1) dan jalur cadangan lewat R3 (AD = 10). Klik kabel utama untuk memutusnya dan lihat failover otomatis!',
    catatanPembelajaran:
      'Selama kabel utama hidup, rute AD = 10 tidak masuk ke tabel aktif. Begitu kabel utama putus, R1 langsung mengaktifkan rute cadangan lewat R3.'
  },
  {
    id: 'dynamic-ospf',
    pertemuanLabel: 'Pertemuan 06 & 07',
    judul: 'Dynamic Routing OSPF (Cost & Re-converge)',
    ringkasan: 'Seluruh router menjalankan OSPF Area 0. Jalur atas memiliki Cost lebih kecil (10) dibanding jalur bawah lewat R3 (Cost 20).',
    catatanPembelajaran:
      'OSPF otomatis menghitung jalur tercepat berdasarkan bandwidth (Cost terkecil) dan melakukan konvergensi ulang seketika jika link utama putus.'
  }
];

const BASE_NODES: Record<string, SimNode> = {
  pc1: {
    id: 'pc1',
    label: 'PC Lab 1',
    type: 'pc',
    x: 90,
    y: 190,
    ipLabel: '192.168.10.10/24',
    subnet: 'GW: 192.168.10.1'
  },
  r1: {
    id: 'r1',
    label: 'Router R1',
    type: 'router',
    x: 270,
    y: 190,
    ipLabel: 'ID: 1.1.1.1',
    subnet: 'LAN1: .10.1'
  },
  r2: {
    id: 'r2',
    label: 'Router R2',
    type: 'router',
    x: 530,
    y: 190,
    ipLabel: 'ID: 2.2.2.2',
    subnet: 'LAN2: .20.1'
  },
  r3: {
    id: 'r3',
    label: 'Router R3 (Transit)',
    type: 'router',
    x: 400,
    y: 330,
    ipLabel: 'ID: 3.3.3.3',
    subnet: 'Backup / Transit'
  },
  pc2: {
    id: 'pc2',
    label: 'Server Lab 2',
    type: 'pc',
    x: 710,
    y: 190,
    ipLabel: '192.168.20.10/24',
    subnet: 'GW: 192.168.20.1'
  }
};

export function TopologySimulator({ initialScenario = 'static-multihop' }: TopologySimulatorProps) {
  const [scenario, setScenario] = useState<SimulatorScenarioId>(initialScenario);
  const [downLinks, setDownLinks] = useState<Record<string, boolean>>({});
  const [selectedRouter, setSelectedRouter] = useState<'r1' | 'r2' | 'r3'>('r1');
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    setScenario(initialScenario);
    setDownLinks({});
    setCurrentStepIndex(0);
    setIsPlaying(false);
  }, [initialScenario]);

  const scenarioInfo = SCENARIOS.find((s) => s.id === scenario) ?? SCENARIOS[0];

  const activeNodes = useMemo<SimNode[]>(() => {
    if (scenario === 'direct-gateway') {
      return [
        BASE_NODES.pc1,
        { ...BASE_NODES.r1, x: 400, y: 190, label: 'Router Utama', subnet: 'e1: .10.1 | e2: .20.1' },
        BASE_NODES.pc2
      ];
    }
    if (scenario === 'static-multihop') {
      return [BASE_NODES.pc1, BASE_NODES.r1, BASE_NODES.r2, BASE_NODES.pc2];
    }
    return [BASE_NODES.pc1, BASE_NODES.r1, BASE_NODES.r2, BASE_NODES.r3, BASE_NODES.pc2];
  }, [scenario]);

  const activeLinks = useMemo<SimLink[]>(() => {
    if (scenario === 'direct-gateway') {
      return [
        {
          id: 'l-pc1-r1',
          from: 'pc1',
          to: 'r1',
          fromIf: 'eth0',
          toIf: 'e1',
          network: '192.168.10.0/24',
          cost: 1
        },
        {
          id: 'l-r1-pc2',
          from: 'r1',
          to: 'pc2',
          fromIf: 'e2',
          toIf: 'eth0',
          network: '192.168.20.0/24',
          cost: 1
        }
      ];
    }
    const base: SimLink[] = [
      {
        id: 'l-pc1-r1',
        from: 'pc1',
        to: 'r1',
        fromIf: 'eth0',
        toIf: 'e1',
        network: '192.168.10.0/24',
        cost: 1
      },
      {
        id: 'l-r1-r2',
        from: 'r1',
        to: 'r2',
        fromIf: 'e2',
        toIf: 'e2',
        network: '10.10.10.0/30',
        cost: 10
      },
      {
        id: 'l-r2-pc2',
        from: 'r2',
        to: 'pc2',
        fromIf: 'e1',
        toIf: 'eth0',
        network: '192.168.20.0/24',
        cost: 1
      }
    ];
    if (scenario === 'floating-failover' || scenario === 'dynamic-ospf') {
      base.push(
        {
          id: 'l-r1-r3',
          from: 'r1',
          to: 'r3',
          fromIf: 'e3',
          toIf: 'e1',
          network: '10.10.20.0/30',
          cost: 10,
          isBackup: scenario === 'floating-failover'
        },
        {
          id: 'l-r3-r2',
          from: 'r3',
          to: 'r2',
          fromIf: 'e2',
          toIf: 'e3',
          network: '10.10.30.0/30',
          cost: 10,
          isBackup: scenario === 'floating-failover'
        }
      );
    }
    return base;
  }, [scenario]);

  // Hitung tabel routing dinamis sesuai skenario dan status kabel
  const routingTables = useMemo<Record<'r1' | 'r2' | 'r3', RouteEntry[]>>(() => {
    const r1r2Down = Boolean(downLinks['l-r1-r2']);
    const r1r3Down = Boolean(downLinks['l-r1-r3']);
    const r3r2Down = Boolean(downLinks['l-r3-r2']);
    const backupPathUp = !r1r3Down && !r3r2Down;

    if (scenario === 'direct-gateway') {
      return {
        r1: [
          {
            destination: '192.168.10.0',
            prefix: 24,
            typeCode: 'C',
            typeName: 'Connected',
            nextHop: 'Direct',
            outInterface: 'ether1',
            ad: 0,
            metric: 0
          },
          {
            destination: '192.168.20.0',
            prefix: 24,
            typeCode: 'C',
            typeName: 'Connected',
            nextHop: 'Direct',
            outInterface: 'ether2',
            ad: 0,
            metric: 0
          }
        ],
        r2: [],
        r3: []
      };
    }

    if (scenario === 'static-multihop') {
      return {
        r1: [
          {
            destination: '192.168.10.0',
            prefix: 24,
            typeCode: 'C',
            typeName: 'Connected',
            nextHop: 'Direct',
            outInterface: 'ether1',
            ad: 0,
            metric: 0
          },
          ...(!r1r2Down
            ? [
                {
                  destination: '10.10.10.0',
                  prefix: 30,
                  typeCode: 'C' as const,
                  typeName: 'Connected',
                  nextHop: 'Direct',
                  outInterface: 'ether2',
                  ad: 0,
                  metric: 0
                },
                {
                  destination: '192.168.20.0',
                  prefix: 24,
                  typeCode: 'S' as const,
                  typeName: 'Static',
                  nextHop: '10.10.10.2',
                  outInterface: 'ether2',
                  ad: 1,
                  metric: 0,
                  viaLinkId: 'l-r1-r2'
                }
              ]
            : [])
        ],
        r2: [
          {
            destination: '192.168.20.0',
            prefix: 24,
            typeCode: 'C',
            typeName: 'Connected',
            nextHop: 'Direct',
            outInterface: 'ether1',
            ad: 0,
            metric: 0
          },
          ...(!r1r2Down
            ? [
                {
                  destination: '10.10.10.0',
                  prefix: 30,
                  typeCode: 'C' as const,
                  typeName: 'Connected',
                  nextHop: 'Direct',
                  outInterface: 'ether2',
                  ad: 0,
                  metric: 0
                },
                {
                  destination: '192.168.10.0',
                  prefix: 24,
                  typeCode: 'S' as const,
                  typeName: 'Static',
                  nextHop: '10.10.10.1',
                  outInterface: 'ether2',
                  ad: 1,
                  metric: 0,
                  viaLinkId: 'l-r1-r2'
                }
              ]
            : [])
        ],
        r3: []
      };
    }

    if (scenario === 'floating-failover') {
      const r1Routes: RouteEntry[] = [
        {
          destination: '192.168.10.0',
          prefix: 24,
          typeCode: 'C',
          typeName: 'Connected',
          nextHop: 'Direct',
          outInterface: 'ether1',
          ad: 0,
          metric: 0
        }
      ];
      if (!r1r2Down) {
        r1Routes.push({
          destination: '192.168.20.0',
          prefix: 24,
          typeCode: 'S',
          typeName: 'Static (Utama)',
          nextHop: '10.10.10.2',
          outInterface: 'ether2',
          ad: 1,
          metric: 0,
          viaLinkId: 'l-r1-r2'
        });
      } else if (!r1r3Down) {
        r1Routes.push({
          destination: '192.168.20.0',
          prefix: 24,
          typeCode: 'S',
          typeName: 'Floating Backup',
          nextHop: '10.10.20.2',
          outInterface: 'ether3',
          ad: 10,
          metric: 0,
          viaLinkId: 'l-r1-r3'
        });
      }

      const r2Routes: RouteEntry[] = [
        {
          destination: '192.168.20.0',
          prefix: 24,
          typeCode: 'C',
          typeName: 'Connected',
          nextHop: 'Direct',
          outInterface: 'ether1',
          ad: 0,
          metric: 0
        }
      ];
      if (!r1r2Down) {
        r2Routes.push({
          destination: '192.168.10.0',
          prefix: 24,
          typeCode: 'S',
          typeName: 'Static (Utama)',
          nextHop: '10.10.10.1',
          outInterface: 'ether2',
          ad: 1,
          metric: 0
        });
      } else if (backupPathUp) {
        r2Routes.push({
          destination: '192.168.10.0',
          prefix: 24,
          typeCode: 'S',
          typeName: 'Floating Backup',
          nextHop: '10.10.30.1',
          outInterface: 'ether3',
          ad: 10,
          metric: 0
        });
      }

      const r3Routes: RouteEntry[] = [
        ...(!r1r3Down
          ? [
              {
                destination: '192.168.10.0',
                prefix: 24,
                typeCode: 'S' as const,
                typeName: 'Static',
                nextHop: '10.10.20.1',
                outInterface: 'ether1',
                ad: 1,
                metric: 0
              }
            ]
          : []),
        ...(!r3r2Down
          ? [
              {
                destination: '192.168.20.0',
                prefix: 24,
                typeCode: 'S' as const,
                typeName: 'Static',
                nextHop: '10.10.30.2',
                outInterface: 'ether2',
                ad: 1,
                metric: 0
              }
            ]
          : [])
      ];

      return { r1: r1Routes, r2: r2Routes, r3: r3Routes };
    }

    // Dynamic OSPF
    const r1Ospf: RouteEntry[] = [
      {
        destination: '192.168.10.0',
        prefix: 24,
        typeCode: 'C',
        typeName: 'Connected',
        nextHop: 'Direct',
        outInterface: 'ether1',
        ad: 0,
        metric: 0
      }
    ];
    if (!r1r2Down) {
      r1Ospf.push({
        destination: '192.168.20.0',
        prefix: 24,
        typeCode: 'O',
        typeName: 'OSPF (Best Cost)',
        nextHop: '10.10.10.2',
        outInterface: 'ether2',
        ad: 110,
        metric: 11
      });
    } else if (backupPathUp) {
      r1Ospf.push({
        destination: '192.168.20.0',
        prefix: 24,
        typeCode: 'O',
        typeName: 'OSPF (Re-converged)',
        nextHop: '10.10.20.2',
        outInterface: 'ether3',
        ad: 110,
        metric: 21
      });
    }

    const r2Ospf: RouteEntry[] = [
      {
        destination: '192.168.20.0',
        prefix: 24,
        typeCode: 'C',
        typeName: 'Connected',
        nextHop: 'Direct',
        outInterface: 'ether1',
        ad: 0,
        metric: 0
      }
    ];
    if (!r1r2Down) {
      r2Ospf.push({
        destination: '192.168.10.0',
        prefix: 24,
        typeCode: 'O',
        typeName: 'OSPF (Best Cost)',
        nextHop: '10.10.10.1',
        outInterface: 'ether2',
        ad: 110,
        metric: 11
      });
    } else if (backupPathUp) {
      r2Ospf.push({
        destination: '192.168.10.0',
        prefix: 24,
        typeCode: 'O',
        typeName: 'OSPF (Re-converged)',
        nextHop: '10.10.30.1',
        outInterface: 'ether3',
        ad: 110,
        metric: 21
      });
    }

    const r3Ospf: RouteEntry[] = [
      ...(!r1r3Down
        ? [
            {
              destination: '192.168.10.0',
              prefix: 24,
              typeCode: 'O' as const,
              typeName: 'OSPF',
              nextHop: '10.10.20.1',
              outInterface: 'ether1',
              ad: 110,
              metric: 11
            }
          ]
        : []),
      ...(!r3r2Down
        ? [
            {
              destination: '192.168.20.0',
              prefix: 24,
              typeCode: 'O' as const,
              typeName: 'OSPF',
              nextHop: '10.10.30.2',
              outInterface: 'ether2',
              ad: 110,
              metric: 11
            }
          ]
        : [])
    ];

    return { r1: r1Ospf, r2: r2Ospf, r3: r3Ospf };
  }, [scenario, downLinks]);

  // Bangun langkah-langkah perjalanan paket (Packet Steps)
  const packetSteps = useMemo<PacketStep[]>(() => {
    const steps: PacketStep[] = [];
    const pc1Down = Boolean(downLinks['l-pc1-r1']);
    const r1r2Down = Boolean(downLinks['l-r1-r2']);
    const r1r3Down = Boolean(downLinks['l-r1-r3']);
    const r3r2Down = Boolean(downLinks['l-r3-r2']);
    const r2pc2Down = Boolean(downLinks['l-r2-pc2']);
    const r1pc2Down = Boolean(downLinks['l-r1-pc2']);

    steps.push({
      hopNumber: 0,
      nodeId: 'pc1',
      nodeName: 'PC Lab 1',
      actionTitle: 'Enkapsulasi Paket IP di Pengirim',
      detail:
        'Tujuan 192.168.20.10 berbeda subnet dengan 192.168.10.10/24. PC mengirim paket menuju Default Gateway 192.168.10.1.',
      srcIp: '192.168.10.10',
      dstIp: '192.168.20.10',
      srcMac: 'AA:11:00:01',
      dstMac: 'R1:E1:MAC',
      ttl: 64,
      status: 'nominal'
    });

    if (pc1Down) {
      steps.push({
        hopNumber: 1,
        nodeId: 'pc1',
        nodeName: 'PC Lab 1',
        actionTitle: 'Kabel LAN ke Gateway Terputus',
        detail: 'Interface lokal ke Router R1 mati (Link Down). Paket gagal dikirim keluar.',
        srcIp: '192.168.10.10',
        dstIp: '192.168.20.10',
        srcMac: 'AA:11:00:01',
        dstMac: 'R1:E1:MAC',
        ttl: 64,
        status: 'error'
      });
      return steps;
    }

    if (scenario === 'direct-gateway') {
      const r1Route = routingTables.r1.find((r) => r.destination === '192.168.20.0');
      if (r1pc2Down) {
        steps.push({
          hopNumber: 1,
          nodeId: 'r1',
          nodeName: 'Router Utama',
          actionTitle: 'Link ke Server Lab 2 Terputus',
          detail: 'Interface ether2 menuju 192.168.20.0/24 mati.',
          srcIp: '192.168.10.10',
          dstIp: '192.168.20.10',
          srcMac: 'R1:E2:MAC',
          dstMac: 'BB:22:00:10',
          ttl: 63,
          status: 'error'
        });
        return steps;
      }
      steps.push({
        hopNumber: 1,
        nodeId: 'r1',
        nodeName: 'Router Utama',
        actionTitle: 'Lookup Tabel Routing & Penulisan Ulang MAC',
        detail:
          'Router mencocokkan tujuan ke 192.168.20.0/24 (Directly Connected ether2), mengurangi TTL menjadi 63, dan meneruskan langsung ke Server Lab 2.',
        srcIp: '192.168.10.10',
        dstIp: '192.168.20.10',
        srcMac: 'R1:E2:MAC',
        dstMac: 'BB:22:00:10',
        ttl: 63,
        matchedRoute: r1Route,
        status: 'nominal'
      });
      steps.push({
        hopNumber: 2,
        nodeId: 'pc2',
        nodeName: 'Server Lab 2',
        actionTitle: 'Paket Tiba di Tujuan',
        detail: 'Server 192.168.20.10 menerima paket dengan sukses melalui 1 hop router.',
        srcIp: '192.168.10.10',
        dstIp: '192.168.20.10',
        srcMac: 'R1:E2:MAC',
        dstMac: 'BB:22:00:10',
        ttl: 63,
        status: 'success'
      });
      return steps;
    }

    // Multi-hop scenarios
    const r1Match = routingTables.r1.find((r) => r.destination === '192.168.20.0');
    if (!r1Match) {
      steps.push({
        hopNumber: 1,
        nodeId: 'r1',
        nodeName: 'Router R1',
        actionTitle: 'Destination Network Unreachable (Drop)',
        detail:
          scenario === 'static-multihop'
            ? 'Kabel utama R1 ↔ R2 putus! Static Route dihapus dari tabel aktif R1 dan tidak ada jalur cadangan.'
            : 'Tidak ada rute aktif menuju 192.168.20.0/24 di tabel routing R1 karena jalur utama dan cadangan terputus.',
        srcIp: '192.168.10.10',
        dstIp: '192.168.20.10',
        srcMac: 'R1:E1:MAC',
        dstMac: '-',
        ttl: 63,
        status: 'error'
      });
      return steps;
    }

    const usingBackup = r1Match.nextHop === '10.10.20.2';

    steps.push({
      hopNumber: 1,
      nodeId: 'r1',
      nodeName: 'Router R1',
      actionTitle: usingBackup
        ? scenario === 'floating-failover'
          ? 'Failover: Floating Static (AD = 10) Aktif'
          : 'OSPF Re-converged: Dialihkan via R3'
        : 'Lookup R1 → Teruskan ke Next-Hop R2',
      detail: usingBackup
        ? `Link utama R1 ↔ R2 putus. R1 memilih rute cadangan via ${r1Match.nextHop} (${r1Match.outInterface}, AD ${r1Match.ad}).`
        : `R1 menemukan rute ${r1Match.typeName} (AD ${r1Match.ad}) menuju 192.168.20.0/24 via ${r1Match.nextHop}.`,
      srcIp: '192.168.10.10',
      dstIp: '192.168.20.10',
      srcMac: usingBackup ? 'R1:E3:MAC' : 'R1:E2:MAC',
      dstMac: usingBackup ? 'R3:E1:MAC' : 'R2:E2:MAC',
      ttl: 63,
      matchedRoute: r1Match,
      status: usingBackup ? 'warning' : 'nominal'
    });

    let ttl = 63;

    if (usingBackup) {
      const r3Match = routingTables.r3.find((r) => r.destination === '192.168.20.0');
      ttl = 62;
      if (!r3Match || r3r2Down) {
        steps.push({
          hopNumber: 2,
          nodeId: 'r3',
          nodeName: 'Router R3 (Transit)',
          actionTitle: 'Link R3 ↔ R2 Terputus (Drop)',
          detail: 'Paket tiba di R3, tetapi kabel R3 menuju R2 putus sehingga paket tidak dapat diteruskan.',
          srcIp: '192.168.10.10',
          dstIp: '192.168.20.10',
          srcMac: 'R3:E1:MAC',
          dstMac: '-',
          ttl,
          status: 'error'
        });
        return steps;
      }
      steps.push({
        hopNumber: 2,
        nodeId: 'r3',
        nodeName: 'Router R3 (Transit)',
        actionTitle: 'Router Transit R3 → Next-Hop R2',
        detail: `R3 meneruskan paket keluar melalui ether2 menuju R2 (${r3Match.nextHop}). TTL turun menjadi ${ttl}.`,
        srcIp: '192.168.10.10',
        dstIp: '192.168.20.10',
        srcMac: 'R3:E2:MAC',
        dstMac: 'R2:E3:MAC',
        ttl,
        matchedRoute: r3Match,
        status: 'nominal'
      });
    }

    ttl = ttl - 1;
    if (r2pc2Down) {
      steps.push({
        hopNumber: steps.length,
        nodeId: 'r2',
        nodeName: 'Router R2',
        actionTitle: 'Link LAN Server Lab 2 Putus',
        detail: 'Paket sampai di R2, namun interface LAN R2 menuju Server Lab 2 sedang mati.',
        srcIp: '192.168.10.10',
        dstIp: '192.168.20.10',
        srcMac: 'R2:E1:MAC',
        dstMac: '-',
        ttl,
        status: 'error'
      });
      return steps;
    }

    const r2Local = routingTables.r2.find((r) => r.destination === '192.168.20.0');
    steps.push({
      hopNumber: steps.length,
      nodeId: 'r2',
      nodeName: 'Router R2',
      actionTitle: 'R2 Mengirim ke Segmen LAN Tujuan',
      detail: `R2 mengenali 192.168.20.0/24 sebagai jaringan langsung (Connected ether1) dan meneruskannya ke Server Lab 2.`,
      srcIp: '192.168.10.10',
      dstIp: '192.168.20.10',
      srcMac: 'R2:E1:MAC',
      dstMac: 'BB:22:00:10',
      ttl,
      matchedRoute: r2Local,
      status: 'nominal'
    });

    steps.push({
      hopNumber: steps.length,
      nodeId: 'pc2',
      nodeName: 'Server Lab 2',
      actionTitle: 'Paket Berhasil Diterima!',
      detail: `Komunikasi lintas router berhasil (${usingBackup ? 'melalui jalur cadangan R3' : 'melalui jalur utama'}). TTL tersisa: ${ttl}.`,
      srcIp: '192.168.10.10',
      dstIp: '192.168.20.10',
      srcMac: 'R2:E1:MAC',
      dstMac: 'BB:22:00:10',
      ttl,
      status: 'success'
    });

    return steps;
  }, [downLinks, routingTables, scenario]);

  useEffect(() => {
    if (!isPlaying) return;
    if (currentStepIndex >= packetSteps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setCurrentStepIndex((prev) => Math.min(prev + 1, packetSteps.length - 1));
    }, 950);
    return () => window.clearTimeout(timer);
  }, [isPlaying, currentStepIndex, packetSteps.length]);

  const currentStep = packetSteps[Math.min(currentStepIndex, packetSteps.length - 1)];

  const toggleLink = (linkId: string) => {
    setDownLinks((prev) => ({ ...prev, [linkId]: !prev[linkId] }));
    setCurrentStepIndex(0);
    setIsPlaying(false);
  };

  const handlePlay = () => {
    if (currentStepIndex >= packetSteps.length - 1) {
      setCurrentStepIndex(0);
    }
    setIsPlaying(true);
  };

  const handleNextStep = () => {
    setIsPlaying(false);
    setCurrentStepIndex((prev) => (prev + 1) % packetSteps.length);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
    setDownLinks({});
  };

  const activeNodeObj =
    activeNodes.find((n) => n.id === currentStep.nodeId) ?? activeNodes[0];

  const availableRouters: Array<'r1' | 'r2' | 'r3'> =
    scenario === 'direct-gateway'
      ? ['r1']
      : scenario === 'static-multihop'
        ? ['r1', 'r2']
        : ['r1', 'r2', 'r3'];

  const displayRouter = availableRouters.includes(selectedRouter)
    ? selectedRouter
    : 'r1';

  return (
    <div className="space-y-6">
      {/* Scenario Selector Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            {scenarioInfo.pertemuanLabel} · Simulator Topologi & Paket Layer 3
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
            {scenarioInfo.judul}
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">{scenarioInfo.ringkasan}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-lg shrink-0">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setScenario(s.id);
                setDownLinks({});
                setCurrentStepIndex(0);
                setIsPlaying(false);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                scenario === s.id
                  ? 'bg-white text-sky-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {s.pertemuanLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Two-Zone Educational Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Zone: Interactive Topology Canvas (65% -> 7/12 or 8/12) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-4 sm:p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div className="text-xs text-slate-600 flex items-center gap-2">
              <Scissors className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <span>Klik kabel pada diagram untuk menyimulasikan kabel putus (Link Down)</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePlay}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isPlaying ? 'Mengirim...' : 'Kirim Paket'}</span>
              </button>
              <button
                type="button"
                onClick={handleNextStep}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-slate-100 text-slate-800 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <StepForward className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Langkah ({currentStepIndex + 1}/{packetSteps.length})</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Interactive SVG Network Diagram */}
          <div className="relative my-4 bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
            <svg
              viewBox="0 0 800 410"
              className="w-full h-auto block select-none"
              role="img"
              aria-label="Diagram Topologi Simulasi Routing"
            >
              <defs>
                <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path
                    d="M 24 0 L 0 0 0 24"
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="0.7"
                  />
                </pattern>
              </defs>
              <rect width="800" height="410" fill="url(#grid)" />

              {/* Links */}
              {activeLinks.map((link) => {
                const fromNode = activeNodes.find((n) => n.id === link.from);
                const toNode = activeNodes.find((n) => n.id === link.to);
                if (!fromNode || !toNode) return null;

                const isDown = Boolean(downLinks[link.id]);
                const midX = (fromNode.x + toNode.x) / 2;
                const midY = (fromNode.y + toNode.y) / 2;

                return (
                  <g
                    key={link.id}
                    onClick={() => toggleLink(link.id)}
                    className="cursor-pointer group"
                  >
                    {/* Invisible wider click target */}
                    <line
                      x1={fromNode.x}
                      y1={fromNode.y}
                      x2={toNode.x}
                      y2={toNode.y}
                      stroke="transparent"
                      strokeWidth={22}
                    />
                    <line
                      x1={fromNode.x}
                      y1={fromNode.y}
                      x2={toNode.x}
                      y2={toNode.y}
                      stroke={isDown ? '#dc2626' : link.isBackup ? '#d97706' : '#0284c7'}
                      strokeWidth={isDown ? 2.5 : 3.5}
                      strokeDasharray={isDown ? '6 6' : link.isBackup ? '8 4' : undefined}
                      className="transition-colors"
                    />
                    {/* Link network label */}
                    <rect
                      x={midX - 58}
                      y={midY - 12}
                      width="116"
                      height="24"
                      rx="5"
                      fill={isDown ? '#fef2f2' : '#ffffff'}
                      stroke={isDown ? '#fca5a5' : '#cbd5e1'}
                      strokeWidth="1"
                    />
                    <text
                      x={midX}
                      y={midY + 4}
                      textAnchor="middle"
                      className="font-mono text-[10.5px] font-medium"
                      fill={isDown ? '#b91c1c' : '#334155'}
                    >
                      {isDown ? 'PUTUS (DOWN)' : link.network}
                    </text>
                  </g>
                );
              })}

              {/* Nodes */}
              {activeNodes.map((node) => {
                const isCurrent = currentStep.nodeId === node.id;
                const isRouter = node.type === 'router';
                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    onClick={() => {
                      if (isRouter && (node.id === 'r1' || node.id === 'r2' || node.id === 'r3')) {
                        setSelectedRouter(node.id);
                      }
                    }}
                    className={isRouter ? 'cursor-pointer' : undefined}
                  >
                    {isCurrent && (
                      <circle
                        r={isRouter ? 36 : 32}
                        fill="none"
                        stroke={currentStep.status === 'error' ? '#dc2626' : '#0284c7'}
                        strokeWidth="2.5"
                      />
                    )}
                    {isRouter ? (
                      <>
                        <circle
                          r="27"
                          fill={selectedRouter === node.id ? '#0369a1' : '#0f172a'}
                          stroke="#ffffff"
                          strokeWidth="2.5"
                        />
                        <path
                          d="M -10 -6 L 10 6 M 10 -6 L -10 6 M 0 -11 L 0 11"
                          stroke="#e0f2fe"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </>
                    ) : (
                      <>
                        <rect
                          x="-26"
                          y="-20"
                          width="52"
                          height="34"
                          rx="6"
                          fill="#ffffff"
                          stroke="#0f172a"
                          strokeWidth="2.5"
                        />
                        <rect x="-18" y="-13" width="36" height="20" rx="2" fill="#e0f2fe" />
                        <line
                          x1="-12"
                          y1="20"
                          x2="12"
                          y2="20"
                          stroke="#0f172a"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                      </>
                    )}

                    <text
                      y="44"
                      textAnchor="middle"
                      className="text-[12px] font-semibold"
                      fill="#0f172a"
                    >
                      {node.label}
                    </text>
                    <text
                      y="59"
                      textAnchor="middle"
                      className="font-mono text-[10.5px]"
                      fill="#475569"
                    >
                      {node.ipLabel}
                    </text>
                    {node.subnet && (
                      <text
                        y="73"
                        textAnchor="middle"
                        className="font-mono text-[10px]"
                        fill="#64748b"
                      >
                        {node.subnet}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Animated Packet Indicator */}
              <g
                style={{
                  transform: `translate(${activeNodeObj.x}px, ${activeNodeObj.y - 38}px)`,
                  transition: 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)'
                }}
              >
                <rect
                  x="-36"
                  y="-14"
                  width="72"
                  height="22"
                  rx="4"
                  fill={currentStep.status === 'error' ? '#dc2626' : currentStep.status === 'success' ? '#059669' : '#0284c7'}
                />
                <text
                  y="1"
                  textAnchor="middle"
                  fill="#ffffff"
                  className="font-mono text-[10px] font-semibold"
                >
                  {currentStep.status === 'error' ? 'DROP' : `TTL: ${currentStep.ttl}`}
                </text>
              </g>
            </svg>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs sm:text-sm text-slate-700">
            <span className="font-semibold text-slate-900">Catatan Guru: </span>
            {scenarioInfo.catatanPembelajaran}
          </div>
        </div>

        {/* Right Zone: Live Packet Inspector & Routing Table (35% -> 5/12) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Hop-by-hop Inspector */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">
                Inspeksi Paket Langkah {currentStepIndex + 1} dari {packetSteps.length}
              </span>
              {currentStep.status === 'error' ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                  <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Paket Gagal</span>
                </span>
              ) : currentStep.status === 'success' ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Terkirim</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700">
                  <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Diteruskan</span>
                </span>
              )}
            </div>

            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                {currentStep.nodeName} — {currentStep.actionTitle}
              </h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">{currentStep.detail}</p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-200 text-xs">
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                <div className="text-slate-500">Layer 3 IP (Tetap)</div>
                <div className="font-mono font-semibold text-slate-900 mt-0.5">
                  {currentStep.srcIp}
                </div>
                <div className="font-mono text-slate-600">→ {currentStep.dstIp}</div>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                <div className="text-slate-500">Layer 2 MAC (Berubah)</div>
                <div className="font-mono font-semibold text-slate-900 mt-0.5">
                  {currentStep.srcMac}
                </div>
                <div className="font-mono text-slate-600">→ {currentStep.dstMac}</div>
              </div>
            </div>
          </div>

          {/* Live Router RIB Inspector */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex-1 flex flex-col">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Tabel Routing Aktif
              </h3>
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                {availableRouters.map((rId) => (
                  <button
                    key={rId}
                    type="button"
                    onClick={() => setSelectedRouter(rId)}
                    className={`px-2.5 py-1 text-xs font-mono font-semibold rounded-md transition-colors cursor-pointer ${
                      displayRouter === rId
                        ? 'bg-white text-sky-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {rId.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto mt-3">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="text-slate-500 border-b border-slate-200">
                    <th className="py-2 pr-2 font-medium">Kode</th>
                    <th className="py-2 px-2 font-medium">Network</th>
                    <th className="py-2 px-2 font-medium">Next-Hop</th>
                    <th className="py-2 px-2 font-medium">If</th>
                    <th className="py-2 pl-2 font-medium text-right">AD / Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  {routingTables[displayRouter].map((route, idx) => (
                    <tr key={`${route.destination}-${idx}`} className="text-slate-800">
                      <td className="py-2 pr-2 font-semibold text-sky-700">{route.typeCode}</td>
                      <td className="py-2 px-2">
                        {route.destination}/{route.prefix}
                      </td>
                      <td className="py-2 px-2 text-slate-600">{route.nextHop}</td>
                      <td className="py-2 px-2 text-slate-600">{route.outInterface}</td>
                      <td className="py-2 pl-2 text-right text-slate-600">
                        {route.ad}/{route.metric}
                      </td>
                    </tr>
                  ))}
                  {routingTables[displayRouter].length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-500 font-sans">
                        Tidak ada rute aktif (semua jalur transit terputus).
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-auto pt-3 border-t border-slate-100 text-xs text-slate-500">
              Kode: <span className="font-mono font-semibold text-slate-700">C</span> Connected ·{' '}
              <span className="font-mono font-semibold text-slate-700">S</span> Static ·{' '}
              <span className="font-mono font-semibold text-slate-700">O</span> OSPF
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

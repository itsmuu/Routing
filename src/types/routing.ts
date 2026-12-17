export type SkillLevel = 'Dasar' | 'Menengah' | 'Lanjut' | 'Mahir';

export type AppSection = 'kurikulum' | 'simulator' | 'lab-cli' | 'evaluasi';

export interface ConceptComparisonRow {
  aspek: string;
  kolomA: string;
  kolomB: string;
}

export interface CommandPair {
  label: string;
  cisco: string;
  mikrotik: string;
  penjelasan: string;
}

export interface LessonBlock {
  id: string;
  judul: string;
  ringkasan: string;
  poinKunci: string[];
  analogi?: {
    judul: string;
    cerita: string;
  };
  catatanGuru?: string;
  perbandingan?: {
    judulKolomA: string;
    judulKolomB: string;
    baris: ConceptComparisonRow[];
  };
  perintah?: CommandPair[];
}

export interface QuizQuestion {
  id: string;
  pertemuanId: number;
  tingkat: SkillLevel;
  pertanyaan: string;
  pilihan: string[];
  jawabanBenar: number;
  pembahasan: string;
}

export type SimulatorScenarioId =
  | 'direct-gateway'
  | 'static-multihop'
  | 'floating-failover'
  | 'dynamic-ospf';

export interface Pertemuan {
  id: number;
  kode: string;
  judul: string;
  subjudul: string;
  tingkat: SkillLevel;
  durasiMenit: number;
  tujuanPembelajaran: string[];
  prasyarat: string;
  materi: LessonBlock[];
  simulatorSkenarioId: SimulatorScenarioId;
  labMissionId?: string;
  alatPraktikUtama?: 'subnet-designer' | 'none';
  kuisIds: string[];
}

export interface SimNode {
  id: string;
  label: string;
  type: 'pc' | 'router' | 'cloud';
  x: number;
  y: number;
  ipLabel: string;
  subnet?: string;
}

export interface SimLink {
  id: string;
  from: string;
  to: string;
  fromIf: string;
  toIf: string;
  network: string;
  cost: number;
  isBackup?: boolean;
}

export interface RouteEntry {
  destination: string;
  prefix: number;
  typeCode: 'C' | 'S' | 'S*' | 'R' | 'O';
  typeName: string;
  nextHop: string;
  outInterface: string;
  ad: number;
  metric: number;
  viaLinkId?: string;
}

export interface PacketStep {
  hopNumber: number;
  nodeId: string;
  nodeName: string;
  actionTitle: string;
  detail: string;
  srcIp: string;
  dstIp: string;
  srcMac: string;
  dstMac: string;
  ttl: number;
  matchedRoute?: RouteEntry;
  status: 'nominal' | 'warning' | 'error' | 'success';
}

export interface CliMission {
  id: string;
  pertemuanId: number;
  judul: string;
  tingkat: SkillLevel;
  deskripsiTugas: string;
  topologiRingkas: string[];
  targetNetwork: string;
  targetGateway: string;
  ciscoExpectedPattern: RegExp;
  ciscoHintCommand: string;
  mikrotikExpectedPattern: RegExp;
  mikrotikHintCommand: string;
  initialRoutes: RouteEntry[];
  successRoute: RouteEntry;
  penjelasanVerifikasi: string;
}

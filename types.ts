export interface MaintenancePlan {
  immediate: string[];
  shortTerm: string[];
  longTerm: string[];
}

export interface AnalysisResult {
  diagnosis: string;
  diagnosisDetail: string;
  severity: number; // 1-5
  estimatedLife: string;
  repairs: string[];
  maintenancePlan: MaintenancePlan;
  healthIndex: number; // 0-100
  technicalStats: {
    crackDepth?: string;
    corrosionLevel?: string;
    concreteStrengthEst?: string;
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export enum AppView {
  HOME = 'HOME',
  ANALYZE = 'ANALYZE',
  RESULTS = 'RESULTS',
  DASHBOARD = 'DASHBOARD',
  CHAT = 'CHAT'
}
export interface UserSession {
  freeTrialsLeft: number;
  isPremium: boolean;
  userId: string;
}

export interface ReportageScript {
  title: string;
  scriptText: string;
  voiceoverGuide: string;
  scenes: {
    timestamp: string;
    description: string;
    audioCue: string;
  }[];
}

export interface ContentCensorshipResult {
  originalText: string;
  censoredText: string;
  flaggedPhrases: {
    phrase: string;
    reason: string;
    severity: 'high' | 'medium' | 'low';
  }[];
  videoCutInstructions: {
    timeStart: string;
    timeEnd: string;
    action: string;
  }[];
}

export interface AdminSettings {
  premiumPriceDZD: number;
  ccpNumber: string;
  ccpKey: string;
  ownerName: string;
  rateLimitPerMin: number;
  firewallActive: boolean;
}

export interface SecurityLog {
  id: string;
  timestamp: string;
  type: 'SQL_INJECTION_PREVENTED' | 'XSS_ATTACK_BLOCKED' | 'RATE_LIMIT_EXCEEDED' | 'AUTHORIZED_ACCESS';
  ipAddress: string;
  severity: 'low' | 'medium' | 'high';
  details: string;
}

export interface EnhancementConfig {
  resolutionScale: '1K' | '2K' | '4K';
  denoiseLevel: number;
  colorCorrection: boolean;
  sharpness: number;
}

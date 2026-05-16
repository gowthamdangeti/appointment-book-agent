export interface AppConfig {
  pageTitle: string;
  pageDescription: string;
  companyName: string;
  supportsChatInput: boolean;
  supportsVideoInput: boolean;
  supportsScreenShare: boolean;
  isPreConnectBufferEnabled: boolean;
  logo: string;
  startButtonText: string;
  accent?: string;
  logoDark?: string;
  accentDark?: string;
  sandboxId?: string;
  agentName?: string;
}

export const APP_CONFIG_DEFAULTS: AppConfig = {
  companyName: 'AI Receptionist',
  pageTitle: 'AI Receptionist',
  pageDescription: 'Book your appointment with our AI receptionist',
  supportsChatInput: false,
  supportsVideoInput: false,
  supportsScreenShare: false,
  isPreConnectBufferEnabled: false,
  logo: '/lk-logo.svg',
  accent: '#3B82F6',
  logoDark: '/lk-logo-dark.svg',
  accentDark: '#60A5FA',
  startButtonText: 'Start Call',
  sandboxId: undefined,
  agentName: 'appointment-agent',
};


export interface ValidationResult {
  isValid: boolean;
  message: string;
}

export enum AppState {
  PROMPTING = 'PROMPTING',
  REDIRECTING = 'REDIRECTING'
}

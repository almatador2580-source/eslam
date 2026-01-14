
export interface HealthCertificate {
  certificateNumber: string;
  fullName: string;
  nationalId: string;
  issueDate: string;
  expiryDate: string;
  status: 'active' | 'expired';
}

export interface SearchResult {
  found: boolean;
  certificate?: HealthCertificate;
  error?: string;
}

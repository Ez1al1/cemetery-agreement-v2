export type BurialType = 'single' | 'double' | 'none';
export type BurialDay = 'weekday' | 'saturday' | 'sunday_holiday' | 'none';

export interface SelectedServices {
  plot: boolean;
  burialType: BurialType;
  burialDay: BurialDay;
  headstone: boolean;
}

export interface PriceLineItem {
  label: string;
  amount: number;
  note?: string;
}

export interface PricingBreakdown {
  items: PriceLineItem[];
  subtotal: number;
}

export interface AgreementFormData {
  fullName: string;
  email: string;
  phone: string;
}

export interface RequiredAcknowledgments {
  overtimeCharges: boolean;
  noAddOns: boolean;
  headstoneRules: boolean;
}

export interface AgreementSubmission {
  id?: string;
  referenceId?: string;
  agreementVersion: string;
  serverTimestamp: string;
  ipAddress?: string | null;
  formData: AgreementFormData;
  services: SelectedServices;
  pricing: PricingBreakdown;
  signatureData: string;
  agreedToTerms: boolean;
  acknowledgments: RequiredAcknowledgments;
}

export interface SubmitResponse {
  success: boolean;
  referenceId?: string;
  message: string;
}

export interface FormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  services?: string;
  agreed?: string;
  signature?: string;
  acknowledgments?: string;
}

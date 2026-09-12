export interface CountryBankConfig {
  country: string;
  countryCode: string;
  currency: string;
  requiresSwift: boolean;
  requiresBranchCode: boolean;
  requiresBankCode: boolean;
  provider: string;
}

export const BANK_CONFIGS: Record<string, CountryBankConfig> = {
  NG: { country: 'Nigeria', countryCode: 'NG', currency: 'NGN', requiresSwift: false, requiresBranchCode: false, requiresBankCode: true, provider: 'flutterwave' },
  KE: { country: 'Kenya', countryCode: 'KE', currency: 'KES', requiresSwift: false, requiresBranchCode: false, requiresBankCode: true, provider: 'flutterwave' },
  GH: { country: 'Ghana', countryCode: 'GH', currency: 'GHS', requiresSwift: false, requiresBranchCode: false, requiresBankCode: true, provider: 'flutterwave' },
  ZA: { country: 'South Africa', countryCode: 'ZA', currency: 'ZAR', requiresSwift: false, requiresBranchCode: true, requiresBankCode: true, provider: 'flutterwave' },
  // Add more countries as TaapHire expands
};
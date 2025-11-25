/**
 * Currency utilities for formatting and managing currency throughout the application
 */

// Comprehensive list of global currencies
export const SUPPORTED_CURRENCIES = [
  // Middle East & GCC
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ', country: 'United Arab Emirates', countryCode: 'AE' },
  { code: 'SAR', name: 'Saudi Riyal', symbol: 'ر.س', country: 'Saudi Arabia', countryCode: 'SA' },
  { code: 'KWD', name: 'Kuwaiti Dinar', symbol: 'د.ك', country: 'Kuwait', countryCode: 'KW' },
  { code: 'BHD', name: 'Bahraini Dinar', symbol: '.د.ب', country: 'Bahrain', countryCode: 'BH' },
  { code: 'OMR', name: 'Omani Rial', symbol: 'ر.ع.', country: 'Oman', countryCode: 'OM' },
  { code: 'QAR', name: 'Qatari Riyal', symbol: 'ر.ق', country: 'Qatar', countryCode: 'QA' },
  { code: 'JOD', name: 'Jordanian Dinar', symbol: 'د.ا', country: 'Jordan', countryCode: 'JO' },
  { code: 'LBP', name: 'Lebanese Pound', symbol: 'ل.ل', country: 'Lebanon', countryCode: 'LB' },
  { code: 'ILS', name: 'Israeli Shekel', symbol: '₪', country: 'Israel', countryCode: 'IL' },
  { code: 'EGP', name: 'Egyptian Pound', symbol: '£', country: 'Egypt', countryCode: 'EG' },
  { code: 'TRY', name: 'Turkish Lira', symbol: '₺', country: 'Turkey', countryCode: 'TR' },
  { code: 'IRR', name: 'Iranian Rial', symbol: '﷼', country: 'Iran', countryCode: 'IR' },
  
  // Americas
  { code: 'USD', name: 'US Dollar', symbol: '$', country: 'United States', countryCode: 'US' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', country: 'Canada', countryCode: 'CA' },
  { code: 'MXN', name: 'Mexican Peso', symbol: '$', country: 'Mexico', countryCode: 'MX' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', country: 'Brazil', countryCode: 'BR' },
  { code: 'ARS', name: 'Argentine Peso', symbol: '$', country: 'Argentina', countryCode: 'AR' },
  { code: 'CLP', name: 'Chilean Peso', symbol: '$', country: 'Chile', countryCode: 'CL' },
  { code: 'COP', name: 'Colombian Peso', symbol: '$', country: 'Colombia', countryCode: 'CO' },
  { code: 'PEN', name: 'Peruvian Sol', symbol: 'S/', country: 'Peru', countryCode: 'PE' },
  
  // Europe
  { code: 'EUR', name: 'Euro', symbol: '€', country: 'European Union', countryCode: 'EU' },
  { code: 'GBP', name: 'British Pound', symbol: '£', country: 'United Kingdom', countryCode: 'GB' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', country: 'Switzerland', countryCode: 'CH' },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr', country: 'Sweden', countryCode: 'SE' },
  { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr', country: 'Norway', countryCode: 'NO' },
  { code: 'DKK', name: 'Danish Krone', symbol: 'kr', country: 'Denmark', countryCode: 'DK' },
  { code: 'PLN', name: 'Polish Zloty', symbol: 'zł', country: 'Poland', countryCode: 'PL' },
  { code: 'CZK', name: 'Czech Koruna', symbol: 'Kč', country: 'Czech Republic', countryCode: 'CZ' },
  { code: 'HUF', name: 'Hungarian Forint', symbol: 'Ft', country: 'Hungary', countryCode: 'HU' },
  { code: 'RON', name: 'Romanian Leu', symbol: 'lei', country: 'Romania', countryCode: 'RO' },
  { code: 'RUB', name: 'Russian Ruble', symbol: '₽', country: 'Russia', countryCode: 'RU' },
  { code: 'UAH', name: 'Ukrainian Hryvnia', symbol: '₴', country: 'Ukraine', countryCode: 'UA' },
  
  // Asia Pacific
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', country: 'India', countryCode: 'IN' },
  { code: 'NPR', name: 'Nepalese Rupee', symbol: '₨', country: 'Nepal', countryCode: 'NP' },
  { code: 'PKR', name: 'Pakistani Rupee', symbol: '₨', country: 'Pakistan', countryCode: 'PK' },
  { code: 'BDT', name: 'Bangladeshi Taka', symbol: '৳', country: 'Bangladesh', countryCode: 'BD' },
  { code: 'LKR', name: 'Sri Lankan Rupee', symbol: '₨', country: 'Sri Lanka', countryCode: 'LK' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', country: 'China', countryCode: 'CN' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', country: 'Japan', countryCode: 'JP' },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩', country: 'South Korea', countryCode: 'KR' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', country: 'Singapore', countryCode: 'SG' },
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM', country: 'Malaysia', countryCode: 'MY' },
  { code: 'THB', name: 'Thai Baht', symbol: '฿', country: 'Thailand', countryCode: 'TH' },
  { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp', country: 'Indonesia', countryCode: 'ID' },
  { code: 'PHP', name: 'Philippine Peso', symbol: '₱', country: 'Philippines', countryCode: 'PH' },
  { code: 'VND', name: 'Vietnamese Dong', symbol: '₫', country: 'Vietnam', countryCode: 'VN' },
  { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$', country: 'Hong Kong', countryCode: 'HK' },
  { code: 'TWD', name: 'Taiwan Dollar', symbol: 'NT$', country: 'Taiwan', countryCode: 'TW' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', country: 'Australia', countryCode: 'AU' },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$', country: 'New Zealand', countryCode: 'NZ' },
  
  // Africa
  { code: 'ZAR', name: 'South African Rand', symbol: 'R', country: 'South Africa', countryCode: 'ZA' },
  { code: 'NGN', name: 'Nigerian Naira', symbol: '₦', country: 'Nigeria', countryCode: 'NG' },
  { code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh', country: 'Kenya', countryCode: 'KE' },
  { code: 'GHS', name: 'Ghanaian Cedi', symbol: '₵', country: 'Ghana', countryCode: 'GH' },
  { code: 'ETB', name: 'Ethiopian Birr', symbol: 'Br', country: 'Ethiopia', countryCode: 'ET' },
  { code: 'MAD', name: 'Moroccan Dirham', symbol: 'د.م.', country: 'Morocco', countryCode: 'MA' },
  { code: 'TND', name: 'Tunisian Dinar', symbol: 'د.ت', country: 'Tunisia', countryCode: 'TN' },
  { code: 'DZD', name: 'Algerian Dinar', symbol: 'د.ج', country: 'Algeria', countryCode: 'DZ' },
  
  // Other
  { code: 'XOF', name: 'West African CFA Franc', symbol: 'CFA', country: 'West Africa', countryCode: 'XOF' },
  { code: 'XAF', name: 'Central African CFA Franc', symbol: 'FCFA', country: 'Central Africa', countryCode: 'XAF' },
] as const;

// Country to Currency mapping
export const COUNTRY_CURRENCY_MAP: Record<string, string> = {
  'AE': 'AED',
  'US': 'USD',
  'EU': 'EUR',
  'GB': 'GBP',
  'IN': 'INR',
  'SA': 'SAR',
  'KW': 'KWD',
  'BH': 'BHD',
  'OM': 'OMR',
  'QA': 'QAR',
};

// Get currency by country code
export function getCurrencyByCountry(countryCode: string): CurrencyCode {
  return (COUNTRY_CURRENCY_MAP[countryCode] || DEFAULT_CURRENCY) as CurrencyCode;
}

export type CurrencyCode = typeof SUPPORTED_CURRENCIES[number]['code'] | string; // Allow any string for custom currencies

export const DEFAULT_CURRENCY: CurrencyCode = 'AED';

/**
 * Get currency info by code
 */
export function getCurrencyInfo(code: string) {
  return SUPPORTED_CURRENCIES.find((c) => c.code === code) || SUPPORTED_CURRENCIES[0];
}

/**
 * Format amount with currency
 */
export function formatCurrency(amount: number, currency: string = DEFAULT_CURRENCY): string {
  try {
    // Get locale based on currency
    const localeMap: Record<string, string> = {
      AED: 'ar-AE',
      USD: 'en-US',
      EUR: 'en-EU',
      GBP: 'en-GB',
      INR: 'en-IN',
      SAR: 'ar-SA',
      KWD: 'ar-KW',
      BHD: 'ar-BH',
      OMR: 'ar-OM',
      QAR: 'ar-QA',
    };

    const locale = localeMap[currency] || 'en-US';

    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch (error) {
    // Fallback formatting
    const currencyInfo = getCurrencyInfo(currency);
    return `${currencyInfo.symbol}${amount.toFixed(2)}`;
  }
}

/**
 * Get currency symbol
 */
export function getCurrencySymbol(currency: string = DEFAULT_CURRENCY): string {
  const currencyInfo = getCurrencyInfo(currency);
  return currencyInfo.symbol;
}


export const mobileNumberError = 'Enter a valid Pakistani mobile number, such as 0300 1234567 or +92 300 1234567.';

export function isValidPakistaniMobile(value: string): boolean {
  const normalized = value.replace(/[\s()-]/g, '');
  return /^(?:03\d{9}|\+923\d{9}|00923\d{9}|923\d{9})$/.test(normalized);
}
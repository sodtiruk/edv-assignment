export type Lang = 'th' | 'en'

const dictionaries: Record<Lang, Record<string, string>> = {
  en: {
    VALIDATION_ERROR: 'Invalid request data',
    INTERNAL_ERROR: 'Something went wrong',
    NOT_FOUND: 'Route not found',
    ACCOUNT_NAME_TAKEN: 'Account name already in use',
    ACCOUNT_NOT_FOUND: 'Account not found',
    ACCOUNT_IN_USE: 'Account is used by transactions',
    CATEGORY_NAME_TAKEN: 'Category name already in use for this type',
    CATEGORY_NOT_FOUND: 'Category not found',
    CATEGORY_IN_USE: 'Category is used by transactions',
    TRANSACTION_NOT_FOUND: 'Transaction not found',
    EMAIL_TAKEN: 'Email already in use',
    INVALID_CREDENTIALS: 'Invalid email or password',
    ATTACHMENT_NOT_FOUND: 'Attachment not found',
    ATTACHMENT_INVALID_TYPE: 'Only JPEG and PNG images are allowed',
    ATTACHMENT_TOO_LARGE: 'File size exceeds the allowed limit',
    ATTACHMENT_EMPTY: 'No file uploaded',
    CENSOR_WORD_NOT_FOUND: 'Censor word not found',
    CENSOR_WORD_EXISTS: 'Censor word already exists',
    FST_JWT_NO_AUTHORIZATION_IN_HEADER: 'No Authorization header',
    FST_JWT_AUTHORIZATION_TOKEN_EXPIRED: 'Token expired',
    FST_JWT_AUTHORIZATION_TOKEN_INVALID: 'Invalid token',
    FST_REQ_FILE_TOO_LARGE: 'File size exceeds the allowed limit',
  },
  th: {
    VALIDATION_ERROR: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
    INTERNAL_ERROR: 'เกิดข้อผิดพลาดภายในระบบ',
    NOT_FOUND: 'ไม่พบเส้นทางที่ร้องขอ',
    ACCOUNT_NAME_TAKEN: 'ชื่อบัญชีนี้ถูกใช้งานแล้ว',
    ACCOUNT_NOT_FOUND: 'ไม่พบบัญชี',
    ACCOUNT_IN_USE: 'บัญชีนี้ถูกใช้งานโดยรายการธุรกรรม',
    CATEGORY_NAME_TAKEN: 'ชื่อประเภทนี้ถูกใช้งานแล้วสำหรับประเภทนี้',
    CATEGORY_NOT_FOUND: 'ไม่พบประเภท',
    CATEGORY_IN_USE: 'ประเภทนี้ถูกใช้งานโดยรายการธุรกรรม',
    TRANSACTION_NOT_FOUND: 'ไม่พบรายการธุรกรรม',
    EMAIL_TAKEN: 'อีเมลนี้ถูกใช้งานแล้ว',
    INVALID_CREDENTIALS: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
    ATTACHMENT_NOT_FOUND: 'ไม่พบไฟล์แนบ',
    ATTACHMENT_INVALID_TYPE: 'อนุญาตเฉพาะไฟล์รูป JPEG และ PNG',
    ATTACHMENT_TOO_LARGE: 'ขนาดไฟล์เกินกำหนด',
    ATTACHMENT_EMPTY: 'ไม่พบไฟล์ที่อัปโหลด',
    CENSOR_WORD_NOT_FOUND: 'ไม่พบคำหยาบ',
    CENSOR_WORD_EXISTS: 'คำหยาบนี้มีอยู่แล้ว',
    FST_JWT_NO_AUTHORIZATION_IN_HEADER: 'ไม่พบส่วนหัว Authorization',
    FST_JWT_AUTHORIZATION_TOKEN_EXPIRED: 'โทเคนหมดอายุ',
    FST_JWT_AUTHORIZATION_TOKEN_INVALID: 'โทเคนไม่ถูกต้อง',
    FST_REQ_FILE_TOO_LARGE: 'ขนาดไฟล์เกินกำหนด',
  }
}

export function detectLang(headers: Record<string, unknown>): Lang {
  const candidates = [
    headers['x-language'],
    headers['x-lang'],
    headers['lang'],
    headers['accept-language']
  ]
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim() !== '') {
      const primary = c.split(',')[0].trim().toLowerCase().split(/[-;]/)[0]
      if (primary === 'th' || primary === 'thai') return 'th'
      if (primary === 'en' || primary === 'english') return 'en'
      // if header contains th/en anywhere
      if (c.toLowerCase().includes('th')) return 'th'
      if (c.toLowerCase().includes('en')) return 'en'
    }
  }
  return 'en'
}

export function t(lang: Lang, code: string, fallback?: string): string {
  return dictionaries[lang][code] ?? dictionaries.en[code] ?? fallback ?? code
}
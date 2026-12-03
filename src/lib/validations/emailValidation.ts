/**
 * Email validation utility.
 * Restricts Gmail domains ('gmail.com', 'googlemail.com')
 * while accepting other email domains.
 */

export const FREE_EMAIL_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com'
])

export const DISPOSABLE_EMAIL_DOMAINS = new Set<string>([])
export const DUMMY_DOMAINS = new Set<string>([])

/**
 * Checks if a domain is a restricted Gmail domain.
 */
export function isDisallowedDomain(domain: string): boolean {
  if (!domain) return false
  const cleanDomain = domain.toLowerCase().trim()

  return (
    cleanDomain === 'gmail.com' ||
    cleanDomain.startsWith('gmail.') ||
    cleanDomain === 'googlemail.com'
  )
}

/**
 * Detects keyboard mashing, repeated characters, and gibberish strings.
 * Works on single words (names) or multi-word messages.
 */
export function isGibberish(input: string): boolean {
  if (!input) return false
  const trimmed = input.trim().toLowerCase()
  if (trimmed.length < 3) return false

  const KEYBOARD_WALKS = [
    // Top row
    'qwerty', 'qwert', 'qwer', 'wert', 'erty', 'rtyu', 'tyui', 'yuio', 'uiop', 'qwrty',
    // Middle row
    'asdfgh', 'asdfg', 'asdf', 'sdfg', 'dfgh', 'fghj', 'ghjk', 'hjkl',
    // Bottom row
    'zxcvbn', 'zxcvb', 'zxcv', 'xcvb', 'cvbn', 'vbnm',
    // Reverse walks
    'poiuy', 'oiuy', 'iuyt', 'uytr', 'ytre', 'trew', 'rewq',
    'lkjh', 'kjhg', 'jhgf', 'hgfd', 'gfds', 'fdsa',
    'mnbv', 'nbvc', 'bvcx', 'vcxz',
    // Number rows
    '1234', '2345', '3456', '4567', '5678', '6789',
    '9876', '8765', '7654', '6543', '5432', '4321',
  ]

  // Split into words if text contains spaces
  const words = trimmed.split(/\s+/).filter(w => w.length > 0)

  // Multi-word text (e.g. message, full name)
  if (words.length > 1) {
    let gibberishWords = 0
    for (const word of words) {
      const cleanWord = word.replace(/[^a-z0-9]/g, '')
      if (cleanWord.length >= 4) {
        if (KEYBOARD_WALKS.some(w => cleanWord.includes(w))) return true
        if (/([a-zA-Z0-9])\1{2,}/.test(cleanWord)) return true
        if (cleanWord.length >= 5 && !/[aeiouy]/.test(cleanWord)) gibberishWords++
        else if (/[bcdfghjklmnpqrstvwxz]{5,}/i.test(cleanWord)) gibberishWords++
      }
    }
    if (words.length >= 2 && gibberishWords >= Math.ceil(words.length / 2)) {
      return true
    }
    return false
  }

  // Single word / token (first name, last name)
  const clean = trimmed.replace(/[^a-z0-9]/g, '')
  if (clean.length < 3) return false

  // 1. Keyboard walks / row mashing
  for (const walk of KEYBOARD_WALKS) {
    if (clean.includes(walk)) return true
  }

  // 2. 3 or more identical consecutive characters (e.g. "aaa", "111", "xxx")
  if (/([a-zA-Z0-9])\1{2,}/.test(clean)) return true

  // 3. Repeated short patterns (e.g. "asdasd", "ababab", "qweqwe")
  if (/^(.{2,4})\1{2,}$/.test(clean)) return true

  // 4. No vowels in words of length 5 or more (vowels include a, e, i, o, u, y)
  if (clean.length >= 5 && !/[aeiouy]/.test(clean)) return true

  // 5. 5 or more consecutive consonants (excluding vowels and 'y')
  if (/[bcdfghjklmnpqrstvwxz]{5,}/i.test(clean)) return true

  return false
}

export const COMPANY_EMAIL_ERROR_MSG = 'Please use a work or other email address.'

/**
 * Returns an error message ONLY if the email is from Gmail/Googlemail.
 * All other email addresses are accepted.
 * Returns null if valid.
 */
export function getCompanyEmailError(email: string): string | null {
  const trimmed = email.trim()
  if (!trimmed) {
    return 'Work email is required'
  }

  // Strict valid email structure with 2+ char TLD
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
  if (!emailRegex.test(trimmed)) {
    return 'Please enter a valid email address'
  }

  const parts = trimmed.split('@')
  if (parts.length !== 2) {
    return 'Please enter a valid email address'
  }

  const domain = parts[1].toLowerCase().trim()

  // Only restrict gmail.com / googlemail.com
  if (isDisallowedDomain(domain)) {
    return COMPANY_EMAIL_ERROR_MSG
  }

  return null
}

/**
 * Kept for backwards-compatibility with any tools.
 */
export async function verifyCompanyEmailWithTool(email: string): Promise<string | null> {
  return getCompanyEmailError(email)
}

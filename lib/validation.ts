export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export const ALLOWED_CV_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
]

export const MAX_CV_SIZE_BYTES = 2 * 1024 * 1024

export function isValidCvFile(file: { type: string; size: number }): boolean {
  return ALLOWED_CV_TYPES.includes(file.type) && file.size <= MAX_CV_SIZE_BYTES
}

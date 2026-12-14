export const policyLabels = {
  en: { "terms-of-service": "Terms of Service", "cancellation-refund-policy": "Cancellation & Refund Policy", "privacy-policy": "Privacy Policy", "accommodation-payment-information": "Accommodation & Payment Information" },
  ru: { "terms-of-service": "Условия обслуживания", "cancellation-refund-policy": "Отмена и возврат", "privacy-policy": "Политика конфиденциальности", "accommodation-payment-information": "Проживание и оплата" },
  ka: { "terms-of-service": "მომსახურების პირობები", "cancellation-refund-policy": "გაუქმება და თანხის დაბრუნება", "privacy-policy": "კონფიდენციალურობის პოლიტიკა", "accommodation-payment-information": "განთავსება და გადახდა" },
} as const

export type PolicySlug = keyof typeof policyLabels.en
export type PolicyLanguage = keyof typeof policyLabels
export const policySlugs = Object.keys(policyLabels.en) as PolicySlug[]
export const policyLanguages: PolicyLanguage[] = ["en", "ru", "ka"]

export const policyEffectiveDate = "2026-12-14"
export const policyEffectiveDateLabels = {
  en: "Effective date: 14 December 2026",
  ru: "Дата вступления в силу: 14 декабря 2026 года",
  ka: "ძალაში შესვლის თარიღი: 2026 წლის 14 დეკემბერი",
} as const

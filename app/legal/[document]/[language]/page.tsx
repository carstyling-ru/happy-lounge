import type { Metadata } from "next"
import { notFound } from "next/navigation"
import policies from "@/lib/hotel-policies.json"
import { policyLanguages, policySlugs, policyEffectiveDate, policyEffectiveDateLabels, type PolicySlug, type PolicyLanguage } from "@/lib/hotel-policies"
import { PolicyNavigation } from "@/components/policy-navigation"
import styles from "@/components/policy-page.module.css"

type Props = { params: Promise<{ document: string; language: string }> }
export const dynamicParams = false
export function generateStaticParams() {
  return policySlugs.flatMap((document) => policyLanguages.map((language) => ({ document, language })))
}
async function getPolicy(params: Props["params"]) {
  const { document, language } = await params
  if (!policySlugs.includes(document as PolicySlug) || !policyLanguages.includes(language as PolicyLanguage)) notFound()
  return { slug: document as PolicySlug, language: language as PolicyLanguage, policy: policies[document as PolicySlug][language as PolicyLanguage] }
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { policy } = await getPolicy(params)
  return { title: `${policy.title} | Happy Lounge Capsule Hotel` }
}
export default async function PolicyPage({ params }: Props) {
  const { slug, language, policy } = await getPolicy(params)
  return (
    <main className={styles.page} lang={language}>
      <div className={styles.content}>
        <div className={styles.brand}><strong>HAPPY</strong><span> LOUNGE</span></div>
        <PolicyNavigation slug={slug} language={language} />
        <article className={styles.article}>
          <h1>{policy.title}</h1>
          {slug !== "accommodation-payment-information" && <p className={styles.effectiveDate}><time dateTime={policyEffectiveDate}>{policyEffectiveDateLabels[language]}</time></p>}
          <div className={styles.company}>Hotel Capsula LLC | ID 404774749</div>
          {policy.paragraphs.map((text, index) => {
            const numbered = text.match(/^(\d+\.\s+[^.]+\.)\s+(.+)$/)
            if (numbered) return <section key={index}><h2>{numbered[1]}</h2><p>{numbered[2]}</p></section>
            return text.length < 80 && !text.includes(".") ? <h2 key={index}>{text}</h2> : <p key={index}>{text}</p>
          })}
        </article>
        <footer className={styles.footer}>
          <a href="tel:+995591119363">+995 591 11 93 63</a>
          <a href="mailto:tbilisicapsulehotel@gmail.com">tbilisicapsulehotel@gmail.com</a>
        </footer>
      </div>
    </main>
  )
}

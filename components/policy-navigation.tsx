"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowLeft } from "lucide-react"
import { policyLanguages, type PolicyLanguage, type PolicySlug } from "@/lib/hotel-policies"
import styles from "./policy-page.module.css"

export function PolicyNavigation({ slug, language }: { slug: PolicySlug; language: PolicyLanguage }) {
  const [city, setCity] = useState("tbilisi")
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("city") === "batumi") setCity("batumi")
  }, [])
  const back = { en: "Back to hotel", ru: "Вернуться к отелю", ka: "სასტუმროში დაბრუნება" }
  const labels = { en: "ENGLISH", ru: "РУССКИЙ", ka: "ქართული" }
  return (
    <nav className={styles.navigation} aria-label={back[language]}>
      <Link href={`/?city=${city}&lang=${language}`} className={styles.back}><ArrowLeft size={18} aria-hidden="true" />{back[language]}</Link>
      <div className={styles.languages}>
        {policyLanguages.map((lang) => <Link key={lang} href={`/legal/${slug}/${lang}/?city=${city}`} hrefLang={lang} lang={lang} aria-current={lang === language ? "page" : undefined}>{labels[lang]}</Link>)}
      </div>
    </nav>
  )
}

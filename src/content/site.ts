import type { Locale } from "../i18n/locales"

export const siteUrl = "https://kroeppl.ch"
export const siteHost = new URL(siteUrl).hostname

type Localized = Record<Locale, string>

export const person = {
  name: "Christoph Kröppl",
  firstName: "Christoph",
  lastName: "Kröppl",
  jobTitle: {
    de: "IT-Projektmanager und Team Lead",
    en: "IT project manager and team lead",
  } satisfies Localized,
  addressLocality: {
    de: "Wien",
    en: "Vienna",
  } satisfies Localized,
}

export const og = {
  subtitle: {
    de: "IT-Projektmanager & Odoo ERP · Wien",
    en: "IT project manager & Odoo ERP · Vienna",
  } satisfies Localized,
}

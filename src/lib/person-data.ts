import type { Locale } from "../i18n/locales"
import { cvFor, descriptionFor, rolesFor, skillsFor } from "./content"

export async function personData(lang: Locale) {
  const [skills, cv, roles, description] = await Promise.all([
    skillsFor(lang),
    cvFor(lang),
    rolesFor(lang),
    descriptionFor(lang, "home"),
  ])

  return {
    knowsAbout: skills.map((group) => group.data.label),
    knowsLanguage: cv.data.languages.map((language) => language.code as string),
    description,
    employers: [...new Set(roles.map((role) => role.data.org))],
  }
}

export type PersonData = Awaited<ReturnType<typeof personData>>

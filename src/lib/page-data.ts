import type { Locale } from "../i18n/locales"
import { contactFor, cvFor, homeFor, pickById, projectsFor, rolesFor, skillsFor } from "./content"

export async function cvPageData(lang: Locale) {
  const [entry, roles, skills] = await Promise.all([cvFor(lang), rolesFor(lang), skillsFor(lang)])

  return {
    entry,
    roles: pickById(roles, entry.data.roles, "cv.roles"),
    skills: pickById(skills, entry.data.skills, "cv.skills"),
  }
}

export async function homePageData(lang: Locale) {
  const [entry, projects, roles, skills, contact] = await Promise.all([
    homeFor(lang),
    projectsFor(lang),
    rolesFor(lang),
    skillsFor(lang),
    contactFor(lang),
  ])
  const latest = roles[0]
  if (!latest) throw new Error("No roles to render")

  return { entry, home: entry.data, projects, skills, contact: contact.data, latest }
}

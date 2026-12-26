import { site } from "@/content/site";

/** Section ids of the projects, in the order of site.projects. */
export const PROJECT_IDS = ["payments", "insurance", "conversions", "reporting"];

export interface Chapter {
  id: string;
  name: string;
}

const named = (id: keyof typeof site.chapters): Chapter => ({ id, name: site.chapters[id] });

/** Every chapter, in page order. */
export const ALL_CHAPTERS: Chapter[] = [
  { id: "intro", name: site.labels.menuStart },
  named("about"),
  named("value"),
  ...PROJECT_IDS.map((id, i) => ({ id, name: site.projects[i].name })),
  named("process"),
  named("build"),
  named("toolbox"),
  named("contact"),
];

/** The chapters that are not a single project. */
export const MAIN_CHAPTERS = ALL_CHAPTERS.filter(({ id }) => id in site.chapters);

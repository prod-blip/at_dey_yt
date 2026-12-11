export const siteTitle = "Atul Pandey";
export const siteDescription =
  "Practical workbooks, checklists, and tools to put ideas from my videos to work.";

export type Resource = {
  title: string;
  slug: string;
  description: string;
  type: "Interactive workbook" | "Checklist" | "Calculator" | "Template" | "Download";
  youtubeUrl?: string;
  downloads?: readonly { label: string; href: string }[];
};

export const featuredResource: Resource = {
  title: "Which idea is worth my next 12 weeks?",
  slug: "12-week-workbook",
  description:
    "Compare up to three ideas, test one this week, and build a 12-week plan.",
  type: "Interactive workbook",
  downloads: [{ label: "Blank Word workbook (.docx)", href: "/downloads/12-week-workbook.docx" }],
};

export const resources: readonly Resource[] = [featuredResource];

export function resourcePath(slug: string) {
  return `/resources/${slug}/`;
}

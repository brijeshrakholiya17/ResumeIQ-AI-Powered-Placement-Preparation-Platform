export const COUNTRIES = [
  { id: "india", label: "India", flag: "🇮🇳" },
  { id: "remote", label: "Worldwide Remote", flag: "🌐" },
  { id: "us", label: "United States", flag: "🇺🇸" },
  { id: "uk", label: "United Kingdom", flag: "🇬🇧" },
  { id: "all", label: "All Locations", flag: "🌍" },
];

export const INITIAL_FILTERS = {
  workMode: "all", // "all" | "remote" | "onsite"
  employmentType: [], // ["full-time", "part-time", "contract", "internship"]
  experienceLevel: [], // ["entry", "mid", "senior"]
  minScore: 0, // 0, 75, 85, 90
  source: [], // ["India Tech Careers", "Jobicy", ...]
};

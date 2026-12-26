/**
 * Job-to-skill mapping: the competency model behind a target job.
 *
 * Each career track has an explicit, inspectable list of competencies (what a
 * junior in that role is expected to be able to do), grouped as technical,
 * analytical and communication. The Data Analyst model is the beachhead and
 * the most complete one; the other tracks have smaller starter models.
 *
 * Pasted job descriptions are mapped onto the same model with a deterministic
 * keyword matcher (see extractFromJobDescription). Nothing here calls an AI
 * provider: lib/ai/job-analyzer.ts wraps this as the rule-based fallback.
 *
 * Pure module: no React, no browser APIs, so it can be unit tested.
 */
import type { CareerTrackId } from "@/lib/content"

export type CompetencyGroup = "technical" | "analytical" | "communication"

export interface Competency {
  id: string
  label: string
  group: CompetencyGroup
  /** One line on what it means for a junior in this role. */
  description: string
  /**
   * Lowercase terms that signal this competency in a job description. Matched
   * on word boundaries, so "sql" does not match inside "mysqlx".
   */
  keywords: readonly string[]
}

export const GROUP_LABELS: Record<CompetencyGroup, string> = {
  technical: "Teknis",
  analytical: "Analitis",
  communication: "Komunikasi",
}

export const GROUP_ORDER: readonly CompetencyGroup[] = ["technical", "analytical", "communication"]

// ============================================================
// DATA ANALYST (beachhead): 5 technical + 5 analytical + 3 communication
// ============================================================
const DATA_ANALYST: readonly Competency[] = [
  {
    id: "excel-sheets",
    label: "Excel / Google Sheets",
    group: "technical",
    description: "Mengolah tabel dengan rumus, pivot table, dan lookup.",
    keywords: ["excel", "spreadsheet", "spreadsheets", "google sheets", "gsheet", "vlookup", "xlookup", "pivot", "pivot table", "ms office", "microsoft office"],
  },
  {
    id: "sql",
    label: "SQL",
    group: "technical",
    description: "Mengambil dan menggabungkan data dari database dengan query.",
    keywords: ["sql", "mysql", "postgresql", "postgres", "bigquery", "sql server", "query", "queries", "database", "basis data"],
  },
  {
    id: "data-cleaning",
    label: "Data Cleaning",
    group: "technical",
    description: "Membersihkan data: duplikat, nilai kosong, format yang tidak konsisten.",
    keywords: ["data cleaning", "cleaning data", "data cleansing", "cleansing", "data preparation", "data wrangling", "data quality", "kualitas data", "pembersihan data", "etl", "validasi data", "data validation"],
  },
  {
    id: "data-visualization",
    label: "Data Visualization",
    group: "technical",
    description: "Memilih grafik yang tepat dan tidak menyesatkan.",
    keywords: ["visualization", "visualisation", "visualisasi", "data viz", "chart", "charts", "grafik", "dashboard", "dashboards"],
  },
  {
    id: "bi-tools",
    label: "Power BI / Tableau",
    group: "technical",
    description: "Membangun dashboard di tool BI yang dipakai perusahaan.",
    keywords: ["power bi", "powerbi", "tableau", "looker", "looker studio", "data studio", "metabase", "qlik", "bi tools", "business intelligence"],
  },
  {
    id: "analytical-thinking",
    label: "Analytical Thinking",
    group: "analytical",
    description: "Memecah pertanyaan besar jadi pertanyaan yang bisa dijawab data.",
    keywords: ["analytical", "analytical thinking", "analitis", "berpikir analitis", "critical thinking", "berpikir kritis", "logical thinking", "logika"],
  },
  {
    id: "business-understanding",
    label: "Business Understanding",
    group: "analytical",
    description: "Paham metrik dan proses bisnis yang sedang dianalisis.",
    keywords: ["business acumen", "business understanding", "pemahaman bisnis", "proses bisnis", "business process", "kpi", "kpis", "stakeholder", "stakeholders", "domain knowledge", "commercial"],
  },
  {
    id: "problem-solving",
    label: "Problem Solving",
    group: "analytical",
    description: "Menemukan akar masalah, bukan hanya gejalanya.",
    keywords: ["problem solving", "problem-solving", "pemecahan masalah", "memecahkan masalah", "solve problems", "root cause", "akar masalah", "troubleshoot"],
  },
  {
    id: "data-interpretation",
    label: "Data Interpretation",
    group: "analytical",
    description: "Membaca angka, tren, dan perbandingan dengan benar.",
    keywords: ["data analysis", "analisis data", "analisa data", "analyze data", "analyse data", "interpret", "interpretasi", "menafsirkan", "trend analysis", "analisis tren", "statistical analysis"],
  },
  {
    id: "insight-generation",
    label: "Insight Generation",
    group: "analytical",
    description: "Mengubah temuan data menjadi insight yang berguna.",
    keywords: ["insight", "insights", "actionable", "wawasan", "temuan"],
  },
  {
    id: "data-storytelling",
    label: "Data Storytelling",
    group: "communication",
    description: "Menyusun temuan menjadi cerita yang runtut.",
    keywords: ["storytelling", "data storytelling", "story telling", "narrative", "narasi"],
  },
  {
    id: "insight-presentation",
    label: "Insight Presentation",
    group: "communication",
    description: "Menyajikan hasil analisis ke atasan atau tim non-teknis.",
    keywords: ["presentation", "presentasi", "present findings", "menyajikan", "report", "reports", "reporting", "laporan", "communicate", "communication skills", "komunikasi"],
  },
  {
    id: "business-recommendations",
    label: "Business Recommendations",
    group: "communication",
    description: "Memberi rekomendasi yang spesifik, bisa dijalankan, dan bisa diukur.",
    keywords: ["recommendation", "recommendations", "rekomendasi", "decision making", "decision-making", "pengambilan keputusan", "data-driven decision", "data driven decision", "inform decisions"],
  },
]

// ============================================================
// Starter models for the other tracks (smaller; to be reviewed by practitioners)
// ============================================================
const UI_UX: readonly Competency[] = [
  { id: "figma", label: "Figma", group: "technical", description: "Membuat layout, komponen, dan auto layout di Figma.", keywords: ["figma", "auto layout", "sketch", "adobe xd"] },
  { id: "visual-design", label: "Visual Design", group: "technical", description: "Hierarki visual, warna, dan tipografi.", keywords: ["visual design", "typography", "tipografi", "color", "warna", "layout", "ui design"] },
  { id: "prototyping", label: "Wireframe & Prototype", group: "technical", description: "Membuat wireframe dan prototype yang bisa diuji.", keywords: ["wireframe", "wireframing", "prototype", "prototyping", "mockup", "mock-up"] },
  { id: "design-systems", label: "Design System", group: "technical", description: "Komponen dan aturan yang konsisten.", keywords: ["design system", "design systems", "component library", "style guide"] },
  { id: "usability", label: "Usability & Prinsip UX", group: "analytical", description: "Heuristik, aksesibilitas, dan alur yang mudah dipakai.", keywords: ["usability", "heuristic", "heuristics", "accessibility", "aksesibilitas", "user experience", "ux"] },
  { id: "ux-research", label: "User Research", group: "analytical", description: "Memahami pengguna lewat wawancara dan usability test.", keywords: ["user research", "riset pengguna", "usability testing", "user interview", "persona", "user testing"] },
  { id: "ux-writing", label: "UX Writing", group: "communication", description: "Microcopy yang jelas di tombol, form, dan pesan error.", keywords: ["ux writing", "microcopy", "copywriting"] },
  { id: "design-rationale", label: "Presentasi Desain", group: "communication", description: "Menjelaskan alasan desain ke tim dan stakeholder.", keywords: ["present", "presentation", "presentasi", "stakeholder", "collaborate", "kolaborasi", "case study", "studi kasus"] },
]

const DIGITAL_MARKETING: readonly Competency[] = [
  { id: "paid-ads", label: "Iklan Digital", group: "technical", description: "Google Ads dan Meta Ads: struktur, targeting, biaya.", keywords: ["google ads", "meta ads", "facebook ads", "sem", "paid ads", "performance marketing", "iklan", "ads"] },
  { id: "seo", label: "SEO", group: "technical", description: "Riset kata kunci dan optimasi konten untuk mesin pencari.", keywords: ["seo", "search engine optimization", "keyword research", "riset kata kunci"] },
  { id: "marketing-analytics", label: "Marketing Analytics", group: "technical", description: "Membaca data GA4 dan performa kampanye.", keywords: ["ga4", "google analytics", "analytics", "analitik", "ctr", "conversion", "konversi", "roas", "cac"] },
  { id: "content-strategy", label: "Strategi Konten", group: "analytical", description: "Content pillar dan kalender konten yang terarah.", keywords: ["content strategy", "strategi konten", "content pillar", "content plan", "content calendar", "kalender konten"] },
  { id: "audience", label: "Target Pasar & Funnel", group: "analytical", description: "Siapa target pasarnya dan di tahap funnel mana.", keywords: ["target market", "target pasar", "audience", "segmentasi", "segmentation", "funnel", "customer journey"] },
  { id: "social-media", label: "Social Media", group: "technical", description: "Konten TikTok, Instagram, dan sinyal algoritma.", keywords: ["social media", "media sosial", "tiktok", "instagram", "social media management"] },
  { id: "copywriting", label: "Copywriting", group: "communication", description: "Hook dan pesan yang menjual manfaat, bukan fitur.", keywords: ["copywriting", "copywriter", "hook", "caption", "headline"] },
  { id: "campaign-reporting", label: "Laporan Kampanye", group: "communication", description: "Melaporkan hasil kampanye dan langkah berikutnya.", keywords: ["report", "reporting", "laporan", "presentation", "presentasi", "recommendation", "rekomendasi"] },
]

const PRODUCT_MANAGER: readonly Competency[] = [
  { id: "prd", label: "PRD & Dokumentasi", group: "technical", description: "Menulis PRD dan user story yang jelas.", keywords: ["prd", "product requirement", "requirements", "user story", "user stories", "dokumentasi", "documentation"] },
  { id: "product-metrics", label: "Product Metrics", group: "technical", description: "North Star Metric, funnel, dan A/B test.", keywords: ["metrics", "metrik", "north star", "kpi", "a/b test", "ab test", "a/b testing", "experiment", "eksperimen", "analytics"] },
  { id: "discovery", label: "Product Discovery", group: "analytical", description: "Menguji masalah dan solusi sebelum membangun.", keywords: ["discovery", "product discovery", "user research", "riset pengguna", "validation", "validasi", "mvp", "hypothesis", "hipotesis"] },
  { id: "prioritization", label: "Prioritisasi", group: "analytical", description: "RICE, ICE, MoSCoW, dan berani bilang tidak.", keywords: ["prioritization", "prioritisation", "prioritas", "rice", "moscow", "roadmap", "backlog"] },
  { id: "product-sense", label: "Product Sense", group: "analytical", description: "Memahami pengguna, pasar, dan nilai produk.", keywords: ["product sense", "user needs", "kebutuhan pengguna", "market", "pasar", "go-to-market", "gtm"] },
  { id: "stakeholder-communication", label: "Komunikasi Stakeholder", group: "communication", description: "Menyelaraskan tim dan stakeholder tanpa wewenang langsung.", keywords: ["stakeholder", "stakeholders", "communication", "komunikasi", "cross-functional", "lintas fungsi", "collaboration", "kolaborasi"] },
]

export const COMPETENCY_MODELS: Record<CareerTrackId, readonly Competency[]> = {
  "data-analyst": DATA_ANALYST,
  "ui-ux-designer": UI_UX,
  "digital-marketing": DIGITAL_MARKETING,
  "product-manager": PRODUCT_MANAGER,
}

/** Competencies a junior is expected to have first ("inti"); the rest are supporting. */
export const CORE_COMPETENCIES: Record<CareerTrackId, readonly string[]> = {
  "data-analyst": ["excel-sheets", "sql", "data-cleaning", "data-visualization", "data-interpretation", "insight-presentation"],
  "ui-ux-designer": ["figma", "visual-design", "prototyping", "usability"],
  "digital-marketing": ["content-strategy", "social-media", "copywriting", "marketing-analytics"],
  "product-manager": ["prd", "prioritization", "discovery", "stakeholder-communication"],
}

export function competencyModel(track: string): readonly Competency[] {
  return (COMPETENCY_MODELS as Record<string, readonly Competency[]>)[track] ?? DATA_ANALYST
}

export function findCompetency(track: string, id: string): Competency | undefined {
  return competencyModel(track).find((c) => c.id === id)
}

/** Keeps only ids that exist in the track's model, deduplicated, in model order. */
export function normalizeCompetencyIds(track: string, ids: readonly unknown[]): string[] {
  const wanted = new Set(ids.filter((id): id is string => typeof id === "string"))
  return competencyModel(track)
    .map((c) => c.id)
    .filter((id) => wanted.has(id))
}

// ============================================================
// Content → competency mapping (which FYP card teaches what)
// ============================================================
/**
 * FYP lessons and creator videos tagged with the competencies they touch.
 * Hand-assigned from titles and lesson content; a subject expert should review
 * them (like TIER_REVIEW in lib/feed-order.ts). Ids not listed teach nothing
 * in the model (e.g. career orientation videos).
 */
export const CONTENT_COMPETENCIES: Record<string, readonly string[]> = {
  // Data Analyst lessons
  "da-1": ["sql"],
  "da-2": ["data-visualization"],
  "da-3": ["data-cleaning", "business-understanding"],
  "da-4": ["analytical-thinking", "data-interpretation"],
  "da-5": ["data-cleaning"],
  "da-6": ["data-storytelling", "insight-presentation"],
  "da-7": ["bi-tools", "data-visualization"],
  // Data Analyst videos
  "da-v4": ["problem-solving", "analytical-thinking"],
  "da-v6": ["excel-sheets"],
  "da-v7": ["sql"],
  "da-v8": ["sql"],
  "da-v9": ["sql"],
  "da-v10": ["data-visualization"],
  "da-v11": ["insight-generation"],

  // UI/UX lessons
  "ux-1": ["figma"],
  "ux-2": ["visual-design"],
  "ux-3": ["usability", "design-rationale"],
  "ux-4": ["usability"],
  "ux-5": ["design-systems"],
  "ux-6": ["usability"],
  "ux-7": ["prototyping"],
  // UI/UX videos
  "ux-v5": ["visual-design"],
  "ux-v6": ["visual-design"],
  "ux-v7": ["usability"],
  "ux-v8": ["usability"],
  "ux-v3": ["usability"],
  "ux-v9": ["usability", "prototyping"],
  "ux-v10": ["ux-writing"],
  "ux-v11": ["figma"],
  "ux-v12": ["design-rationale"],

  // Digital Marketing lessons
  "dm-1": ["paid-ads"],
  "dm-2": ["copywriting"],
  "dm-3": ["social-media", "content-strategy"],
  "dm-4": ["seo"],
  "dm-5": ["copywriting"],
  "dm-6": ["marketing-analytics"],
  "dm-7": ["content-strategy", "seo"],
  // Digital Marketing videos
  "dm-v2": ["audience"],
  "dm-v5": ["audience"],
  "dm-v6": ["seo"],
  "dm-v7": ["copywriting"],
  "dm-v8": ["content-strategy", "social-media"],
  "dm-v9": ["social-media", "copywriting"],
  "dm-v3": ["paid-ads", "audience"],
  "dm-v10": ["paid-ads"],

  // Product Manager lessons
  "pm-1": ["prd"],
  "pm-2": ["prioritization"],
  "pm-3": ["discovery"],
  "pm-4": ["stakeholder-communication", "prioritization"],
  "pm-5": ["product-metrics"],
  "pm-6": ["prd", "prioritization"],
  "pm-7": ["product-sense"],
  // Product Manager videos
  "pm-v2": ["product-sense"],
  "pm-v7": ["stakeholder-communication"],
  "pm-v8": ["discovery"],
  "pm-v9": ["prioritization"],
  "pm-v10": ["prioritization"],
  "pm-v11": ["product-sense"],
  "pm-v12": ["product-metrics"],
  "pm-v3": ["stakeholder-communication"],
}

export function competenciesOfContent(contentId: string): readonly string[] {
  return Object.prototype.hasOwnProperty.call(CONTENT_COMPETENCIES, contentId) ? CONTENT_COMPETENCIES[contentId] : []
}

// ============================================================
// Job description → competencies (deterministic fallback)
// ============================================================
/** Max characters of a pasted job description that are analysed. */
export const JD_MAX_CHARS = 6000

/**
 * Terms worth surfacing that the model does not cover yet. Shown as "disebut
 * di lowongan, belum ada di peta FYP" so the gap is visible, not hidden.
 */
const UNMAPPED_TERMS: Record<CareerTrackId, readonly { label: string; keywords: readonly string[] }[]> = {
  "data-analyst": [
    { label: "Python", keywords: ["python", "pandas", "numpy", "jupyter"] },
    { label: "Statistik", keywords: ["statistics", "statistik", "statistical", "regression", "regresi", "hypothesis testing"] },
    { label: "A/B Testing", keywords: ["a/b test", "a/b testing", "ab test", "experiment", "eksperimen"] },
    { label: "Machine Learning", keywords: ["machine learning", "predictive model", "modeling", "modelling"] },
    { label: "Bahasa Inggris", keywords: ["english", "bahasa inggris"] },
  ],
  "ui-ux-designer": [
    { label: "HTML/CSS", keywords: ["html", "css", "front-end", "frontend"] },
    { label: "Motion design", keywords: ["motion", "animation", "animasi", "lottie"] },
    { label: "Bahasa Inggris", keywords: ["english", "bahasa inggris"] },
  ],
  "digital-marketing": [
    { label: "Email marketing", keywords: ["email marketing", "newsletter", "crm"] },
    { label: "Desain grafis", keywords: ["canva", "photoshop", "graphic design", "desain grafis"] },
    { label: "Bahasa Inggris", keywords: ["english", "bahasa inggris"] },
  ],
  "product-manager": [
    { label: "SQL", keywords: ["sql", "query"] },
    { label: "Agile/Scrum", keywords: ["agile", "scrum", "sprint", "jira"] },
    { label: "Bahasa Inggris", keywords: ["english", "bahasa inggris"] },
  ],
}

/** Lowercase, punctuation to spaces (keeping / and + used in "a/b", "c++"), single spaces. */
export function normalizeText(text: string): string {
  return ` ${text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9/+\- ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()} `
}

/** Word-boundary match on normalized text. */
function containsTerm(normalized: string, term: string): boolean {
  const t = normalizeText(term).trim()
  if (!t) return false
  const escaped = t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`).test(normalized)
}

export interface CompetencyEvidence {
  id: string
  /** The terms found in the text, so the user can see why it was picked. */
  matched: string[]
}

export interface JobDescriptionAnalysis {
  /** Competencies found, strongest evidence first (ties keep model order). */
  competencies: CompetencyEvidence[]
  /** Skills the text mentions that are not in the FYP model yet. */
  unmapped: string[]
  /** How many characters were analysed (input is truncated at JD_MAX_CHARS). */
  analysedChars: number
  method: "rule-based"
}

export function extractFromJobDescription(track: string, text: string): JobDescriptionAnalysis {
  const input = typeof text === "string" ? text.slice(0, JD_MAX_CHARS) : ""
  const normalized = normalizeText(input)
  const model = competencyModel(track)
  const found: (CompetencyEvidence & { order: number })[] = []
  model.forEach((c, order) => {
    const matched = c.keywords.filter((k) => containsTerm(normalized, k))
    if (matched.length) found.push({ id: c.id, matched, order })
  })
  found.sort((a, b) => b.matched.length - a.matched.length || a.order - b.order)
  const extra = (UNMAPPED_TERMS as Record<string, readonly { label: string; keywords: readonly string[] }[]>)[track] ?? []
  const unmapped = extra.filter((u) => u.keywords.some((k) => containsTerm(normalized, k))).map((u) => u.label)
  return {
    competencies: found.map(({ id, matched }) => ({ id, matched })),
    unmapped,
    analysedChars: input.length,
    method: "rule-based",
  }
}

// ============================================================
// Priorities for a target job
// ============================================================
export type CompetencyPriority = "jd" | "core" | "supporting"

export interface RequiredCompetency extends Competency {
  priority: CompetencyPriority
  /** True when the pasted job description mentions it. */
  fromJobDescription: boolean
}

/**
 * The competencies required for the target, most important first: the ones
 * the pasted job description mentions, then the track's core, then the rest.
 * Without a job description this is simply core + supporting.
 */
export function requiredCompetencies(track: string, jdCompetencyIds: readonly string[] = []): RequiredCompetency[] {
  const model = competencyModel(track)
  const jd = new Set(normalizeCompetencyIds(track, jdCompetencyIds))
  const core = new Set((CORE_COMPETENCIES as Record<string, readonly string[]>)[track] ?? [])
  const rank = (c: Competency) => (jd.has(c.id) ? 0 : core.has(c.id) ? 1 : 2)
  return model
    .map((c, order) => ({ c, order }))
    .sort((a, b) => rank(a.c) - rank(b.c) || a.order - b.order)
    .map(({ c }) => ({
      ...c,
      priority: jd.has(c.id) ? ("jd" as const) : core.has(c.id) ? ("core" as const) : ("supporting" as const),
      fromJobDescription: jd.has(c.id),
    }))
}

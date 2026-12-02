/**
 * GitHub integration settings. Edit this file to control which repositories
 * appear in the "More from GitHub" list — no component changes needed.
 */

export interface CategoryRule {
  category: string;
  /** Matches if the repo has any of these GitHub topics (lowercase). */
  topics?: string[];
  /** Matches if the repo's primary language is one of these. */
  languages?: string[];
  /** Matches if the repo name/description contains any of these (lowercase). */
  keywords?: string[];
}

export const githubConfig = {
  /**
   * How long (seconds) fetched GitHub data is cached before it is refreshed.
   * Keep this equal to `export const revalidate` in src/app/page.tsx.
   */
  revalidateSeconds: 900,

  /** Maximum pages of 100 repos to read (3 → up to 300 repos). */
  maxPages: 3,

  includeForks: false,
  includeArchived: false,

  /** Hide the special profile-README repo (named exactly like your username). */
  hideProfileReadmeRepo: true,

  /** Don't list a repo again if it is already a featured project (matched by repoUrl). */
  hideFeaturedFromImported: true,

  /**
   * Repositories to hide, by name (case-insensitive).
   * Example: excludeRepos: ["dotfiles", "test-repo", "practice-notes"]
   */
  excludeRepos: [] as string[],

  /**
   * Optional per-repo overrides, keyed by lowercase repo name.
   * Example: { "my-repo": { category: "Generative AI", description: "Nicer description" } }
   */
  repoOverrides: {} as Record<string, { category?: string; description?: string }>,

  /**
   * Automatic category detection (first matching rule wins).
   * Based on repo topics, language, then name/description keywords.
   * Tip: add GitHub topics to your repos (e.g. "machine-learning") for best results.
   */
  categoryRules: [
    {
      category: "Generative AI",
      topics: ["llm", "rag", "generative-ai", "genai", "langchain", "llamaindex", "openai", "qwen", "chatbot"],
      keywords: ["llm", "rag", "generative", "chatbot", "langchain"],
    },
    {
      category: "Knowledge Graphs",
      topics: ["neo4j", "knowledge-graph", "graph-database", "ontology", "cypher"],
      keywords: ["neo4j", "knowledge graph", "ontology"],
    },
    {
      category: "Computer Vision",
      topics: ["computer-vision", "opencv", "yolo", "image-processing", "object-detection"],
      keywords: ["vision", "yolo", "opencv", "image"],
    },
    {
      category: "NLP",
      topics: ["nlp", "natural-language-processing", "text-classification", "transformers"],
      keywords: ["nlp", "sentiment", "text "],
    },
    {
      category: "Cybersecurity",
      topics: ["cybersecurity", "security", "malware", "intrusion-detection", "nids"],
      keywords: ["malware", "intrusion", "security"],
    },
    {
      category: "Machine Learning",
      topics: ["machine-learning", "ml", "deep-learning", "scikit-learn", "tensorflow", "pytorch"],
      keywords: ["machine learning", "classification", "prediction", "classifier"],
    },
    {
      category: "Data Science",
      topics: ["data-science", "data-analysis", "data-visualization", "pandas", "eda", "clustering"],
      languages: ["Jupyter Notebook"],
      keywords: ["data analysis", "segmentation", "clustering", "eda"],
    },
    {
      category: "Automation",
      topics: ["automation", "power-automate", "workflow", "rpa"],
      keywords: ["automation", "workflow"],
    },
    {
      category: "Web Development",
      topics: ["nextjs", "react", "web", "website", "portfolio", "typescript", "tailwindcss"],
      languages: ["TypeScript", "JavaScript", "HTML", "CSS"],
    },
    {
      category: "Embedded & IoT",
      topics: ["arduino", "iot", "embedded", "robotics"],
      keywords: ["arduino", "robot", "iot"],
    },
  ] as CategoryRule[],

  fallbackCategory: "Other",
};

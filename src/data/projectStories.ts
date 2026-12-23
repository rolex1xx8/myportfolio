export interface ProjectStory {
  problem: string;
  built: string;
  result: string;
}

// Keyed by the project title exactly as shown on its card. A card with no entry shows no story.
export const projectStories: Record<string, ProjectStory> = {};

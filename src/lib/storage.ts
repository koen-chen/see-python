import type { UserProgress } from '../types';

const STORAGE_KEY = 'see-python-progress-v1';

const DEFAULT_PROGRESS: UserProgress = {
  completedEpisodes: [],
  solvedQuizzes: [],
  lastEpisodeId: null,
};

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      completedEpisodes: Array.isArray(parsed.completedEpisodes) ? parsed.completedEpisodes : [],
      solvedQuizzes: Array.isArray(parsed.solvedQuizzes) ? parsed.solvedQuizzes : [],
      lastEpisodeId: typeof parsed.lastEpisodeId === 'number' ? parsed.lastEpisodeId : null,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota/private-mode storage errors
  }
}

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  activityFeed as defaultActivities,
  projects as defaultProjects,
  stats as defaultStats,
} from "../data/data";
import { useActor } from "./useActor";

export interface ChapterStats {
  memberCount: number;
  activeLearningCircles: number;
  totalKarma: number;
}

export function useChapterStats() {
  const { actor, isFetching } = useActor();

  return useQuery<ChapterStats>({
    queryKey: ["chapterStats"],
    queryFn: async () => {
      if (!actor) {
        return {
          memberCount: defaultStats.members,
          activeLearningCircles: defaultStats.learningCircles,
          totalKarma: defaultStats.karmaMined,
        };
      }
      try {
        const result = await actor.getStats();
        return {
          memberCount: Number(result.memberCount),
          activeLearningCircles: Number(result.activeLearningCircles),
          totalKarma: Number(result.totalKarma),
        };
      } catch {
        return {
          memberCount: defaultStats.members,
          activeLearningCircles: defaultStats.learningCircles,
          totalKarma: defaultStats.karmaMined,
        };
      }
    },
    enabled: !isFetching,
  });
}

export function useProjects() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      if (!actor) return defaultProjects;
      try {
        const backendProjects = await actor.getAllProjects();
        if (backendProjects.length === 0) return defaultProjects;
        return backendProjects.map((p) => ({
          id: p.title.toLowerCase().replace(/\s+/g, "-"),
          title: p.title,
          author: p.author,
          techStack: p.techStack,
          description: p.description,
          githubURL: p.githubURL,
          karmaPoints: Number(p.karmaPoints),
          snippet: `// ${p.title}\n// by ${p.author}`,
        }));
      } catch {
        return defaultProjects;
      }
    },
    enabled: !isFetching,
  });
}

export function useRecentActivities() {
  const { actor, isFetching } = useActor();

  return useQuery<string[]>({
    queryKey: ["recentActivities"],
    queryFn: async () => {
      if (!actor) return defaultActivities;
      try {
        const activities = await actor.getRecentActivities(BigInt(10));
        if (activities.length === 0) return defaultActivities;
        return activities.map((a) => a.message);
      } catch {
        return defaultActivities;
      }
    },
    enabled: !isFetching,
  });
}

export function useSeedData() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) return;
      try {
        const stats = await actor.getStats();
        if (stats.memberCount === BigInt(0)) {
          await actor.updateStats(
            BigInt(defaultStats.members),
            BigInt(defaultStats.learningCircles),
            BigInt(defaultStats.karmaMined),
          );

          for (const project of defaultProjects) {
            await actor.addProject(
              project.id,
              project.title,
              project.description,
              project.techStack,
              project.githubURL,
              project.author,
              BigInt(project.karmaPoints),
            );
          }

          for (const activity of defaultActivities) {
            await actor.addActivity(activity);
          }
        }
      } catch {
        // Silently fail — fall back to hardcoded data
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chapterStats"] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["recentActivities"] });
    },
  });
}

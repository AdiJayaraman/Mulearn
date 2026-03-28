import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface ChapterStats {
    memberCount: bigint;
    activeLearningCircles: bigint;
    totalKarma: bigint;
}
export interface Activity {
    message: string;
    timestamp: Time;
}
export type Time = bigint;
export interface Project {
    title: string;
    description: string;
    githubURL: string;
    author: string;
    techStack: Array<string>;
    karmaPoints: bigint;
}
export interface Domain {
    lead: string;
    name: string;
    roadmapURL: string;
}
export interface backendInterface {
    addActivity(message: string): Promise<void>;
    addDomain(name: string, lead: string, roadmapURL: string): Promise<void>;
    addProject(id: string, title: string, description: string, techStack: Array<string>, githubURL: string, author: string, karmaPoints: bigint): Promise<void>;
    getAllDomains(): Promise<Array<Domain>>;
    getAllDomainsSortedByLead(): Promise<Array<Domain>>;
    getAllProjects(): Promise<Array<Project>>;
    getDomain(name: string): Promise<Domain>;
    getProject(id: string): Promise<Project>;
    getProjectsByTechStack(tech: string): Promise<Array<Project>>;
    getProjectsByTechStacks(stack: Array<string>): Promise<Array<Project>>;
    getProjectsSortedByKarma(): Promise<Array<Project>>;
    getRecentActivities(count: bigint): Promise<Array<Activity>>;
    getStats(): Promise<ChapterStats>;
    updateStats(memberCount: bigint, activeCircles: bigint, totalKarma: bigint): Promise<void>;
}

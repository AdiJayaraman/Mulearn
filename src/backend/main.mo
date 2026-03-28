import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Text "mo:core/Text";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Order "mo:core/Order";

actor {
  // Types
  type Domain = {
    name : Text;
    lead : Text;
    roadmapURL : Text;
  };

  type Project = {
    title : Text;
    description : Text;
    techStack : [Text];
    githubURL : Text;
    author : Text;
    karmaPoints : Nat;
  };

  type Activity = {
    message : Text;
    timestamp : Time.Time;
  };

  type ChapterStats = {
    memberCount : Nat;
    activeLearningCircles : Nat;
    totalKarma : Nat;
  };

  // Chapter Stats Singleton
  var chapterStats : ChapterStats = {
    memberCount = 0;
    activeLearningCircles = 0;
    totalKarma = 0;
  };

  // Domains
  let domains = Map.empty<Text, Domain>();

  // Projects
  let projects = Map.empty<Text, Project>();

  // Activity Feed
  let activityFeed = List.empty<Activity>();

  // Domain Comparison Module
  module Domain {
    public func compareByLead(a : Domain, b : Domain) : Order.Order {
      Text.compare(a.lead, b.lead);
    };
  };

  // Projects
  module Project {
    public func compareByKarma(a : Project, b : Project) : Order.Order {
      Nat.compare(b.karmaPoints, a.karmaPoints);
    };
  };

  // Public Functions
  public shared ({ caller }) func updateStats(memberCount : Nat, activeCircles : Nat, totalKarma : Nat) : async () {
    chapterStats := {
      memberCount;
      activeLearningCircles = activeCircles;
      totalKarma;
    };
  };

  public query ({ caller }) func getStats() : async ChapterStats {
    chapterStats;
  };

  public shared ({ caller }) func addDomain(name : Text, lead : Text, roadmapURL : Text) : async () {
    let domain : Domain = {
      name;
      lead;
      roadmapURL;
    };
    domains.add(name, domain);
  };

  public query ({ caller }) func getDomain(name : Text) : async Domain {
    switch (domains.get(name)) {
      case (null) { Runtime.trap("Domain not found") };
      case (?domain) { domain };
    };
  };

  public query ({ caller }) func getAllDomains() : async [Domain] {
    domains.values().toArray();
  };

  public query ({ caller }) func getAllDomainsSortedByLead() : async [Domain] {
    domains.values().toArray().sort(Domain.compareByLead);
  };

  public shared ({ caller }) func addProject(id : Text, title : Text, description : Text, techStack : [Text], githubURL : Text, author : Text, karmaPoints : Nat) : async () {
    let project : Project = {
      title;
      description;
      techStack;
      githubURL;
      author;
      karmaPoints;
    };
    projects.add(id, project);
  };

  public query ({ caller }) func getProject(id : Text) : async Project {
    switch (projects.get(id)) {
      case (null) { Runtime.trap("Project not found") };
      case (?project) { project };
    };
  };

  public query ({ caller }) func getAllProjects() : async [Project] {
    projects.values().toArray();
  };

  public query ({ caller }) func getProjectsByTechStack(tech : Text) : async [Project] {
    let filteredProjects = projects.values().toArray().filter(
      func(p) {
        p.techStack.values().any(func(t) { Text.equal(t, tech) });
      }
    );

    filteredProjects;
  };

  public query ({ caller }) func getProjectsByTechStacks(stack : [Text]) : async [Project] {
    let filteredProjects = projects.values().toArray().filter(
      func(p) {
        p.techStack.values().any(
          func(t1) {
            stack.values().any(func(t2) { Text.equal(t1, t2) });
          }
        );
      }
    );

    filteredProjects;
  };

  public query ({ caller }) func getProjectsSortedByKarma() : async [Project] {
    projects.values().toArray().sort(Project.compareByKarma);
  };

  public shared ({ caller }) func addActivity(message : Text) : async () {
    let activity : Activity = {
      message;
      timestamp = Time.now();
    };
    activityFeed.add(activity);
  };

  public query ({ caller }) func getRecentActivities(count : Nat) : async [Activity] {
    let activities = activityFeed.toArray();
    let size = activities.size();
    if (size <= count) { return activities };

    activities.sliceToArray(0, count);
  };
};

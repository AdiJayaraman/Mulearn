export const stats = {
  members: 450,
  learningCircles: 15,
  karmaMined: 125000,
};

export const domains = [
  {
    id: "web",
    name: "Web Dev",
    icon: "🌐",
    lead: "Arjun Krishnan",
    roadmapURL: "#",
  },
  {
    id: "aiml",
    name: "AI / ML",
    icon: "🤖",
    lead: "Priya Nair",
    roadmapURL: "#",
  },
  {
    id: "cyber",
    name: "Cyber Sec",
    icon: "🔐",
    lead: "Rahul Varma",
    roadmapURL: "#",
  },
  { id: "iot", name: "IoT", icon: "📡", lead: "Sneha Pillai", roadmapURL: "#" },
  {
    id: "blockchain",
    name: "Blockchain",
    icon: "⛓",
    lead: "Aditya Menon",
    roadmapURL: "#",
  },
  {
    id: "design",
    name: "Design",
    icon: "✦",
    lead: "Kavya Thomas",
    roadmapURL: "#",
  },
];

export const projects = [
  {
    id: "ai-fisat",
    title: "AI-FISAT",
    author: "Team Nexus",
    techStack: ["Python", "TensorFlow", "FastAPI"],
    description:
      "Campus AI assistant trained on FISAT knowledge base — answers questions about schedules, faculty, and resources.",
    githubURL: "https://github.com/mulearn-fisat/ai-fisat",
    karmaPoints: 500,
    snippet:
      "// AI-FISAT Campus Assistant\nconst model = await tf.loadLayersModel('/models/fisat-ai');\nconst response = await model.predict(embedQuery(input));",
  },
  {
    id: "nexus-app",
    title: "Nexus Mobile App",
    author: "Arjun & Team",
    techStack: ["React Native", "Node.js", "MongoDB"],
    description:
      "The official µLearn FISAT mobile app for task tracking, karma points, and learning circle management.",
    githubURL: "https://github.com/mulearn-fisat/nexus-app",
    karmaPoints: 350,
    snippet:
      "// Karma Engine\nasync function awardKarma(userId: string, task: Task) {\n  const pts = calculatePoints(task.difficulty);\n  await db.users.updateOne({ id: userId }, { $inc: { karma: pts } });\n}",
  },
  {
    id: "iot-grid",
    title: "IoT Campus Grid",
    author: "Sneha Pillai",
    techStack: ["Arduino", "MQTT", "Node-RED"],
    description:
      "Real-time sensor network monitoring energy consumption across FISAT campus buildings.",
    githubURL: "https://github.com/mulearn-fisat/iot-grid",
    karmaPoints: 280,
    snippet:
      '// Sensor Node\nvoid loop() {\n  float energy = readSensor(ENERGY_PIN);\n  mqtt.publish("fisat/grid/energy", String(energy));\n  delay(5000);\n}',
  },
];

export const activityFeed = [
  "Project 'AI-FISAT' just added 500 Karma",
  "Arjun joined Web Dev Learning Circle",
  "New roadmap dropped: Blockchain 2026",
  "Priya completed AI/ML Track — Level 3",
  "IoT Campus Grid hit 1000 data points",
  "Nexus App v2.0 shipped 🚀",
  "Cyber Sec CTF — 12 new flags captured",
];

export const socialLinks = {
  discord: "https://discord.gg/mulearn-fisat",
  instagram: "https://instagram.com/mulearn.fisat",
};

export const chapterInfo = {
  name: "µLearn FISAT",
  location: "Hormis Nagar, Angamaly, Kerala",
  contactEmail: "fisat@mulearn.community",
};

const screenshotUrls = import.meta.glob("../../preview/**/*.{png,jpg,jpeg}", {
  eager: true,
  query: "?url",
  import: "default",
});

const screenshotUrl = (path) =>
  screenshotUrls[`../../${path}`] ?? screenshotUrls[`/${path}`] ?? `/${path}`;

const sourceProjects = [
  {
    title: "Coinly",
    platform: "Android",
    filters: ["mobile", "full"],
    description:
      "AI-powered personal finance tracker with receipt scanning, Hindi/Hinglish voice expense logging, budgets across multiple accounts, and an assistant that answers questions about your transactions.",
    technologies: ["Flutter", "Dart", "Riverpod", "Supabase", "PostgreSQL", "Google Gemini"],
    folder: "preview/coinly/",
    screenshots: [
      "dashboard.png",
      "Activity.png",
      "Dark.png",
      "AI.png",
      "Adding option.png",
      "Profile.png",
      "Subscription.png",
      "accounts.png",
      "bankAccounts.png",
      "budget.png",
      "export data.png",
      "exportFilePreview.png",
    ],
    links: [["GitHub", "https://github.com/shikhar11x/coinly"], ["Live landing page", "https://coinly-landingpage.vercel.app/"]],
    featured: true,
  },
  {
    title: "BookMyGroom",
    platform: "Android",
    filters: ["mobile", "full"],
    description:
      "Salon booking app for discovering services and stylists, booking a time, paying online or in salon, and checking in with a signed QR pass. Includes a live staff queue.",
    technologies: ["Flutter", "Dart", "Riverpod", "GoRouter", "Supabase", "Razorpay", "Firebase Cloud Messaging"],
    folder: "preview/bookmygroom/",
    screenshots: [
      "home.png",
      "explore.png",
      "booking.png",
      "pass.png",
      "Admincheckin.png",
      "BookingTimeSlot.png",
      "PaymentByRazerPay.png",
      "admincheckinPasscode.png",
      "appointment.png",
      "bookingConfirm.png",
      "rewards.png",
    ],
    links: [["GitHub", "https://github.com/shikhar11x/bookmygroom"], ["Live landing page", "https://bookmygroom-landingpage.vercel.app/"]],
    featured: true,
  },
  {
    title: "CodeLink",
    platform: "Android & Web",
    filters: ["mobile", "web", "full"],
    description:
      "Real-time collaborative Flutter Web app. Multi-language execution, QR sharing, Socket.io backend.",
    technologies: ["Flutter Web", "Android", "Node.js", "Socket.io"],
    folder: "preview/codelink/",
    screenshots: ["mob1.jpeg", "mob2.jpeg", "mob3.jpeg", "mob5.jpeg", "web1.png", "web2.png", "web3.png", "web4.png", "web5.png", "web6.png"],
    links: [["GitHub", "https://github.com/shikhar11x/Flutter-codeLink"], ["Live demo", "https://codelink-11x.vercel.app"]],
    featured: true,
  },
  {
    title: "DropLink",
    platform: "Web",
    allScreenshotsOnMonitor: true,
    filters: ["web", "full"],
    description:
      "Private browser-based file sharing between devices with share links and QR codes—no account or app installation needed. Files are temporarily stored and expire after one hour.",
    technologies: ["React 18", "Node.js", "Express", "MongoDB", "Socket.IO", "Docker", "Nginx"],
    folder: "preview/droplink/",
    screenshots: ["Home.png", "dowload page.png"],
    links: [["GitHub", "https://github.com/shikhar11x/DropLink"], ["Live demo", "https://droplink11x.vercel.app/"]],
    featured: true,
  },
  {
    title: "Employee Management Dashboard",
    platform: "Web, tablet & mobile",
    filters: ["web", "mobile"],
    description:
      "Responsive Flutter dashboard for managing employees, attendance, projects, analytics, and company operations across web, tablet, and mobile.",
    technologies: ["Flutter Web", "fl_chart", "Responsive UI"],
    folder: "preview/Dashboard/",
    screenshots: ["mob4.jpg", "mob5.jpg", "mob6.jpg", "mob7.jpg", "mob8.jpg", "mob9.jpg", "mob10.jpg", "web6.png", "web8.png", "web11.png"],
    links: [["GitHub", "https://github.com/shikhar11x/Flutter-Employee-Management"], ["Live demo", "https://ad-stacks-dashboard-shikhar11x.vercel.app/"]],
    featured: true,
  },
  {
    title: "Vanguard Safety",
    platform: "Android",
    filters: ["mobile", "full"],
    description:
      "Personal safety MVP with SOS emergency alerts, GPS capture, incident reporting, OTP auth and a Firestore admin panel.",
    technologies: ["Flutter", "Firebase", "GetX", "GPS"],
    folder: "preview/mvp/",
    screenshots: ["home.jpeg", "sos.jpeg", "gps.jpeg", "incident.jpeg", "incident2.jpeg", "login.jpeg", "otp.jpeg", "admin1.jpeg", "admin2.jpeg"],
    links: [["GitHub", "https://github.com/shikhar11x/flutter-vanguard-safety-app"]],
    featured: true,
  },
  {
    title: "NADA Profiles",
    platform: "Android",
    filters: ["mobile"],
    description:
      "Two-screen Flutter directory app that loads 24 profiles from remote JSON, supports search by name and city, and shows how each person is connected to you.",
    technologies: ["Flutter", "Dart", "Riverpod", "REST API", "Widget Tests"],
    folder: "preview/nada/",
    screenshots: ["01-discover-list.png", "02-search.png", "03-details.png", "04-details-no-connection.png", "05-error-retry.png", "06-splash.png"],
    links: [["GitHub", "https://github.com/shikhar11x/Nada-V-0.1"], ["Download APK", "https://github.com/shikhar11x/Nada-V-0.1/releases/download/V-0.1/app-release.apk"]],
  },
  {
    title: "Task Manager",
    platform: "Android",
    filters: ["mobile", "full"],
    description:
      "Full-stack task manager with Firebase Auth, real-time Firestore sync and motivational quotes from a REST API.",
    technologies: ["Flutter", "Firebase", "Firestore", "REST API"],
    folder: "preview/task/",
    screenshots: ["1.jpeg", "2.jpeg", "3.jpeg", "4.jpeg"],
    links: [["GitHub", "https://github.com/shikhar11x/flutter-Task-Manager-App"]],
  },
  {
    title: "LingoBreeze",
    platform: "Android",
    filters: ["mobile", "full"],
    description:
      "Vocabulary learning app backed by a Node.js and Express REST API, Firestore and Clean Architecture.",
    technologies: ["Flutter", "Provider", "Node.js", "Firestore"],
    folder: "preview/lingo/",
    screenshots: ["1.jpg", "2.jpg", "3.jpg", "4.jpg"],
    links: [["GitHub", "https://github.com/shikhar11x/lingbreeze"]],
  },
  {
    title: "HackerNews Reader",
    platform: "Android",
    filters: ["mobile"],
    description:
      "Hacker News reader with a terminal-style neon green dark UI and shimmer loading animations.",
    technologies: ["Flutter", "REST API", "Shimmer"],
    folder: "preview/hackerNewsReader/",
    screenshots: ["1.jpeg", "2.jpeg"],
    links: [["GitHub", "https://github.com/shikhar11x/Flutter-HackerNews-Reader"]],
  },
  {
    title: "Todo App",
    platform: "Android",
    filters: ["mobile"],
    description:
      "Minimal todo app with a dark glass UI, priority levels and persistent Hive storage.",
    technologies: ["Flutter", "Hive", "Animation"],
    folder: "preview/",
    screenshots: ["todomain.jpeg", "todo1.jpeg", "todo2.jpeg", "todo3.jpeg"],
    links: [["GitHub", "https://github.com/shikhar11x/Flutter-TodoApp"]],
  },
  {
    title: "Dice App",
    platform: "Android & Web",
    filters: ["mobile"],
    description:
      "Dice app with smooth roll animations, Provider state management and a fully responsive UI.",
    technologies: ["Flutter", "Provider", "Animation"],
    folder: "preview/",
    screenshots: ["dice.jpeg"],
    links: [["GitHub", "https://github.com/shikhar11x/Flutter-Dice"]],
  },
  {
    title: "Smart Classroom IoT",
    platform: "IoT & web",
    allScreenshotsOnMonitor: true,
    filters: ["web", "lab"],
    description:
      "Classroom monitoring for temperature, humidity, CO2 and occupancy, with a live web dashboard and alert thresholds.",
    technologies: ["IoT", "Arduino", "Firebase", "Charts"],
    folder: "preview/iot/",
    screenshots: ["1.png", "2.png"],
    links: [["GitHub", "https://github.com/shikhar11x/IoT-Based-Smart-Classroom-Environment-Monitoring-System-6th-SEM"]],
  },
  {
    title: "CodeIn Platform",
    platform: "Web",
    allScreenshotsOnMonitor: true,
    filters: ["web"],
    description:
      "Coding interview simulator with a DSA question bank, per-question timers and performance tracking.",
    technologies: ["JavaScript", "DSA", "Timer"],
    folder: "preview/codein/",
    screenshots: ["codein1.png", "codein2.png", "codein3.png", "codein4.png", "codein5.png"],
    links: [["GitHub", "https://github.com/shikhar11x/VirtualCodingInterviewPlatform"]],
  },
  {
    title: "Metro Redesign",
    platform: "Figma concept",
    filters: ["lab", "mobile"],
    description:
      "UI/UX redesign concept for the Delhi Metro app, with cleaner navigation and a more premium feel.",
    technologies: ["Figma", "UI/UX", "Design"],
    folder: "preview/metro/",
    screenshots: ["1.jpg", "2.jpg", "3.jpg", "4.jpg", "5.jpg"],
    links: [["Open Figma", "https://www.figma.com/design/RhKKiHmRMf2muWZUPr02Qm/TEAM-BlaZeSTACK?t=RP1i8ui770MlzzaW-1"]],
  },
  {
    title: "QueryForge",
    platform: "Web",
    allScreenshotsOnMonitor: true,
    filters: ["web"],
    description:
      "Browser-based SQL interview prep with 41 questions, built-in SQLite execution, hints and scoring.",
    technologies: ["JavaScript", "SQLite", "SQL"],
    folder: "preview/sql/",
    screenshots: ["sql-1.png", "sql-2.png", "sql-3.png"],
    links: [["Live demo", "https://queryforge.vercel.app"]],
  },
];

const slug = (title) => title.toLowerCase().replace(/\W+/g, "-");
export const portfolioProjects = sourceProjects.map((project) => {
  const screenshots = project.screenshots.map((name) =>
    screenshotUrl(`${project.folder}${name}`)
  );
  const demoUrl =
    project.demoUrl ??
    project.links.find(([label]) => /demo|figma/i.test(label))?.[1] ??
    null;
  const apkUrl =
    project.apkUrl ??
    project.links.find(([label]) => /apk|play store/i.test(label))?.[1] ??
    null;
  const githubUrl =
    project.githubUrl ??
    project.links.find(([label]) => /github/i.test(label))?.[1] ??
    null;
  const detailsTodo = [
    !project.role && "TODO: Confirm personal role.",
    !project.challenge && "TODO: Add a verified challenge.",
    !project.solution && "TODO: Add a verified solution.",
    !project.result && "TODO: Add a verified result or metric.",
    !demoUrl && !apkUrl && "TODO: Add a demo or APK link if available.",
  ].filter(Boolean);
  const monitorScreens = screenshots.filter(
    (_, index) =>
      project.allScreenshotsOnMonitor ||
      /web/i.test(project.screenshots[index])
  );
  const phoneScreens = screenshots.filter(
    (_, index) =>
      !project.allScreenshotsOnMonitor &&
      !/web/i.test(project.screenshots[index])
  );

  return {
    ...project,
    slug: slug(project.title),
    shortDescription: project.shortDescription ?? project.description,
    techStack: project.techStack ?? project.technologies,
    role: project.role ?? null,
    challenge: project.challenge ?? null,
    solution: project.solution ?? null,
    result: project.result ?? null,
    demoUrl,
    apkUrl,
    githubUrl,
    detailsTodo: project.detailsTodo ?? detailsTodo,
    monitorScreens,
    phoneScreens,
    screenshots: [
      ...monitorScreens.map((src, index) => ({
        src,
        monitor: true,
        label: `${project.title} monitor screenshot ${index + 1}`,
      })),
      ...phoneScreens.map((src, index) => ({
        src,
        monitor: false,
        label: `${project.title} phone screenshot ${index + 1}`,
      })),
    ],
  };
});

export const projectFilters = [
  { id: "all", label: "All" },
  { id: "mobile", label: "Mobile" },
  { id: "web", label: "Web" },
  { id: "full", label: "Full-stack" },
  { id: "lab", label: "IoT and design" },
];

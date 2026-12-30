import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  DragDropContext,
  Droppable,
  Draggable,
  type DropResult,
} from "@hello-pangea/dnd";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from "recharts";

type DemoSection = "dashboard" | "board" | "projects" | "workspaces" | "team";
type Status = "TODO" | "IN_PROGRESS" | "DONE";
type Priority = "LOW" | "MEDIUM" | "HIGH";
type Role = "ADMIN" | "MANAGER" | "MEMBER";

interface DemoTask {
  id: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  projectId: string;
  assigneeId: string | null;
  dueDate: string | null;
  comments: number;
}

interface DemoProject {
  id: string;
  name: string;
  description: string;
  priority: Priority;
  dueDate: string;
  workspaceId: string;
}

interface DemoWorkspace {
  id: string;
  name: string;
  description: string;
  members: number;
}

interface DemoMember {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: "ACTIVE" | "INVITED";
  title: string;
}

interface DemoActivity {
  id: string;
  action: "CREATED" | "MOVED" | "COMPLETED";
  details: string;
  timestamp: string;
}

const COMPLETION_COLORS = ["#00288e", "#e2e8f0"];
const PRIORITY_COLORS: Record<Priority, string> = {
  HIGH: "#e11d48",
  MEDIUM: "#f59e0b",
  LOW: "#10b981",
};

const PRIORITY_STYLES: Record<Priority, { pill: string; label: string }> = {
  HIGH: {
    pill: "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400",
    label: "High",
  },
  MEDIUM: {
    pill: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
    label: "Medium",
  },
  LOW: {
    pill: "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400",
    label: "Low",
  },
};

const COLUMNS: { id: Status; title: string; dot: string }[] = [
  { id: "TODO", title: "Todo", dot: "bg-gray-400" },
  { id: "IN_PROGRESS", title: "In Progress", dot: "bg-[#00288e]" },
  { id: "DONE", title: "Done", dot: "bg-emerald-500" },
];

const INITIAL_WORKSPACES: DemoWorkspace[] = [
  {
    id: "ws-eng",
    name: "Engineering Team",
    description: "Core platform, APIs, mobile responsiveness, and infrastructure sprints.",
    members: 8,
  },
  {
    id: "ws-design",
    name: "Product Design",
    description: "Design system tokens, wireframes, and customer research prototypes.",
    members: 5,
  },
  {
    id: "ws-growth",
    name: "Growth & Marketing",
    description: "Launch campaigns, onboarding funnels, and public demo analytics.",
    members: 4,
  },
];

const INITIAL_MEMBERS: DemoMember[] = [
  { id: "u-1", name: "Sarah Chen", email: "sarah.chen@flowforge.demo", role: "ADMIN", status: "ACTIVE", title: "VP of Engineering" },
  { id: "u-2", name: "Marcus Thorne", email: "m.thorne@flowforge.demo", role: "MANAGER", status: "ACTIVE", title: "Product Manager" },
  { id: "u-3", name: "Elena Rostova", email: "elena.r@flowforge.demo", role: "MEMBER", status: "ACTIVE", title: "Staff Frontend Dev" },
  { id: "u-4", name: "Alex Patel", email: "alex.p@flowforge.demo", role: "MEMBER", status: "ACTIVE", title: "Backend Engineer" },
  { id: "u-5", name: "Maya Lin", email: "maya.lin@flowforge.demo", role: "MEMBER", status: "INVITED", title: "UX Designer" },
];

const INITIAL_PROJECTS: DemoProject[] = [
  {
    id: "p-1",
    name: "Q1 Platform Launch",
    description: "Ship responsive workspace experience, live demo flow, and webhook retries.",
    priority: "HIGH",
    dueDate: "2027-02-14",
    workspaceId: "ws-eng",
  },
  {
    id: "p-2",
    name: "Mobile App Refresh",
    description: "Rebuild Kanban drag-and-drop gestures and compact card typography for touch.",
    priority: "MEDIUM",
    dueDate: "2027-03-01",
    workspaceId: "ws-design",
  },
  {
    id: "p-3",
    name: "Customer Onboarding",
    description: "Guided product tour, template workspaces, and zero-friction team invites.",
    priority: "LOW",
    dueDate: "2027-03-20",
    workspaceId: "ws-growth",
  },
];

const INITIAL_TASKS: DemoTask[] = [
  {
    id: "t-1",
    title: "Fix mobile sidebar drawer & header overflow",
    description: "Convert desktop sidebar into a slide-over drawer under md breakpoint.",
    status: "DONE",
    priority: "HIGH",
    projectId: "p-1",
    assigneeId: "u-3",
    dueDate: "2027-01-12",
    comments: 4,
  },
  {
    id: "t-2",
    title: "Design interactive no-login demo page",
    description: "Let new visitors explore dashboards, boards, and workspaces immediately.",
    status: "IN_PROGRESS",
    priority: "HIGH",
    projectId: "p-1",
    assigneeId: "u-1",
    dueDate: "2027-01-18",
    comments: 3,
  },
  {
    id: "t-3",
    title: "Add webhook retry backoff policy",
    description: "Exponential backoff up to 5 attempts with delivery log history.",
    status: "TODO",
    priority: "MEDIUM",
    projectId: "p-1",
    assigneeId: "u-4",
    dueDate: "2027-01-25",
    comments: 2,
  },
  {
    id: "t-4",
    title: "Audit dark mode contrast ratios",
    description: "Ensure WCAG AA compliance across muted labels and badges.",
    status: "DONE",
    priority: "LOW",
    projectId: "p-1",
    assigneeId: "u-5",
    dueDate: "2027-01-10",
    comments: 1,
  },
  {
    id: "t-5",
    title: "Optimize Kanban card touch targets",
    description: "Keep quick-complete and delete actions visible on touch viewports.",
    status: "IN_PROGRESS",
    priority: "HIGH",
    projectId: "p-2",
    assigneeId: "u-3",
    dueDate: "2027-02-05",
    comments: 2,
  },
  {
    id: "t-6",
    title: "Publish Figma component tokens",
    description: "Sync Hanken Grotesk & Inter scale with Tailwind v4 theme variables.",
    status: "TODO",
    priority: "MEDIUM",
    projectId: "p-2",
    assigneeId: "u-5",
    dueDate: "2027-02-11",
    comments: 0,
  },
  {
    id: "t-7",
    title: "Create starter workspace templates",
    description: "Pre-fill Engineering, Design, and Marketing templates on signup.",
    status: "DONE",
    priority: "MEDIUM",
    projectId: "p-3",
    assigneeId: "u-2",
    dueDate: "2027-01-15",
    comments: 5,
  },
  {
    id: "t-8",
    title: "Draft welcome email sequence",
    description: "Highlight board sharing, sprints, and time tracking tips.",
    status: "TODO",
    priority: "LOW",
    projectId: "p-3",
    assigneeId: "u-2",
    dueDate: "2027-02-22",
    comments: 1,
  },
];

const INITIAL_ACTIVITIES: DemoActivity[] = [
  { id: "a-1", action: "COMPLETED", details: 'Elena completed "Fix mobile sidebar drawer & header overflow"', timestamp: "12m ago" },
  { id: "a-2", action: "MOVED", details: 'Sarah moved "Design interactive no-login demo page" to In Progress', timestamp: "42m ago" },
  { id: "a-3", action: "CREATED", details: 'Alex created "Add webhook retry backoff policy"', timestamp: "2h ago" },
  { id: "a-4", action: "COMPLETED", details: 'Marcus completed "Create starter workspace templates"', timestamp: "Yesterday" },
];

const NAV_ITEMS: { id: DemoSection; label: string; icon: ReactNode }[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <rect x="3" y="3" width="7" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
        <rect x="14" y="3" width="7" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
        <rect x="14" y="12" width="7" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
        <rect x="3" y="16" width="7" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    ),
  },
  {
    id: "board",
    label: "Board",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <rect x="3" y="3" width="5" height="18" rx="1" stroke="currentColor" strokeWidth="1.6" />
        <rect x="10" y="3" width="5" height="12" rx="1" stroke="currentColor" strokeWidth="1.6" />
        <rect x="17" y="3" width="5" height="15" rx="1" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    ),
  },
  {
    id: "projects",
    label: "Projects",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" stroke="currentColor" strokeWidth="1.6" />
        <path d="M3 10h18M9 5v14" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    ),
  },
  {
    id: "workspaces",
    label: "Workspaces",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <rect x="2" y="7" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="1.6" />
        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    ),
  },
  {
    id: "team",
    label: "Team",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="17" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.6" />
        <path d="M3 20c0-3.3 2.7-6 6-6M14 20c0-2.5 1.8-4.5 4-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
];

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatShortDate(date: string | null) {
  if (!date) return null;
  return new Date(date).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function Demo() {
  const [section, setSection] = useState<DemoSection>("dashboard");
  const [dashboardTab, setDashboardTab] = useState<"overview" | "analytics">("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("theme") === "dark");
  const [searchQuery, setSearchQuery] = useState("");
  const [showBanner, setShowBanner] = useState(true);

  const [workspaces, setWorkspaces] = useState<DemoWorkspace[]>(INITIAL_WORKSPACES);
  const [projects, setProjects] = useState<DemoProject[]>(INITIAL_PROJECTS);
  const [tasks, setTasks] = useState<DemoTask[]>(INITIAL_TASKS);
  const [activities, setActivities] = useState<DemoActivity[]>(INITIAL_ACTIVITIES);

  const [selectedProjectId, setSelectedProjectId] = useState<string>(INITIAL_PROJECTS[0].id);
  const [filterPriority, setFilterPriority] = useState<Priority | "ALL">("ALL");

  // Quick inline task add (dashboard)
  const [showInlineAdd, setShowInlineAdd] = useState(false);
  const [inlineTaskTitle, setInlineTaskTitle] = useState("");

  // Modals
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskPriority, setTaskPriority] = useState<Priority>("MEDIUM");
  const [taskAssignee, setTaskAssignee] = useState<string>("u-1");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [editingTask, setEditingTask] = useState<DemoTask | null>(null);

  const [showWorkspaceModal, setShowWorkspaceModal] = useState(false);
  const [wsName, setWsName] = useState("");
  const [wsDesc, setWsDesc] = useState("");

  const [showProjectModal, setShowProjectModal] = useState(false);
  const [projName, setProjName] = useState("");
  const [projDesc, setProjDesc] = useState("");
  const [projPriority, setProjPriority] = useState<Priority>("MEDIUM");

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileMenuOpen]);

  const logActivity = (action: DemoActivity["action"], details: string) => {
    setActivities((prev) => [
      { id: `a-${Date.now()}`, action, details, timestamp: "Just now" },
      ...prev,
    ]);
  };

  const resetDemo = () => {
    setWorkspaces(INITIAL_WORKSPACES);
    setProjects(INITIAL_PROJECTS);
    setTasks(INITIAL_TASKS);
    setActivities(INITIAL_ACTIVITIES);
    setSelectedProjectId(INITIAL_PROJECTS[0].id);
    setFilterPriority("ALL");
    setSearchQuery("");
  };

  const q = searchQuery.trim().toLowerCase();

  const filteredProjects = useMemo(
    () =>
      q
        ? projects.filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              p.description.toLowerCase().includes(q)
          )
        : projects,
    [projects, q]
  );

  const filteredTasks = useMemo(
    () =>
      q
        ? tasks.filter(
            (t) =>
              t.title.toLowerCase().includes(q) ||
              t.description.toLowerCase().includes(q)
          )
        : tasks,
    [tasks, q]
  );

  const projectProgress = (projectId: string) => {
    const projectTasks = tasks.filter((t) => t.projectId === projectId);
    if (projectTasks.length === 0) return 0;
    const done = projectTasks.filter((t) => t.status === "DONE").length;
    return Math.round((done / projectTasks.length) * 100);
  };

  const totalTasks = filteredTasks.length;
  const completedTasks = filteredTasks.filter((t) => t.status === "DONE").length;
  const inProgressTasks = filteredTasks.filter((t) => t.status === "IN_PROGRESS").length;
  const todoTasks = filteredTasks.filter((t) => t.status === "TODO").length;
  const completionRate = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const completionData = [
    { name: "Completed", value: completedTasks },
    { name: "Remaining", value: totalTasks - completedTasks },
  ];

  const priorityData = (["HIGH", "MEDIUM", "LOW"] as const).map((priority) => ({
    priority,
    count: filteredTasks.filter((t) => t.priority === priority).length,
  }));

  const tooltipStyle = {
    background: darkMode ? "#15171f" : "#ffffff",
    border: `1px solid ${darkMode ? "#2a2c38" : "#e2e8f0"}`,
    borderRadius: "8px",
    color: darkMode ? "#f1f0fa" : "#1a1b22",
    fontSize: "13px",
  };

  const toggleTaskDone = (task: DemoTask) => {
    const nextStatus: Status = task.status === "DONE" ? "TODO" : "DONE";
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
    );
    logActivity(
      nextStatus === "DONE" ? "COMPLETED" : "MOVED",
      nextStatus === "DONE"
        ? `You completed "${task.title}"`
        : `You reopened "${task.title}"`
    );
  };

  const moveTask = (taskId: string, status: Status) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target || target.status === status) return;
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status } : t))
    );
    logActivity(
      status === "DONE" ? "COMPLETED" : "MOVED",
      status === "DONE"
        ? `You completed "${target.title}"`
        : `You moved "${target.title}" to ${status === "IN_PROGRESS" ? "In Progress" : "Todo"}`
    );
  };

  const deleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    moveTask(result.draggableId, result.destination.droppableId as Status);
  };

  const handleInlineAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inlineTaskTitle.trim()) return;
    const newTask: DemoTask = {
      id: `t-${Date.now()}`,
      title: inlineTaskTitle.trim(),
      description: "",
      status: "TODO",
      priority: "MEDIUM",
      projectId: selectedProjectId || projects[0].id,
      assigneeId: "u-1",
      dueDate: null,
      comments: 0,
    };
    setTasks((prev) => [newTask, ...prev]);
    logActivity("CREATED", `You created "${newTask.title}"`);
    setInlineTaskTitle("");
    setShowInlineAdd(false);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    const newTask: DemoTask = {
      id: `t-${Date.now()}`,
      title: taskTitle.trim(),
      description: "",
      status: "TODO",
      priority: taskPriority,
      projectId: selectedProjectId || projects[0].id,
      assigneeId: taskAssignee || null,
      dueDate: taskDueDate || null,
      comments: 0,
    };
    setTasks((prev) => [newTask, ...prev]);
    logActivity("CREATED", `You created "${newTask.title}"`);
    setTaskTitle("");
    setTaskPriority("MEDIUM");
    setTaskDueDate("");
    setShowTaskModal(false);
  };

  const handleSaveEditTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask || !editingTask.title.trim()) return;
    setTasks((prev) =>
      prev.map((t) => (t.id === editingTask.id ? editingTask : t))
    );
    logActivity("MOVED", `You updated "${editingTask.title}"`);
    setEditingTask(null);
  };

  const handleCreateWorkspace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wsName.trim()) return;
    const newWs: DemoWorkspace = {
      id: `ws-${Date.now()}`,
      name: wsName.trim(),
      description: wsDesc.trim() || "New collaborative workspace.",
      members: 1,
    };
    setWorkspaces((prev) => [newWs, ...prev]);
    setWsName("");
    setWsDesc("");
    setShowWorkspaceModal(false);
    logActivity("CREATED", `You created workspace "${newWs.name}"`);
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projName.trim()) return;
    const newProj: DemoProject = {
      id: `p-${Date.now()}`,
      name: projName.trim(),
      description: projDesc.trim() || "Sample demo project.",
      priority: projPriority,
      dueDate: "2027-04-01",
      workspaceId: workspaces[0]?.id || "ws-eng",
    };
    setProjects((prev) => [newProj, ...prev]);
    setSelectedProjectId(newProj.id);
    setProjName("");
    setProjDesc("");
    setProjPriority("MEDIUM");
    setShowProjectModal(false);
    logActivity("CREATED", `You created project "${newProj.name}"`);
  };

  const boardTasks = filteredTasks.filter(
    (t) =>
      t.projectId === selectedProjectId &&
      (filterPriority === "ALL" || t.priority === filterPriority)
  );

  const activeProject = projects.find((p) => p.id === selectedProjectId) ?? projects[0];
  const activeProjectTasks = tasks.filter((t) => t.projectId === activeProject?.id);

  const selectSection = (next: DemoSection) => {
    setSection(next);
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-[#1a1b22] dark:bg-[#0f1117] dark:text-[#f1f0fa]">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs md:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col justify-between overflow-y-auto border-r border-[#e2e8f0] bg-white px-4 py-5 transition-transform duration-200 dark:border-[#2a2c38] dark:bg-[#15171f] md:sticky md:top-0 md:z-auto md:h-screen md:translate-x-0 md:shadow-none ${
          mobileMenuOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        <div>
          <div className="mb-6 flex items-center justify-between gap-3 px-1">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#00288e] text-white">
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                  <rect x="4" y="4" width="16" height="16" rx="3" stroke="currentColor" strokeWidth="2.5" />
                  <path d="M9 9h6v6H9z" fill="currentColor" />
                </svg>
              </div>
              <div>
                <p className="font-display text-[15px] font-bold leading-tight text-[#00288e] dark:text-[#b8c4ff]">
                  FlowForge
                </p>
                <p className="text-[10px] font-semibold tracking-wide text-[#757684] uppercase dark:text-[#a8aab8]">
                  Live Demo
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#757684] hover:bg-[#f1f5f9] md:hidden dark:text-[#a8aab8] dark:hover:bg-[#1a1c26]"
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setShowTaskModal(true);
            }}
            className="mb-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#00288e] py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#001e70] active:scale-[0.98] dark:bg-[#3b52d9] dark:hover:bg-[#2d42b8]"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
              <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
            New Task
          </button>

          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectSection(item.id)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-all ${
                    active
                      ? "bg-[#dde1ff] text-[#001453] dark:bg-[#1e40af] dark:text-[#dde1ff]"
                      : "text-[#757684] hover:bg-[#f1f5f9] hover:text-[#1a1b22] dark:text-[#a8aab8] dark:hover:bg-[#1a1c26] dark:hover:text-white"
                  }`}
                >
                  <span className="shrink-0">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="mt-6 space-y-2.5">
          <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3 dark:border-[#2a2c38] dark:bg-[#0f1117]">
            <p className="text-xs font-bold text-[#1a1b22] dark:text-white">Like what you see?</p>
            <p className="mt-0.5 text-[11px] text-[#757684] dark:text-[#a8aab8]">
              Create a free account to save projects and invite your team.
            </p>
            <Link
              to="/register"
              className="mt-2.5 flex w-full items-center justify-center rounded-lg bg-[#00288e] py-2 text-xs font-semibold text-white hover:bg-[#001e70] dark:bg-[#3b52d9]"
            >
              Create Free Account
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setDarkMode((d) => !d)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#e2e8f0] py-2 text-xs font-semibold text-[#757684] transition-colors hover:bg-[#f1f5f9] dark:border-[#2a2c38] dark:text-[#a8aab8] dark:hover:bg-[#1a1c26]"
          >
            {darkMode ? "Light Mode" : "Dark Mode"}
          </button>

          <button
            type="button"
            onClick={resetDemo}
            className="flex w-full items-center justify-center rounded-xl py-1.5 text-[11px] font-semibold text-[#757684] hover:text-[#1a1b22] dark:text-[#a8aab8] dark:hover:text-white"
          >
            Reset Demo Data
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex h-[64px] shrink-0 items-center justify-between gap-2 border-b border-[#e2e8f0] bg-white px-3 dark:border-[#2a2c38] dark:bg-[#15171f] sm:gap-4 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#e2e8f0] text-[#1a1b22] hover:bg-[#f1f5f9] md:hidden dark:border-[#2a2c38] dark:text-[#f1f0fa] dark:hover:bg-[#1a1c26]"
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>

            <div className="relative min-w-0 flex-1 max-w-sm">
              <svg viewBox="0 0 24 24" fill="none" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#757684] dark:text-[#a8aab8]">
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
                <path d="M20 20l-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search demo..."
                className="w-full rounded-full border border-[#e2e8f0] bg-[#f8fafc] py-2 pl-9 pr-3 text-sm text-[#1a1b22] placeholder-[#757684] outline-none focus:border-[#00288e] focus:ring-2 focus:ring-[#00288e]/10 dark:border-[#2a2c38] dark:bg-[#0f1117] dark:text-white dark:placeholder-[#5a5c68] dark:focus:border-[#b8c4ff]"
              />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden rounded-full bg-[#dde1ff] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#001453] lg:inline-flex dark:bg-[#1e40af] dark:text-[#dde1ff]">
              Interactive Demo
            </span>
            <Link
              to="/login"
              className="rounded-lg border border-[#e2e8f0] bg-white px-3 py-1.5 text-xs font-semibold text-[#1a1b22] hover:bg-gray-50 sm:px-3.5 sm:py-2 dark:border-[#2a2c38] dark:bg-[#15171f] dark:text-white dark:hover:bg-[#1e202b]"
            >
              Log In
            </Link>
            <Link
              to="/register"
              className="rounded-lg bg-[#00288e] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#001e70] sm:px-3.5 sm:py-2 dark:bg-[#3b52d9] dark:hover:bg-[#2d42b8]"
            >
              Sign Up
            </Link>
          </div>
        </header>

        {/* Demo Mode Banner */}
        {showBanner && (
          <div className="flex items-center justify-between gap-3 border-b border-[#c4c5d5]/60 bg-[#dde1ff]/50 px-4 py-2.5 text-xs text-[#001453] sm:px-6 dark:border-[#1e40af]/40 dark:bg-[#1e40af]/20 dark:text-[#dde1ff]">
            <p className="min-w-0 leading-snug">
              <strong className="font-bold">Preview Mode:</strong> No login required. Try checking tasks, dragging Kanban cards, or creating workspaces — changes stay in your browser.
            </p>
            <button
              type="button"
              onClick={() => setShowBanner(false)}
              aria-label="Dismiss banner"
              className="shrink-0 rounded p-1 hover:bg-black/5 dark:hover:bg-white/10"
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
                <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          {/* Quick Section Tabs on Mobile */}
          <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1 md:hidden">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  section === item.id
                    ? "bg-[#00288e] text-white dark:bg-[#3b52d9]"
                    : "border border-[#e2e8f0] bg-white text-[#757684] dark:border-[#2a2c38] dark:bg-[#15171f] dark:text-[#a8aab8]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* DASHBOARD */}
          {section === "dashboard" && (
            <div className="space-y-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight text-[#1a1b22] dark:text-white md:text-3xl">
                    Welcome to FlowForge
                  </h1>
                  <p className="mt-1 text-sm text-[#757684] dark:text-[#a8aab8]">
                    You have {projects.length} active projects and {totalTasks - completedTasks} open tasks in this demo.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex rounded-lg border border-[#e2e8f0] bg-white p-0.5 shadow-xs dark:border-[#2a2c38] dark:bg-[#15171f]">
                    {(["overview", "analytics"] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setDashboardTab(tab)}
                        className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          dashboardTab === tab
                            ? "bg-[#00288e] text-white dark:bg-[#3b52d9]"
                            : "text-[#757684] hover:text-[#1a1b22] dark:text-[#a8aab8]"
                        }`}
                      >
                        {tab === "overview" ? "Overview" : "Analytics"}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSection("board")}
                    className="rounded-lg border border-[#e2e8f0] bg-white px-3 py-1.5 text-xs font-semibold text-[#1a1b22] hover:bg-gray-50 dark:border-[#2a2c38] dark:bg-[#15171f] dark:text-white dark:hover:bg-[#1e202b]"
                  >
                    Open Board
                  </button>
                </div>
              </div>

              {dashboardTab === "overview" ? (
                <div className="space-y-5">
                  {/* Active Projects */}
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <h2 className="text-base font-bold text-[#1a1b22] dark:text-white">Active Projects</h2>
                      <button
                        type="button"
                        onClick={() => setSection("projects")}
                        className="text-xs font-semibold text-[#00288e] hover:underline dark:text-[#b8c4ff]"
                      >
                        View All
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {filteredProjects.slice(0, 3).map((project) => {
                        const progress = projectProgress(project.id);
                        return (
                          <button
                            key={project.id}
                            type="button"
                            onClick={() => {
                              setSelectedProjectId(project.id);
                              setSection("board");
                            }}
                            className="rounded-xl border border-[#e2e8f0] bg-white p-5 text-left shadow-xs transition-all hover:border-[#00288e]/30 hover:shadow-md dark:border-[#2a2c38] dark:bg-[#15171f] dark:hover:border-[#3b52d9]/40"
                          >
                            <div className="mb-3 flex items-center justify-between">
                              <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${project.priority === "HIGH" ? "bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400" : "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400"}`}>
                                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                              </div>
                              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${PRIORITY_STYLES[project.priority].pill}`}>
                                {PRIORITY_STYLES[project.priority].label}
                              </span>
                            </div>
                            <h3 className="font-display text-base font-bold text-[#1a1b22] dark:text-white">
                              {project.name}
                            </h3>
                            <p className="mt-1 line-clamp-2 text-xs text-[#757684] dark:text-[#a8aab8]">
                              {project.description}
                            </p>
                            <div className="mt-3">
                              <div className="flex items-center justify-between text-[11px] font-bold text-[#1a1b22] dark:text-[#f1f0fa]">
                                <span>Progress</span>
                                <span>{progress}%</span>
                              </div>
                              <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#f1f5f9] dark:bg-[#2a2c38]">
                                <div
                                  className="h-full rounded-full bg-[#00288e] transition-all dark:bg-[#b8c4ff]"
                                  style={{ width: `${progress}%` }}
                                />
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Productivity Banner */}
                  <div className="flex flex-col justify-between rounded-2xl bg-[#00288e] p-5 text-white shadow-xs sm:p-6 md:flex-row md:items-center dark:bg-[#1e40af]">
                    <div className="max-w-xl">
                      <h3 className="font-display text-lg font-bold">Productivity Overview</h3>
                      <p className="mt-1 text-sm text-white/80">
                        Your demo team completed {completionRate}% of all tasks. Toggle tasks below to see metrics update live!
                      </p>
                    </div>
                    <div className="mt-4 flex items-center gap-8 border-t border-white/20 pt-4 md:mt-0 md:border-0 md:pt-0">
                      <div className="text-center">
                        <span className="block font-display text-2xl font-bold">{completedTasks}</span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-white/70">Completed</span>
                      </div>
                      <div className="h-8 w-[1px] bg-white/25" />
                      <div className="text-center">
                        <span className="block font-display text-2xl font-bold">{inProgressTasks}</span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-white/70">In Progress</span>
                      </div>
                    </div>
                  </div>

                  {/* Tasks & Activity */}
                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-6 dark:border-[#2a2c38] dark:bg-[#15171f]">
                      <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-base font-bold text-[#1a1b22] dark:text-white">Interactive Task List</h2>
                        <span className="text-[11px] font-semibold text-[#757684] dark:text-[#a8aab8]">
                          Click to toggle
                        </span>
                      </div>
                      <div className="space-y-2">
                        {filteredTasks.slice(0, 5).map((task) => (
                          <label
                            key={task.id}
                            className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#f1f5f9] p-3 transition-colors hover:bg-[#f8fafc] dark:border-[#2a2c38] dark:hover:bg-[#1e202b]"
                          >
                            <input
                              type="checkbox"
                              checked={task.status === "DONE"}
                              onChange={() => toggleTaskDone(task)}
                              className="mt-0.5 h-4 w-4 rounded border-[#e4e6eb] text-[#00288e] dark:border-[#2a2c38]"
                            />
                            <div className="min-w-0 flex-1">
                              <p className={`text-sm font-semibold leading-snug ${task.status === "DONE" ? "text-[#757684] line-through dark:text-[#a8aab8]" : "text-[#1a1b22] dark:text-[#f1f0fa]"}`}>
                                {task.title}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center gap-2">
                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${PRIORITY_STYLES[task.priority].pill}`}>
                                  {PRIORITY_STYLES[task.priority].label}
                                </span>
                                {task.dueDate && (
                                  <span className="text-[10px] font-semibold text-[#757684] dark:text-[#a8aab8]">
                                    Due {formatShortDate(task.dueDate)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </label>
                        ))}
                        {showInlineAdd ? (
                          <form onSubmit={handleInlineAdd} className="mt-2 flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              value={inlineTaskTitle}
                              onChange={(e) => setInlineTaskTitle(e.target.value)}
                              placeholder="Add task title..."
                              className="min-w-[160px] flex-1 rounded-lg border border-[#e4e6eb] bg-white px-3 py-1.5 text-xs outline-none focus:border-[#00288e] dark:border-[#2a2c38] dark:bg-[#0f1117]"
                              required
                              autoFocus
                            />
                            <button type="submit" className="rounded-lg bg-[#00288e] px-3 py-1.5 text-xs font-semibold text-white dark:bg-[#3b52d9]">
                              Add
                            </button>
                            <button type="button" onClick={() => setShowInlineAdd(false)} className="rounded-lg border border-[#e4e6eb] px-3 py-1.5 text-xs font-semibold dark:border-[#2a2c38]">
                              Cancel
                            </button>
                          </form>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setShowInlineAdd(true)}
                            className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#e4e6eb] py-3 text-xs font-bold text-[#757684] hover:bg-[#f8fafc] dark:border-[#2a2c38] dark:hover:bg-[#1a1c26]"
                          >
                            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
                              <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                            </svg>
                            Add Task
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-6 dark:border-[#2a2c38] dark:bg-[#15171f]">
                      <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-base font-bold text-[#1a1b22] dark:text-white">Recent Activity</h2>
                        <span className="rounded-full bg-[#dde1ff] px-2 py-0.5 text-[10px] font-bold text-[#001453] dark:bg-[#1e40af] dark:text-[#dde1ff]">
                          Live
                        </span>
                      </div>
                      <div className="space-y-3">
                        {activities.slice(0, 6).map((act) => (
                          <div key={act.id} className="flex items-start gap-3">
                            <div
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                                act.action === "COMPLETED"
                                  ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
                                  : act.action === "MOVED"
                                  ? "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400"
                                  : "bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400"
                              }`}
                            >
                              {act.action === "COMPLETED" ? (
                                <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
                                  <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                              ) : act.action === "MOVED" ? (
                                <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
                                  <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                              ) : (
                                <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
                                  <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                                </svg>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs text-[#444653] dark:text-[#a8aab8]">{act.details}</p>
                              <span className="mt-0.5 block text-[10px] text-[#757684]/70 dark:text-[#a8aab8]/60">
                                {act.timestamp}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {[
                      { label: "Total Tasks", value: totalTasks, color: "text-[#1a1b22] dark:text-white" },
                      { label: "Todo", value: todoTasks, color: "text-gray-500" },
                      { label: "In Progress", value: inProgressTasks, color: "text-[#00288e] dark:text-[#b8c4ff]" },
                      { label: "Completed", value: completedTasks, color: "text-emerald-500" },
                    ].map((stat) => (
                      <div key={stat.label} className="rounded-xl border border-[#e2e8f0] bg-white p-4 dark:border-[#2a2c38] dark:bg-[#15171f]">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#757684] dark:text-[#a8aab8]">{stat.label}</p>
                        <p className={`mt-2 font-display text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div className="rounded-xl border border-[#e2e8f0] bg-white p-5 dark:border-[#2a2c38] dark:bg-[#15171f]">
                      <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-sm font-bold text-[#1a1b22] dark:text-white">Task Completion</h2>
                        <span className="rounded-full bg-[#dde1ff] px-2.5 py-0.5 text-xs font-semibold text-[#001453]">
                          {completionRate}% done
                        </span>
                      </div>
                      <ResponsiveContainer width="100%" height={260}>
                        <PieChart>
                          <Pie data={completionData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} paddingAngle={2}>
                            {completionData.map((_, idx) => (
                              <Cell key={idx} fill={COMPLETION_COLORS[idx]} stroke="none" />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={tooltipStyle} />
                          <Legend formatter={(v) => <span className="text-xs font-semibold text-[#757684] dark:text-[#a8aab8]">{v}</span>} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="rounded-xl border border-[#e2e8f0] bg-white p-5 dark:border-[#2a2c38] dark:bg-[#15171f]">
                      <h2 className="mb-4 text-sm font-bold text-[#1a1b22] dark:text-white">Priority Breakdown</h2>
                      <ResponsiveContainer width="100%" height={260}>
                        <BarChart data={priorityData}>
                          <XAxis dataKey="priority" stroke="#757684" fontSize={11} />
                          <YAxis stroke="#757684" fontSize={11} allowDecimals={false} />
                          <Tooltip contentStyle={tooltipStyle} />
                          <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={48}>
                            {priorityData.map((entry) => (
                              <Cell key={entry.priority} fill={PRIORITY_COLORS[entry.priority]} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* KANBAN BOARD */}
          {section === "board" && (
            <div className="space-y-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#757684] dark:text-[#a8aab8]">
                    <span>Projects</span>
                    <span>&rsaquo;</span>
                    <select
                      value={selectedProjectId}
                      onChange={(e) => setSelectedProjectId(e.target.value)}
                      className="cursor-pointer bg-transparent font-bold text-[#00288e] outline-none dark:text-[#b8c4ff]"
                    >
                      {projects.map((p) => (
                        <option key={p.id} value={p.id} className="dark:bg-[#15171f] dark:text-white">
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#1a1b22] dark:text-white md:text-3xl">
                    {activeProject?.name || "Sprint Board"}
                  </h1>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex flex-wrap gap-1">
                    {(["ALL", "HIGH", "MEDIUM", "LOW"] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setFilterPriority(p)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                          filterPriority === p
                            ? "bg-[#00288e] text-white dark:bg-[#3b52d9]"
                            : "border border-[#e2e8f0] bg-white text-[#757684] hover:bg-gray-50 dark:border-[#2a2c38] dark:bg-[#15171f] dark:text-[#a8aab8]"
                        }`}
                      >
                        {p === "ALL" ? "All" : PRIORITY_STYLES[p].label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowTaskModal(true)}
                    className="flex items-center gap-1.5 rounded-lg bg-[#00288e] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#001e70] dark:bg-[#3b52d9]"
                  >
                    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
                      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                    </svg>
                    Add Task
                  </button>
                </div>
              </div>

              <DragDropContext onDragEnd={onDragEnd}>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  {COLUMNS.map((col) => {
                    const colTasks = boardTasks.filter((t) => t.status === col.id);
                    return (
                      <div key={col.id} className="flex flex-col">
                        <div className="mb-3 flex items-center gap-2 px-1">
                          <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                          <h3 className="text-sm font-bold text-[#1a1b22] dark:text-white">{col.title}</h3>
                          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-bold text-[#757684] dark:bg-[#1a1c26] dark:text-[#a8aab8]">
                            {colTasks.length}
                          </span>
                        </div>
                        <Droppable droppableId={col.id}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.droppableProps}
                              className={`flex min-h-[240px] flex-col gap-2.5 rounded-2xl border border-[#e2e8f0]/60 bg-[#f1f5f9]/60 p-2.5 transition-colors dark:border-[#2a2c38] dark:bg-[#0b0d12] ${
                                snapshot.isDraggingOver ? "bg-[#dde1ff]/40 dark:bg-[#1e40af]/15" : ""
                              }`}
                            >
                              {colTasks.length === 0 && (
                                <p className="py-10 text-center text-xs italic text-[#757684]">
                                  Drag tasks here
                                </p>
                              )}
                              {colTasks.map((task, idx) => {
                                const assignee = INITIAL_MEMBERS.find((m) => m.id === task.assigneeId);
                                const isDone = task.status === "DONE";
                                return (
                                  <Draggable key={task.id} draggableId={task.id} index={idx}>
                                    {(dragProvided, dragSnap) => (
                                      <div
                                        ref={dragProvided.innerRef}
                                        {...dragProvided.draggableProps}
                                        {...dragProvided.dragHandleProps}
                                        onClick={() => setEditingTask(task)}
                                        className={`group cursor-pointer rounded-xl border border-[#e2e8f0] bg-white p-4 shadow-xs transition-all hover:shadow-md dark:border-[#2a2c38] dark:bg-[#15171f] ${
                                          dragSnap.isDragging ? "scale-[1.02] shadow-lg" : ""
                                        }`}
                                      >
                                        <div className="mb-2 flex items-center justify-between gap-2">
                                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${isDone ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400" : PRIORITY_STYLES[task.priority].pill}`}>
                                            {isDone ? "Completed" : PRIORITY_STYLES[task.priority].label}
                                          </span>
                                          <div className="flex items-center gap-1">
                                            {!isDone && (
                                              <button
                                                type="button"
                                                title="Mark as done"
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  moveTask(task.id, "DONE");
                                                }}
                                                className="rounded p-1 text-emerald-500 hover:bg-emerald-50 md:opacity-0 md:group-hover:opacity-100 dark:hover:bg-emerald-500/10"
                                              >
                                                <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5">
                                                  <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                              </button>
                                            )}
                                            <button
                                              type="button"
                                              title="Delete task"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                deleteTask(task.id);
                                              }}
                                              className="rounded p-1 text-rose-500 hover:bg-rose-50 md:opacity-0 md:group-hover:opacity-100 dark:hover:bg-rose-500/10"
                                            >
                                              <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5">
                                                <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                                              </svg>
                                            </button>
                                          </div>
                                        </div>
                                        <p className={`text-sm font-bold leading-snug ${isDone ? "text-[#757684] line-through dark:text-[#a8aab8]" : "text-[#1a1b22] dark:text-white"}`}>
                                          {task.title}
                                        </p>
                                        <div className="mt-3 flex items-center justify-between border-t border-[#f1f5f9] pt-2.5 dark:border-[#2a2c38]">
                                          <div className="flex items-center gap-2 text-[10px] font-bold text-[#757684] dark:text-[#a8aab8]">
                                            {task.dueDate && <span>{formatShortDate(task.dueDate)}</span>}
                                            {task.comments > 0 && <span>{task.comments} comments</span>}
                                          </div>
                                          <div
                                            title={assignee?.name || "Unassigned"}
                                            className="flex h-6 w-6 items-center justify-center rounded-full bg-[#dde1ff] text-[9px] font-bold text-[#001453] dark:bg-[#1e40af] dark:text-[#dde1ff]"
                                          >
                                            {assignee ? getInitials(assignee.name) : "??"}
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  </Draggable>
                                );
                              })}
                              {provided.placeholder}
                            </div>
                          )}
                        </Droppable>
                      </div>
                    );
                  })}
                </div>
              </DragDropContext>
            </div>
          )}

          {/* PROJECTS */}
          {section === "projects" && (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight text-[#1a1b22] dark:text-white md:text-3xl">
                    Projects
                  </h1>
                  <p className="mt-1 text-sm text-[#757684] dark:text-[#a8aab8]">
                    Select a project to inspect task progress and priorities.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowProjectModal(true)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#00288e] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#001e70] dark:bg-[#3b52d9]"
                >
                  + New Project
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs dark:border-[#2a2c38] dark:bg-[#15171f]">
                  <h2 className="mb-4 text-base font-bold text-[#1a1b22] dark:text-white">
                    All Projects ({filteredProjects.length})
                  </h2>
                  <div className="space-y-2">
                    {filteredProjects.map((project) => {
                      const progress = projectProgress(project.id);
                      return (
                        <button
                          key={project.id}
                          type="button"
                          onClick={() => setSelectedProjectId(project.id)}
                          className={`w-full rounded-xl border p-4 text-left transition-all ${
                            activeProject?.id === project.id
                              ? "border-[#00288e] bg-[#dde1ff]/30 dark:border-[#b8c4ff] dark:bg-[#1e40af]/20"
                              : "border-[#e2e8f0] hover:bg-[#f8fafc] dark:border-[#2a2c38] dark:hover:bg-[#1e202b]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-bold text-[#1a1b22] dark:text-white">{project.name}</h3>
                            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${PRIORITY_STYLES[project.priority].pill}`}>
                              {PRIORITY_STYLES[project.priority].label}
                            </span>
                          </div>
                          <div className="mt-2 h-1.5 w-full rounded-full bg-[#e2e8f0] dark:bg-[#2a2c38]">
                            <div className="h-full rounded-full bg-[#00288e] dark:bg-[#b8c4ff]" style={{ width: `${progress}%` }} />
                          </div>
                          <p className="mt-1.5 text-[10px] font-bold text-[#757684] dark:text-[#a8aab8]">
                            {progress}% complete
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {activeProject && (
                  <div className="rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-xs sm:p-6 lg:col-span-2 dark:border-[#2a2c38] dark:bg-[#15171f]">
                    <div className="mb-6 flex flex-col items-start justify-between gap-3 sm:flex-row">
                      <div>
                        <h2 className="font-display text-xl font-bold text-[#1a1b22] dark:text-white">
                          {activeProject.name}
                        </h2>
                        <p className="mt-1 text-sm text-[#757684] dark:text-[#a8aab8]">
                          {activeProject.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSection("board")}
                        className="rounded-lg bg-[#dde1ff] px-3 py-1.5 text-xs font-bold text-[#001453] hover:opacity-90 dark:bg-[#1e40af] dark:text-[#dde1ff]"
                      >
                        Open on Board
                      </button>
                    </div>

                    <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {[
                        { label: "Total", value: activeProjectTasks.length, color: "text-[#1a1b22] dark:text-white" },
                        { label: "Todo", value: activeProjectTasks.filter((t) => t.status === "TODO").length, color: "text-gray-500" },
                        { label: "In Progress", value: activeProjectTasks.filter((t) => t.status === "IN_PROGRESS").length, color: "text-[#00288e] dark:text-[#b8c4ff]" },
                        { label: "Done", value: activeProjectTasks.filter((t) => t.status === "DONE").length, color: "text-emerald-500" },
                      ].map((s) => (
                        <div key={s.label} className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3 text-center dark:border-[#2a2c38] dark:bg-[#0b0d12]">
                          <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#757684] dark:text-[#a8aab8]">
                            {s.label}
                          </p>
                        </div>
                      ))}
                    </div>

                    <h3 className="mb-3 text-sm font-bold text-[#1a1b22] dark:text-white">
                      Tasks ({activeProjectTasks.length})
                    </h3>
                    <div className="space-y-2">
                      {activeProjectTasks.length === 0 ? (
                        <p className="rounded-lg border border-dashed border-[#e2e8f0] py-8 text-center text-xs text-[#757684] dark:border-[#2a2c38]">
                          No tasks in this project yet. Add one from the Board!
                        </p>
                      ) : (
                        activeProjectTasks.map((task) => (
                          <div
                            key={task.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#f1f5f9] p-3 hover:bg-[#f8fafc] dark:border-[#2a2c38] dark:hover:bg-[#1e202b]"
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={task.status === "DONE"}
                                onChange={() => toggleTaskDone(task)}
                                className="h-4 w-4 rounded border-[#e4e6eb] text-[#00288e]"
                              />
                              <span className={`text-sm font-medium ${task.status === "DONE" ? "text-[#757684] line-through dark:text-[#a8aab8]" : "text-[#1a1b22] dark:text-white"}`}>
                                {task.title}
                              </span>
                            </div>
                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${PRIORITY_STYLES[task.priority].pill}`}>
                              {PRIORITY_STYLES[task.priority].label}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* WORKSPACES */}
          {section === "workspaces" && (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight text-[#1a1b22] dark:text-white md:text-3xl">
                    Workspaces
                  </h1>
                  <p className="mt-1 text-sm text-[#757684] dark:text-[#a8aab8]">
                    Organize projects and collaborate with your team.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowWorkspaceModal(true)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#00288e] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#001e70] dark:bg-[#3b52d9]"
                >
                  + Create Workspace
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {workspaces.map((ws) => {
                  const wsProjects = projects.filter((p) => p.workspaceId === ws.id).length;
                  return (
                    <button
                      key={ws.id}
                      type="button"
                      onClick={() => setSection("projects")}
                      className="group flex flex-col rounded-xl border border-[#e2e8f0] bg-white p-5 text-left shadow-xs transition-all hover:border-[#00288e]/30 hover:shadow-md dark:border-[#2a2c38] dark:bg-[#15171f] dark:hover:border-[#3b52d9]/40"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#dde1ff] text-sm font-bold text-[#001453] dark:bg-[#1e40af] dark:text-[#dde1ff]">
                          {ws.name.charAt(0).toUpperCase()}
                        </div>
                        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-[#757684] transition-transform group-hover:translate-x-0.5">
                          <path d="M5 12h14m-7-7l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                      <h3 className="mt-3 font-display text-sm font-bold text-[#1a1b22] dark:text-white">
                        {ws.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-[#757684] dark:text-[#a8aab8]">
                        {ws.description}
                      </p>
                      <div className="mt-auto flex items-center gap-4 pt-4 text-[10px] font-bold text-[#757684] dark:text-[#a8aab8]">
                        <span>{ws.members} members</span>
                        <span>{wsProjects} projects</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TEAM */}
          {section === "team" && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-[#1a1b22] dark:text-white md:text-3xl">
                  Team Members
                </h1>
                <p className="mt-1 text-sm text-[#757684] dark:text-[#a8aab8]">
                  Role-based access control across your FlowForge workspace.
                </p>
              </div>

              <div className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white shadow-xs dark:border-[#2a2c38] dark:bg-[#15171f]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[540px] text-left text-sm">
                    <thead className="border-b border-[#e2e8f0] bg-[#f8fafc] text-[10px] font-bold uppercase tracking-wider text-[#757684] dark:border-[#2a2c38] dark:bg-[#0f1117] dark:text-[#a8aab8]">
                      <tr>
                        <th className="px-5 py-3">Member</th>
                        <th className="px-5 py-3">Role</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3 text-right">Assigned Tasks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f1f5f9] dark:divide-[#2a2c38]">
                      {INITIAL_MEMBERS.map((m) => (
                        <tr key={m.id} className="hover:bg-[#f8fafc] dark:hover:bg-[#1a1c26]">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#dde1ff] text-xs font-bold text-[#001453] dark:bg-[#1e40af] dark:text-[#dde1ff]">
                                {getInitials(m.name)}
                              </div>
                              <div>
                                <p className="font-semibold text-[#1a1b22] dark:text-white">{m.name}</p>
                                <p className="text-xs text-[#757684] dark:text-[#a8aab8]">{m.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="rounded-full bg-[#dde1ff] px-2.5 py-0.5 text-[10px] font-bold text-[#001453] dark:bg-[#1e40af] dark:text-[#dde1ff]">
                              {m.role}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${m.status === "ACTIVE" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" : "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"}`}>
                              {m.status}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right font-bold text-[#1a1b22] dark:text-white">
                            {tasks.filter((t) => t.assigneeId === m.id).length}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Add Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-2xl dark:border-[#2a2c38] dark:bg-[#15171f]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">New Demo Task</h3>
              <button type="button" onClick={() => setShowTaskModal(false)} className="rounded-full p-1 text-[#757684] hover:bg-gray-100 dark:hover:bg-[#1e202b]">
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              </button>
            </div>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold">Title</label>
                <input type="text" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="e.g. Polish mobile navigation" className="w-full rounded-lg border border-[#e4e6eb] bg-white px-3 py-2 text-sm outline-none focus:border-[#00288e] dark:border-[#2a2c38] dark:bg-[#0f1117]" required />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Priority</label>
                  <select value={taskPriority} onChange={(e) => setTaskPriority(e.target.value as Priority)} className="w-full rounded-lg border border-[#e4e6eb] bg-white px-3 py-2 text-sm outline-none dark:border-[#2a2c38] dark:bg-[#0f1117]">
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Due Date</label>
                  <input type="date" value={taskDueDate} onChange={(e) => setTaskDueDate(e.target.value)} className="w-full rounded-lg border border-[#e4e6eb] bg-white px-3 py-2 text-sm outline-none dark:border-[#2a2c38] dark:bg-[#0f1117]" />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Assignee</label>
                <select value={taskAssignee} onChange={(e) => setTaskAssignee(e.target.value)} className="w-full rounded-lg border border-[#e4e6eb] bg-white px-3 py-2 text-sm outline-none dark:border-[#2a2c38] dark:bg-[#0f1117]">
                  {INITIAL_MEMBERS.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowTaskModal(false)} className="rounded-lg border border-[#e4e6eb] px-4 py-2 text-xs font-semibold dark:border-[#2a2c38]">Cancel</button>
                <button type="submit" className="rounded-lg bg-[#00288e] px-4 py-2 text-xs font-semibold text-white dark:bg-[#3b52d9]">Add Task</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Task Modal */}
      {editingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-2xl dark:border-[#2a2c38] dark:bg-[#15171f]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Edit Demo Task</h3>
              <button type="button" onClick={() => setEditingTask(null)} className="rounded-full p-1 text-[#757684] hover:bg-gray-100 dark:hover:bg-[#1e202b]">
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              </button>
            </div>
            <form onSubmit={handleSaveEditTask} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold">Title</label>
                <input type="text" value={editingTask.title} onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })} className="w-full rounded-lg border border-[#e4e6eb] bg-white px-3 py-2 text-sm outline-none focus:border-[#00288e] dark:border-[#2a2c38] dark:bg-[#0f1117]" required />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Status</label>
                  <select value={editingTask.status} onChange={(e) => setEditingTask({ ...editingTask, status: e.target.value as Status })} className="w-full rounded-lg border border-[#e4e6eb] bg-white px-3 py-2 text-sm outline-none dark:border-[#2a2c38] dark:bg-[#0f1117]">
                    <option value="TODO">Todo</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="DONE">Done</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Priority</label>
                  <select value={editingTask.priority} onChange={(e) => setEditingTask({ ...editingTask, priority: e.target.value as Priority })} className="w-full rounded-lg border border-[#e4e6eb] bg-white px-3 py-2 text-sm outline-none dark:border-[#2a2c38] dark:bg-[#0f1117]">
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Description</label>
                <textarea rows={3} value={editingTask.description} onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })} className="w-full resize-none rounded-lg border border-[#e4e6eb] bg-white px-3 py-2 text-sm outline-none focus:border-[#00288e] dark:border-[#2a2c38] dark:bg-[#0f1117]" />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setEditingTask(null)} className="rounded-lg border border-[#e4e6eb] px-4 py-2 text-xs font-semibold dark:border-[#2a2c38]">Cancel</button>
                <button type="submit" className="rounded-lg bg-[#00288e] px-4 py-2 text-xs font-semibold text-white dark:bg-[#3b52d9]">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Workspace Modal */}
      {showWorkspaceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-2xl dark:border-[#2a2c38] dark:bg-[#15171f]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Create Demo Workspace</h3>
              <button type="button" onClick={() => setShowWorkspaceModal(false)} className="rounded-full p-1 text-[#757684] hover:bg-gray-100 dark:hover:bg-[#1e202b]">
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              </button>
            </div>
            <form onSubmit={handleCreateWorkspace} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold">Name</label>
                <input type="text" value={wsName} onChange={(e) => setWsName(e.target.value)} placeholder="e.g. Mobile Platform" className="w-full rounded-lg border border-[#e4e6eb] bg-white px-3 py-2 text-sm outline-none focus:border-[#00288e] dark:border-[#2a2c38] dark:bg-[#0f1117]" required />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Description</label>
                <textarea rows={3} value={wsDesc} onChange={(e) => setWsDesc(e.target.value)} placeholder="What is this workspace for?" className="w-full resize-none rounded-lg border border-[#e4e6eb] bg-white px-3 py-2 text-sm outline-none focus:border-[#00288e] dark:border-[#2a2c38] dark:bg-[#0f1117]" />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowWorkspaceModal(false)} className="rounded-lg border border-[#e4e6eb] px-4 py-2 text-xs font-semibold dark:border-[#2a2c38]">Cancel</button>
                <button type="submit" className="rounded-lg bg-[#00288e] px-4 py-2 text-xs font-semibold text-white dark:bg-[#3b52d9]">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Project Modal */}
      {showProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-2xl dark:border-[#2a2c38] dark:bg-[#15171f]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Create Demo Project</h3>
              <button type="button" onClick={() => setShowProjectModal(false)} className="rounded-full p-1 text-[#757684] hover:bg-gray-100 dark:hover:bg-[#1e202b]">
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              </button>
            </div>
            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold">Project Name</label>
                <input type="text" value={projName} onChange={(e) => setProjName(e.target.value)} placeholder="e.g. Q2 Billing Portal" className="w-full rounded-lg border border-[#e4e6eb] bg-white px-3 py-2 text-sm outline-none focus:border-[#00288e] dark:border-[#2a2c38] dark:bg-[#0f1117]" required />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Priority</label>
                <select value={projPriority} onChange={(e) => setProjPriority(e.target.value as Priority)} className="w-full rounded-lg border border-[#e4e6eb] bg-white px-3 py-2 text-sm outline-none dark:border-[#2a2c38] dark:bg-[#0f1117]">
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Description</label>
                <textarea rows={3} value={projDesc} onChange={(e) => setProjDesc(e.target.value)} placeholder="Briefly describe this project..." className="w-full resize-none rounded-lg border border-[#e4e6eb] bg-white px-3 py-2 text-sm outline-none focus:border-[#00288e] dark:border-[#2a2c38] dark:bg-[#0f1117]" />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowProjectModal(false)} className="rounded-lg border border-[#e4e6eb] px-4 py-2 text-xs font-semibold dark:border-[#2a2c38]">Cancel</button>
                <button type="submit" className="rounded-lg bg-[#00288e] px-4 py-2 text-xs font-semibold text-white dark:bg-[#3b52d9]">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

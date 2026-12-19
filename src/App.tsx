import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, Archive, ArrowUpRight, Bell, Bot, Box, ChevronDown,
  ChevronRight, CircleHelp, Clock3, Command, Folder, FolderPlus,
  Gauge, GitBranch, HardDrive, LayoutDashboard, MessageSquare,
  MoreHorizontal, Plus, Search, Settings2, ShieldCheck, Users,
  Wrench, X, Download, Upload
} from "lucide-react";

type WorkspaceFolder = { id: number; name: string; team: string; parentId: number | null; };

type Project = {
  id: number;
  name: string;
  team: string;
  subsystem: string;
  description: string;
  status: "In progress" | "Review" | "Ready";
  updated: string;
  people: string[];
};

const initialProjects: Project[] = [
  { id: 1, name: "2027 Competition Robot", team: "Team 1810", subsystem: "Main assembly", description: "Official robot assembly and subsystem integration.", status: "In progress", updated: "Updated 18 min ago", people: ["CE", "JM", "AK"] },
  { id: 2, name: "Drivetrain V2", team: "Team 1810", subsystem: "Drivetrain", description: "Swerve layout, frame packaging, and mounting.", status: "Review", updated: "Updated 1 hour ago", people: ["JM", "RS"] },
  { id: 3, name: "Shooter Prototype", team: "Team 1810", subsystem: "Shooter", description: "Flywheel, hood, feeding path, and mounting study.", status: "In progress", updated: "Updated 3 hours ago", people: ["CE", "AK"] },
  { id: 4, name: "Intake Concept A", team: "Team 9316", subsystem: "Intake", description: "Prototype intake geometry and game-piece handling.", status: "Ready", updated: "Updated yesterday", people: ["TL", "MW"] },
];

const subsystems = ["Main assembly", "Drivetrain", "Intake", "Shooter", "Elevator", "Climber", "Electrical", "Personal projects"];

function App() {
  const [team, setTeam] = useState("All teams");
  const [activeNav, setActiveNav] = useState("Overview");
  const [query, setQuery] = useState("");
  const [storageWarning, setStorageWarning] = useState("");
  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const saved = window.localStorage.getItem("frc-workspace-projects");
      return saved ? (JSON.parse(saved) as Project[]) : initialProjects;
    } catch {
      return initialProjects;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem("frc-workspace-projects", JSON.stringify(projects));
      setStorageWarning("");
    } catch {
      setStorageWarning("Browser storage is full or unavailable. Your latest changes may not be saved.");
    }
  }, [projects]);
  const [folders, setFolders] = useState<WorkspaceFolder[]>(() => {
    try { const saved = window.localStorage.getItem("frc-workspace-folders"); return saved ? (JSON.parse(saved) as WorkspaceFolder[]) : [{ id: 1, name: "Personal projects", team: "Team 1810", parentId: null }, { id: 2, name: "Personal projects", team: "Team 9316", parentId: null }]; } catch { return []; }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem("frc-workspace-folders", JSON.stringify(folders));
      setStorageWarning("");
    } catch {
      setStorageWarning("Browser storage is full or unavailable. Your latest changes may not be saved.");
    }
  }, [folders]);
  const [showFolderCreate, setShowFolderCreate] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [folderTeam, setFolderTeam] = useState("Team 1810");
  const [folderParent, setFolderParent] = useState("root");
  const [showCreate, setShowCreate] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectSubsystem, setProjectSubsystem] = useState("Personal projects");
  const [projectTeam, setProjectTeam] = useState("Team 1810");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const backupInput = useRef<HTMLInputElement>(null);
  const [backupMessage, setBackupMessage] = useState("");

  function exportBackup() {
    const backup = { format: "frc-workspace-backup", version: 1, exportedAt: new Date().toISOString(), projects, folders };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = `frc-workspace-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click(); URL.revokeObjectURL(url);
    setBackupMessage("Backup downloaded. Keep this file somewhere safe.");
  }

  function importBackup(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (data.format !== "frc-workspace-backup" || !Array.isArray(data.projects) || !Array.isArray(data.folders)) throw new Error("Invalid backup");
        if (!data.projects.every((p: any) => Number.isFinite(p.id) && typeof p.name === "string" && typeof p.team === "string" && typeof p.subsystem === "string")) throw new Error("Invalid projects");
        if (!data.folders.every((folder: any) => Number.isFinite(folder.id) && typeof folder.name === "string" && typeof folder.team === "string")) throw new Error("Invalid folders");
        if (!window.confirm("Replace the projects and folders saved in this browser with the backup?")) return;
        setProjects(data.projects); setFolders(data.folders); setBackupMessage("Backup restored in this browser.");
      } catch { setBackupMessage("That file is not a valid FRC Workspace backup."); }
    };
    reader.readAsText(file);
  }

  const filtered = useMemo(() => projects.filter((p) =>
    (team === "All teams" || p.team === team) &&
    [p.name, p.subsystem, p.description, p.team].join(" ").toLowerCase().includes(query.toLowerCase())
  ), [projects, team, query]);

  function createFolder() {
    if (!folderName.trim()) return;
    setFolders(items => [...items, { id: Date.now(), name: folderName.trim(), team: folderTeam, parentId: folderParent === "root" ? null : Number(folderParent) }]);
    setFolderName(""); setFolderParent("root"); setShowFolderCreate(false); setActiveNav("Team folders");
  }

  function duplicateProject(project: Project) {
    const copy: Project = { ...project, id: Date.now(), name: project.name + " Copy", updated: "Copied just now", people: ["CE"] };
    setProjects(items => [copy, ...items]);
    setSelectedProject(copy);
  }

  function renameProject(project: Project) {
    const nextName = window.prompt("Enter a new project name", project.name);
    if (!nextName?.trim()) return;
    const updated = { ...project, name: nextName.trim(), updated: "Renamed just now" };
    setProjects(items => items.map(item => item.id === project.id ? updated : item));
    setSelectedProject(updated);
  }

  function moveProject(project: Project, destination: string) {
    const updated = { ...project, subsystem: destination, updated: "Moved just now" };
    setProjects(items => items.map(item => item.id === project.id ? updated : item));
    setSelectedProject(updated);
  }

  function deleteProject(project: Project) {
    if (!window.confirm(`Delete "${project.name}" from this browser? This cannot be undone here.`)) return;
    setProjects(items => items.filter(item => item.id !== project.id));
    setSelectedProject(null);
  }

  function createProject() {
    if (!projectName.trim()) return;
    const next: Project = {
      id: Date.now(), name: projectName.trim(), team: projectTeam,
      subsystem: projectSubsystem, description: "New workspace project. Add a description when you open it.",
      status: "In progress", updated: "Created just now", people: ["CE"]
    };
    setProjects((items) => [next, ...items]);
    setShowCreate(false);
    setProjectName("");
    setActiveNav("Projects");
  }

  const navItems = [
    { label: "Overview", icon: LayoutDashboard },
    { label: "Projects", icon: Box },
    { label: "Team folders", icon: Folder },
    { label: "Hardware library", icon: Wrench },
    { label: "Engineering notes", icon: Archive },
    { label: "Testing & results", icon: Activity },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><Command size={19}/></div><div><strong>FRC Workspace</strong><span>Engineering hub</span></div></div>
        <div className="team-select"><span className="team-dot"/><select value={team} onChange={(e) => setTeam(e.target.value)} aria-label="Select team"><option>All teams</option><option>Team 1810</option><option>Team 9316</option></select><ChevronDown size={15}/></div>
        <div className="side-label">WORKSPACE</div>
        <nav>{navItems.map(({label, icon: Icon}) => <button key={label} className={activeNav === label ? "nav-item active" : "nav-item"} onClick={() => {setActiveNav(label); setSelectedProject(null);}}><Icon size={17}/><span>{label}</span>{label === "Projects" && <span className="nav-count">{filtered.length}</span>}</button>)}</nav>
        <div className="side-label folder-heading"><span>SUBSYSTEMS</span><button title="Subsystem folders are managed by the workspace owner"><Plus size={15}/></button></div>
        <div className="folder-list">{subsystems.map((s) => <button key={s} onClick={() => {setActiveNav("Team folders"); setQuery(s === "Personal projects" ? "" : s);}}><Folder size={15}/>{s}</button>)}</div>
        <div className="sidebar-bottom"><div className="storage"><div className="storage-title"><HardDrive size={15}/> Workspace storage</div><div className="storage-track"><span/></div><small>{storageWarning || "Saved in this browser · not shared yet"}</small></div><button className="nav-item" onClick={() => setActiveNav("Settings")}><Settings2 size={17}/>Settings</button><button className="nav-item" onClick={() => setActiveNav("Help & guide")}><CircleHelp size={17}/>Help & guide</button></div>
        <div className="profile"><div className="avatar avatar-blue">CE</div><div className="profile-text"><strong>Workspace owner</strong><span>Administrator · Demo</span></div><MoreHorizontal size={18}/></div>
      </aside>

      <main className="main">
        <header className="topbar"><div className="breadcrumbs">Workspace <ChevronRight size={14}/><strong>{activeNav}</strong></div><div className="top-actions"><div className="search"><Search size={16}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search projects, parts, notes..." /><kbd>⌘ K</kbd></div><button className="icon-button" title="Notifications (not enabled in this prototype)"><Bell size={18}/></button><div className="avatar avatar-blue">CE</div></div></header>
        <div className="content">
          {activeNav === "Overview" || activeNav === "Projects" || activeNav === "Team folders" ? <>
            <div className="welcome-row"><div><div className="eyebrow">ROBOTICS ENGINEERING · 2027 SEASON</div><h1>{activeNav === "Overview" ? "Workspace overview" : activeNav}</h1><p className="subtitle">A shared place for both teams to design, organize, and learn.</p></div><div className="welcome-actions">{activeNav === "Team folders" && <button className="secondary-button" onClick={() => setShowFolderCreate(true)}><FolderPlus size={16}/> New folder</button>}<button className="primary-button" onClick={() => setShowCreate(true)}><Plus size={17}/> New project</button></div></div>
            <div className="stats-grid">
              <div className="stat-card"><div className="stat-icon violet"><Box size={18}/></div><div><span>Active projects</span><strong>{projects.filter(p => p.status === "In progress").length + 8}</strong><small>Across both teams</small></div></div>
              <div className="stat-card"><div className="stat-icon green"><Users size={18}/></div><div><span>Teams connected</span><strong>2</strong><small>1810 and 9316</small></div></div>
              <div className="stat-card"><div className="stat-icon orange"><GitBranch size={18}/></div><div><span>Recent revisions</span><strong>24</strong><small>Demo activity data</small></div></div>
              <div className="stat-card"><div className="stat-icon blue"><ShieldCheck size={18}/></div><div><span>Access model</span><strong>Role-based</strong><small>Admin-managed access</small></div></div>
            </div>
            {activeNav === "Team folders" && <section className="folder-manager"><div className="section-heading"><div><h2>Workspace folders</h2><p>Create folders and nested folders for organizing design work.</p></div></div><div className="folder-cards">{folders.filter(f => team === "All teams" || f.team === team).map(f => <div className="folder-card" key={f.id}><Folder size={18}/><div><strong>{f.name}</strong><small>{f.team} · {f.parentId === null ? "Top-level folder" : "Subfolder"}</small></div><span>{folders.filter(child => child.parentId === f.id).length} subfolders</span></div>)}</div></section>}<div className="section-heading"><div><h2>{activeNav === "Overview" ? "Recent projects" : activeNav === "Team folders" ? "Projects in workspace" : "All projects"}</h2><p>Projects visible to your workspace</p></div><button className="text-button" onClick={() => setActiveNav("Projects")}>View all <ArrowUpRight size={15}/></button></div>
            <div className="project-grid">{filtered.map((p) => <button className="project-card" key={p.id} onClick={() => setSelectedProject(p)}><div className="project-card-top"><div className="project-symbol"><Box size={19}/></div><span className={"status status-" + p.status.toLowerCase().replace(" ", "-")}>{p.status}</span><MoreHorizontal size={18} className="more"/></div><div className="project-team">{p.team} <span>·</span> {p.subsystem}</div><h3>{p.name}</h3><p>{p.description}</p><div className="project-footer"><div className="avatar-stack">{p.people.map((person, i) => <span className={"mini-avatar mini-" + i} key={person}>{person}</span>)}</div><span><Clock3 size={13}/>{p.updated}</span></div></button>)}
              {filtered.length === 0 && <div className="empty-state"><Search size={24}/><strong>No matching projects</strong><span>Try another search or switch teams.</span></div>}
            </div>
            <div className="lower-grid"><section className="panel"><div className="panel-heading"><div><h2>Team activity</h2><p>Latest workspace updates</p></div><span className="live-dot">DEMO DATA</span></div><div className="activity-item"><div className="activity-avatar avatar-blue">CE</div><div><strong>Creighton</strong> created <b>Shooter Prototype</b><small>Team 1810 · 3 hours ago</small></div></div><div className="activity-item"><div className="activity-avatar avatar-green">TL</div><div><strong>Team 9316</strong> updated <b>Intake Concept A</b><small>Team 9316 · Yesterday</small></div></div><div className="activity-item"><div className="activity-avatar avatar-purple">JM</div><div><strong>Jordan</strong> added a revision to <b>Drivetrain V2</b><small>Team 1810 · Yesterday</small></div></div></section>
              <section className="panel assistant-panel"><div className="assistant-icon"><Bot size={21}/></div><div><div className="eyebrow">ENGINEERING ASSISTANT</div><h2>Design with fewer surprises.</h2><p>Get help planning mechanisms, checking dimensions, and documenting engineering decisions.</p><button className="secondary-button" onClick={() => setActiveNav("AI assistant")}>Explore assistant <ArrowUpRight size={15}/></button></div></section></div>
          </> : activeNav === "Settings" ? <div className="settings-page"><div className="eyebrow">WORKSPACE SETTINGS</div><h1>Settings & data safety</h1><p className="subtitle">Protect the work saved in this browser while cloud storage is being built.</p><section className="panel backup-panel"><div className="panel-heading"><div><h2>Backup and restore</h2><p>Export projects and folders to a file, or restore a previous backup.</p></div><HardDrive size={20}/></div><div className="backup-actions"><button className="primary-button" onClick={exportBackup}><Download size={16}/> Download backup</button><button className="secondary-button" onClick={() => backupInput.current?.click()}><Upload size={16}/> Restore backup</button><input ref={backupInput} type="file" accept="application/json,.json" hidden onChange={e => { importBackup(e.target.files?.[0]); e.currentTarget.value = ""; }}/></div>{backupMessage && <p className="backup-message">{backupMessage}</p>}<div className="notice"><ShieldCheck size={18}/><span>Backups contain project names, descriptions, teams, subsystem assignments, and folder structure. They do not include CAD files. Restoring replaces the current browser data.</span></div></section><section className="panel backup-panel"><h2>Current storage status</h2><p>Data is currently saved only in this browser. Other students cannot see changes, and clearing browser data may remove them.</p><p className="storage-status">{storageWarning || "Browser storage is available; cloud sharing is not connected."}</p></section></div> : <div className="placeholder-page"><div className="placeholder-icon"><Settings2 size={25}/></div><div className="eyebrow">WORKSPACE MODULE</div><h1>{activeNav}</h1><p>This section is part of the planned workspace. The current build establishes the dashboard and project organization first.</p><div className="notice"><ShieldCheck size={18}/><span>Prototype mode: account security, shared database, CAD editing, and live collaboration are not connected yet.</span></div><button className="secondary-button" onClick={() => setActiveNav("Overview")}>Back to overview</button></div>}
        </div>
      </main>

      {selectedProject && <div className="drawer-backdrop" onClick={() => setSelectedProject(null)}><section className="project-drawer" onClick={(e) => e.stopPropagation()}><button className="close-button" onClick={() => setSelectedProject(null)}><X size={19}/></button><div className="project-symbol large"><Box size={24}/></div><div className="eyebrow">{selectedProject.team} · {selectedProject.subsystem}</div><h2>{selectedProject.name}</h2><p>{selectedProject.description}</p><div className="drawer-section"><h3>Project management</h3><div className="drawer-actions"><button className="secondary-button" onClick={() => renameProject(selectedProject)}>Rename</button><button className="secondary-button" onClick={() => duplicateProject(selectedProject)}>Make independent copy</button><button className="secondary-button danger-button" onClick={() => deleteProject(selectedProject)}>Delete project</button></div><label className="drawer-move-label">Move project to<select value={selectedProject.subsystem} onChange={(e) => moveProject(selectedProject, e.target.value)}>{subsystems.map(item => <option key={item}>{item}</option>)}</select></label></div><div className="drawer-section"><h3>Project workspace</h3><div className="drawer-row"><Folder size={17}/> Files and CAD models <span>Coming next</span></div><div className="drawer-row"><MessageSquare size={17}/> Discussion <span>Coming next</span></div><div className="drawer-row"><GitBranch size={17}/> Version history <span>Coming next</span></div></div><div className="notice"><ShieldCheck size={17}/> Project access and editing permissions will be enforced by the real account system in a later stage.</div></section></div>}

      {showFolderCreate && <div className="modal-backdrop" onClick={() => setShowFolderCreate(false)}><section className="modal" onClick={(e) => e.stopPropagation()}><div className="modal-head"><div><div className="eyebrow">FOLDER ORGANIZATION</div><h2>Create a folder</h2></div><button className="close-button" onClick={() => setShowFolderCreate(false)}><X size={19}/></button></div><label>Folder name<input autoFocus value={folderName} onChange={(e) => setFolderName(e.target.value)} placeholder="e.g. Intake experiments"/></label><label>Team<select value={folderTeam} onChange={(e) => setFolderTeam(e.target.value)}><option>Team 1810</option><option>Team 9316</option></select></label><label>Inside folder<select value={folderParent} onChange={(e) => setFolderParent(e.target.value)}><option value="root">Top level</option>{folders.filter(f => f.team === folderTeam).map(f => <option value={String(f.id)} key={f.id}>{f.name}</option>)}</select></label><div className="modal-note"><FolderPlus size={16}/> Folders are saved in this browser. Official subsystem folders remain managed separately.</div><div className="modal-actions"><button className="secondary-button" onClick={() => setShowFolderCreate(false)}>Cancel</button><button className="primary-button" disabled={!folderName.trim()} onClick={createFolder}><Plus size={16}/> Create folder</button></div></section></div>}{showCreate && <div className="modal-backdrop" onClick={() => setShowCreate(false)}><section className="modal" onClick={(e) => e.stopPropagation()}><div className="modal-head"><div><div className="eyebrow">WORKSPACE</div><h2>Create a project</h2></div><button className="close-button" onClick={() => setShowCreate(false)}><X size={19}/></button></div><label>Project name<input autoFocus value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="e.g. Elevator prototype"/></label><label>Team<select value={projectTeam} onChange={(e) => setProjectTeam(e.target.value)}><option>Team 1810</option><option>Team 9316</option></select></label><label>Save in<select value={projectSubsystem} onChange={(e) => setProjectSubsystem(e.target.value)}>{subsystems.map(s => <option key={s}>{s}</option>)}</select></label><div className="modal-note"><FolderPlus size={16}/> This creates a demo project card in this browser session. Shared saving is not connected yet.</div><div className="modal-actions"><button className="secondary-button" onClick={() => setShowCreate(false)}>Cancel</button><button className="primary-button" disabled={!projectName.trim()} onClick={createProject}><Plus size={16}/> Create project</button></div></section></div>}
    </div>
  );
}

export default App;
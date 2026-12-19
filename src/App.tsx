import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, Archive, ArrowUpRight, Bell, Bot, Box, ChevronDown,
  ChevronRight, CircleHelp, Clock3, Command, Folder, FolderPlus,
  Gauge, GitBranch, HardDrive, LayoutDashboard, MessageSquare,
  MoreHorizontal, Plus, Search, Settings2, ShieldCheck, Users,
  Wrench, X, Download, Upload, Cpu, ExternalLink, Send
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
  cadUrl?: string;
  folderId?: number;
};

const initialProjects: Project[] = [
  { id: 1, name: "2027 Competition Robot", team: "Team 1810", subsystem: "Main assembly", description: "Official robot assembly and subsystem integration.", status: "In progress", updated: "Updated 18 min ago", people: ["CE", "JM", "AK"] },
  { id: 2, name: "Drivetrain V2", team: "Team 1810", subsystem: "Drivetrain", description: "Swerve layout, frame packaging, and mounting.", status: "Review", updated: "Updated 1 hour ago", people: ["JM", "RS"] },
  { id: 3, name: "Shooter Prototype", team: "Team 1810", subsystem: "Shooter", description: "Flywheel, hood, feeding path, and mounting study.", status: "In progress", updated: "Updated 3 hours ago", people: ["CE", "AK"] },
  { id: 4, name: "Intake Concept A", team: "Team 9316", subsystem: "Intake", description: "Prototype intake geometry and game-piece handling.", status: "Ready", updated: "Updated yesterday", people: ["TL", "MW"] },
];

const defaultSubsystems = ["Main assembly", "Drivetrain", "Intake", "Shooter", "Elevator", "Climber", "Electrical", "Personal projects"];
type WorkspacePerson = { id:number; name:string; username:string; team:string; role:"Designer"|"Viewer"; grants:string[]; enabled:boolean; };

function App() {
  const [team, setTeam] = useState("All teams");
  const [activeNav, setActiveNav] = useState("Overview");
  const [subsystems,setSubsystems]=useState<string[]>(()=>{try{return JSON.parse(localStorage.getItem("frc-workspace-subsystems")||"null")||defaultSubsystems}catch{return defaultSubsystems}});
  const [people,setPeople]=useState<WorkspacePerson[]>(()=>{try{return JSON.parse(localStorage.getItem("frc-workspace-people")||"[]")}catch{return []}});
  const [personName,setPersonName]=useState(""); const [personUsername,setPersonUsername]=useState(""); const [personTeam,setPersonTeam]=useState("Team 1810"); const [personRole,setPersonRole]=useState<"Designer"|"Viewer">("Viewer"); const [personGrants,setPersonGrants]=useState<string[]>([]);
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

  useEffect(()=>{try{localStorage.setItem("frc-workspace-subsystems",JSON.stringify(subsystems))}catch{}},[subsystems]);
  useEffect(()=>{try{localStorage.setItem("frc-workspace-people",JSON.stringify(people))}catch{}},[people]);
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
  const [projectDescription, setProjectDescription] = useState("");
  const [projectCadUrl, setProjectCadUrl] = useState("");
  const [projectSubsystem, setProjectSubsystem] = useState("Personal projects");
  const [projectTeam, setProjectTeam] = useState("Team 1810");
  const [projectFolderId, setProjectFolderId] = useState("none");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const backupInput = useRef<HTMLInputElement>(null);
  const [backupMessage, setBackupMessage] = useState("");
  const [notes,setNotes]=useState<{id:number;title:string;body:string;team:string;date:string}[]>(()=>{try{return JSON.parse(localStorage.getItem("frc-workspace-notes")||"[]")}catch{return []}});
  const [tests,setTests]=useState<{id:number;name:string;mechanism:string;result:string;details:string;team:string;date:string}[]>(()=>{try{return JSON.parse(localStorage.getItem("frc-workspace-tests")||"[]")}catch{return []}});
  const [noteTitle,setNoteTitle]=useState(""); const [noteBody,setNoteBody]=useState("");
  const [testName,setTestName]=useState(""); const [testMechanism,setTestMechanism]=useState("Drivetrain"); const [testResult,setTestResult]=useState("Pass"); const [testDetails,setTestDetails]=useState("");
  const [assistantPrompt,setAssistantPrompt]=useState(""); const [assistantReply,setAssistantReply]=useState("");
  const [discussions,setDiscussions]=useState<{id:number;projectId:number;author:string;body:string;date:string}[]>(()=>{try{return JSON.parse(localStorage.getItem("frc-workspace-discussions")||"[]")}catch{return []}});
  const [commentDraft,setCommentDraft]=useState("");
  const [projectFiles,setProjectFiles]=useState<{id:number;projectId:number;name:string;type:string;size:number;dataUrl:string;date:string}[]>(()=>{try{return JSON.parse(localStorage.getItem("frc-workspace-files")||"[]")}catch{return []}});
  const projectFileInput=useRef<HTMLInputElement>(null);

  function exportBackup() {
    const backup = { format: "frc-workspace-backup", version: 6, exportedAt: new Date().toISOString(), projects, folders, notes, tests, discussions, projectFiles, people, subsystems };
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
        setProjects(data.projects); setFolders(data.folders); setNotes(Array.isArray(data.notes) ? data.notes : []); setTests(Array.isArray(data.tests) ? data.tests : []); setDiscussions(Array.isArray(data.discussions) ? data.discussions : []); setProjectFiles(Array.isArray(data.projectFiles) ? data.projectFiles : []); setPeople(Array.isArray(data.people)?data.people:[]); setSubsystems(Array.isArray(data.subsystems)&&data.subsystems.length?data.subsystems:defaultSubsystems); setBackupMessage("Backup restored in this browser.");
      } catch { setBackupMessage("That file is not a valid FRC Workspace backup."); }
    };
    reader.readAsText(file);
  }

  useEffect(()=>{try{localStorage.setItem("frc-workspace-notes",JSON.stringify(notes));}catch{}},[notes]);
  useEffect(()=>{try{localStorage.setItem("frc-workspace-tests",JSON.stringify(tests));}catch{}},[tests]);
  useEffect(()=>{try{localStorage.setItem("frc-workspace-discussions",JSON.stringify(discussions));}catch{}},[discussions]);
  useEffect(()=>{try{localStorage.setItem("frc-workspace-files",JSON.stringify(projectFiles));}catch{setStorageWarning("Project files exceed this browser’s storage capacity. Download a backup or remove large attachments.");}},[projectFiles]);

  const filtered = useMemo(() => projects.filter((p) =>
    (team === "All teams" || p.team === team) &&
    [p.name, p.subsystem, p.description, p.team].join(" ").toLowerCase().includes(query.toLowerCase())
  ), [projects, team, query]);

  function addPerson(){if(!personName.trim()||!personUsername.trim())return;if(people.some(p=>p.username.toLowerCase()===personUsername.trim().toLowerCase())){window.alert("That username is already in the demo roster.");return;}setPeople(v=>[...v,{id:Date.now(),name:personName.trim(),username:personUsername.trim(),team:personTeam,role:personRole,grants:personRole==="Designer"?personGrants:[],enabled:true}]);setPersonName("");setPersonUsername("");setPersonGrants([]);}
  function changePerson(person:WorkspacePerson,patch:Partial<WorkspacePerson>){setPeople(v=>v.map(p=>p.id===person.id?{...p,...patch}:p));}
  function addSubsystem(){const name=window.prompt("New official subsystem name");if(!name?.trim())return;if(subsystems.some(s=>s.toLowerCase()===name.trim().toLowerCase())){window.alert("That subsystem already exists.");return;}setSubsystems(v=>[...v.filter(s=>s!=="Personal projects"),name.trim(),"Personal projects"]);}
  function renameSubsystem(old:string){if(old==="Personal projects"){window.alert("Personal projects is protected.");return;}const name=window.prompt("Rename subsystem",old);if(!name?.trim()||name.trim()===old)return;if(subsystems.some(s=>s.toLowerCase()===name.trim().toLowerCase())){window.alert("That subsystem already exists.");return;}setSubsystems(v=>v.map(s=>s===old?name.trim():s));setProjects(v=>v.map(p=>p.subsystem===old?{...p,subsystem:name.trim()}:p));setPeople(v=>v.map(p=>({...p,grants:p.grants.map(g=>g===old?name.trim():g)})));}
  function removeSubsystem(name:string){if(["Main assembly","Personal projects"].includes(name)){window.alert("This protected subsystem cannot be removed.");return;}if(!window.confirm("Remove "+name+"? Projects will move to Personal projects."))return;setSubsystems(v=>v.filter(s=>s!==name));setProjects(v=>v.map(p=>p.subsystem===name?{...p,subsystem:"Personal projects"}:p));setPeople(v=>v.map(p=>({...p,grants:p.grants.filter(g=>g!==name)})));}
  function createFolder() {
    if (!folderName.trim()) return;
    setFolders(items => [...items, { id: Date.now(), name: folderName.trim(), team: folderTeam, parentId: folderParent === "root" ? null : Number(folderParent) }]);
    setFolderName(""); setFolderParent("root"); setShowFolderCreate(false); setActiveNav("Team folders");
  }

  function renameFolder(folder: WorkspaceFolder) {
    const nextName = window.prompt("Enter a new folder name", folder.name);
    if (!nextName?.trim()) return;
    setFolders(items => items.map(item => item.id === folder.id ? { ...item, name: nextName.trim() } : item));
  }

  function deleteFolder(folder: WorkspaceFolder) {
    if (folders.some(item => item.parentId === folder.id)) {
      window.alert("Move or delete the subfolders first. This folder currently contains subfolders.");
      return;
    }
    if (!window.confirm(`Delete the folder "${folder.name}"? Projects inside it will remain but become unfiled.`)) return;
    setProjects(items => items.map(project => project.folderId === folder.id ? { ...project, folderId: undefined, updated: "Folder removed" } : project));
    setFolders(items => items.filter(item => item.id !== folder.id));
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

  function editProjectDescription(project: Project) {
    const nextDescription = window.prompt("Project description", project.description);
    if (nextDescription === null) return;
    const updated = { ...project, description: nextDescription.trim() || "No description added.", updated: "Details updated just now" };
    setProjects(items => items.map(item => item.id === project.id ? updated : item));
    setSelectedProject(updated);
  }

  function editProjectCadLink(project: Project) {
    const nextUrl = window.prompt("Paste the Onshape document URL (or leave blank to remove it)", project.cadUrl || "");
    if (nextUrl === null) return;
    const cleaned = nextUrl.trim();
    if (cleaned && !/^https:\/\//i.test(cleaned)) { window.alert("Please use a secure https:// link."); return; }
    const updated = { ...project, cadUrl: cleaned, updated: "CAD link updated just now" };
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
      subsystem: projectSubsystem, description: projectDescription.trim() || "New project. Add design details and CAD links in the project workspace.",
      folderId: projectFolderId === "none" ? undefined : Number(projectFolderId),
      cadUrl: projectCadUrl.trim(),
      status: "In progress", updated: "Created just now", people: ["CE"]
    };
    setProjects((items) => [next, ...items]);
    setShowCreate(false);
    setProjectName("");
    setProjectDescription("");
    setProjectCadUrl("");
    setProjectFolderId("none");
    setActiveNav("Projects");
    setSelectedProject(next);
  }

  const navItems = [
    { label: "Overview", icon: LayoutDashboard },
    { label: "Projects", icon: Box },
    { label: "Team folders", icon: Folder },\n    { label: "People & Access", icon: Users },\n    { label: "Workspace structure", icon: ShieldCheck },
    { label: "CAD workspace", icon: Cpu },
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
        <div className="side-label folder-heading"><span>SUBSYSTEMS</span><button title="Manage official subsystems" onClick={() => setActiveNav("Workspace structure")><Plus size={15}/></button></div>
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
              <div className="stat-card"><div className="stat-icon violet"><Box size={18}/></div><div><span>Projects</span><strong>{projects.length}</strong><small>Saved in this browser</small></div></div>
              <div className="stat-card"><div className="stat-icon green"><Users size={18}/></div><div><span>Teams</span><strong>2</strong><small>1810 and 9316</small></div></div>
              <div className="stat-card"><div className="stat-icon orange"><Folder size={18}/></div><div><span>Folders</span><strong>{folders.length}</strong><small>Including subfolders</small></div></div>
              <div className="stat-card"><div className="stat-icon blue"><Archive size={18}/></div><div><span>Attachments</span><strong>{projectFiles.length}</strong><small>Across saved projects</small></div></div>
            </div>
            {activeNav === "Team folders" && <section className="folder-manager"><div className="section-heading"><div><h2>Workspace folders</h2><p>Create folders and nested folders for organizing design work.</p></div></div><div className="folder-cards">{folders.filter(f => team === "All teams" || f.team === team).sort((a,b) => a.team.localeCompare(b.team) || (a.parentId ?? 0) - (b.parentId ?? 0) || a.name.localeCompare(b.name)).map(f => { let depth = 0; let parent = folders.find(item => item.id === f.parentId); while (parent && depth < 8) { depth++; parent = folders.find(item => item.id === parent?.parentId); } return <div className="folder-card" key={f.id} style={{ marginLeft: depth * 22 }}><Folder size={18}/><div><strong>{f.name}</strong><small>{f.team} · {depth === 0 ? "Top-level folder" : "Nested folder · " + depth + " level" + (depth === 1 ? "" : "s")}</small></div><span>{folders.filter(child => child.parentId === f.id).length} subfolders · {projects.filter(project => project.folderId === f.id).length} projects</span><div className="drawer-actions"><button className="text-button" onClick={() => renameFolder(f)}>Rename</button><button className="text-button" onClick={() => deleteFolder(f)}>Delete</button></div></div>; })}</div></section>}<div className="section-heading"><div><h2>{activeNav === "Overview" ? "Recent projects" : activeNav === "Team folders" ? "Projects in workspace" : "All projects"}</h2><p>Projects visible to your workspace</p></div><button className="text-button" onClick={() => setActiveNav("Projects")}>View all <ArrowUpRight size={15}/></button></div>
            <div className="project-grid">{filtered.map((p) => <button className="project-card" key={p.id} onClick={() => setSelectedProject(p)}><div className="project-card-top"><div className="project-symbol"><Box size={19}/></div><span className={"status status-" + p.status.toLowerCase().replace(" ", "-")}>{p.status}</span><MoreHorizontal size={18} className="more"/></div><div className="project-team">{p.team} <span>·</span> {p.subsystem}</div><h3>{p.name}</h3><p>{p.description}</p><div className="project-footer"><div className="avatar-stack">{p.people.map((person, i) => <span className={"mini-avatar mini-" + i} key={person}>{person}</span>)}</div><span><Clock3 size={13}/>{p.updated}</span></div></button>)}
              {filtered.length === 0 && <div className="empty-state"><Search size={24}/><strong>No matching projects</strong><span>Try another search or switch teams.</span></div>}
            </div>
            <div className="lower-grid"><section className="panel"><div className="panel-heading"><div><h2>Team activity</h2><p>Latest workspace updates</p></div><span className="live-dot">DEMO DATA</span></div><div className="activity-item"><div className="activity-avatar avatar-blue">CE</div><div><strong>Creighton</strong> created <b>Shooter Prototype</b><small>Team 1810 · 3 hours ago</small></div></div><div className="activity-item"><div className="activity-avatar avatar-green">TL</div><div><strong>Team 9316</strong> updated <b>Intake Concept A</b><small>Team 9316 · Yesterday</small></div></div><div className="activity-item"><div className="activity-avatar avatar-purple">JM</div><div><strong>Jordan</strong> added a revision to <b>Drivetrain V2</b><small>Team 1810 · Yesterday</small></div></div></section>
              <section className="panel assistant-panel"><div className="assistant-icon"><Bot size={21}/></div><div><div className="eyebrow">ENGINEERING ASSISTANT</div><h2>Design with fewer surprises.</h2><p>Get help planning mechanisms, checking dimensions, and documenting engineering decisions.</p><button className="secondary-button" onClick={() => setActiveNav("AI assistant")}>Explore assistant <ArrowUpRight size={15}/></button></div></section></div>
          </> : activeNav === "Settings" ? <div className="settings-page"><div className="eyebrow">WORKSPACE SETTINGS</div><h1>Settings & data safety</h1><p className="subtitle">Protect the work saved in this browser while cloud storage is being built.</p><section className="panel backup-panel"><div className="panel-heading"><div><h2>Backup and restore</h2><p>Export projects and folders to a file, or restore a previous backup.</p></div><HardDrive size={20}/></div><div className="backup-actions"><button className="primary-button" onClick={exportBackup}><Download size={16}/> Download backup</button><button className="secondary-button" onClick={() => backupInput.current?.click()}><Upload size={16}/> Restore backup</button><input ref={backupInput} type="file" accept="application/json,.json" hidden onChange={e => { importBackup(e.target.files?.[0]); e.currentTarget.value = ""; }}/></div>{backupMessage && <p className="backup-message">{backupMessage}</p>}<div className="notice"><ShieldCheck size={18}/><span>Backups include projects, folders, notes, tests, discussions, attachments, demo people records and subsystem names. Restoring replaces the current browser data.</span></div></section><section className="panel backup-panel"><h2>Current storage status</h2><p>Data is currently saved only in this browser. Other students cannot see changes, and clearing browser data may remove them.</p><p className="storage-status">{storageWarning || "Browser storage is available; cloud sharing is not connected."}</p></section></div>           : activeNav === "People & Access" ? <div className="module-page"><div className="eyebrow">OWNER WORKSPACE · DEMO ONLY</div><h1>People & Access</h1><p className="subtitle">Plan manually managed account records, viewer/designer roles and subsystem assignments.</p><div className="notice"><ShieldCheck size={18}/><span>Local demo records only. No real login, passwords, identity verification or server-side permission enforcement. Never enter passwords here.</span></div><section className="panel module-form"><h2>Create account record</h2><label>Student name<input value={personName} onChange={e=>setPersonName(e.target.value)} placeholder="Full name"/></label><label>Username<input value={personUsername} onChange={e=>setPersonUsername(e.target.value)} placeholder="Unique username"/></label><label>Team<select value={personTeam} onChange={e=>setPersonTeam(e.target.value)}><option>Team 1810</option><option>Team 9316</option></select></label><label>Role<select value={personRole} onChange={e=>{setPersonRole(e.target.value as "Designer"|"Viewer");setPersonGrants([])}}><option>Viewer</option><option>Designer</option></select></label>{personRole==="Designer"&&<div><strong>Explicit edit grants</strong><div className="grant-list">{subsystems.filter(s=>s!=="Personal projects").map(s=><label className="grant-option" key={s}><input type="checkbox" checked={personGrants.includes(s)} onChange={e=>setPersonGrants(v=>e.target.checked?[...v,s]:v.filter(x=>x!==s))}/>{s}</label>)}</div><small>Designer role alone does not grant subsystem edit access.</small></div>}<button className="primary-button" disabled={!personName.trim()||!personUsername.trim()} onClick={addPerson}><Plus size={15}/> Add record</button></section><div className="record-list">{people.map(p=><article className="record-card person-card" key={p.id}><div className="person-main"><strong>{p.name}</strong><span className="record-meta">@{p.username} · {p.team} · {p.role}</span><p>{p.role==="Viewer"?"View-only intended access":p.grants.length?"Edit grants: "+p.grants.join(", "):"Designer with no subsystem edit grants"}</p><span className={p.enabled?"status status-ready":"status status-review"}>{p.enabled?"Enabled demo record":"Disabled demo record"}</span></div><div className="person-controls"><label>Role<select value={p.role} onChange={e=>changePerson(p,{role:e.target.value as "Designer"|"Viewer",grants:[]})}><option>Viewer</option><option>Designer</option></select></label>{p.role==="Designer"&&<details><summary>Edit grants</summary>{subsystems.filter(s=>s!=="Personal projects").map(s=><label className="grant-option" key={s}><input type="checkbox" checked={p.grants.includes(s)} onChange={e=>changePerson(p,{grants:e.target.checked?[...p.grants,s]:p.grants.filter(x=>x!==s)})}/>{s}</label>)}</details>}<button className="secondary-button" onClick={()=>changePerson(p,{enabled:!p.enabled})}>{p.enabled?"Disable":"Enable"}</button><button className="text-button" onClick={()=>{if(window.confirm("Delete this demo record?"))setPeople(v=>v.filter(x=>x.id!==p.id))}}>Delete</button></div></article>)}{people.length===0&&<div className="empty-state">No records yet. Add a demo record to plan access.</div>}</div></div>
          : activeNav === "Workspace structure" ? <div className="module-page"><div className="eyebrow">OWNER CONTROLS · PROTOTYPE</div><h1>Workspace structure</h1><p className="subtitle">Manage the official subsystem list used by projects and access planning.</p><div className="notice"><ShieldCheck size={18}/><span>Owner controls are local UI only until server-side authorization exists.</span></div><div className="record-list">{subsystems.map(s=><article className="record-card" key={s}><div><strong>{s}</strong><span className="record-meta">{projects.filter(p=>p.subsystem===s).length} projects · {people.filter(p=>p.grants.includes(s)).length} demo grants</span></div><div className="drawer-actions"><button className="secondary-button" onClick={()=>renameSubsystem(s)}>Rename</button><button className="text-button" onClick={()=>removeSubsystem(s)}>Remove</button></div></article>)}</div><button className="primary-button" onClick={addSubsystem}><Plus size={15}/> Add subsystem</button></div>
          : activeNav === "Hardware library" ? <div className="module-page"><div className="eyebrow">APPROVED SUPPLIER DIRECTORY</div><h1>Hardware library</h1><p className="subtitle">Open official catalogs and verify current specifications, part numbers and CAD downloads with the manufacturer.</p><div className="module-grid"><article className="module-card"><h3>REV Robotics</h3><p>Motors, control system, structure and motion components.</p><a href="https://www.revrobotics.com/" target="_blank" rel="noreferrer">Open catalog <ExternalLink size={13}/></a></article><article className="module-card"><h3>AndyMark</h3><p>FRC mechanisms, wheels, gearboxes and hardware.</p><a href="https://www.andymark.com/" target="_blank" rel="noreferrer">Open catalog <ExternalLink size={13}/></a></article><article className="module-card"><h3>West Coast Products</h3><p>Drivetrain, gearboxes, wheels and mechanism components.</p><a href="https://wcproducts.com/" target="_blank" rel="noreferrer">Open catalog <ExternalLink size={13}/></a></article><article className="module-card"><h3>goBILDA</h3><p>Motion components, channels, motors and robotics hardware.</p><a href="https://www.gobilda.com/" target="_blank" rel="noreferrer">Open catalog <ExternalLink size={13}/></a></article><article className="module-card"><h3>SWYFT Robotics</h3><p>FRC components and mechanism hardware.</p><a href="https://swyftrobotics.com/" target="_blank" rel="noreferrer">Open catalog <ExternalLink size={13}/></a></article><article className="module-card"><h3>McMaster-Carr</h3><p>Fasteners, bearings, stock material and industrial components.</p><a href="https://www.mcmaster.com/" target="_blank" rel="noreferrer">Open catalog <ExternalLink size={13}/></a></article></div><div className="notice">Product insertion and automated spec verification are not connected yet. Always verify supplier data before designing around a component.</div></div>
          : activeNav === "Engineering notes" ? <div className="module-page"><div className="eyebrow">TEAM KNOWLEDGE · BROWSER SAVED</div><h1>Engineering notes</h1><p className="subtitle">Document design decisions, lessons learned and recurring problems.</p><section className="panel module-form"><label>Note title<input value={noteTitle} onChange={e=>setNoteTitle(e.target.value)} placeholder="e.g. Shooter feed path revision"/></label><label>Note<textarea value={noteBody} onChange={e=>setNoteBody(e.target.value)} placeholder="What did you learn? Include dimensions, conditions and reasoning."/></label><button className="primary-button" disabled={!noteTitle.trim()||!noteBody.trim()} onClick={()=>{setNotes(v=>[{id:Date.now(),title:noteTitle.trim(),body:noteBody.trim(),team:team==="All teams"?"Team 1810":team,date:new Date().toLocaleDateString()},...v]);setNoteTitle("");setNoteBody("");}}><Plus size={15}/> Add note</button></section><div className="record-list">{notes.filter(n=>team==="All teams"||n.team===team).map(n=><article className="record-card" key={n.id}><div><span className="record-meta">{n.team} · {n.date}</span><h3>{n.title}</h3><p>{n.body}</p></div><button className="text-button" onClick={()=>setNotes(v=>v.filter(x=>x.id!==n.id))}>Delete</button></article>)}{notes.length===0&&<div className="empty-state">No notes yet. Add your first engineering lesson above.</div>}</div></div>
          : activeNav === "Testing & results" ? <div className="module-page"><div className="eyebrow">TEST LOG · BROWSER SAVED</div><h1>Testing & results</h1><p className="subtitle">Capture test setup, observations, outcomes and next steps.</p><section className="panel module-form"><label>Test name<input value={testName} onChange={e=>setTestName(e.target.value)} placeholder="e.g. Intake floor pickup test"/></label><label>Mechanism<select value={testMechanism} onChange={e=>setTestMechanism(e.target.value)}>{subsystems.map(x=><option key={x}>{x}</option>)}</select></label><label>Result<select value={testResult} onChange={e=>setTestResult(e.target.value)}><option>Pass</option><option>Needs work</option><option>Fail</option></select></label><label>Conditions and observations<textarea value={testDetails} onChange={e=>setTestDetails(e.target.value)} placeholder="Record setup, measurements, failures and next steps."/></label><button className="primary-button" disabled={!testName.trim()} onClick={()=>{setTests(v=>[{id:Date.now(),name:testName.trim(),mechanism:testMechanism,result:testResult,details:testDetails,team:team==="All teams"?"Team 1810":team,date:new Date().toLocaleDateString()},...v]);setTestName("");setTestDetails("");}}><Plus size={15}/> Save test</button></section><div className="record-list">{tests.filter(t=>team==="All teams"||t.team===team).map(t=><article className="record-card" key={t.id}><div><span className="record-meta">{t.team} · {t.date} · {t.mechanism}</span><h3>{t.name} · {t.result}</h3><p>{t.details||"No observations entered."}</p></div><button className="text-button" onClick={()=>setTests(v=>v.filter(x=>x.id!==t.id))}>Delete</button></article>)}{tests.length===0&&<div className="empty-state">No tests logged yet. Record your first test above.</div>}</div></div>
          : activeNav === "CAD workspace" ? <div className="module-page"><div className="eyebrow">DESIGN WORKSPACE</div><h1>CAD workspace</h1><p className="subtitle">A home for your team's CAD workflow.</p><div className="notice"><Cpu size={18}/> Full parametric 3D editing is not connected yet. This page does not pretend to edit CAD models.</div><div className="module-grid"><article className="module-card"><h3>Open Onshape</h3><p>Continue editing your existing team CAD documents.</p><a href="https://cad.onshape.com/" target="_blank" rel="noreferrer">Launch Onshape <ExternalLink size={13}/></a></article><article className="module-card"><h3>CAD exchange formats</h3><p>STEP for solid geometry, STL or 3MF for printing, DXF for 2D profiles.</p><p className="record-meta">Import, preview, conversion and export are not implemented yet.</p></article><article className="module-card"><h3>Design review checklist</h3><ul><li>Check robot envelope and frame clearance.</li><li>Verify shaft, bearing and fastener sizes.</li><li>Check moving-part collision through full travel.</li><li>Record material and revision.</li></ul></article></div></div>
          : activeNav === "AI assistant" ? <div className="module-page"><div className="eyebrow">ENGINEERING SUPPORT</div><h1>AI engineering assistant</h1><p className="subtitle">Prepare a structured design-review request.</p><section className="panel module-form"><label>Describe your mechanism or issue<textarea value={assistantPrompt} onChange={e=>setAssistantPrompt(e.target.value)} placeholder="Include dimensions, selected hardware, constraints, motion and what you need checked."/></label><button className="primary-button" disabled={!assistantPrompt.trim()} onClick={()=>setAssistantReply("The live AI service is not connected yet. Use this review checklist: identify game-piece size and mass; robot envelope; motor and gearbox; wheel or gear sizes; shaft and bearing standards; mounting locations; required motion; and known failure modes. Verify calculations and CAD clearances before building.")}><Send size={15}/> Prepare review checklist</button>{assistantReply&&<div className="assistant-response"><strong>Design review checklist</strong><p>{assistantReply}</p></div>}</section></div>
          : <div className="placeholder-page"><div className="placeholder-icon"><Settings2 size={25}/></div><div className="eyebrow">WORKSPACE MODULE</div><h1>{activeNav}</h1><p>This section is part of the planned workspace. The current build establishes the dashboard and project organization first.</p><div className="notice"><ShieldCheck size={18}/><span>Prototype mode: account security, shared database, CAD editing, and live collaboration are not connected yet.</span></div><button className="secondary-button" onClick={() => setActiveNav("Overview")}>Back to overview</button></div>}
        </div>
      </main>

      {selectedProject && <div className="drawer-backdrop" onClick={() => setSelectedProject(null)}><section className="project-drawer" onClick={(e) => e.stopPropagation()}><button className="close-button" onClick={() => setSelectedProject(null)}><X size={19}/></button><div className="project-symbol large"><Box size={24}/></div><div className="eyebrow">{selectedProject.team} · {selectedProject.subsystem}</div><h2>{selectedProject.name}</h2><p>{selectedProject.description}</p><div className="drawer-section"><h3>Project details</h3><div className="drawer-actions"><button className="secondary-button" onClick={() => editProjectDescription(selectedProject)}>Edit description</button><button className="secondary-button" onClick={() => editProjectCadLink(selectedProject)}>Set CAD link</button>{selectedProject.cadUrl && <a className="secondary-button" href={selectedProject.cadUrl} target="_blank" rel="noreferrer">Open CAD <ExternalLink size={14}/></a>}</div></div><div className="drawer-section"><h3>Project management</h3><div className="drawer-actions"><button className="secondary-button" onClick={() => renameProject(selectedProject)}>Rename</button><button className="secondary-button" onClick={() => duplicateProject(selectedProject)}>Make independent copy</button><button className="secondary-button danger-button" onClick={() => deleteProject(selectedProject)}>Delete project</button></div><label className="drawer-move-label">Move project to<select value={selectedProject.subsystem} onChange={(e) => moveProject(selectedProject, e.target.value)}>{subsystems.map(item => <option key={item}>{item}</option>)}</select></label><label className="drawer-move-label">Project folder<select value={selectedProject.folderId ?? "none"} onChange={e=>{const folderId=e.target.value==="none"?undefined:Number(e.target.value);const updated={...selectedProject,folderId,updated:"Folder updated just now"};setProjects(items=>items.map(item=>item.id===selectedProject.id?updated:item));setSelectedProject(updated);}}><option value="none">No folder</option>{folders.filter(folder=>folder.team===selectedProject.team).map(folder=><option key={folder.id} value={folder.id}>{folder.name}</option>)}</select></label></div><div className="drawer-section"><h3>Project workspace</h3><div className="drawer-row"><Folder size={17}/> Files and CAD models <span>Attachments available below</span></div><div className="drawer-section"><h3>Project files</h3><p className="record-meta">Attachments are stored in this browser only. Keep files reasonably small and download backups regularly.</p><input ref={projectFileInput} type="file" hidden multiple onChange={e=>{const chosen=Array.from(e.target.files||[]);chosen.forEach(file=>{const reader=new FileReader();reader.onload=()=>setProjectFiles(v=>[{id:Date.now()+Math.floor(Math.random()*100000),projectId:selectedProject.id,name:file.name,type:file.type||"application/octet-stream",size:file.size,dataUrl:String(reader.result),date:new Date().toLocaleString()},...v]);reader.readAsDataURL(file);});e.currentTarget.value="";}}/><button className="secondary-button" onClick={()=>projectFileInput.current?.click()}><Upload size={14}/> Upload files</button><div className="record-list">{projectFiles.filter(file=>file.projectId===selectedProject.id).map(file=><article className="record-card" key={file.id}><div><strong>{file.name}</strong><span className="record-meta">{(file.size/1024).toFixed(1)} KB · {file.date}</span></div><div className="drawer-actions"><a className="secondary-button" href={file.dataUrl} download={file.name}><Download size={14}/> Download</a><button className="text-button" onClick={()=>setProjectFiles(v=>v.filter(x=>x.id!==file.id))}>Remove</button></div></article>)}{!projectFiles.some(file=>file.projectId===selectedProject.id)&&<p className="record-meta">No files attached yet.</p>}</div></div><div className="drawer-section"><h3>Project discussion</h3><div className="module-form"><label>Add a comment<textarea value={commentDraft} onChange={e=>setCommentDraft(e.target.value)} placeholder="Share a design decision, question, or update..."/></label><button className="primary-button" disabled={!commentDraft.trim()} onClick={()=>{setDiscussions(v=>[{id:Date.now(),projectId:selectedProject.id,author:"Workspace owner",body:commentDraft.trim(),date:new Date().toLocaleString()},...v]);setCommentDraft("");}}><Send size={14}/> Post comment</button></div><div className="record-list">{discussions.filter(d=>d.projectId===selectedProject.id).map(d=><article className="record-card" key={d.id}><div><span className="record-meta">{d.author} · {d.date}</span><p>{d.body}</p></div><button className="text-button" onClick={()=>setDiscussions(v=>v.filter(x=>x.id!==d.id))}>Delete</button></article>)}{!discussions.some(d=>d.projectId===selectedProject.id)&&<p className="record-meta">No discussion yet. Add the first project comment.</p>}</div></div><div className="drawer-row"><GitBranch size={17}/> Version history <span>Coming next</span></div></div><div className="notice"><ShieldCheck size={17}/> Project access and editing permissions will be enforced by the real account system in a later stage.</div></section></div>}

      {showFolderCreate && <div className="modal-backdrop" onClick={() => setShowFolderCreate(false)}><section className="modal" onClick={(e) => e.stopPropagation()}><div className="modal-head"><div><div className="eyebrow">FOLDER ORGANIZATION</div><h2>Create a folder</h2></div><button className="close-button" onClick={() => setShowFolderCreate(false)}><X size={19}/></button></div><label>Folder name<input autoFocus value={folderName} onChange={(e) => setFolderName(e.target.value)} placeholder="e.g. Intake experiments"/></label><label>Team<select value={folderTeam} onChange={(e) => setFolderTeam(e.target.value)}><option>Team 1810</option><option>Team 9316</option></select></label><label>Inside folder<select value={folderParent} onChange={(e) => setFolderParent(e.target.value)}><option value="root">Top level</option>{folders.filter(f => f.team === folderTeam).map(f => <option value={String(f.id)} key={f.id}>{f.name}</option>)}</select></label><div className="modal-note"><FolderPlus size={16}/> Folders are saved in this browser. Official subsystem folders remain managed separately.</div><div className="modal-actions"><button className="secondary-button" onClick={() => setShowFolderCreate(false)}>Cancel</button><button className="primary-button" disabled={!folderName.trim()} onClick={createFolder}><Plus size={16}/> Create folder</button></div></section></div>}{showCreate && <div className="modal-backdrop" onClick={() => setShowCreate(false)}><section className="modal" onClick={(e) => e.stopPropagation()}><div className="modal-head"><div><div className="eyebrow">WORKSPACE</div><h2>Create a project</h2></div><button className="close-button" onClick={() => setShowCreate(false)}><X size={19}/></button></div><label>Project name<input autoFocus value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="e.g. Elevator prototype"/></label><label>What are you designing?<textarea value={projectDescription} onChange={(e) => setProjectDescription(e.target.value)} placeholder="Describe the mechanism, goal, constraints, or what you want to test."/></label><label>Onshape document link (optional)<input value={projectCadUrl} onChange={(e) => setProjectCadUrl(e.target.value)} placeholder="https://cad.onshape.com/documents/..."/></label><label>Team<select value={projectTeam} onChange={(e) => setProjectTeam(e.target.value)}><option>Team 1810</option><option>Team 9316</option></select></label><label>Save in<select value={projectSubsystem} onChange={(e) => setProjectSubsystem(e.target.value)}>{subsystems.map(s => <option key={s}>{s}</option>)}</select></label><label>Folder (optional)<select value={projectFolderId} onChange={(e) => setProjectFolderId(e.target.value)}><option value="none">No folder</option>{folders.filter(folder => folder.team === projectTeam).map(folder => <option key={folder.id} value={folder.id}>{folder.name}</option>)}</select></label><div className="modal-note"><FolderPlus size={16}/> Your project is saved in this browser and opens immediately. Shared team storage is not connected yet.</div><div className="modal-actions"><button className="secondary-button" onClick={() => setShowCreate(false)}>Cancel</button><button className="primary-button" disabled={!projectName.trim()} onClick={createProject}><Plus size={16}/> Create project</button></div></section></div>}
    </div>
  );
}

export default App;
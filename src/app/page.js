"use client";

import { useState, useEffect, useRef } from "react";
import styles from "./page.module.css";

// --- 精美 SVG 图标 ---
const IconProject = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
);
const IconSearch = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
);
const IconPlus = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
);
const IconGit = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="18" r="3"></circle><circle cx="6" cy="6" r="3"></circle><line x1="6" y1="9" x2="6" y2="21"></line><path d="M9 18h9"></path></svg>
);
const IconImport = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path></svg>
);
const IconClose = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
);
const IconTrash = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
);
const IconSave = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
);
const IconEdit = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
);
const IconSpinner = ({ size = "16px" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" style={{ animation: "spin 1s linear infinite" }}><circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.15)" strokeWidth="3"></circle><path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor"></path><style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style></svg>
);
const IconArrowDown = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
);
const IconSettings = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
);

export default function Home() {
  // 配置与技能列表状态
  const [config, setConfig] = useState({ globalStorePath: "", targetProjectPath: "", recentProjects: [] });
  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  
  // UI 控制状态
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [togglingSkill, setTogglingSkill] = useState("");
  const [viewMode, setViewMode] = useState("all"); // 'all' | 'skills' | 'extensions'
  const [activeSubSkill, setActiveSubSkill] = useState(null);
  const [subSkillDetail, setSubSkillDetail] = useState(null);
  const [loadingSubSkill, setLoadingSubSkill] = useState(false);
  
  // 项目路径输入与历史状态
  const [pathInput, setPathInput] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // 技能详情抽屉状态
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [skillDetail, setSkillDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [drawerTab, setDrawerTab] = useState("overview"); // 'overview' | 'instructions' | 'mcp'
  const [isEditing, setIsEditing] = useState(false);
  const [editManifest, setEditManifest] = useState(null);
  const [editInstructions, setEditInstructions] = useState("");
  const [savingDetail, setSavingDetail] = useState(false);

  // 弹窗状态
  const [modalMode, setModalMode] = useState(null); // 'create' | 'import-local' | 'import-git' | 'settings' | null
  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillDesc, setNewSkillDesc] = useState("");
  const [newSkillCat, setNewSkillCat] = useState("通用");
  const [newSkillTags, setNewSkillTags] = useState("");
  const [importLocalPath, setImportLocalPath] = useState("");
  const [importGitUrl, setImportGitUrl] = useState("");
  const [importGitSubSkill, setImportGitSubSkill] = useState("");
  const [globalPathInput, setGlobalPathInput] = useState("");
  const [submittingModal, setSubmittingModal] = useState(false);

  // 通知气泡
  const [notification, setNotification] = useState(null);

  // 加载初始设置
  useEffect(() => {
    fetchConfig();
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 目标项目路径或全局目录改变时，刷新技能
  useEffect(() => {
    if (config.globalStorePath) {
      fetchSkills();
    }
  }, [config.targetProjectPath, config.globalStorePath]);

  const showToast = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const fetchConfig = async () => {
    try {
      const res = await fetch("/api/config");
      const data = await res.json();
      if (data.success) {
        setConfig(data.config);
        setPathInput(data.config.targetProjectPath || "");
        setGlobalPathInput(data.config.globalStorePath || "");
      } else {
        showToast(data.error || "无法加载应用配置。", "error");
      }
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const fetchSkills = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/skills");
      const data = await res.json();
      if (data.success) {
        const dataSkills = data.skills || [];
        const dataExtensions = (data.extensions || []).map(ext => ({ ...ext, isExtension: true }));
        setSkills([...dataSkills, ...dataExtensions]);
        setCategories(data.categories);
      } else {
        showToast(data.error || "读取技能列表失败。", "error");
      }
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  // 切换绑定项目工作区
  const handleProjectChange = async (newPath) => {
    setShowDropdown(false);
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetProjectPath: newPath }),
      });
      const data = await res.json();
      if (data.success) {
        setConfig(data.config);
        setPathInput(data.config.targetProjectPath);
        showToast("已成功绑定目标项目。");
      } else {
        showToast(data.error || "绑定项目路径失败。", "error");
      }
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  // 更新全局仓库目录
  const handleSaveGlobalStore = async () => {
    setSubmittingModal(true);
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ globalStorePath: globalPathInput }),
      });
      const data = await res.json();
      if (data.success) {
        setConfig(data.config);
        setModalMode(null);
        showToast("全局仓库路径更新成功。");
      } else {
        showToast(data.error || "更新全局仓库路径失败。", "error");
      }
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSubmittingModal(false);
    }
  };

  // 复制/启用技能/扩展至项目
  const handleToggleSkill = async (skillName, currentActive, isExtension = false) => {
    if (!config.targetProjectPath) {
      showToast("请先在页面顶部输入并绑定目标项目路径。", "error");
      return;
    }
    setTogglingSkill(skillName);
    try {
      const res = await fetch("/api/project/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skillName, active: !currentActive, isExtension }),
      });
      const data = await res.json();
      if (data.success) {
        setSkills(skills.map(s => s.name === skillName ? { ...s, isActive: !currentActive } : s));
        showToast(!currentActive 
          ? `已在当前项目中启用 “${skillName}” ${isExtension ? '扩展' : '技能'}。` 
          : `已从当前项目中移除 “${skillName}” ${isExtension ? '扩展' : '技能'}。`);
        
        if (selectedSkill?.name === skillName) {
          setSelectedSkill({ ...selectedSkill, isActive: !currentActive });
        }
      } else {
        showToast(data.error || "启用/移除操作失败。", "error");
      }
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setTogglingSkill("");
    }
  };

  // 打开技能/扩展详情抽屉
  const handleViewSkill = async (skill) => {
    setSelectedSkill(skill);
    setSkillDetail(null);
    setLoadingDetail(true);
    setIsEditing(false);
    setDrawerTab("overview");
    setActiveSubSkill(null);
    setSubSkillDetail(null);
    try {
      const res = await fetch(`/api/skills/${skill.name}`);
      const data = await res.json();
      if (data.success) {
        setSkillDetail(data);
        if (!skill.isExtension) {
          setEditManifest(data.manifest);
          setEditInstructions(data.instructions);
        }
      } else {
        showToast(data.error || "获取技能/扩展详情失败。", "error");
        setSelectedSkill(null);
      }
    } catch (err) {
      showToast(err.message, "error");
      setSelectedSkill(null);
    } finally {
      setLoadingDetail(false);
    }
  };

  // 保存技能编辑
  const handleSaveDetailEdits = async () => {
    setSavingDetail(true);
    try {
      if (editManifest.mcp) {
        try {
          if (typeof editManifest.mcp === 'string') {
            editManifest.mcp = JSON.parse(editManifest.mcp);
          }
        } catch (e) {
          showToast("MCP 配置 JSON 格式有误，请检查。", "error");
          setSavingDetail(false);
          return;
        }
      }

      const res = await fetch(`/api/skills/${selectedSkill.name}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          manifest: editManifest,
          instructions: editInstructions
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast("技能文件已成功保存。");
        setIsEditing(false);
        setSkillDetail({ ...skillDetail, manifest: editManifest, instructions: editInstructions });
        fetchSkills();
      } else {
        showToast(data.error || "保存修改失败。", "error");
      }
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSavingDetail(false);
    }
  };

  // 全局删除技能/扩展
  const handleDeleteSkill = async (skillName, isExtension = false) => {
    const typeLabel = isExtension ? "扩展" : "技能";
    if (!confirm(`确定要彻底删除${typeLabel} “${skillName}” 吗？这将从全局仓库以及任何启用该${typeLabel}的项目文件夹中将其移除！`)) {
      return;
    }
    try {
      const res = await fetch(`/api/skills/${skillName}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success) {
        showToast(`${typeLabel} “${skillName}” 删除成功。`);
        setSelectedSkill(null);
        fetchSkills();
      } else {
        showToast(data.error || `删除${typeLabel}失败。`, "error");
      }
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  // 查看子技能
  const handleViewSubSkill = async (subSkill) => {
    setActiveSubSkill(subSkill);
    setSubSkillDetail(null);
    setLoadingSubSkill(true);
    setIsEditing(false);
    setDrawerTab("subskill-overview");
    try {
      const res = await fetch(`/api/skills/${subSkill.name}?extension=${selectedSkill.name}`);
      const data = await res.json();
      if (data.success) {
        setSubSkillDetail(data);
        setEditManifest(data.manifest);
        setEditInstructions(data.instructions);
      } else {
        showToast(data.error || "获取子技能详情失败。", "error");
        setActiveSubSkill(null);
      }
    } catch (err) {
      showToast(err.message, "error");
      setActiveSubSkill(null);
    } finally {
      setLoadingSubSkill(false);
    }
  };

  // 保存子技能编辑
  const handleSaveSubSkillEdits = async () => {
    setSavingDetail(true);
    try {
      if (editManifest.mcp) {
        try {
          if (typeof editManifest.mcp === 'string') {
            editManifest.mcp = JSON.parse(editManifest.mcp);
          }
        } catch (e) {
          showToast("MCP 配置 JSON 格式有误，请检查。", "error");
          setSavingDetail(false);
          return;
        }
      }

      const res = await fetch(`/api/skills/${activeSubSkill.name}?extension=${selectedSkill.name}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          manifest: editManifest,
          instructions: editInstructions
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast("子技能保存成功。");
        setIsEditing(false);
        setSubSkillDetail({ ...subSkillDetail, manifest: editManifest, instructions: editInstructions });
        
        // 刷新父扩展详情
        const extRes = await fetch(`/api/skills/${selectedSkill.name}`);
        const extData = await extRes.json();
        if (extData.success) {
          setSkillDetail(extData);
        }
        fetchSkills();
      } else {
        showToast(data.error || "保存修改失败。", "error");
      }
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSavingDetail(false);
    }
  };

  // 弹窗表单提交 (创建/导入)
  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setSubmittingModal(true);

    try {
      let endpoint = "/api/skills";
      let payload = {};

      if (modalMode === 'create') {
        payload = {
          mode: "create",
          name: newSkillName,
          manifest: {
            description: newSkillDesc,
            category: newSkillCat,
            tags: newSkillTags.split(",").map(t => t.trim()).filter(Boolean)
          }
        };
      } else if (modalMode === 'import-local') {
        payload = {
          mode: "import",
          name: newSkillName,
          localPath: importLocalPath
        };
      } else if (modalMode === 'import-git') {
        endpoint = "/api/import/git";
        payload = {
          repoUrl: importGitUrl,
          subSkillName: importGitSubSkill
        };
      }

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      
      if (data.success) {
        showToast(data.message || "操作已成功完成。");
        setNewSkillName("");
        setNewSkillDesc("");
        setNewSkillCat("通用");
        setNewSkillTags("");
        setImportLocalPath("");
        setImportGitUrl("");
        setImportGitSubSkill("");
        setModalMode(null);
        fetchSkills();
      } else {
        showToast(data.error || "操作执行失败。", "error");
      }
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSubmittingModal(false);
    }
  };

  // 搜索和分类过滤
  const filteredSkills = skills.filter(skill => {
    if (viewMode === "skills" && skill.isExtension) return false;
    if (viewMode === "extensions" && !skill.isExtension) return false;

    const categoryMatches = activeCategory === "All" || skill.manifest?.category === activeCategory;
    const query = searchQuery.toLowerCase().trim();
    if (!query) return categoryMatches;

    const nameMatches = skill.name.toLowerCase().includes(query);
    const descMatches = skill.manifest?.description?.toLowerCase().includes(query);
    const tagMatches = skill.manifest?.tags?.some(tag => tag.toLowerCase().includes(query));
    
    return categoryMatches && (nameMatches || descMatches || tagMatches);
  });

  return (
    <div className="app-container">
      {/* 顶部标题栏 */}
      <header className="app-header">
        <div className="logo-section">
          <IconProject />
          <h1>Antigravity 技能 & 扩展管理器</h1>
        </div>

        {/* 顶部项目切换路径框 */}
        <div className="project-selector" ref={dropdownRef}>
          <IconProject />
          <input
            type="text"
            className="project-input"
            placeholder="输入或粘贴目标项目的绝对路径..."
            value={pathInput}
            onChange={(e) => setPathInput(e.target.value)}
            onFocus={() => setShowDropdown(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleProjectChange(pathInput);
              }
            }}
          />
          <button 
            className="btn btn-text btn-icon" 
            onClick={() => handleProjectChange(pathInput)}
            title="绑定当前输入的项目"
          >
            <IconArrowDown />
          </button>

          {showDropdown && config.recentProjects.length > 0 && (
            <div className="project-dropdown">
              <div className="sidebar-title" style={{ padding: "0.25rem 0.75rem", fontSize: "0.7rem" }}>最近使用项目</div>
              {config.recentProjects.map((proj, idx) => (
                <div
                  key={idx}
                  className="dropdown-item"
                  onClick={() => handleProjectChange(proj)}
                  title={proj}
                >
                  {proj}
                </div>
              ))}
            </div>
          )}
        </div>

        <button className="btn btn-secondary" onClick={() => {
          setGlobalPathInput(config.globalStorePath);
          setModalMode('settings');
        }}>
          <IconSettings /> 全局设置
        </button>
      </header>

      {/* 主体布局 */}
      <div className="main-layout">
        {/* 左侧侧边栏 */}
        <aside className="app-sidebar">
          <div>
            <div className="sidebar-title">技能与扩展分类</div>
            <div className="category-list">
              <div
                className={`category-item ${activeCategory === "All" ? "active" : ""}`}
                onClick={() => setActiveCategory("All")}
              >
                <span>所有技能/扩展</span>
                <span className="category-count">{skills.length}</span>
              </div>
              {categories.map((cat, idx) => {
                const count = skills.filter(s => s.manifest?.category === cat).length;
                return (
                  <div
                    key={idx}
                    className={`category-item ${activeCategory === cat ? "active" : ""}`}
                    onClick={() => setActiveCategory(cat)}
                  >
                    <span>{cat}</span>
                    <span className="category-count">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ marginTop: "auto" }}>
            <div className="sidebar-title" style={{ marginBottom: "0.75rem" }}>全局仓库路径</div>
            <div style={{ 
              fontFamily: "var(--font-mono)", 
              fontSize: "0.7rem", 
              color: "var(--text-muted)", 
              background: "rgba(0,0,0,0.2)",
              padding: "0.5rem",
              borderRadius: "6px",
              wordBreak: "break-all",
              border: "1px solid var(--card-border)"
            }}>
              {config.globalStorePath || "未配置"}
            </div>
          </div>
        </aside>

        {/* 右侧主工作区 */}
        <main className="app-content">
          <div className="top-action-bar">
            <div className="page-title">
              <h2>Agent 技能与项目扩展</h2>
              <p>
                {config.targetProjectPath 
                  ? `当前绑定项目: ${config.targetProjectPath}` 
                  : "未绑定目标项目。启用/禁用技能功能已禁用。"}
              </p>
            </div>

            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button className="btn btn-primary" onClick={() => setModalMode('create')}>
                <IconPlus /> 新建自定义技能
              </button>
              <button className="btn btn-secondary" onClick={() => setModalMode('import-local')}>
                <IconImport /> 导入本地文件夹
              </button>
              <button className="btn btn-secondary" onClick={() => setModalMode('import-git')}>
                <IconGit /> 从 Git 克隆
              </button>
            </div>
          </div>

          {/* 搜索框 */}
          <div style={{
            display: "flex",
            alignItems: "center",
            background: "rgba(255, 255, 255, 0.03)",
            border: "1px solid var(--card-border)",
            borderRadius: "12px",
            padding: "0.6rem 1rem",
            marginBottom: "1rem",
            gap: "0.75rem"
          }}>
            <IconSearch />
            <input
              type="text"
              placeholder="搜索技能/扩展（支持英文标识、描述、分类、标签等）..."
              style={{
                background: "transparent",
                border: "none",
                outline: "none",
                color: "var(--text-primary)",
                width: "100%",
                fontSize: "0.9rem"
              }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button className="btn btn-text" onClick={() => setSearchQuery("")} style={{ padding: 0 }}>
                清空
              </button>
            )}
          </div>

          {/* 视图切换选项卡 */}
          <div className="view-mode-tabs">
            <button 
              className={`view-mode-tab ${viewMode === "all" ? "active" : ""}`}
              onClick={() => setViewMode("all")}
            >
              全部 ({skills.length})
            </button>
            <button 
              className={`view-mode-tab ${viewMode === "skills" ? "active" : ""}`}
              onClick={() => setViewMode("skills")}
            >
              独立技能 ({skills.filter(s => !s.isExtension).length})
            </button>
            <button 
              className={`view-mode-tab ${viewMode === "extensions" ? "active" : ""}`}
              onClick={() => setViewMode("extensions")}
            >
              项目扩展 ({skills.filter(s => s.isExtension).length})
            </button>
          </div>

          {/* 列表/空状态 */}
          {loading ? (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "200px" }}>
              <IconSpinner size="32px" />
            </div>
          ) : filteredSkills.length === 0 ? (
            <div className="empty-state">
              <h3>暂无技能</h3>
              <p>在此分类下没有找到技能。你可以调整搜索、修改分类，或新建一个技能。</p>
            </div>
          ) : (
            <div className="skills-grid">
              {filteredSkills.map((skill, index) => (
                <div
                  key={index}
                  className={`skill-card ${skill.isExtension ? "extension-card" : ""} ${skill.isActive ? "active" : ""}`}
                >
                  <div className="skill-header">
                    <div className="skill-title-group">
                      <h3 style={{ cursor: "pointer" }} onClick={() => handleViewSkill(skill)}>
                        {skill.manifest?.name || skill.name}
                      </h3>
                      <div style={{ display: "flex", gap: "0.35rem", alignItems: "center", marginTop: "0.25rem" }}>
                        <span className="skill-category-badge">{skill.manifest?.category}</span>
                        {skill.isExtension && (
                          <span style={{
                            fontSize: "0.65rem",
                            background: "var(--accent-emerald-glow)",
                            color: "var(--accent-emerald)",
                            padding: "0.15rem 0.4rem",
                            borderRadius: "4px",
                            fontWeight: "700",
                            border: "1px solid rgba(16, 185, 129, 0.15)"
                          }}>
                            扩展 ({skill.manifest?.skillsCount || 0} 子技能)
                          </span>
                        )}
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: "0.25rem" }}>
                      {!skill.isExtension && skill.manifest?.mcp && (
                        <span style={{ 
                          fontSize: "0.65rem", 
                          background: "var(--accent-purple-glow)", 
                          color: "var(--accent-purple)", 
                          padding: "0.15rem 0.4rem", 
                          borderRadius: "4px",
                          fontWeight: "700",
                          border: "1px solid rgba(139, 92, 246, 0.15)"
                        }}>
                          MCP
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="skill-desc" style={{ cursor: "pointer" }} onClick={() => handleViewSkill(skill)}>
                    {skill.manifest?.description}
                  </p>

                  {skill.manifest?.tags?.length > 0 && (
                    <div className="tag-container">
                      {skill.manifest.tags.map((tag, idx) => (
                        <span key={idx} className="tag">{tag}</span>
                      ))}
                    </div>
                  )}

                  <div className="skill-footer">
                    <button className="btn btn-secondary btn-text" onClick={() => handleViewSkill(skill)}>
                      {skill.isExtension ? "查看包含子技能" : "查看详情与指令"}
                    </button>

                    <div 
                      className="switch-container" 
                      onClick={() => handleToggleSkill(skill.name, skill.isActive, skill.isExtension)}
                    >
                      <span className="switch-label" style={{ color: skill.isActive ? "var(--accent-cyan)" : "var(--text-muted)" }}>
                        {togglingSkill === skill.name ? <IconSpinner /> : (skill.isActive ? "已启用" : "已禁用")}
                      </span>
                      <div className={`switch-track ${skill.isActive ? "active" : ""}`}>
                        <div className="switch-thumb" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* 技能/扩展详情抽屉 (右侧弹出) */}
      {selectedSkill && (
        <div className="drawer-backdrop" onClick={() => { if (!isEditing) setSelectedSkill(null); }}>
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <h2 style={{ fontSize: "1.35rem" }}>{selectedSkill.manifest?.name || selectedSkill.name}</h2>
                  <span className="skill-category-badge">{selectedSkill.manifest?.category}</span>
                </div>
                <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontFamily: "var(--font-mono)", marginTop: "0.25rem" }}>
                  文件夹: ~/.my-agents/{selectedSkill.isExtension ? "extensions" : "skills"}/{selectedSkill.name}
                </p>
              </div>
              <button className="btn btn-secondary btn-icon" onClick={() => setSelectedSkill(null)} disabled={isEditing}>
                <IconClose />
              </button>
            </div>

            <div className="drawer-body">
              {loadingDetail ? (
                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%" }}>
                  <IconSpinner size="32px" />
                </div>
              ) : (
                <>
                  {selectedSkill.isExtension ? (
                    activeSubSkill ? (
                      <div className="tabs-header">
                        <button
                          className="tab-btn"
                          onClick={() => {
                            setActiveSubSkill(null);
                            setSubSkillDetail(null);
                            setIsEditing(false);
                            setDrawerTab("overview");
                          }}
                          style={{ color: "var(--accent-cyan)", display: "flex", alignItems: "center", gap: "0.25rem" }}
                        >
                          ← 返回子技能列表
                        </button>
                        <button
                          className={`tab-btn ${drawerTab === "subskill-overview" ? "active" : ""}`}
                          onClick={() => setDrawerTab("subskill-overview")}
                        >
                          概览与工具
                        </button>
                        <button
                          className={`tab-btn ${drawerTab === "subskill-instructions" ? "active" : ""}`}
                          onClick={() => setDrawerTab("subskill-instructions")}
                        >
                          提示词指令
                        </button>
                        {(subSkillDetail?.manifest?.mcp || isEditing) && (
                          <button
                            className={`tab-btn ${drawerTab === "subskill-mcp" ? "active" : ""}`}
                            onClick={() => setDrawerTab("subskill-mcp")}
                          >
                            MCP 服务器
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="tabs-header">
                        <button className="tab-btn active">扩展项目概览</button>
                      </div>
                    )
                  ) : (
                    <div className="tabs-header">
                      <button
                        className={`tab-btn ${drawerTab === "overview" ? "active" : ""}`}
                        onClick={() => setDrawerTab("overview")}
                      >
                        基本概览与工具
                      </button>
                      <button
                        className={`tab-btn ${drawerTab === "instructions" ? "active" : ""}`}
                        onClick={() => setDrawerTab("instructions")}
                      >
                        提示词指令 (SKILL.md)
                      </button>
                      {(skillDetail?.manifest?.mcp || isEditing) && (
                        <button
                          className={`tab-btn ${drawerTab === "mcp" ? "active" : ""}`}
                          onClick={() => setDrawerTab("mcp")}
                        >
                          MCP 服务器配置
                        </button>
                      )}
                    </div>
                  )}

                  {/* 1. 扩展模式 (未选择子技能) */}
                  {selectedSkill.isExtension && !activeSubSkill && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                      <div className="detail-section">
                        <div className="detail-section-title">介绍描述</div>
                        <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: "1.5" }}>
                          {skillDetail.manifest?.description || "暂无描述"}
                        </p>
                      </div>

                      <div className="detail-section">
                        <div className="detail-section-title">版本</div>
                        <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", fontFamily: "var(--font-mono)" }}>
                          v{skillDetail.manifest?.version || "1.0.0"}
                        </p>
                      </div>

                      <div className="detail-section">
                        <div className="detail-section-title">标签列表</div>
                        <div className="tag-container" style={{ marginTop: "0.25rem" }}>
                          {skillDetail.manifest?.tags?.length > 0 ? (
                            skillDetail.manifest.tags.map((t, idx) => <span key={idx} className="tag">{t}</span>)
                          ) : (
                            <span style={{ fontStyle: "italic", fontSize: "0.8rem", color: "var(--text-muted)" }}>暂无标签</span>
                          )}
                        </div>
                      </div>

                      <div className="detail-section">
                        <div className="detail-section-title" style={{ marginBottom: "0.5rem" }}>
                          包含的子技能 ({skillDetail.subSkills?.length || 0})
                        </div>
                        {skillDetail.subSkills?.length > 0 ? (
                          <div className="subskills-list">
                            {skillDetail.subSkills.map((sub, idx) => (
                              <div
                                key={idx}
                                className="subskill-item"
                                onClick={() => handleViewSubSkill(sub)}
                              >
                                <div className="subskill-item-header">
                                  <span className="subskill-item-name">{sub.manifest?.name || sub.name}</span>
                                  {sub.manifest?.mcp && (
                                    <span style={{ 
                                      fontSize: "0.6rem", 
                                      background: "var(--accent-purple-glow)", 
                                      color: "var(--accent-purple)", 
                                      padding: "0.1rem 0.3rem", 
                                      borderRadius: "3px",
                                      fontWeight: "700"
                                    }}>
                                      MCP
                                    </span>
                                  )}
                                </div>
                                <p className="subskill-item-desc">
                                  {sub.manifest?.description || "无描述"}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p style={{ fontStyle: "italic", fontSize: "0.8rem", color: "var(--text-muted)" }}>
                            该扩展下未检测到子技能。
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* 2. 扩展模式 (已选择子技能) */}
                  {selectedSkill.isExtension && activeSubSkill && (
                    loadingSubSkill ? (
                      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%", minHeight: "200px" }}>
                        <IconSpinner size="32px" />
                      </div>
                    ) : subSkillDetail ? (
                      <>
                        {drawerTab === "subskill-overview" && (
                          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                            {!isEditing ? (
                              <>
                                <div className="detail-section">
                                  <div className="detail-section-title">介绍描述</div>
                                  <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: "1.5" }}>
                                    {subSkillDetail.manifest?.description || "暂无描述"}
                                  </p>
                                </div>

                                <div className="detail-section">
                                  <div className="detail-section-title">标签列表</div>
                                  <div className="tag-container" style={{ marginTop: "0.25rem" }}>
                                    {subSkillDetail.manifest?.tags?.length > 0 ? (
                                      subSkillDetail.manifest.tags.map((t, idx) => <span key={idx} className="tag">{t}</span>)
                                    ) : (
                                      <span style={{ fontStyle: "italic", fontSize: "0.8rem", color: "var(--text-muted)" }}>暂无标签</span>
                                    )}
                                  </div>
                                </div>

                                <div className="detail-section">
                                  <div className="detail-section-title">声明的工具函数 ({subSkillDetail.manifest?.tools?.length || 0})</div>
                                  {subSkillDetail.manifest?.tools?.length > 0 ? (
                                    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginTop: "0.25rem" }}>
                                      {subSkillDetail.manifest.tools.map((tool, idx) => (
                                        <div key={idx} style={{ 
                                          background: "rgba(255,255,255,0.02)", 
                                          padding: "0.6rem 0.75rem", 
                                          borderRadius: "8px", 
                                          border: "1px solid var(--card-border)"
                                        }}>
                                          <div style={{ fontWeight: "600", fontSize: "0.85rem", color: "var(--accent-cyan)" }}>
                                            {tool.name}
                                          </div>
                                          <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "0.15rem" }}>
                                            {tool.description}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontStyle: "italic" }}>
                                      提示词中未声明任何专用工具函数。
                                    </p>
                                  )}
                                </div>
                              </>
                            ) : (
                              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                                <div className="form-group">
                                  <label className="form-label">显示名称</label>
                                  <input
                                    type="text"
                                    className="form-input"
                                    value={editManifest?.name || ""}
                                    onChange={(e) => setEditManifest({ ...editManifest, name: e.target.value })}
                                  />
                                </div>

                                <div className="form-group">
                                  <label className="form-label">介绍描述</label>
                                  <textarea
                                    className="form-input"
                                    rows="3"
                                    value={editManifest?.description || ""}
                                    onChange={(e) => setEditManifest({ ...editManifest, description: e.target.value })}
                                    style={{ resize: "vertical" }}
                                  />
                                </div>

                                <div className="form-group">
                                  <label className="form-label">所属分类</label>
                                  <input
                                    type="text"
                                    className="form-input"
                                    value={editManifest?.category || ""}
                                    onChange={(e) => setEditManifest({ ...editManifest, category: e.target.value })}
                                  />
                                </div>

                                <div className="form-group">
                                  <label className="form-label">标签（英文逗号分隔）</label>
                                  <input
                                    type="text"
                                    className="form-input"
                                    value={Array.isArray(editManifest?.tags) ? editManifest.tags.join(", ") : ""}
                                    onChange={(e) => setEditManifest({ ...editManifest, tags: e.target.value.split(",").map(t => t.trim()) })}
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {drawerTab === "subskill-instructions" && (
                          <div style={{ display: "flex", flexDirection: "column", gap: "1rem", flex: 1, minHeight: 0 }}>
                            {!isEditing ? (
                              <div className="detail-section" style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
                                <div className="detail-section-title">提示词指令内容 (SKILL.md Markdown)</div>
                                <pre style={{ 
                                  flex: 1,
                                  background: "rgba(0,0,0,0.3)", 
                                  border: "1px solid var(--card-border)", 
                                  borderRadius: "8px", 
                                  padding: "1rem", 
                                  fontSize: "0.85rem",
                                  fontFamily: "var(--font-mono)",
                                  whiteSpace: "pre-wrap",
                                  wordBreak: "break-all",
                                  overflowY: "auto",
                                  lineHeight: "1.6"
                                }}>
                                  {subSkillDetail.instructions || "暂无自定义指令。"}
                                </pre>
                              </div>
                            ) : (
                              <div className="editor-container">
                                <label className="form-label">编辑提示词与指令内容 (Markdown 格式)</label>
                                <textarea
                                  className="editor-textarea"
                                  value={editInstructions}
                                  onChange={(e) => setEditInstructions(e.target.value)}
                                  placeholder="# 提示词内容..."
                                />
                              </div>
                            )}
                          </div>
                        )}

                        {drawerTab === "subskill-mcp" && (
                          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                            {!isEditing ? (
                              <div className="detail-section">
                                <div className="detail-section-title">MCP 规格参数</div>
                                <div className="code-block" style={{ marginTop: "0.5rem" }}>
                                  {subSkillDetail.manifest?.mcp ? JSON.stringify(subSkillDetail.manifest.mcp, null, 2) : "未声明 MCP 服务器配置"}
                                </div>
                              </div>
                            ) : (
                              <div className="form-group">
                                <label className="form-label">MCP 配置 (JSON 格式)</label>
                                <textarea
                                  className="editor-textarea"
                                  style={{ minHeight: "200px" }}
                                  value={typeof editManifest?.mcp === 'object' ? JSON.stringify(editManifest.mcp, null, 2) : (editManifest?.mcp || "")}
                                  onChange={(e) => setEditManifest({ ...editManifest, mcp: e.target.value })}
                                  placeholder='{ "command": "node", "args": [] }'
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    ) : null
                  )}

                  {/* 3. 独立技能模式 */}
                  {!selectedSkill.isExtension && (
                    <>
                      {/* 概览页 */}
                      {drawerTab === "overview" && (
                        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                          {!isEditing ? (
                            <>
                              <div className="detail-section">
                                <div className="detail-section-title">介绍描述</div>
                                <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: "1.5" }}>
                                  {skillDetail.manifest?.description}
                                </p>
                              </div>

                              <div className="detail-section">
                                <div className="detail-section-title">标签列表</div>
                                <div className="tag-container" style={{ marginTop: "0.25rem" }}>
                                  {skillDetail.manifest?.tags?.length > 0 ? (
                                    skillDetail.manifest.tags.map((t, idx) => <span key={idx} className="tag">{t}</span>)
                                  ) : (
                                    <span style={{ fontStyle: "italic", fontSize: "0.8rem", color: "var(--text-muted)" }}>暂无标签</span>
                                  )}
                                </div>
                              </div>

                              <div className="detail-section">
                                <div className="detail-section-title">声明的工具函数 ({skillDetail.manifest?.tools?.length || 0})</div>
                                {skillDetail.manifest?.tools?.length > 0 ? (
                                  <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginTop: "0.25rem" }}>
                                    {skillDetail.manifest.tools.map((tool, idx) => (
                                      <div key={idx} style={{ 
                                        background: "rgba(255,255,255,0.02)", 
                                        padding: "0.6rem 0.75rem", 
                                        borderRadius: "8px", 
                                        border: "1px solid var(--card-border)"
                                      }}>
                                        <div style={{ fontWeight: "600", fontSize: "0.85rem", color: "var(--accent-cyan)" }}>
                                          {tool.name}
                                        </div>
                                        <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "0.15rem" }}>
                                          {tool.description}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontStyle: "italic" }}>
                                    提示词中未声明任何专用工具函数。
                                  </p>
                                )}
                              </div>
                            </>
                          ) : (
                            /* 概览编辑表单 */
                            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                              <div className="form-group">
                                <label className="form-label">技能显示名称</label>
                                <input
                                  type="text"
                                  className="form-input"
                                  value={editManifest?.name || ""}
                                  onChange={(e) => setEditManifest({ ...editManifest, name: e.target.value })}
                                />
                              </div>

                              <div className="form-group">
                                <label className="form-label">介绍描述</label>
                                <textarea
                                  className="form-input"
                                  rows="3"
                                  value={editManifest?.description || ""}
                                  onChange={(e) => setEditManifest({ ...editManifest, description: e.target.value })}
                                  style={{ resize: "vertical" }}
                                />
                              </div>

                              <div className="form-group">
                                <label className="form-label">所属分类</label>
                                <input
                                  type="text"
                                  className="form-input"
                                  value={editManifest?.category || ""}
                                  onChange={(e) => setEditManifest({ ...editManifest, category: e.target.value })}
                                />
                              </div>

                              <div className="form-group">
                                <label className="form-label">标签（英文逗号分隔）</label>
                                <input
                                  type="text"
                                  className="form-input"
                                  value={Array.isArray(editManifest?.tags) ? editManifest.tags.join(", ") : ""}
                                  onChange={(e) => setEditManifest({ ...editManifest, tags: e.target.value.split(",").map(t => t.trim()) })}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* 标签页 2: 指令内容 */}
                      {drawerTab === "instructions" && (
                        <div style={{ display: "flex", flexDirection: "column", gap: "1rem", flex: 1, minHeight: 0 }}>
                          {!isEditing ? (
                            <div className="detail-section" style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
                              <div className="detail-section-title">提示词指令内容 (SKILL.md Markdown)</div>
                              <pre style={{ 
                                flex: 1,
                                background: "rgba(0,0,0,0.3)", 
                                border: "1px solid var(--card-border)", 
                                borderRadius: "8px", 
                                padding: "1rem", 
                                fontSize: "0.85rem",
                                fontFamily: "var(--font-mono)",
                                whiteSpace: "pre-wrap",
                                wordBreak: "break-all",
                                overflowY: "auto",
                                lineHeight: "1.6"
                              }}>
                                {skillDetail.instructions || "暂无自定义指令。"}
                              </pre>
                            </div>
                          ) : (
                            <div className="editor-container">
                              <label className="form-label">编辑提示词与指令内容 (Markdown 格式)</label>
                              <textarea
                                className="editor-textarea"
                                value={editInstructions}
                                onChange={(e) => setEditInstructions(e.target.value)}
                                placeholder="# 提示词内容..."
                              />
                            </div>
                          )}
                        </div>
                      )}

                      {/* 标签页 3: MCP 配置 */}
                      {drawerTab === "mcp" && (
                        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                          {!isEditing ? (
                            <div className="detail-section">
                              <div className="detail-section-title">MCP 规格参数</div>
                              <div className="code-block" style={{ marginTop: "0.5rem" }}>
                                {skillDetail.manifest?.mcp ? JSON.stringify(skillDetail.manifest.mcp, null, 2) : "无"}
                              </div>
                            </div>
                          ) : (
                            <div className="form-group">
                              <label className="form-label">MCP 配置 (JSON 格式)</label>
                              <textarea
                                className="editor-textarea"
                                style={{ minHeight: "200px" }}
                                value={typeof editManifest?.mcp === 'object' ? JSON.stringify(editManifest.mcp, null, 2) : (editManifest?.mcp || "")}
                                onChange={(e) => setEditManifest({ ...editManifest, mcp: e.target.value })}
                                placeholder='{ "command": "node", "args": [] }'
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </>
              )}
            </div>

            {/* 抽屉操作栏 */}
            <div className="drawer-footer">
              {selectedSkill.isExtension ? (
                activeSubSkill ? (
                  // Inside a subskill
                  !isEditing ? (
                    <>
                      <div style={{ flex: 1 }} />
                      <button className="btn btn-secondary" onClick={() => setIsEditing(true)}>
                        <IconEdit /> 编辑子技能
                      </button>
                    </>
                  ) : (
                    <>
                      <button className="btn btn-secondary" onClick={() => {
                        setIsEditing(false);
                        setEditManifest(subSkillDetail.manifest);
                        setEditInstructions(subSkillDetail.instructions);
                      }}>
                        取消
                      </button>
                      <button className="btn btn-primary" onClick={handleSaveSubSkillEdits} disabled={savingDetail}>
                        {savingDetail ? <IconSpinner /> : <><IconSave /> 保存修改</>}
                      </button>
                    </>
                  )
                ) : (
                  // Viewing the extension itself
                  <>
                    <button className="btn btn-danger" onClick={() => handleDeleteSkill(selectedSkill.name, true)}>
                      <IconTrash /> 删除扩展
                    </button>
                    <div style={{ flex: 1 }} />
                    <button 
                      className="btn btn-primary" 
                      onClick={() => handleToggleSkill(selectedSkill.name, selectedSkill.isActive, true)}
                    >
                      {togglingSkill === selectedSkill.name ? <IconSpinner /> : (selectedSkill.isActive ? "从项目禁用" : "在项目启用")}
                    </button>
                  </>
                )
              ) : (
                // Standalone skill (existing logic)
                !isEditing ? (
                  <>
                    <button className="btn btn-danger" onClick={() => handleDeleteSkill(selectedSkill.name, false)}>
                      <IconTrash /> 删除技能
                    </button>
                    <div style={{ flex: 1 }} />
                    <button className="btn btn-secondary" onClick={() => setIsEditing(true)}>
                      <IconEdit /> 编辑技能
                    </button>
                    <button 
                      className="btn btn-primary" 
                      onClick={() => handleToggleSkill(selectedSkill.name, selectedSkill.isActive, false)}
                    >
                      {togglingSkill === selectedSkill.name ? <IconSpinner /> : (selectedSkill.isActive ? "从项目禁用" : "在项目启用")}
                    </button>
                  </>
                ) : (
                  <>
                    <button className="btn btn-secondary" onClick={() => {
                      setIsEditing(false);
                      setEditManifest(skillDetail.manifest);
                      setEditInstructions(skillDetail.instructions);
                    }}>
                      取消
                    </button>
                    <button className="btn btn-primary" onClick={handleSaveDetailEdits} disabled={savingDetail}>
                      {savingDetail ? <IconSpinner /> : <><IconSave /> 保存修改</>}
                    </button>
                  </>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {/* 弹窗部分 */}
      {modalMode && (
        <div className="modal-backdrop" onClick={() => { if (!submittingModal) setModalMode(null); }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {modalMode === 'create' && "新建自定义技能"}
                {modalMode === 'import-local' && "导入本地文件夹为技能/扩展"}
                {modalMode === 'import-git' && "从 Git 仓库克隆技能/扩展"}
                {modalMode === 'settings' && "全局系统设置"}
              </h3>
              <button className="btn btn-secondary btn-icon" onClick={() => setModalMode(null)} disabled={submittingModal}>
                <IconClose />
              </button>
            </div>

            <form onSubmit={handleModalSubmit}>
              <div className="modal-body">
                {/* 全局设置 */}
                {modalMode === 'settings' && (
                  <div className="form-group">
                    <label className="form-label">全局技能仓库绝对路径 (保存技能的目录)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={globalPathInput}
                      onChange={(e) => setGlobalPathInput(e.target.value)}
                      placeholder="例如 ~/.my-agents"
                      required
                    />
                    <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
                      该路径下将作为所有技能/扩展的全局主库，并在 `skills/` 子目录下存放。
                    </p>
                  </div>
                )}

                {/* 新建技能 */}
                {modalMode === 'create' && (
                  <>
                    <div className="form-group">
                      <label className="form-label">技能标识英文名 (作为文件夹名)</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="例如: code-refactorer"
                        value={newSkillName}
                        onChange={(e) => setNewSkillName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">技能介绍描述</label>
                      <textarea
                        className="form-input"
                        placeholder="简要说明此技能或扩展的主要功能与作用..."
                        rows="3"
                        value={newSkillDesc}
                        onChange={(e) => setNewSkillDesc(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">所属分类</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="例如: 编程, 文档处理, 通用..."
                        value={newSkillCat}
                        onChange={(e) => setNewSkillCat(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">标签列表 (以英文逗号分隔)</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="例如: 编程, 重构, javascript"
                        value={newSkillTags}
                        onChange={(e) => setNewSkillTags(e.target.value)}
                      />
                    </div>
                  </>
                )}

                {/* 导入本地 */}
                {modalMode === 'import-local' && (
                  <>
                    <div className="form-group">
                      <label className="form-label">本地文件夹绝对路径</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="例如: /Users/username/my-skills/special-tool"
                        value={importLocalPath}
                        onChange={(e) => setImportLocalPath(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">全局技能库文件夹名称 (目标文件夹名)</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="例如: special-tool"
                        value={newSkillName}
                        onChange={(e) => setNewSkillName(e.target.value)}
                        required
                      />
                    </div>
                  </>
                )}

                {/* Git 克隆 */}
                {modalMode === 'import-git' && (
                  <>
                    <div className="form-group">
                      <label className="form-label">Git 仓库地址 (HTTPS 或 SSH 格式)</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="例如: https://github.com/obra/superpowers.git"
                        value={importGitUrl}
                        onChange={(e) => setImportGitUrl(e.target.value)}
                        required
                      />
                      <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
                        直接将该扩展克隆至全局仓库下，若包含 `manifest.json` 或 `README` 会自动整合为统一的 `SKILL.md` 格式。
                      </p>
                    </div>
                    <div className="form-group" style={{ marginTop: "1rem" }}>
                      <label className="form-label">特定子技能名称 (可选)</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="例如: find-skills"
                        value={importGitSubSkill}
                        onChange={(e) => setImportGitSubSkill(e.target.value)}
                      />
                      <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
                        输入要提取的特定子技能文件夹名以作为独立技能导入，留空则导入整个仓库。
                      </p>
                    </div>
                  </>
                )}
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalMode(null)} disabled={submittingModal}>
                  取消
                </button>
                {modalMode === 'settings' ? (
                  <button type="button" className="btn btn-primary" onClick={handleSaveGlobalStore} disabled={submittingModal}>
                    {submittingModal ? <IconSpinner /> : "保存设置"}
                  </button>
                ) : (
                  <button type="submit" className="btn btn-primary" disabled={submittingModal}>
                    {submittingModal ? <IconSpinner /> : (modalMode === 'create' ? "立即创建" : "立即导入")}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 通知浮层 */}
      {notification && (
        <div className={`notification notification-${notification.type}`}>
          <span className="notification-message">{notification.message}</span>
        </div>
      )}
    </div>
  );
}

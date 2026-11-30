/* ==========================================================================
   Gyanmanjari Innovative University — Cloud Computing ALA Showcase Website
   Pure Vanilla JavaScript (ES6+)
   Persistence: LocalStorage (showcase content & settings) + IndexedDB (PDFs & Images)
   Note: LocalStorage/IndexedDB are browser-local; export JSON backup if moving browsers.
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "gmiu_cc_ala_showcase_v2";
  const EDIT_MODE_KEY = "gmiu_cc_ala_edit_mode";
  const IDB_NAME = "gmiu_cc_ala_showcase_files_v2";
  const IDB_STORE = "assets";

  const ICONS = {
    menu:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
    arrowLeft:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>',
    arrowRight:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    arrowDown:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>',
    edit:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
    download:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    upload:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    external:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    file:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
    trash:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    info:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
  };

  // Consistent 13 content sections (+ Title/Header #1 = 14 requested items per ALA page)
  const SHOWCASE_SECTIONS = [
    { key: "overview", label: "Project Overview", kind: "text" },
    { key: "introduction", label: "Introduction", kind: "text" },
    { key: "problemStatement", label: "Problem Statement", kind: "text" },
    { key: "aimObjectives", label: "Aim and Objectives", kind: "text" },
    { key: "technologies", label: "Technologies and Tools Used", kind: "technologies" },
    { key: "architecture", label: "System Architecture / Design", kind: "diagram" },
    { key: "methodology", label: "Implementation Methodology", kind: "text" },
    { key: "stepByStep", label: "Step-by-Step Implementation", kind: "text" },
    { key: "screenshots", label: "Project Screenshots", kind: "screenshots" },
    { key: "testingResults", label: "Testing and Results", kind: "results" },
    { key: "conclusion", label: "Conclusion", kind: "text" },
    { key: "references", label: "References", kind: "text" },
    { key: "pdfReport", label: "Project Report PDF", kind: "pdf" }
  ];

  function createDefaultData() {
    return {
      university: {
        name: "Gyanmanjari Innovative University",
        portalTitle: "Cloud Computing ALA Showcase",
        hasCustomLogo: false
      },
      student: {
        name: "Vaibhav Makwana",
        degree: "Bachelor of Technology (B.Tech)",
        semester: "7",
        subject: "Cloud Computing",
        subjectCode: "BETCE17336",
        section: "Class C",
        academicSession: "GMIU-2026-27 (ODD)",
        academicYear: "2026–2027",
        enrollmentNumber: "",
        email: "",
        hasCustomPhoto: false
      },
      alas: {
        1: {
          id: 1,
          pageFile: "ala1.html",
          title: "Cloud Service Deployment",
          officialBrief:
            "In this activity, each student will create and deploy a basic web application using a cloud platform to understand real-world cloud computing concepts. They will configure compute services (such as virtual machines or app services) and storage services (such as cloud storage or databases), and demonstrate successful application hosting. The implementation should showcase deployment, accessibility over the internet, and basic resource management. Students will submit the source code, deployment details, and a screenshot of the running application, and upload them on the GMIU portal.",
          maxMarks: 10,
          startDate: "2026-08-16",
          endDate: "2026-11-30",
          technologiesList: [],
          deploymentUrl: "",
          sourceCodeUrl: "",
          reportMode: "none",
          reportFileName: "",
          reportFileSize: 0,
          hasDiagramImage: false,
          diagramFileName: "",
          screenshots: [],
          resultImages: [],
          content: {}
        },
        2: {
          id: 2,
          pageFile: "ala2.html",
          title: "Virtualization Implementation",
          officialBrief:
            "In this activity, each student will install and configure a virtual machine or container-based environment to understand the fundamentals of virtualization. They will demonstrate resource allocation (CPU, memory, storage) and isolation between multiple virtual instances. The implementation should showcase the creation, configuration, and execution of virtual environments. Students will submit the configuration details, source/setup files, and screenshots demonstrating successful virtualization, and upload them on the GMIU portal.",
          maxMarks: 10,
          startDate: "2026-08-16",
          endDate: "2026-11-30",
          technologiesList: [],
          deploymentUrl: "",
          sourceCodeUrl: "",
          reportMode: "none",
          reportFileName: "",
          reportFileSize: 0,
          hasDiagramImage: false,
          diagramFileName: "",
          screenshots: [],
          resultImages: [],
          content: {}
        },
        3: {
          id: 3,
          pageFile: "ala3.html",
          title: "Cloud Security Analysis (Review Activity)",
          officialBrief:
            "In this activity each student will prepare a review paper on the security features of a cloud platform to understand critical aspects of cloud security. They will analyze components such as Identity and Access Management (IAM), encryption techniques, and data protection mechanisms implemented by the platform. The study should include comparative analysis, real-world scenarios, and best practices for securing cloud environments. Students will submit a detailed report or research paper along with proper references, and upload it on the GMIU portal.",
          maxMarks: 10,
          startDate: "2026-08-16",
          endDate: "2026-11-30",
          technologiesList: [],
          deploymentUrl: "",
          sourceCodeUrl: "",
          reportMode: "none",
          reportFileName: "",
          reportFileSize: 0,
          hasDiagramImage: false,
          diagramFileName: "",
          screenshots: [],
          resultImages: [],
          content: {}
        },
        4: {
          id: 4,
          pageFile: "ala4.html",
          title: "Cloud Risk & SLA Evaluation (Industry Case Study)",
          officialBrief:
            "In this activity, each student will perform a detailed case study on a real-world cloud service provider to analyze Service Level Agreements (SLA), risk management strategies, and compliance frameworks. They will evaluate security challenges, identify potential risks, and propose mitigation strategies based on industry standards. The study should include comparison of SLAs across providers, identification of gaps, and recommendations for improvement. Students will submit a structured analytical report with real-world references and upload it on the GMIU portal.",
          maxMarks: 10,
          startDate: "2026-10-02",
          endDate: "2026-11-30",
          technologiesList: [],
          deploymentUrl: "",
          sourceCodeUrl: "",
          reportMode: "none",
          reportFileName: "",
          reportFileSize: 0,
          hasDiagramImage: false,
          diagramFileName: "",
          screenshots: [],
          resultImages: [],
          content: {}
        },
        5: {
          id: 5,
          pageFile: "ala5.html",
          title: "Cloud Performance Optimization & Auto-Scaling Analysis",
          officialBrief:
            "In this activity, each student will conduct a research-oriented study on cloud performance optimization techniques, focusing on load balancing, auto-scaling mechanisms and monitoring tools. They will analyze how cloud systems handle varying workloads and propose optimized architectures for performance and cost efficiency. The activity should include evaluation of real or simulated scenarios, use of cloud monitoring metrics, and discussion of modern trends such as edge/fog computing integration. Students will submit a detailed technical report with diagrams, analysis, and findings, and upload it on the GMIU portal.",
          maxMarks: 10,
          startDate: "2026-10-02",
          endDate: "2026-11-30",
          technologiesList: [],
          deploymentUrl: "",
          sourceCodeUrl: "",
          reportMode: "none",
          reportFileName: "",
          reportFileSize: 0,
          hasDiagramImage: false,
          diagramFileName: "",
          screenshots: [],
          resultImages: [],
          content: {}
        }
      }
    };
  }

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */

  function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeHttpUrl(url) {
    if (!url || typeof url !== "string") return "";
    const trimmed = url.trim();
    if (!trimmed) return "";
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.href;
      }
      return "";
    } catch {
      return "";
    }
  }

  function formatBytes(bytes) {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function isEditMode() {
    try {
      return localStorage.getItem(EDIT_MODE_KEY) === "true";
    } catch {
      return false;
    }
  }

  function setEditMode(enabled) {
    try {
      localStorage.setItem(EDIT_MODE_KEY, enabled ? "true" : "false");
    } catch {
      // ignore
    }
    document.body.classList.toggle("edit-mode", Boolean(enabled));
  }

  function showToast(message, type) {
    let container = document.getElementById("toastContainer");
    if (!container) {
      container = document.createElement("div");
      container.id = "toastContainer";
      container.className = "toast-container";
      document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = `toast ${type || ""}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  /* ------------------------------------------------------------------------
     LocalStorage & IndexedDB Persistence
     ------------------------------------------------------------------------ */

  function loadData() {
    const defaults = createDefaultData();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      const merged = {
        university: { ...defaults.university, ...(parsed.university || {}) },
        student: { ...defaults.student, ...(parsed.student || {}) },
        alas: { ...defaults.alas }
      };
      for (let i = 1; i <= 5; i++) {
        if (parsed.alas && parsed.alas[i]) {
          merged.alas[i] = {
            ...defaults.alas[i],
            ...parsed.alas[i],
            id: i,
            pageFile: `ala${i}.html`,
            technologiesList: Array.isArray(parsed.alas[i].technologiesList)
              ? parsed.alas[i].technologiesList
              : [],
            screenshots: Array.isArray(parsed.alas[i].screenshots)
              ? parsed.alas[i].screenshots
              : [],
            resultImages: Array.isArray(parsed.alas[i].resultImages)
              ? parsed.alas[i].resultImages
              : [],
            content: { ...(parsed.alas[i].content || {}) }
          };
        }
      }
      return merged;
    } catch {
      return defaults;
    }
  }

  function saveData(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch {
      showToast("Unable to save changes in LocalStorage.", "error");
      return false;
    }
  }

  function openBinaryDb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("IndexedDB unavailable"));
        return;
      }
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveAsset(key, value) {
    const db = await openBinaryDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(value, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getAsset(key) {
    try {
      const db = await openBinaryDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, "readonly");
        const req = tx.objectStore(IDB_STORE).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return null;
    }
  }

  async function deleteAsset(key) {
    try {
      const db = await openBinaryDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).delete(key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      return false;
    }
  }

  async function clearAllAssets() {
    try {
      const db = await openBinaryDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).clear();
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      return false;
    }
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  /* ------------------------------------------------------------------------
     Shared Header & Footer
     ------------------------------------------------------------------------ */

  async function resolveBrandAssets(data) {
    let logoSrc = "images/university-logo.png";
    let profileSrc = "images/profile.png";
    if (data.university.hasCustomLogo) {
      const customLogo = await getAsset("university-logo");
      if (customLogo) logoSrc = customLogo;
    }
    if (data.student.hasCustomPhoto) {
      const customPhoto = await getAsset("profile-photo");
      if (customPhoto) profileSrc = customPhoto;
    }
    return { logoSrc, profileSrc };
  }

  async function initShell(activePage, data) {
    const { logoSrc } = await resolveBrandAssets(data);
    const headerEl = document.getElementById("siteHeader");
    const footerEl = document.getElementById("siteFooter");

    const navLinks = [
      { key: "home", href: "index.html", label: "Home" },
      { key: "ala1", href: "ala1.html", label: "ALA 1" },
      { key: "ala2", href: "ala2.html", label: "ALA 2" },
      { key: "ala3", href: "ala3.html", label: "ALA 3" },
      { key: "ala4", href: "ala4.html", label: "ALA 4" },
      { key: "ala5", href: "ala5.html", label: "ALA 5" }
    ];

    if (headerEl) {
      headerEl.innerHTML = `
        <div class="header-inner">
          <a href="index.html" class="brand-group">
            <div class="brand-logo">
              <img src="${escapeHtml(logoSrc)}" alt="Gyanmanjari Innovative University Logo" />
            </div>
            <div class="brand-meta">
              <div class="brand-uni">${escapeHtml(data.university.name)}</div>
              <div class="brand-title">${escapeHtml(data.university.portalTitle)}</div>
            </div>
          </a>

          <nav class="main-nav" aria-label="Primary Navigation">
            ${navLinks
              .map(
                (item) =>
                  `<a href="${item.href}" class="nav-item ${activePage === item.key ? "active" : ""}" ${
                    activePage === item.key ? 'aria-current="page"' : ""
                  }>${escapeHtml(item.label)}</a>`
              )
              .join("")}
          </nav>

          <button type="button" id="mobileMenuBtn" class="mobile-menu-btn" aria-label="Toggle Menu" aria-expanded="false">
            ${ICONS.menu}
          </button>
        </div>

        <nav id="mobileNavDrawer" class="mobile-nav-drawer" aria-label="Mobile Navigation">
          ${navLinks
            .map(
              (item) =>
                `<a href="${item.href}" class="nav-item ${activePage === item.key ? "active" : ""}">${escapeHtml(
                  item.label
                )}</a>`
            )
            .join("")}
        </nav>
      `;

      const menuBtn = document.getElementById("mobileMenuBtn");
      const drawer = document.getElementById("mobileNavDrawer");
      if (menuBtn && drawer) {
        menuBtn.addEventListener("click", () => {
          const open = drawer.classList.toggle("open");
          menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
        });
      }
    }

    if (footerEl) {
      const editing = isEditMode();
      footerEl.innerHTML = `
        <div class="footer-inner">
          <div>
            <strong>${escapeHtml(data.university.name)}</strong> · ${escapeHtml(data.student.subject)} (${escapeHtml(
        data.student.subjectCode
      )}) · ${escapeHtml(data.student.academicSession)}
          </div>
          <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
            <span>Prepared by <strong>${escapeHtml(data.student.name)}</strong> (${escapeHtml(
        data.student.degree
      )}, Sem ${escapeHtml(data.student.semester)})</span>
            ${
              activePage !== "home"
                ? `<button type="button" id="toggleEditModeBtn" class="btn btn-sm btn-outline" style="background:rgba(255,255,255,0.1); color:#fff; border-color:rgba(255,255,255,0.28);">
                    ${ICONS.edit}
                    <span>${editing ? "Exit Edit Mode" : "Edit Project Content"}</span>
                  </button>`
                : ""
            }
          </div>
        </div>
      `;

      const editToggle = document.getElementById("toggleEditModeBtn");
      if (editToggle) {
        editToggle.addEventListener("click", () => {
          const next = !isEditMode();
          setEditMode(next);
          editToggle.querySelector("span").textContent = next ? "Exit Edit Mode" : "Edit Project Content";
          showToast(next ? "Author edit mode enabled." : "Showcase view mode enabled.", "success");
        });
      }
    }
  }

  /* ------------------------------------------------------------------------
     PDF Download Helper
     ------------------------------------------------------------------------ */

  async function triggerAlaReportDownload(ala) {
    if (ala.reportMode === "uploaded") {
      const pdfData = await getAsset(`ala${ala.id}-pdf`);
      if (!pdfData || !pdfData.dataUrl) {
        showToast("Uploaded PDF not found in this browser.", "error");
        return;
      }
      const a = document.createElement("a");
      a.href = pdfData.dataUrl;
      a.download = ala.reportFileName || `ala${ala.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast(`Downloading ${a.download}`, "success");
    } else if (ala.reportMode === "local-file") {
      const a = document.createElement("a");
      a.href = `reports/ala${ala.id}.pdf`;
      a.download = `ala${ala.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  }

  /* ------------------------------------------------------------------------
     Homepage Controller (index.html)
     ------------------------------------------------------------------------ */

  async function initHomepage(data) {
    const { profileSrc } = await resolveBrandAssets(data);

    const heroEl = document.getElementById("showcaseHero");
    if (heroEl) {
      heroEl.innerHTML = `
        <div class="container hero-grid">
          <div>
            <div class="hero-eyebrow">${escapeHtml(data.university.name)} · ${escapeHtml(data.student.subject)}</div>
            <h1 class="hero-heading">Cloud Computing – Academic Learning Activities</h1>
            <p class="hero-subtitle">
              A collection of five academic learning activities demonstrating practical knowledge, cloud technologies, implementation skills, and project development.
            </p>
            <div class="hero-actions">
              <a href="#ala-projects" class="btn btn-hero">
                <span>Explore My ALAs</span>
                ${ICONS.arrowDown}
              </a>
              <a href="#about-student" class="btn btn-hero-ghost">About Student</a>
            </div>
          </div>

          <aside class="hero-info-card" aria-label="Student Details">
            <div class="hero-student-head">
              <img src="${escapeHtml(profileSrc)}" alt="${escapeHtml(data.student.name)}" class="hero-student-avatar" />
              <div>
                <h2 class="hero-student-name">${escapeHtml(data.student.name)}</h2>
                <div class="hero-student-sub">B.Tech – Semester ${escapeHtml(data.student.semester)}</div>
              </div>
            </div>
            <div class="hero-detail-list">
              <div class="hero-detail-item">
                <span>Subject</span>
                <strong>${escapeHtml(data.student.subject)}</strong>
              </div>
              <div class="hero-detail-item">
                <span>Subject Code</span>
                <strong>${escapeHtml(data.student.subjectCode)}</strong>
              </div>
              <div class="hero-detail-item">
                <span>Academic Session</span>
                <strong>${escapeHtml(data.student.academicSession)}</strong>
              </div>
              <div class="hero-detail-item">
                <span>Section</span>
                <strong>${escapeHtml(data.student.section || "[Enter Section]")}</strong>
              </div>
            </div>
          </aside>
        </div>
      `;
    }

    const gridEl = document.getElementById("alaShowcaseGrid");
    if (gridEl) {
      const cardsHtml = [];
      for (let id = 1; id <= 5; id++) {
        const ala = data.alas[id];
        const customOverview = ala.content && ala.content.overview ? ala.content.overview.trim() : "";
        const desc = customOverview || ala.officialBrief;
        const techTags =
          ala.technologiesList && ala.technologiesList.length > 0
            ? ala.technologiesList
                .slice(0, 4)
                .map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`)
                .join("")
            : `<span class="tech-tag muted">Technologies: To be documented</span>`;

        // Find preview image: first uploaded screenshot or architecture diagram
        let previewImg = null;
        if (ala.screenshots && ala.screenshots.length > 0) {
          previewImg = await getAsset(`ala${id}-shot-${ala.screenshots[0].id}`);
        } else if (ala.hasDiagramImage) {
          previewImg = await getAsset(`ala${id}-diagram`);
        }

        cardsHtml.push(`
          <article class="ala-project-card">
            <div class="ala-card-media">
              <span class="ala-card-badge">ALA ${ala.id}</span>
              ${
                previewImg
                  ? `<img src="${previewImg}" alt="${escapeHtml(ala.title)} Preview" />`
                  : `<div class="ala-media-placeholder">
                      <div class="ala-big-num">ALA ${ala.id}</div>
                      <div class="ala-media-sub">${escapeHtml(data.student.subjectCode)} · Max Marks: ${ala.maxMarks}</div>
                    </div>`
              }
            </div>
            <div class="ala-card-body">
              <h3 class="ala-card-title">${escapeHtml(ala.title)}</h3>
              <p class="ala-card-desc">${escapeHtml(desc)}</p>
              <div class="tech-tags-row">${techTags}</div>
            </div>
            <div class="ala-card-footer">
              <a href="${ala.pageFile}" class="btn btn-primary">
                <span>View Project Details</span>
                ${ICONS.arrowRight}
              </a>
              ${
                ala.reportMode !== "none"
                  ? `<button type="button" class="btn btn-outline btn-sm js-home-dl" data-ala-id="${ala.id}">
                      ${ICONS.download}
                      <span>Report PDF</span>
                    </button>`
                  : ""
              }
            </div>
          </article>
        `);
      }

      gridEl.innerHTML = cardsHtml.join("");
      gridEl.querySelectorAll(".js-home-dl").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = Number(btn.getAttribute("data-ala-id"));
          triggerAlaReportDownload(data.alas[id]);
        });
      });
    }

    const aboutEl = document.getElementById("aboutStudentBox");
    if (aboutEl) {
      aboutEl.innerHTML = `
        <div class="about-student-card">
          <div class="about-photo-col">
            <img src="${escapeHtml(profileSrc)}" alt="${escapeHtml(data.student.name)}" />
            <div>
              <strong style="color:var(--navy-900); font-size:1.08rem;">${escapeHtml(data.student.name)}</strong>
              <div class="form-hint">${escapeHtml(data.student.degree)}</div>
            </div>
          </div>
          <div class="table-wrap">
            <table class="academic-table">
              <tbody>
                <tr><th>University</th><td>${escapeHtml(data.university.name)}</td></tr>
                <tr><th>Student Name</th><td>${escapeHtml(data.student.name)}</td></tr>
                <tr><th>Degree</th><td>${escapeHtml(data.student.degree)}</td></tr>
                <tr><th>Semester</th><td>Semester ${escapeHtml(data.student.semester)}</td></tr>
                <tr><th>Subject &amp; Code</th><td>${escapeHtml(data.student.subject)} (${escapeHtml(data.student.subjectCode)})</td></tr>
                <tr><th>Section</th><td>${escapeHtml(data.student.section || "[Enter Section]")}</td></tr>
                <tr><th>Academic Session</th><td>${escapeHtml(data.student.academicSession)}</td></tr>
                <tr><th>Academic Year</th><td>${escapeHtml(data.student.academicYear)}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      `;
    }
  }

  /* ------------------------------------------------------------------------
     Lightbox Modal Controller
     ------------------------------------------------------------------------ */

  const Lightbox = {
    items: [],
    index: 0,
    ensureDom() {
      if (document.getElementById("portalLightbox")) return;
      const modal = document.createElement("div");
      modal.id = "portalLightbox";
      modal.className = "lightbox-modal";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-label", "Image Preview");
      modal.innerHTML = `
        <div class="lightbox-dialog">
          <div class="lightbox-header">
            <strong id="lbTitle">Image Preview</strong>
            <button type="button" id="lbCloseBtn" class="btn btn-sm btn-outline">Close</button>
          </div>
          <div class="lightbox-body">
            <img id="lbImage" src="" alt="" />
          </div>
          <div class="lightbox-footer">
            <span id="lbCaption" class="form-hint"></span>
            <div style="display:flex; gap:8px;">
              <button type="button" id="lbPrevBtn" class="btn btn-sm btn-outline">Previous</button>
              <button type="button" id="lbNextBtn" class="btn btn-sm btn-outline">Next</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      modal.addEventListener("click", (e) => {
        if (e.target === modal) Lightbox.close();
      });
      document.getElementById("lbCloseBtn").addEventListener("click", () => Lightbox.close());
      document.getElementById("lbPrevBtn").addEventListener("click", () => Lightbox.step(-1));
      document.getElementById("lbNextBtn").addEventListener("click", () => Lightbox.step(1));
      document.addEventListener("keydown", (e) => {
        if (!modal.classList.contains("open")) return;
        if (e.key === "Escape") Lightbox.close();
        if (e.key === "ArrowLeft") Lightbox.step(-1);
        if (e.key === "ArrowRight") Lightbox.step(1);
      });
    },
    open(items, startIndex) {
      if (!items || items.length === 0) return;
      this.ensureDom();
      this.items = items;
      this.index = Math.max(0, Math.min(startIndex || 0, items.length - 1));
      this.render();
      document.getElementById("portalLightbox").classList.add("open");
    },
    close() {
      const modal = document.getElementById("portalLightbox");
      if (modal) modal.classList.remove("open");
    },
    step(delta) {
      if (!this.items.length) return;
      this.index = (this.index + delta + this.items.length) % this.items.length;
      this.render();
    },
    render() {
      const item = this.items[this.index];
      document.getElementById("lbImage").src = item.src;
      document.getElementById("lbImage").alt = item.caption || "Preview";
      document.getElementById("lbTitle").textContent = `Preview (${this.index + 1} of ${this.items.length})`;
      document.getElementById("lbCaption").textContent = item.caption || "No caption provided";
      const showNav = this.items.length > 1;
      document.getElementById("lbPrevBtn").style.display = showNav ? "inline-flex" : "none";
      document.getElementById("lbNextBtn").style.display = showNav ? "inline-flex" : "none";
    }
  };

  /* ------------------------------------------------------------------------
     Individual ALA Showcase Page Controller (ala1.html .. ala5.html)
     ------------------------------------------------------------------------ */

  async function initAlaPage(alaId, data) {
    const ala = data.alas[alaId];
    const root = document.getElementById("alaPageRoot");
    if (!root || !ala) return;

    const prevLink = alaId > 1 ? `ala${alaId - 1}.html` : null;
    const nextLink = alaId < 5 ? `ala${alaId + 1}.html` : null;
    const validDeploy = sanitizeHttpUrl(ala.deploymentUrl);
    const validSource = sanitizeHttpUrl(ala.sourceCodeUrl);

    root.innerHTML = `
      <div class="ala-top-bar">
        <a href="index.html" class="btn btn-outline">
          ${ICONS.arrowLeft}
          <span>Back to Home</span>
        </a>
        <div class="ala-pager">
          <button type="button" id="topEditToggleBtn" class="btn btn-sm btn-outline">
            ${ICONS.edit}
            <span>${isEditMode() ? "Exit Edit Mode" : "Customize Content"}</span>
          </button>
          ${
            prevLink
              ? `<a href="${prevLink}" class="btn btn-outline">${ICONS.arrowLeft}<span>Previous ALA</span></a>`
              : `<button type="button" class="btn btn-outline" disabled>${ICONS.arrowLeft}<span>Previous ALA</span></button>`
          }
          ${
            nextLink
              ? `<a href="${nextLink}" class="btn btn-navy"><span>Next ALA</span>${ICONS.arrowRight}</a>`
              : `<button type="button" class="btn btn-outline" disabled><span>Next ALA</span>${ICONS.arrowRight}</button>`
          }
        </div>
      </div>

      <section class="ala-hero-banner">
        <div class="ala-hero-header">
          <div style="flex:1; min-width:250px;">
            <span class="ala-num-pill">Academic Learning Activity ${ala.id} of 5</span>
            <h1 class="ala-page-title" id="alaTitleHeading">ALA ${ala.id}: ${escapeHtml(ala.title)}</h1>
            <div id="titleEditBox" class="title-edit-row hidden">
              <input type="text" id="alaTitleInput" class="title-edit-input" value="${escapeHtml(ala.title)}" aria-label="Edit ALA Title" />
              <button type="button" id="saveTitleBtn" class="btn btn-sm btn-primary">Save Title</button>
              <button type="button" id="cancelTitleBtn" class="btn btn-sm btn-outline">Cancel</button>
            </div>
          </div>
          <button type="button" id="editTitleToggleBtn" class="btn btn-sm btn-outline edit-only">
            ${ICONS.edit}
            <span>Edit Title</span>
          </button>
        </div>

        <div class="table-wrap">
          <table class="academic-table">
            <tbody>
              <tr>
                <th>Course</th>
                <td>${escapeHtml(data.student.subjectCode)} – ${escapeHtml(data.student.subject)}</td>
                <th>Academic Session</th>
                <td>${escapeHtml(data.student.academicSession)}</td>
              </tr>
              <tr>
                <th>Student Name</th>
                <td>${escapeHtml(data.student.name)} (${escapeHtml(data.student.degree)})</td>
                <th>Semester &amp; Section</th>
                <td>Semester ${escapeHtml(data.student.semester)} · ${escapeHtml(data.student.section || "[Enter Section]")}</td>
              </tr>
              <tr>
                <th>Activity Duration</th>
                <td>${escapeHtml(ala.startDate)} to ${escapeHtml(ala.endDate)}</td>
                <th>Max Marks</th>
                <td>${ala.maxMarks}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="official-brief-box">
          <strong>Activity Specification</strong>
          <p>${escapeHtml(ala.officialBrief)}</p>
        </div>

        <div style="margin-top:16px; display:flex; flex-wrap:wrap; gap:10px;" id="heroQuickLinks">
          ${
            validDeploy
              ? `<a href="${escapeHtml(validDeploy)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">${ICONS.external}<span>Open Live Deployment</span></a>`
              : ""
          }
          ${
            validSource
              ? `<a href="${escapeHtml(validSource)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline">${ICONS.external}<span>View Source Code</span></a>`
              : ""
          }
          ${
            ala.reportMode !== "none"
              ? `<button type="button" id="heroDownloadPdfBtn" class="btn btn-navy">${ICONS.download}<span>Download Project Report (PDF)</span></button>`
              : ""
          }
        </div>
      </section>

      <div class="ala-layout-grid">
        <div class="ala-sections-stack" id="alaSectionsStack"></div>
        <aside class="ala-toc-side" id="alaTocSide"></aside>
      </div>
    `;

    // Edit Mode toggle
    const topEditBtn = document.getElementById("topEditToggleBtn");
    topEditBtn.addEventListener("click", () => {
      const next = !isEditMode();
      setEditMode(next);
      topEditBtn.querySelector("span").textContent = next ? "Exit Edit Mode" : "Customize Content";
      const footToggle = document.getElementById("toggleEditModeBtn");
      if (footToggle) footToggle.querySelector("span").textContent = next ? "Exit Edit Mode" : "Edit Project Content";
      showToast(next ? "Author edit mode enabled." : "Showcase view mode enabled.", "success");
    });

    const heroDl = document.getElementById("heroDownloadPdfBtn");
    if (heroDl) {
      heroDl.addEventListener("click", () => triggerAlaReportDownload(ala));
    }

    // Title editing
    const titleHeading = document.getElementById("alaTitleHeading");
    const titleEditBox = document.getElementById("titleEditBox");
    const titleInput = document.getElementById("alaTitleInput");
    document.getElementById("editTitleToggleBtn").addEventListener("click", () => {
      titleEditBox.classList.toggle("hidden");
      titleInput.focus();
    });
    document.getElementById("cancelTitleBtn").addEventListener("click", () => {
      titleInput.value = ala.title;
      titleEditBox.classList.add("hidden");
    });
    document.getElementById("saveTitleBtn").addEventListener("click", () => {
      const nextTitle = titleInput.value.trim();
      if (!nextTitle) {
        showToast("Title cannot be empty.", "error");
        return;
      }
      ala.title = nextTitle;
      saveData(data);
      titleHeading.textContent = `ALA ${ala.id}: ${ala.title}`;
      titleEditBox.classList.add("hidden");
      showToast("ALA title updated.", "success");
    });

    renderAlaTocSide(ala, data);
    await renderAlaSections(ala, data);
  }

  function renderAlaTocSide(ala, data) {
    const side = document.getElementById("alaTocSide");
    if (!side) return;
    const validDeploy = sanitizeHttpUrl(ala.deploymentUrl);
    const validSource = sanitizeHttpUrl(ala.sourceCodeUrl);

    side.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Documentation Index</h2>
            <p class="card-subtitle">Jump to any section in ALA ${ala.id}</p>
          </div>
        </div>
        <ul class="toc-list">
          <li><a class="toc-link" href="#alaTitleHeading"><span class="toc-num">1.</span><span>ALA Title &amp; Overview Table</span></a></li>
          ${SHOWCASE_SECTIONS.map(
            (s, i) =>
              `<li><a class="toc-link" href="#section-${s.key}"><span class="toc-num">${i + 2}.</span><span>${escapeHtml(
                s.label
              )}</span></a></li>`
          ).join("")}
        </ul>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Project Links</h2>
            <p class="card-subtitle">${ala.id === 1 ? "Deployment & repository links" : "Optional repository or live link"}</p>
          </div>
        </div>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${
            validDeploy
              ? `<a href="${escapeHtml(validDeploy)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">${ICONS.external}<span>Open Deployment Link</span></a>`
              : `<div class="form-hint">Deployment link not added yet.</div>`
          }
          ${
            validSource
              ? `<a href="${escapeHtml(validSource)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">${ICONS.external}<span>Source Code Repository</span></a>`
              : `<div class="form-hint">Source code link not added yet.</div>`
          }
        </div>
        <form id="sideLinksForm" class="edit-only" style="margin-top:14px; padding-top:14px; border-top:1px solid var(--border);">
          <div class="form-group">
            <label for="sideDeployInput">Deployment URL</label>
            <input type="url" id="sideDeployInput" class="form-control" placeholder="https://..." value="${escapeHtml(
              ala.deploymentUrl || ""
            )}" />
          </div>
          <div class="form-group">
            <label for="sideSourceInput">Source Code URL</label>
            <input type="url" id="sideSourceInput" class="form-control" placeholder="https://github.com/..." value="${escapeHtml(
              ala.sourceCodeUrl || ""
            )}" />
          </div>
          <button type="submit" class="btn btn-sm btn-primary" style="width:100%;">Save Links</button>
        </form>
      </div>
    `;

    document.getElementById("sideLinksForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const dep = document.getElementById("sideDeployInput").value.trim();
      const src = document.getElementById("sideSourceInput").value.trim();
      if (dep && !sanitizeHttpUrl(dep)) {
        showToast("Deployment URL must start with http:// or https://", "error");
        return;
      }
      if (src && !sanitizeHttpUrl(src)) {
        showToast("Source URL must start with http:// or https://", "error");
        return;
      }
      ala.deploymentUrl = dep;
      ala.sourceCodeUrl = src;
      saveData(data);
      await initAlaPage(ala.id, data);
      showToast("Project links updated.", "success");
    });
  }

  async function renderAlaSections(ala, data) {
    const stack = document.getElementById("alaSectionsStack");
    if (!stack) return;
    stack.innerHTML = "";

    for (let idx = 0; idx < SHOWCASE_SECTIONS.length; idx++) {
      const sec = SHOWCASE_SECTIONS[idx];
      const num = idx + 2; // #1 is ALA title and number
      const card = document.createElement("section");
      card.className = "doc-section-card";
      card.id = `section-${sec.key}`;

      if (sec.kind === "text") {
        renderTextSection(card, num, sec, ala, data);
      } else if (sec.kind === "technologies") {
        renderTechnologiesSection(card, num, sec, ala, data);
      } else if (sec.kind === "diagram") {
        await renderDiagramSection(card, num, sec, ala, data);
      } else if (sec.kind === "screenshots") {
        await renderGallerySection(card, num, sec.label, ala, "screenshots", data);
      } else if (sec.kind === "results") {
        await renderResultsSection(card, num, sec, ala, data);
      } else if (sec.kind === "pdf") {
        await renderPdfSection(card, num, sec.label, ala, data);
      }

      stack.appendChild(card);
    }
  }

  function renderTextSection(card, num, sec, ala, data) {
    const currentVal = (ala.content && ala.content[sec.key]) || "";
    card.innerHTML = `
      <div class="doc-section-header">
        <h2 class="doc-section-title">
          <span class="section-index-badge">${num}</span>
          <span>${escapeHtml(sec.label)}</span>
        </h2>
        <button type="button" class="btn btn-sm btn-outline edit-only js-edit-sec">${ICONS.edit}<span>Edit</span></button>
      </div>
      <div class="js-view-sec">
        ${
          currentVal.trim()
            ? `<div class="doc-content-view">${escapeHtml(currentVal)}</div>`
            : `<div class="doc-placeholder">Content for ${escapeHtml(sec.label)} has not been added yet. Enable "Customize Content" to document this section.</div>`
        }
      </div>
      <div class="js-editor-sec hidden">
        <textarea class="doc-editor-area" placeholder="Enter ${escapeHtml(sec.label)} details...">${escapeHtml(
      currentVal
    )}</textarea>
        <div class="editor-actions">
          <button type="button" class="btn btn-sm btn-outline js-cancel-sec">Cancel</button>
          <button type="button" class="btn btn-sm btn-primary js-save-sec">Save Section</button>
        </div>
      </div>
    `;

    const viewBox = card.querySelector(".js-view-sec");
    const editorBox = card.querySelector(".js-editor-sec");
    const textarea = card.querySelector(".doc-editor-area");
    card.querySelector(".js-edit-sec").addEventListener("click", () => {
      editorBox.classList.remove("hidden");
      viewBox.classList.add("hidden");
      textarea.focus();
    });
    card.querySelector(".js-cancel-sec").addEventListener("click", () => {
      textarea.value = (ala.content && ala.content[sec.key]) || "";
      editorBox.classList.add("hidden");
      viewBox.classList.remove("hidden");
    });
    card.querySelector(".js-save-sec").addEventListener("click", () => {
      ala.content[sec.key] = textarea.value;
      saveData(data);
      viewBox.innerHTML = textarea.value.trim()
        ? `<div class="doc-content-view">${escapeHtml(textarea.value)}</div>`
        : `<div class="doc-placeholder">Content for ${escapeHtml(sec.label)} has not been added yet. Enable "Customize Content" to document this section.</div>`;
      editorBox.classList.add("hidden");
      viewBox.classList.remove("hidden");
      showToast(`${sec.label} saved.`, "success");
    });
  }

  function renderTechnologiesSection(card, num, sec, ala, data) {
    const notes = (ala.content && ala.content[sec.key]) || "";
    const tags = ala.technologiesList || [];

    card.innerHTML = `
      <div class="doc-section-header">
        <h2 class="doc-section-title">
          <span class="section-index-badge">${num}</span>
          <span>${escapeHtml(sec.label)}</span>
        </h2>
        <button type="button" class="btn btn-sm btn-outline edit-only js-edit-tech">${ICONS.edit}<span>Edit Technologies</span></button>
      </div>
      <div class="js-tech-view">
        ${
          tags.length > 0
            ? `<div class="tech-tags-row" style="margin-bottom:12px;">${tags
                .map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`)
                .join("")}</div>`
            : ""
        }
        ${
          notes.trim()
            ? `<div class="doc-content-view">${escapeHtml(notes)}</div>`
            : tags.length === 0
            ? `<div class="doc-placeholder">Technologies and tools have not been listed yet. Enable "Customize Content" to add tools and platforms used.</div>`
            : ""
        }
      </div>
      <div class="js-tech-editor hidden">
        <div class="form-group">
          <label>Technology Tags (comma-separated)</label>
          <input type="text" class="form-control js-tech-tags-input" value="${escapeHtml(tags.join(", "))}" placeholder="e.g., AWS EC2, S3, Docker, Nginx, Linux" />
        </div>
        <div class="form-group">
          <label>Additional Tooling &amp; Environment Notes</label>
          <textarea class="doc-editor-area js-tech-notes-input" placeholder="Explain versions, roles, and configuration of each tool...">${escapeHtml(
            notes
          )}</textarea>
        </div>
        <div class="editor-actions">
          <button type="button" class="btn btn-sm btn-outline js-cancel-tech">Cancel</button>
          <button type="button" class="btn btn-sm btn-primary js-save-tech">Save Technologies</button>
        </div>
      </div>
    `;

    const viewBox = card.querySelector(".js-tech-view");
    const editorBox = card.querySelector(".js-tech-editor");
    card.querySelector(".js-edit-tech").addEventListener("click", () => {
      editorBox.classList.remove("hidden");
      viewBox.classList.add("hidden");
    });
    card.querySelector(".js-cancel-tech").addEventListener("click", () => {
      editorBox.classList.add("hidden");
      viewBox.classList.remove("hidden");
    });
    card.querySelector(".js-save-tech").addEventListener("click", () => {
      const rawTags = card.querySelector(".js-tech-tags-input").value;
      ala.technologiesList = rawTags
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      ala.content[sec.key] = card.querySelector(".js-tech-notes-input").value;
      saveData(data);
      renderTechnologiesSection(card, num, sec, ala, data);
      showToast("Technologies saved.", "success");
    });
  }

  async function renderDiagramSection(card, num, sec, ala, data) {
    const currentVal = (ala.content && ala.content[sec.key]) || "";
    const diagramDataUrl = ala.hasDiagramImage ? await getAsset(`ala${ala.id}-diagram`) : null;

    card.innerHTML = `
      <div class="doc-section-header">
        <h2 class="doc-section-title">
          <span class="section-index-badge">${num}</span>
          <span>${escapeHtml(sec.label)}</span>
        </h2>
        <div style="display:flex; gap:8px; flex-wrap:wrap;" class="edit-only">
          <button type="button" class="btn btn-sm btn-outline js-edit-sec">${ICONS.edit}<span>Edit Notes</span></button>
          <label class="btn btn-sm btn-primary" style="cursor:pointer;">
            ${ICONS.upload}<span>Upload Diagram</span>
            <input type="file" accept="image/*" class="hidden js-diagram-upload" />
          </label>
          ${
            diagramDataUrl
              ? `<button type="button" class="btn btn-sm btn-danger-outline js-diagram-remove">${ICONS.trash}<span>Remove Diagram</span></button>`
              : ""
          }
        </div>
      </div>
      <div class="js-view-sec">
        ${
          currentVal.trim()
            ? `<div class="doc-content-view">${escapeHtml(currentVal)}</div>`
            : !diagramDataUrl
            ? `<div class="doc-placeholder">System architecture explanation and diagram have not been added yet.</div>`
            : ""
        }
      </div>
      <div class="js-editor-sec hidden">
        <textarea class="doc-editor-area" placeholder="Describe the system architecture, cloud components, and data flow...">${escapeHtml(
          currentVal
        )}</textarea>
        <div class="editor-actions">
          <button type="button" class="btn btn-sm btn-outline js-cancel-sec">Cancel</button>
          <button type="button" class="btn btn-sm btn-primary js-save-sec">Save Notes</button>
        </div>
      </div>
      ${
        diagramDataUrl
          ? `<div class="diagram-preview-box">
              <img src="${diagramDataUrl}" alt="${escapeHtml(sec.label)}" class="js-diagram-img" />
              <div class="form-hint" style="margin-top:8px;">${escapeHtml(
                ala.diagramFileName || "Architecture Diagram"
              )} — Click image to enlarge</div>
            </div>`
          : ""
      }
    `;

    const viewBox = card.querySelector(".js-view-sec");
    const editorBox = card.querySelector(".js-editor-sec");
    const textarea = card.querySelector(".doc-editor-area");
    card.querySelector(".js-edit-sec").addEventListener("click", () => {
      editorBox.classList.remove("hidden");
      viewBox.classList.add("hidden");
      textarea.focus();
    });
    card.querySelector(".js-cancel-sec").addEventListener("click", () => {
      textarea.value = (ala.content && ala.content[sec.key]) || "";
      editorBox.classList.add("hidden");
      viewBox.classList.remove("hidden");
    });
    card.querySelector(".js-save-sec").addEventListener("click", async () => {
      ala.content[sec.key] = textarea.value;
      saveData(data);
      await renderDiagramSection(card, num, sec, ala, data);
      showToast("Architecture notes saved.", "success");
    });

    card.querySelector(".js-diagram-upload").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file || !file.type.startsWith("image/")) return;
      const url = await readFileAsDataUrl(file);
      await saveAsset(`ala${ala.id}-diagram`, url);
      ala.hasDiagramImage = true;
      ala.diagramFileName = file.name;
      saveData(data);
      await renderDiagramSection(card, num, sec, ala, data);
      showToast("Architecture diagram uploaded.", "success");
    });

    const remBtn = card.querySelector(".js-diagram-remove");
    if (remBtn) {
      remBtn.addEventListener("click", async () => {
        await deleteAsset(`ala${ala.id}-diagram`);
        ala.hasDiagramImage = false;
        ala.diagramFileName = "";
        saveData(data);
        await renderDiagramSection(card, num, sec, ala, data);
        showToast("Diagram removed.", "success");
      });
    }

    const imgEl = card.querySelector(".js-diagram-img");
    if (imgEl) {
      imgEl.addEventListener("click", () => {
        Lightbox.open([{ src: imgEl.src, caption: ala.diagramFileName || sec.label }], 0);
      });
    }
  }

  async function renderGallerySection(card, num, label, ala, listField, data) {
    const list = ala[listField] || [];
    const prefix = listField === "resultImages" ? `ala${ala.id}-res-` : `ala${ala.id}-shot-`;
    const items = [];
    for (const meta of list) {
      const src = await getAsset(prefix + meta.id);
      if (src) items.push({ ...meta, src });
    }

    card.innerHTML = `
      <div class="doc-section-header">
        <h2 class="doc-section-title">
          <span class="section-index-badge">${num}</span>
          <span>${escapeHtml(label)}</span>
        </h2>
        <label class="btn btn-sm btn-primary edit-only" style="cursor:pointer;">
          ${ICONS.upload}<span>Upload Images</span>
          <input type="file" accept="image/*" multiple class="hidden js-gallery-upload" />
        </label>
      </div>
      ${
        items.length > 0
          ? `<div class="gallery-grid">
              ${items
                .map(
                  (item, index) => `
                <div class="gallery-item">
                  <button type="button" class="gallery-thumb-btn js-open-lb" data-idx="${index}" title="Click to view full size">
                    <img src="${item.src}" alt="${escapeHtml(item.caption || item.fileName)}" />
                  </button>
                  <div class="gallery-item-body">
                    <div class="gallery-caption-text">${escapeHtml(item.caption || item.fileName)}</div>
                    <div class="edit-only" style="display:flex; flex-direction:column; gap:6px;">
                      <input type="text" class="gallery-caption-input js-shot-caption" data-shot-id="${escapeHtml(
                        item.id
                      )}" value="${escapeHtml(item.caption || "")}" placeholder="Screenshot caption..." />
                      <button type="button" class="btn btn-sm btn-danger-outline js-delete-shot" data-shot-id="${escapeHtml(
                        item.id
                      )}">${ICONS.trash}<span>Remove</span></button>
                    </div>
                  </div>
                </div>
              `
                )
                .join("")}
            </div>`
          : `<div class="doc-placeholder">No screenshots added for ALA ${ala.id} yet.</div>`
      }
    `;

    card.querySelector(".js-gallery-upload").addEventListener("change", async (e) => {
      const files = Array.from(e.target.files || []);
      let added = 0;
      for (const file of files) {
        if (!file.type.startsWith("image/")) continue;
        const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const dataUrl = await readFileAsDataUrl(file);
        await saveAsset(prefix + id, dataUrl);
        ala[listField].push({ id, fileName: file.name, caption: file.name.replace(/\.[^.]+$/, "") });
        added += 1;
      }
      if (added > 0) {
        saveData(data);
        await renderGallerySection(card, num, label, ala, listField, data);
        showToast(`${added} image(s) added.`, "success");
      }
    });

    card.querySelectorAll(".js-open-lb").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-idx"));
        Lightbox.open(
          items.map((s) => ({ src: s.src, caption: s.caption || s.fileName })),
          idx
        );
      });
    });

    card.querySelectorAll(".js-shot-caption").forEach((input) => {
      input.addEventListener("change", () => {
        const shotId = input.getAttribute("data-shot-id");
        const target = ala[listField].find((s) => s.id === shotId);
        if (target) {
          target.caption = input.value.trim();
          saveData(data);
          renderGallerySection(card, num, label, ala, listField, data);
          showToast("Caption updated.", "success");
        }
      });
    });

    card.querySelectorAll(".js-delete-shot").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const shotId = btn.getAttribute("data-shot-id");
        ala[listField] = ala[listField].filter((s) => s.id !== shotId);
        await deleteAsset(prefix + shotId);
        saveData(data);
        await renderGallerySection(card, num, label, ala, listField, data);
        showToast("Image removed.", "success");
      });
    });
  }

  async function renderResultsSection(card, num, sec, ala, data) {
    const notes = (ala.content && ala.content[sec.key]) || "";
    const prefix = `ala${ala.id}-res-`;
    const items = [];
    for (const meta of ala.resultImages || []) {
      const src = await getAsset(prefix + meta.id);
      if (src) items.push({ ...meta, src });
    }

    card.innerHTML = `
      <div class="doc-section-header">
        <h2 class="doc-section-title">
          <span class="section-index-badge">${num}</span>
          <span>${escapeHtml(sec.label)}</span>
        </h2>
        <div style="display:flex; gap:8px; flex-wrap:wrap;" class="edit-only">
          <button type="button" class="btn btn-sm btn-outline js-edit-sec">${ICONS.edit}<span>Edit Notes</span></button>
          <label class="btn btn-sm btn-primary" style="cursor:pointer;">
            ${ICONS.upload}<span>Add Output Image</span>
            <input type="file" accept="image/*" multiple class="hidden js-res-upload" />
          </label>
        </div>
      </div>
      <div class="js-view-sec">
        ${
          notes.trim()
            ? `<div class="doc-content-view">${escapeHtml(notes)}</div>`
            : items.length === 0
            ? `<div class="doc-placeholder">Testing summary and output results have not been added yet.</div>`
            : ""
        }
      </div>
      <div class="js-editor-sec hidden">
        <textarea class="doc-editor-area" placeholder="Summarize test cases, observed outputs, and validation results...">${escapeHtml(
          notes
        )}</textarea>
        <div class="editor-actions">
          <button type="button" class="btn btn-sm btn-outline js-cancel-sec">Cancel</button>
          <button type="button" class="btn btn-sm btn-primary js-save-sec">Save Results</button>
        </div>
      </div>
      ${
        items.length > 0
          ? `<div class="gallery-grid" style="margin-top:14px;">
              ${items
                .map(
                  (item, index) => `
                <div class="gallery-item">
                  <button type="button" class="gallery-thumb-btn js-open-res-lb" data-idx="${index}">
                    <img src="${item.src}" alt="${escapeHtml(item.caption || item.fileName)}" />
                  </button>
                  <div class="gallery-item-body">
                    <div class="gallery-caption-text">${escapeHtml(item.caption || item.fileName)}</div>
                    <div class="edit-only" style="display:flex; flex-direction:column; gap:6px;">
                      <input type="text" class="gallery-caption-input js-res-caption" data-shot-id="${escapeHtml(
                        item.id
                      )}" value="${escapeHtml(item.caption || "")}" placeholder="Output caption..." />
                      <button type="button" class="btn btn-sm btn-danger-outline js-del-res" data-shot-id="${escapeHtml(
                        item.id
                      )}">${ICONS.trash}<span>Remove</span></button>
                    </div>
                  </div>
                </div>
              `
                )
                .join("")}
            </div>`
          : ""
      }
    `;

    const viewBox = card.querySelector(".js-view-sec");
    const editorBox = card.querySelector(".js-editor-sec");
    const textarea = card.querySelector(".doc-editor-area");
    card.querySelector(".js-edit-sec").addEventListener("click", () => {
      editorBox.classList.remove("hidden");
      viewBox.classList.add("hidden");
      textarea.focus();
    });
    card.querySelector(".js-cancel-sec").addEventListener("click", () => {
      textarea.value = (ala.content && ala.content[sec.key]) || "";
      editorBox.classList.add("hidden");
      viewBox.classList.remove("hidden");
    });
    card.querySelector(".js-save-sec").addEventListener("click", async () => {
      ala.content[sec.key] = textarea.value;
      saveData(data);
      await renderResultsSection(card, num, sec, ala, data);
      showToast("Testing & results saved.", "success");
    });

    card.querySelector(".js-res-upload").addEventListener("change", async (e) => {
      const files = Array.from(e.target.files || []);
      let added = 0;
      for (const file of files) {
        if (!file.type.startsWith("image/")) continue;
        const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const dataUrl = await readFileAsDataUrl(file);
        await saveAsset(prefix + id, dataUrl);
        ala.resultImages.push({ id, fileName: file.name, caption: file.name.replace(/\.[^.]+$/, "") });
        added += 1;
      }
      if (added > 0) {
        saveData(data);
        await renderResultsSection(card, num, sec, ala, data);
        showToast(`${added} output image(s) added.`, "success");
      }
    });

    card.querySelectorAll(".js-open-res-lb").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-idx"));
        Lightbox.open(
          items.map((s) => ({ src: s.src, caption: s.caption || s.fileName })),
          idx
        );
      });
    });

    card.querySelectorAll(".js-res-caption").forEach((input) => {
      input.addEventListener("change", () => {
        const shotId = input.getAttribute("data-shot-id");
        const target = ala.resultImages.find((s) => s.id === shotId);
        if (target) {
          target.caption = input.value.trim();
          saveData(data);
          renderResultsSection(card, num, sec, ala, data);
        }
      });
    });

    card.querySelectorAll(".js-del-res").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const shotId = btn.getAttribute("data-shot-id");
        ala.resultImages = ala.resultImages.filter((s) => s.id !== shotId);
        await deleteAsset(prefix + shotId);
        saveData(data);
        await renderResultsSection(card, num, sec, ala, data);
      });
    });
  }

  async function renderPdfSection(card, num, label, ala, data) {
    let previewUrl = "";
    if (ala.reportMode === "uploaded") {
      const pdfAsset = await getAsset(`ala${ala.id}-pdf`);
      if (pdfAsset && pdfAsset.dataUrl) previewUrl = pdfAsset.dataUrl;
    } else if (ala.reportMode === "local-file") {
      previewUrl = `reports/ala${ala.id}.pdf`;
    }

    card.innerHTML = `
      <div class="doc-section-header">
        <h2 class="doc-section-title">
          <span class="section-index-badge">${num}</span>
          <span>${escapeHtml(label)}</span>
        </h2>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          ${
            previewUrl
              ? `<button type="button" class="btn btn-sm btn-navy js-pdf-dl">${ICONS.download}<span>Download PDF Report</span></button>`
              : ""
          }
          <label class="btn btn-sm btn-primary edit-only" style="cursor:pointer;">
            ${ICONS.upload}<span>Upload PDF</span>
            <input type="file" accept="application/pdf,.pdf" class="hidden js-pdf-upload" />
          </label>
          <button type="button" class="btn btn-sm btn-outline edit-only js-use-local-pdf">
            Link reports/ala${ala.id}.pdf
          </button>
          ${
            ala.reportMode !== "none"
              ? `<button type="button" class="btn btn-sm btn-danger-outline edit-only js-pdf-remove">${ICONS.trash}<span>Remove</span></button>`
              : ""
          }
        </div>
      </div>

      <div class="pdf-toolbar">
        <div class="pdf-file-meta">
          ${ICONS.file}
          <span>${
            ala.reportMode !== "none"
              ? `${escapeHtml(ala.reportFileName)} ${ala.reportFileSize ? `(${formatBytes(ala.reportFileSize)})` : ""}`
              : `No PDF report attached yet.`
          }</span>
        </div>
      </div>

      ${
        previewUrl
          ? `<iframe class="pdf-viewer-frame" src="${escapeHtml(previewUrl)}" title="ALA ${ala.id} PDF Report Preview"></iframe>`
          : `<div class="doc-placeholder">No PDF report has been attached to ALA ${ala.id} yet. Enable "Customize Content" to upload a PDF or link <code>reports/ala${ala.id}.pdf</code>.</div>`
      }
    `;

    const dlBtn = card.querySelector(".js-pdf-dl");
    if (dlBtn) dlBtn.addEventListener("click", () => triggerAlaReportDownload(ala));

    card.querySelector(".js-pdf-upload").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
        showToast("Please select a valid PDF file.", "error");
        return;
      }
      const dataUrl = await readFileAsDataUrl(file);
      await saveAsset(`ala${ala.id}-pdf`, { dataUrl, name: file.name, size: file.size });
      ala.reportMode = "uploaded";
      ala.reportFileName = file.name;
      ala.reportFileSize = file.size;
      saveData(data);
      await renderPdfSection(card, num, label, ala, data);
      showToast(`Attached "${file.name}"`, "success");
    });

    card.querySelector(".js-use-local-pdf").addEventListener("click", async () => {
      ala.reportMode = "local-file";
      ala.reportFileName = `reports/ala${ala.id}.pdf`;
      ala.reportFileSize = 0;
      saveData(data);
      await renderPdfSection(card, num, label, ala, data);
      showToast(`Linked reports/ala${ala.id}.pdf`, "success");
    });

    const remBtn = card.querySelector(".js-pdf-remove");
    if (remBtn) {
      remBtn.addEventListener("click", async () => {
        await deleteAsset(`ala${ala.id}-pdf`);
        ala.reportMode = "none";
        ala.reportFileName = "";
        ala.reportFileSize = 0;
        saveData(data);
        await renderPdfSection(card, num, label, ala, data);
        showToast("Report removed.", "success");
      });
    }
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */

  document.addEventListener("DOMContentLoaded", async () => {
    const pageKey = document.body.getAttribute("data-page") || "home";
    const data = loadData();
    setEditMode(isEditMode());

    await initShell(pageKey, data);

    if (pageKey === "home") {
      await initHomepage(data);
    } else if (pageKey.startsWith("ala")) {
      const id = Number(pageKey.replace("ala", ""));
      await initAlaPage(id, data);
    }
  });
})();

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
        enrollmentNumber: "240905091010",
        email: "",
        hasCustomPhoto: false
      },
      alas: {
        1: {
          id: 1,
          pageFile: "ala1.html",
          title: "Cloud Service Deployment – ExamCloud",
          officialBrief:
            "In this activity, each student will create and deploy a basic web application using a cloud platform to understand real-world cloud computing concepts. They will configure compute services (such as virtual machines or app services) and storage services (such as cloud storage or databases), and demonstrate successful application hosting. The implementation should showcase deployment, accessibility over the internet, and basic resource management. Students will submit the source code, deployment details, and a screenshot of the running application, and upload them on the GMIU portal.",
          maxMarks: 10,
          startDate: "2026-08-16",
          endDate: "2026-11-30",
          technologiesList: [
            "Python 3.11.9",
            "Flask 3.1.1",
            "SQLAlchemy 2.0.41",
            "Neon PostgreSQL",
            "Render PaaS",
            "Gunicorn 23.0.0",
            "Bootstrap 5.3.3",
            "GitHub CI/CD"
          ],
          deploymentUrl: "https://examcloud-015s.onrender.com/",
          sourceCodeUrl: "https://github.com/vaibhav997919/ExamCloud.git",
          reportMode: "none",
          reportFileName: "",
          reportFileSize: 0,
          hasDiagramImage: false,
          diagramFileName: "",
          screenshots: [],
          resultImages: [],
          content: {
            overview:
              "ExamCloud is a cloud-hosted online examination web application developed with Python, Flask, SQLAlchemy, and Neon Serverless PostgreSQL, and deployed as a managed web service on Render PaaS using Gunicorn (Faculty Guide: Prof. Dhaval Chandarana).\n\nIt provides distinct Student and Administrator role-based portals. Students can discover published assessments, take timed multiple-choice examinations with real-time answer auto-saving, resume interrupted active attempts, and review question-by-question solutions post-submission. Administrators can create, edit, publish/unpublish, and delete examinations and MCQ questions, monitor live analytics, reset student attempts for retakes, and export result records to CSV.",
            introduction:
              "Traditional paper-based or locally hosted classroom quizzes require manual paper printing, physical attendance, and manual grading, making timely feedback and centralized record keeping difficult. Conversely, running a Flask web application purely on localhost prevents remote students and faculty from accessing assessments over the public internet and risks losing local database files.\n\nExamCloud resolves these limitations by adopting a cloud-native separation of concerns: stateless application compute is hosted on a public HTTPS URL via Render PaaS, while persistent relational records are stored over SSL in Neon Serverless PostgreSQL, with automatic SQLite (instance/examcloud.db) fallback for zero-configuration local development.",
            problemStatement:
              "Classroom assessments conducted on paper or local developer machines suffer from four core operational gaps:\n• Accessibility Barrier: Localhost servers cannot be accessed remotely by students or faculty evaluators across browsers.\n• Ephemeral Persistence Risk: Storing records in local container filesystems causes data loss across server restarts or redeployments.\n• Integrity & Timing Gaps: Client-only timers and unguarded APIs risk leaking correct answers or allowing unauthorized late/duplicate submissions.\n• Manual Administrative Overhead: Faculty need centralized creation of MCQs, automated grading, attempt resets, and downloadable CSV reporting.",
            aimObjectives:
              "• Design and implement a responsive single-page examination portal supporting distinct Student and Administrator roles.\n• Enable administrators to perform full lifecycle management (create, edit, publish/unpublish, delete) for examinations and MCQ questions.\n• Enable students to self-register, authenticate, search published exams, inspect pre-exam rules, take timed tests, and review scores.\n• Provide real-time answer auto-saving, question flagging, answer clearing, and deterministic session resumption across page reloads.\n• Enforce server-side scoring (40% pass threshold), UTC deadline validation (with a 30-second network grace window), and post-submission answer review.\n• Deploy the application cleanly to Render PaaS connected to GitHub and Neon Serverless PostgreSQL with a live /health verification endpoint.",
            technologies:
              "• Frontend: HTML5, CSS3, Bootstrap 5.3.3, DM Sans typography, and Vanilla JavaScript (single-page dashboard, modals, countdown timer, keyboard shortcuts, and client-side CSV export).\n• Backend Framework: Python 3.11.9 and Flask 3.1.1 (HTTP routing, session management, RBAC decorators, and server-side scoring).\n• ORM & Database Driver: Flask-SQLAlchemy 3.1.1, SQLAlchemy 2.0.41, and psycopg[binary] 3.2.13 (psycopg3 PostgreSQL driver).\n• WSGI Server: Gunicorn 23.0.0 running on Render Linux containers (Procfile: web: gunicorn app:app).\n• Cloud PaaS & Persistence: Render Web Service (Free Tier HTTPS, automated Git push deploys, /health checks) + Neon Serverless PostgreSQL (examcloud production branch with ?sslmode=require).\n• Local Dev Fallback & VCS: SQLite (sqlite:///examcloud.db) when DATABASE_URL is unset, managed under Git & GitHub (vaibhav997919/ExamCloud).",
            architecture:
              "ExamCloud implements a three-tier cloud architecture separating presentation, application logic, and managed relational persistence over HTTPS JSON APIs:\n\n1. Presentation Layer: Single-page frontend (templates/index.html) serving student and admin views with Bootstrap 5.3.3, keyboard navigation (ArrowLeft/ArrowRight, 1–4, A–D), and XSS-safe DOM rendering.\n2. Application Tier (Render + Gunicorn -> Flask): 22 RESTful endpoints guarded by @login_required and @admin_required decorators. On startup, app.py initializes missing tables via db.create_all() and runs an IntegrityError-safe seed_data() routine.\n3. Data Persistence Tier (Neon PostgreSQL / SQLite): Five normalized relational tables — User (1) --< (N) Attempt (1) --< (N) Answer (N) >-- (1) Question (N) >-- (1) Exam — configured with pool_pre_ping=True and pool_recycle=300 for Neon serverless sleep/wake resilience.",
            methodology:
              "• Environment & Dialect Normalization: load_local_env() reads .env via os.environ.setdefault() without overriding Render variables; DATABASE_URL strips accidental quotes and normalizes postgres:// and postgresql:// to postgresql+psycopg:// for psycopg 3.\n• Security & Session Hardening: Passwords are salted and hashed with PBKDF2 (werkzeug.security.generate_password_hash). Session cookies enforce HttpOnly=True, SameSite='Lax', and Secure=True when COOKIE_SECURE=true. User and DB strings pass through escapeHtml() before DOM insertion.\n• Timed Exam Engine: POST /api/exams/<id>/start resumes active unsubmitted attempts with saved_answers and shuffles questions deterministically via random.Random(attempt.id) without exposing correct_option. Answers auto-save via POST /api/attempts/<id>/save, and submit_attempt() validates started_at + duration_minutes + 30s grace before scoring on the server.",
            stepByStep:
              "1. Local Development Setup: Created virtual environment (`python -m venv venv`), installed pinned dependencies (`requirements.txt`), and verified local execution on `http://127.0.0.1:5000` backed by `instance/examcloud.db`.\n2. GitHub Repository Setup: Initialized Git on `main`, configured `.gitignore` to exclude `.env`, `venv/`, `instance/`, and `*.db`, and pushed source code to `https://github.com/vaibhav997919/ExamCloud.git`.\n3. Neon Serverless PostgreSQL Provisioning: Created the `examcloud` Neon project (`production` branch) and retrieved the SSL connection string (`?sslmode=require`).\n4. Render Web Service Configuration: Linked `vaibhav997919/ExamCloud` (`main` branch) with build command `pip install -r requirements.txt`, start command `gunicorn app:app`, health check `/health`, and environment variables (`DATABASE_URL`, `SECRET_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `COOKIE_SECURE=true`).\n5. Deployment Troubleshooting & Fixes: Resolved Windows PowerShell script policy locally, pinned Python 3.11.9 in `.python-version` with `psycopg[binary]==3.2.13` (commit `cfbccd5`), and rewrote SQLAlchemy URL schemes to `postgresql+psycopg://` (commit `da5145c`).",
            testingResults:
              "All backend endpoints and end-to-end workflows were verified via an automated test suite (TC-01 through TC-12, all passing with exit code 0) against an isolated SQLite database, followed by live verification on Render + Neon:\n• TC-01 & TC-02: GET / returns 200; GET /health executes `SELECT 1` and returns `{\"status\": \"ok\", \"database\": \"connected\"}`; seeded 'Cloud Computing Fundamentals' demo exam (5 MCQs, 10 min) loads cleanly.\n• TC-03 & TC-04: Student registration creates session (200) and rejects duplicate email (409); student calls to admin routes return 403.\n• TC-05 & TC-06: Start, auto-save, clear, and resume preserve saved answers and deterministic question order; pre-submit `/review` returns 400 with zero `correct_option` leakage.\n• TC-07 to TC-09: 5/5 server scoring returns 100.0% (`passed=True`); duplicate submit returns 409; cross-student review returns 403; expired submissions past 30s grace close with `score=0` and HTTP 408.\n• TC-10 to TC-12: Admin exam/MCQ CRUD, student directory averages, attempt reset for retake, CSV export (`examcloud_results.csv`), and profile/password updates all verified.",
            conclusion:
              "ExamCloud successfully demonstrates designing, securing, testing, and deploying a full-stack relational web application on modern cloud PaaS and serverless database infrastructure. By combining GitHub continuous deployment, Render Web Services, and Neon Serverless PostgreSQL, the system delivers reliable remote assessments, automated server-side evaluation, and persistent administrative reporting.\n\nFuture enhancements identified include CSRF token middleware, API rate limiting, Alembic/Flask-Migrate schema migrations, bulk MCQ import via CSV/JSON, negative marking rules, and rich-text/image-supported questions.",
            references:
              "1. ExamCloud Live Deployment: https://examcloud-015s.onrender.com/\n2. ExamCloud GitHub Repository: https://github.com/vaibhav997919/ExamCloud.git\n3. Render Documentation — Deploying Python & Flask Web Services with Gunicorn\n4. Neon Documentation — Serverless PostgreSQL SSL Connection & Pooling Best Practices\n5. Flask 3.1.1, Flask-SQLAlchemy 3.1.1, SQLAlchemy 2.0.41, and psycopg 3.2.13 Documentation\n6. Bootstrap 5.3.3 Frontend Framework Documentation"
          }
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
          title: "Cloud Security Analysis (Review Paper)",
          officialBrief:
            "In this activity each student will prepare a review paper on the security features of a cloud platform to understand critical aspects of cloud security. They will analyze components such as Identity and Access Management (IAM), encryption techniques, and data protection mechanisms implemented by the platform. The study should include comparative analysis, real-world scenarios, and best practices for securing cloud environments. Students will submit a detailed report or research paper along with proper references, and upload it on the GMIU portal.",
          maxMarks: 10,
          startDate: "2026-08-16",
          endDate: "2026-11-30",
          technologiesList: [
            "AWS IAM & KMS",
            "Azure Entra ID & PIM",
            "GCP IAM & VPC-SC",
            "FIPS 140-3 HSM & PQC",
            "Confidential TEEs (SEV-SNP/TDX)",
            "OIDC Workload Federation",
            "OPA Rego & Terraform",
            "MITRE ATT&CK Cloud"
          ],
          deploymentUrl: "",
          sourceCodeUrl: "",
          reportMode: "none",
          reportFileName: "",
          reportFileSize: 0,
          hasDiagramImage: false,
          diagramFileName: "",
          screenshots: [],
          resultImages: [],
          content: {
            overview:
              "A 34-page IEEE-style comprehensive review monograph titled \"A Comprehensive Comparative Review of Hyperscale Cloud Security Architectures: Identity & Access Management, Cryptographic Engineering, Data Governance, and Zero-Trust Resilience Across AWS, Microsoft Azure, and Google Cloud Platform.\"\n\nThe paper delivers a symmetric three-way architectural evaluation across Shared Responsibility and Shared Fate trust boundaries, deterministic multi-boundary IAM policy evaluation engines, envelope encryption, FIPS 140-3 Level 3 HSMs, external key custody (XKS, DKE, Cloud EKM), hardware-attested Confidential Computing (AMD SEV-SNP, Intel TDX, AWS Nitro Enclaves), NIST Post-Quantum Cryptography (ML-KEM/ML-DSA), service-plane data exfiltration perimeters (VPC-SC, PrivateLink/RCP, Azure NSP), microVM/container isolation, CSPM/SIEM/SOAR automation, and 9 real-world forensic case studies mapped to the MITRE ATT&CK Cloud Matrix.",
            introduction:
              "Enterprise computing has shifted from static on-premises data centers guarded by hardware perimeter firewalls to globally distributed, API-driven hyperscale clouds (AWS, Microsoft Azure, and GCP). Because every VM, bucket, database, and encryption key is exposed via global HTTPS control-plane APIs, physical network topology no longer provides meaningful isolation; instead, Identity, Cryptographic Attestation, and Fine-Grained Policy Enforcement constitute the primary security boundary.\n\nEmpirical telemetry from CSA, Verizon DBIR, and MITRE confirms that hypervisors and physical data centers exhibit high resilience, while over 80% of public cloud breaches stem from customer-side control-plane misconfigurations, excessive IAM entitlements, static credential leakage, SSRF metadata abuse, cloud ransomware, and supply-chain compromise.",
            problemStatement:
              "Single-cloud vendor whitepapers and superficial feature checklists leave five critical engineering questions unanswered:\n• Authorization Precedence & Escalation: How do AWS, Azure, and GCP prevent indirect privilege escalation across multi-account/multi-project estates?\n• Cryptographic Sovereignty: How do envelope encryption, HSMs, external key custody, TEEs, and PQC protect data from external attackers, malicious insiders, and compelled disclosure?\n• The API Exfiltration Bypass Gap: Why do traditional VPC firewalls (Security Groups/NSGs) fail to stop an attacker with stolen credentials from copying buckets to an external project via global HTTPS endpoints?\n• Operationalization & Forensics: How do native primitives break real-world MITRE ATT&CK kill-chains and reconcile with CIS, NIST CSF 2.0, GDPR, India DPDP Act 2023, HIPAA, and PCI-DSS 4.0.1?",
            aimObjectives:
              "• RQ1 (Authorization Semantics): Formalize universal multi-boundary IAM policy evaluation D(r) and compare AWS SCP/RCP/Zelkova, Azure Entra ID Conditional Access/PIM, and GCP Org/Deny/PAB policies.\n• RQ2 (Cryptographic Sovereignty): Analyze two-tier AES-256-GCM envelope encryption, Local DEK Caching, FIPS 140-3 Level 3 HSMs, external key managers (XKS/DKE/EKM), Confidential Computing remote attestation, and NIST FIPS 203/204 PQC transitions.\n• RQ3 (Exfiltration Containment): Contrast GCP VPC Service Controls, AWS PrivateLink + Endpoint Policies + RCPs, and Azure Private Link + Network Security Perimeter.\n• RQ4 (Empirical Threat Mitigation): Reconstruct 9 canonical cloud incidents and map defenses to MITRE ATT&CK Cloud tactics.\n• RQ5 (Enterprise Operationalization): Deliver production JSON/CEL/OPA Rego/Terraform/SIEM artifacts, a 25-control hardening checklist, and a 4-level Zero Trust maturity rubric.",
            technologies:
              "Appendix A maps 30 security capabilities across AWS, Azure, and GCP:\n• Identity & Federation: AWS IAM Identity Center, Permissions Boundaries, Zelkova Access Analyzer; Microsoft Entra ID, Conditional Access, PIM, Entra Permissions Management; GCP Cloud Identity/BeyondCorp, IAM Deny/PAB, PAM, Workload Identity Federation.\n• Cryptography & Silicon Root of Trust: AWS Nitro System, KMS/CloudHSM/XKS, Nitro Enclaves, hybrid ML-KEM TLS (`aws-lc`); Azure Cerberus/Pluton, Key Vault Managed HSM/DKE, SEV-SNP/TDX & H100 Confidential GPUs, SymCrypt PQC; Google Titan Chip, Cloud KMS Autokey/EKM with Access Justification, Confidential Space, BoringSSL X25519+ML-KEM-768 & ALTS.\n• Data, Network & SecOps: S3 Block Public Access/Object Lock/Macie, VPC-SC/UBLA/Bucket Lock/Cloud DLP, Immutable Blob/Purview/NSP; Firecracker & gVisor sandboxes; SSM Session Manager/Azure Bastion/IAP; GuardDuty + Security Lake (OCSF), Defender + Sentinel (ASIM), SCC Enterprise + Google SecOps (UDM).",
            architecture:
              "The review synthesizes a layered Zero-Trust cloud security architecture spanning seven technical pillars:\n1. Plane Separation & Shared Fate: Isolating Control Plane, Data Plane, and Provider Management Plane actions across IaaS/CaaS/PaaS/FaaS/SaaS seams.\n2. Universal Multi-Boundary IAM PDP: AuthN verification followed by explicit-deny dominance, conjunctive organizational boundary intersection (B_set), and allow evaluation.\n3. Attested Envelope Encryption: Encrypting payloads locally with ephemeral 256-bit DEKs (CSPRNG 96-bit IV + Key Commitment), wrapping DEKs with HSM-resident KEKs, and releasing DEKs only upon hardware TEE PCR0/digest attestation.\n4. Service-Plane & Micro-Segmented Perimeters: Global Anycast WAF/DDoS + L7 IDS/IPS + Firecracker/gVisor microVMs + private VPC-SC/PrivateLink/NSP boundaries.\n5. Closed-Loop SecOps: Shift-left OPA Rego CI/CD gates, non-disableable/WORM audit logs, CSPM attack-path graphs, and <60s event-driven SOAR quarantine.",
            methodology:
              "The monograph follows a tri-source systematic synthesis methodology combining: (1) primary architectural whitepapers, formal verification publications (e.g., Backes et al. Zelkova SMT solver), and cryptographic specifications from AWS, Microsoft, and Google Cloud; (2) normative frameworks including NIST SP 800-53 Rev. 5, NIST SP 800-207, NIST CSF 2.0, NIST FIPS 140-3/203/204/205, ISO/IEC 27017/27018, CSA CCM v4, and CIS Foundations Benchmarks; and (3) 80 peer-reviewed papers and public forensic post-mortems.\n\nEach platform is evaluated across an 8-dimension qualitative maturity index, TCO/latency overhead profiles (local AES-NI ~0.02–0.10 ms vs. KMS unwrap ~5–20 ms vs. XKS/EKM ~25–90 ms vs. TEE ~2–8% memory overhead), and four industry vertical reference stacks (Banking/FinTech, Healthcare/Genomics, Enterprise Hybrid IT, High-Velocity SaaS).",
            stepByStep:
              "The paper operationalizes security into a 3-wave Zero-Trust Roadmap and 25-Control Hardening Blueprint:\n• Wave 1 — Foundational Preventive Guardrails (Days 1–30): Lock root/Global Admin accounts with hardware FIDO2 keys; centralize multi-region audit trails into WORM-locked vaults; enforce org-wide public storage lockout and default encryption; require IMDSv2 / metadata headers.\n• Wave 2 — Identity Modernization & Micro-Segmentation (Days 31–90): Eliminate static CI/CD and pod keys using OIDC Workload Identity Federation; enforce Entra ID PIM / GCP PAM for JIT elevation; deploy PrivateLink / Private Endpoints / VPC-SC; prune standing privileges via Access Analyzer / IAM Recommender.\n• Wave 3 — Cryptographic Sovereignty & Autonomous SecOps (Days 91–180): Roll out CMEK with auto-rotation and XKS/DKE/EKM kill-switches; isolate multi-party analytics in Confidential Computing enclaves; wire CSPM attack paths to automated SOAR containment playbooks, backed by Terraform HCL, OPA Rego, and Athena/KQL/Cloud Logging hunting queries.",
            testingResults:
              "Comparative evaluation & forensic validation across 9 case studies and 5 quantitative KPIs:\n• Platform Findings (8-Dimension Index): AWS leads in IAM policy granularity (9.5) and account isolation; Azure leads in unified workforce AuthN/PIM (9.5) and SecOps/SIEM (9.5); GCP leads in workload OIDC federation (9.6), cryptographic sovereignty/defaults (9.4–9.5), and native API exfiltration perimeters via VPC-SC (9.7).\n• Forensic Case Studies Mapped to MITRE ATT&CK (T1078.004, T1552.005, T1098, T1537, T1485/T1486): Demonstrated how IMDSv2 + VPC-SC blocks SSRF credential replay at T+0 (Capital One pattern), FIDO2 + PIM + WORM locks defeat admin ransomware, OIDC repository/branch claims neutralize <120s Git key harvesting, TEE attestation enables multi-party clean rooms, `sts:ExternalId`/PAB stops Confused Deputy leaks, Restricted PSS + Binary AuthZ prevents K8s escape, and VPC-SC + DLP + Confidential GPUs protect RAG/LLM pipelines.\n• Governance KPIs & Regulatory Crosswalk: Established quantitative risk scoring R_total with target KPIs (≥99% OIDC, <1% standing admins, <60s public bucket MTTR, 100% CMEK, <24h attack-path SLA) mapped to GDPR, India DPDP Act 2023, HIPAA, PCI-DSS v4.0.1, ISO/IEC 27017/27018, and SOC 2 Type II.",
            conclusion:
              "Modern cloud security has evolved from static network perimeters into a mathematically grounded, identity-first, hardware-attested engineering discipline. Architectural superiority is workload-dependent: AWS offers unmatched SMT-verified policy expressiveness (Zelkova) and multi-account blast-radius isolation; Microsoft Azure excels in unified Entra ID workforce identity and native JIT governance; and Google Cloud pioneers secure-by-default cryptography, internal ALTS mutual authentication, and declarative VPC Service Controls.\n\nKey open research challenges remain in cross-cloud IAM semantic equivalence, Non-Human Identity (NHI) sprawl (20:1 to 50:1 over humans), microarchitectural side channels on shared silicon, and Fully Homomorphic Encryption (FHE) latency—pointing toward ubiquitous Post-Quantum fabrics, Confidential AI, and Agentic Autonomous SecOps.",
            references:
              "Selected Core References (from 80 citations in the monograph):\n[1] P. Mell & T. Grance, NIST SP 800-145, 2011.\n[3] S. Rose et al., Zero Trust Architecture, NIST SP 800-207, 2020.\n[5] Cloud Security Alliance, Cloud Controls Matrix (CCM) v4.0.12 & Top Threats, 2024.\n[6] Verizon Business, 2025 Data Breach Investigations Report (DBIR), 2025.\n[14] J. Backes et al., 'Semantic-based Automated Reasoning for AWS Access Policies using SMT (Zelkova),' FMCAD, 2018.\n[18][24][75] NIST FIPS 140-3 (HSM), FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA).\n[22] Confidential Computing Consortium, Technical Analysis of Hardware-Based TEEs v1.3, 2023.\n[28] A. Agache et al., 'Firecracker: Lightweight virtualization for serverless applications,' USENIX NSDI, 2020.\n[32] M. Meli et al., 'How bad can it git? Secret leakage in public GitHub repositories,' NDSS, 2019.\n[33][34][35] NIST CSF 2.0 (2024), CIS Foundations Benchmarks (2025), ISO/IEC 27017 & 27018.\n[43] MITRE ATT&CK Matrix for Enterprise: Cloud v16, 2025.\n[48] T. Ristenpart et al., 'Hey, you, get off of my cloud,' ACM CCS, 2009.\n[55][56][57][46] EU GDPR, India DPDP Act 2023, HIPAA Security Rule, PCI-DSS v4.0.1."
          }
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
          technologiesList: [
            "AWS (Primary Benchmark)",
            "Microsoft Azure",
            "Google Cloud Platform",
            "4x4 Risk Matrix (R01-R13)",
            "NIST SP 800-30 & CSF 2.0",
            "ISO/IEC 27001:2022",
            "CIS Controls v8.1",
            "GDPR / HIPAA / PCI DSS / SOC 2"
          ],
          deploymentUrl: "",
          sourceCodeUrl: "",
          reportMode: "none",
          reportFileName: "",
          reportFileSize: 0,
          hasDiagramImage: false,
          diagramFileName: "",
          screenshots: [],
          resultImages: [],
          content: {
            overview:
              "A 35-page analytical industry case study evaluating Service Level Agreements (SLAs), cloud risk governance, regulatory compliance frameworks, and documented operational incidents using Amazon Web Services (AWS) as the primary benchmark alongside Microsoft Azure and Google Cloud Platform (GCP).\n\nThe study extracts primary SLA schedules across compute, storage, database, networking, and support tiers; conducts a 4×4 qualitative risk assessment across 13 cloud security and availability risks (R01–R13); designs an 11-pillar defense-in-depth and disaster recovery blueprint; maps provider vs. customer duties across 7 compliance frameworks; investigates 4 landmark incidents (Capital One 2019, AWS us-east-1 2021, Azure Cosmos DB ChaosDB 2021, and GCP Service Control 2025); and concludes with an 8-dimension SLA Gap Analysis and a 4-phase implementation roadmap.",
            introduction:
              "Under the NIST SP 800-145 definition, cloud computing provides elastic, metered access across IaaS, PaaS, and SaaS models, enabling enterprises to shift CapEx to OpEx and scale globally. However, outsourcing physical infrastructure does not eliminate operational, security, or legal risk.\n\nService Level Agreements (SLAs) legally codify Monthly Uptime Percentages (MUP), performance commitments, architectural prerequisites, exclusions, and Service Credits. Crucially, Service Credits only offset future vendor invoices—never lost business revenue, reputational harm, or regulatory penalties—making rigorous risk management, multi-zone resilience, and compliance engineering indispensable.",
            problemStatement:
              "Organizations adopting public cloud services frequently encounter severe contractual and architectural blind spots:\n• Conditional Uptime Tiers: Headline 99.99%–99.999% SLAs silently degrade without HA—single-AZ EC2 drops to 99.5% (216 min/month downtime), Azure Standard HDD single VMs drop to 95% (36 hrs/month), and single-zone GCP Cloud SQL carries zero SLA.\n• Composite Availability Trap: Chaining serial services (e.g., 99.99% ELB × 99.95% Compute × 99.95% DB) lowers effective composite uptime to 99.89% (~47.5 min downtime/month).\n• Credit Caps & Claim Friction: Credits are never automatic, cap at 50% on GCP Cloud Storage/Cloud SQL Enterprise, and require manual claim filing within 30–60 days (or 2 AWS billing cycles).\n• Compliance & Outage Exposure: Customers often misinterpret provider ISO/SOC/PCI certifications as automatic application compliance, while global control-plane bugs can bypass regional isolation.",
            aimObjectives:
              "• Comparative SLA Benchmarking: Analyze official uptime commitments, credit tiers, claim windows, and exclusions across AWS, Azure, and GCP compute, storage, database, network, and support plans.\n• Risk Identification & 4×4 Scoring: Evaluate 13 major cloud risks (R01–R13) using a NIST SP 800-30 / ISO 27005 Likelihood × Impact matrix.\n• Defense-in-Depth & DR Analysis: Formulate 11 engineering and governance controls spanning Zero Trust IAM, FIDO2 MFA, CMK encryption, PrivateLink, 3-2-1-1-0 WORM backups, and multi-region DR.\n• Compliance Responsibility Mapping: Separate 'Security OF the Cloud' provider attestations from 'Security IN the Cloud' customer obligations across 7 standards.\n• Incident & Gap Synthesis: Reconstruct 4 real-world cloud breaches/outages to expose structural SLA gaps and deliver an actionable 4-phase hardening roadmap.",
            technologies:
              "Global Hyperscaler Comparison (Chapter 3 & Chapter 5):\n• Amazon Web Services (Primary Benchmark — 39 Regions, ~124 AZs): EC2 (99.99% Multi-AZ / 99.5% single-AZ), S3 Standard (99.9%), RDS Multi-AZ (99.95%), DynamoDB (99.99%–99.999% Global), ELB/TGW (99.99%–99.999%), Nitro, IAM/SCPs, KMS/CloudHSM, GuardDuty, Security Hub, CloudTrail.\n• Microsoft Azure (70+ Regions, 400+ DCs, Paired Regions): Azure VMs (99.99% AZs / 95% Standard HDD), Blob Storage (99.9%–99.99%), Azure SQL (99.99%–99.995%, geo-rep RPO <5s, RTO <30s), Cosmos DB (99.999% multi-region), VNet (99.99%), Entra ID, Key Vault, Defender for Cloud, Microsoft Sentinel.\n• Google Cloud Platform (43 Regions, 130 Zones, Global VPC & Fiber): Compute Engine (99.99% multi-zone / 99.9% standard single), Cloud Storage (99.95% multi-reg), Cloud SQL (99.95%–99.99% HA; single-zone no SLA), Cloud Spanner (99.999%), Cloud LB (99.99% Premium), Cloud IAM, Titan, VPC Service Controls, Cloud Armor, SCC.",
            architecture:
              "The report models five interconnected governance and resilience architectures:\n1. Cloud Computing Reference Architecture (NIST SP 800-145) & Shared Responsibility Model across On-Premises, IaaS, PaaS, and SaaS.\n2. End-to-End SLA Monitoring, Verification & Credit Claim Workflow (7 stages: Synthetic probes -> 5xx/latency detection -> Monthly Uptime calculation -> Exclusion & HA audit -> Filing within 30d/60d/2-cycle deadlines -> Provider validation -> SLA gap hardening).\n3. Enterprise Zero Trust & Defense-in-Depth Architecture (Device/FIDO2 posture -> DDoS/WAF -> IAM/IMDSv2/ABAC -> Segmented Public DMZ / Private App / Isolated DB subnets -> AES-256 CMK/WORM -> CloudTrail/SIEM/SOAR).\n4. NIST SP 800-61 Aligned Cloud Incident Response Lifecycle (Preparation, Detection & Analysis, Containment, Eradication, Recovery, Post-Incident Lessons Learned).\n5. Multi-Region Disaster Recovery Spectrum (Backup & Restore, Pilot Light, Warm Standby, and Multi-Site Active-Active calibrated to RPO/RTO targets).",
            methodology:
              "The case study applies a four-part analytical methodology grounded in primary vendor legal portals and international standards:\n1. Primary Legal SLA Extraction: Direct extraction of uptime tiers, service credit tables, claim deadlines, and exclusions without fabricated figures.\n2. Quantitative Availability & Credit Modeling: Evaluating Monthly Uptime % = [(Total Minutes − Downtime Minutes) / Total Minutes] × 100 and serial composite availability.\n3. Qualitative 4×4 Risk Assessment (NIST SP 800-30 & ISO/IEC 27005): Scoring Likelihood (1–4) × Impact (1–4) into Critical (12–16, <24h remediation), High (6–9, 7–14 days), Medium (4, 30–60 days), and Low (1–3) bands across Risks R01–R13.\n4. Empirical Incident Reconstruction: Separating verified DOJ/OCC/post-mortem facts from architectural lessons across AWS, Azure, and GCP.",
            stepByStep:
              "Eleven actionable recommendations (Chapter 12) organized into a 4-Phase Implementation Roadmap (Table 9):\n• Phase 1 — Immediate (0–30 Days): Enforce phishing-resistant FIDO2 MFA on root/admins, mandate IMDSv2, enable S3/Blob Block Public Access, lock down root accounts, and centralize logs (addresses R01, R03, R04, R08; KPI: 100% privileged MFA, 0 public buckets).\n• Phase 2 — Short-Term (30–90 Days): Deploy CSPM/CIS v8.1 guardrails, Checkov/tfsec IaC CI/CD scanning, immutable WORM cross-region backups, and synthetic multi-region SLA probes (addresses R02, R05, R08, R09, R13; KPI: >95% CIS compliance).\n• Phase 3 — Medium-Term (3–6 Months): Execute live Multi-AZ/Multi-Region DR drills, Zero Trust PrivateLink/mTLS, HSM-backed CMKs, and NIST SP 800-61 IR tabletop exercises (addresses R06, R07, R11, R12; KPI: Tested RTO < 15 min, 0 public DBs).\n• Phase 4 — Strategic (6–12 Months): Adopt portable Kubernetes/Terraform/Apache Iceberg abstractions, multi-cloud exit runbooks, and custom enterprise SLA negotiations (addresses R10, R11, R12).",
            testingResults:
              "Key Analytical, Risk Register, and Real-World Incident Findings:\n• SLA Benchmark Calculations: A 45-min AWS Multi-AZ EC2 outage yields 99.8958% uptime (10% credit); an 8-hr S3 outage yields 98.8889% uptime (25% credit). Only multi-zone/multi-region architectures qualify for 99.99%–99.999% tiers.\n• Risk Matrix Results (R01–R13): 5 Critical risks — R01 Data Breaches (4×4=16), R08 Misconfiguration (4×4=16), R03 Unauthorized Access (3×4=12), R04 Account Hijacking (3×4=12), R09 Malware & Ransomware (3×4=12); 7 High risks — R02 Data Loss (2×4=8), R11 Compliance Violations (2×4=8), R05 Insecure APIs (3×3=9), R13 Supply-Chain Attacks (3×3=9), R07 DDoS (2×3=6), R12 Service Outages (2×3=6), R10 Vendor Lock-In (3×2=6); 1 Medium risk — R06 Insider Threats (2×2=4).\n• Landmark Case Studies: (1) Capital One AWS Breach (July 2019): WAF SSRF -> IMDSv1 -> broad S3 role exposed 100M+ U.S. & 6M Canadian records (>$270M penalties/settlements); (2) AWS us-east-1 Outage (Dec 7, 2021): 7–9 hr NAT saturation & retry storm disrupted EC2/IAM/Route 53/Netflix/Slack; (3) Azure Cosmos DB ChaosDB (Aug 2021): auto-enabled Jupyter Notebook sandbox flaw exposed primary DB keys cross-tenant; (4) GCP Global Service Control Outage (June 12, 2025): blank policy field replicated via Spanner caused a ~3-hr global HTTP 503 crash loop across GCP, Workspace, Spotify & Discord.",
            conclusion:
              "Comparative evaluation confirms that cloud SLA protections depend strictly on customer deployment architecture, while Service Credits serve only as partial future invoice offsets rather than business continuity insurance. Security and availability failures stem from both tenant-side control-plane errors (Capital One) and hyperscaler global control-plane faults (AWS us-east-1 2021, Azure ChaosDB 2021, GCP Service Control 2025).\n\nAchieving resilient, compliant cloud operations requires honoring the Shared Responsibility Model across ISO/IEC 27001:2022, SOC 2 Type II, GDPR, PCI DSS v4.0.1, HIPAA, NIST CSF 2.0, and CIS Controls v8.1—combining Zero Trust identity, WORM immutable backups, static-stability multi-region DR, and automated synthetic SLA monitoring.",
            references:
              "1. Amazon Web Services (2025/2026). EC2, RDS, S3 & Master SLA Portals; Global Infrastructure; Security Documentation; Summary of AWS Service Event in US-EAST-1 (Dec 2021).\n2. Microsoft Corporation (2026). Azure Legal SLAs Summary; Cloud Security & Shared Responsibility; MSRC Update on Azure Cosmos DB ChaosDB (Aug 2021).\n3. Google Cloud (2025/2026). GCP SLAs (Compute Engine, Storage, Cloud SQL, Spanner, LB); Security Overview; Service Control Global API Outage Incident Report (June 12, 2025).\n4. NIST (2011, 2024). NIST SP 800-145 Definition of Cloud Computing; NIST Cybersecurity Framework (CSF) 2.0.\n5. ISO/IEC 27001:2022; AICPA SOC 2 Trust Services Criteria (2023); CIS Critical Security Controls v8.1 (2024).\n6. EU GDPR (2016/679); PCI DSS v4.0.1 (2024); U.S. HHS HIPAA Security Rule.\n7. OCC NR 2020-101 Capital One Civil Money Penalty (Aug 2020); Wiz Research ChaosDB Disclosure (Aug 2021)."
          }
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
                ${
                  data.student.enrollmentNumber
                    ? `<tr><th>Enrollment Number</th><td>${escapeHtml(data.student.enrollmentNumber)}</td></tr>`
                    : ""
                }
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

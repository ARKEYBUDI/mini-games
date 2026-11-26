/**
 * Mascot Forge — My Creations Page
 * Handles project listing, viewing, renaming, deleting, and downloading.
 */

const CreationsApp = (() => {
    // ── State ──
    let projects = [];
    let currentProjectId = null;
    let deleteTargetId = null;

    // ── DOM References ──
    const dom = {
        loadingSkeleton: document.getElementById("loadingSkeleton"),
        emptyState: document.getElementById("emptyState"),
        projectsGrid: document.getElementById("projectsGrid"),
        projectCount: document.getElementById("projectCount"),
        detailOverlay: document.getElementById("detailOverlay"),
        detailCloseBtn: document.getElementById("detailCloseBtn"),
        detailImage: document.getElementById("detailImage"),
        detailModalTitle: document.getElementById("detailModalTitle"),
        detailDescription: document.getElementById("detailDescription"),
        detailStyle: document.getElementById("detailStyle"),
        detailExpression: document.getElementById("detailExpression"),
        detailColors: document.getElementById("detailColors"),
        detailStatus: document.getElementById("detailStatus"),
        detailPrompt: document.getElementById("detailPrompt"),
        detailCreated: document.getElementById("detailCreated"),
        detailDownloadBtn: document.getElementById("detailDownloadBtn"),
        detailVariationBtn: document.getElementById("detailVariationBtn"),
        detailDeleteBtn: document.getElementById("detailDeleteBtn"),
        deleteOverlay: document.getElementById("deleteOverlay"),
        deleteCancelBtn: document.getElementById("deleteCancelBtn"),
        deleteConfirmBtn: document.getElementById("deleteConfirmBtn"),
        toastContainer: document.getElementById("toastContainer"),
    };

    // ── Utility: Relative Time ──
    function relativeTime(dateStr) {
        const now = Date.now();
        const then = new Date(dateStr).getTime();
        const diffMs = now - then;

        if (isNaN(then)) return dateStr || "Unknown";

        const seconds = Math.floor(diffMs / 1000);
        if (seconds < 60) return "just now";

        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes} minute${minutes !== 1 ? "s" : ""} ago`;

        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours} hour${hours !== 1 ? "s" : ""} ago`;

        const days = Math.floor(hours / 24);
        if (days < 30) return `${days} day${days !== 1 ? "s" : ""} ago`;

        const months = Math.floor(days / 30);
        if (months < 12) return `${months} month${months !== 1 ? "s" : ""} ago`;

        const years = Math.floor(months / 12);
        return `${years} year${years !== 1 ? "s" : ""} ago`;
    }

    // ── Utility: Escape HTML ──
    function escapeHtml(str) {
        const div = document.createElement("div");
        div.textContent = str || "";
        return div.innerHTML;
    }

    // ── Toast Notifications ──
    function showToast(message, type = "info") {
        const toast = document.createElement("div");
        toast.className = `toast ${type}`;
        toast.textContent = message;
        dom.toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.classList.add("toast-exit");
            toast.addEventListener("animationend", () => toast.remove());
        }, 3500);
    }

    // ── API Helpers ──
    async function apiFetch(url, options = {}) {
        try {
            const response = await fetch(url, {
                headers: { "Content-Type": "application/json", ...options.headers },
                ...options,
            });
            const data = await response.json();
            if (!response.ok || !data.success) {
                throw new Error(data.message || `Request failed (${response.status})`);
            }
            return data;
        } catch (err) {
            showToast(err.message || "Something went wrong", "error");
            throw err;
        }
    }

    // ── Load Projects ──
    async function loadProjects() {
        dom.loadingSkeleton.style.display = "";
        dom.emptyState.style.display = "none";
        dom.projectsGrid.style.display = "none";

        try {
            const data = await apiFetch("/api/projects?limit=50&offset=0");
            projects = data.projects || [];
            const total = data.total ?? projects.length;
            dom.projectCount.textContent = total;

            dom.loadingSkeleton.style.display = "none";

            if (projects.length === 0) {
                dom.emptyState.style.display = "";
            } else {
                dom.projectsGrid.style.display = "";
                renderGrid();
            }
        } catch {
            dom.loadingSkeleton.style.display = "none";
            dom.emptyState.style.display = "";
        }
    }

    // ── Render Project Grid ──
    function renderGrid() {
        dom.projectsGrid.innerHTML = "";
        projects.forEach((project) => {
            dom.projectsGrid.appendChild(createCard(project));
        });
    }

    // ── Create Project Card ──
    function createCard(project) {
        const card = document.createElement("div");
        card.className = "project-card";
        card.dataset.id = project.id;

        const statusClass = project.status || "completed";
        const statusTitle =
            statusClass === "completed" ? "Completed" :
            statusClass === "failed" ? "Failed" :
            statusClass === "generating" ? "Generating…" : statusClass;

        const imageContent = project.image_url
            ? `<img src="${escapeHtml(project.image_url)}" alt="${escapeHtml(project.name)}" loading="lazy"/>`
            : `<div class="card-placeholder">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
                        <rect x="3" y="3" width="18" height="18" rx="3"/>
                        <circle cx="9" cy="10" r="1.5"/><circle cx="15" cy="10" r="1.5"/>
                        <path d="M9 15c1.5 2 4.5 2 6 0"/>
                    </svg>
               </div>`;

        card.innerHTML = `
            <div class="card-image-wrap">
                ${imageContent}
                ${project.is_demo ? '<span class="demo-badge">DEMO</span>' : ""}
                <span class="status-dot ${escapeHtml(statusClass)}" title="${escapeHtml(statusTitle)}"></span>
            </div>
            <div class="card-body">
                <div class="card-name" data-id="${project.id}" title="Double-click to rename">${escapeHtml(project.name)}</div>
                <div class="card-meta">
                    ${project.style ? `<span class="style-tag">${escapeHtml(project.style)}</span>` : ""}
                    <span class="card-date">${relativeTime(project.created_at)}</span>
                </div>
                <div class="card-actions">
                    <button class="btn-view" data-id="${project.id}" title="View details">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                        View
                    </button>
                    <button class="btn-download" data-id="${project.id}" title="Download">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                        Download
                    </button>
                    <button class="btn-variation" data-id="${project.id}" title="Create variation">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2" y="2" width="8" height="8" rx="1"/><rect x="14" y="2" width="8" height="8" rx="1"/><rect x="8" y="14" width="8" height="8" rx="1"/></svg>
                        Variation
                    </button>
                    <button class="btn-delete" data-id="${project.id}" title="Delete">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
                        Delete
                    </button>
                </div>
            </div>
        `;

        return card;
    }

    // ── Inline Rename ──
    function startRename(nameEl) {
        const originalName = nameEl.textContent;
        nameEl.setAttribute("contenteditable", "true");
        nameEl.focus();

        // Select all text
        const range = document.createRange();
        range.selectNodeContents(nameEl);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);

        function finishRename(save) {
            nameEl.removeAttribute("contenteditable");
            nameEl.removeEventListener("keydown", onKey);
            nameEl.removeEventListener("blur", onBlur);

            const newName = nameEl.textContent.trim();

            if (!save || !newName || newName === originalName) {
                nameEl.textContent = originalName;
                return;
            }

            saveRename(nameEl.dataset.id, newName, nameEl, originalName);
        }

        function onKey(e) {
            if (e.key === "Enter") {
                e.preventDefault();
                finishRename(true);
            } else if (e.key === "Escape") {
                finishRename(false);
            }
        }

        function onBlur() {
            finishRename(true);
        }

        nameEl.addEventListener("keydown", onKey);
        nameEl.addEventListener("blur", onBlur, { once: true });
    }

    async function saveRename(projectId, newName, nameEl, originalName) {
        try {
            const data = await apiFetch(`/api/projects/${projectId}`, {
                method: "PUT",
                body: JSON.stringify({ name: newName }),
            });

            // Update local state
            const project = projects.find((p) => String(p.id) === String(projectId));
            if (project) project.name = data.project?.name || newName;

            showToast("Mascot renamed successfully", "success");
        } catch {
            nameEl.textContent = originalName;
        }
    }

    // ── View Detail Modal ──
    async function openDetailModal(projectId) {
        currentProjectId = projectId;

        // Show modal with loading state
        dom.detailModalTitle.textContent = "Loading…";
        dom.detailImage.src = "";
        dom.detailImage.style.display = "none";
        dom.detailDescription.textContent = "—";
        dom.detailStyle.textContent = "—";
        dom.detailExpression.textContent = "—";
        dom.detailColors.textContent = "—";
        dom.detailStatus.textContent = "—";
        dom.detailPrompt.textContent = "—";
        dom.detailCreated.textContent = "—";
        dom.detailOverlay.classList.add("open");

        try {
            const data = await apiFetch(`/api/projects/${projectId}`);
            const p = data.project;

            dom.detailModalTitle.textContent = p.name || "Untitled Mascot";

            if (p.image_url) {
                dom.detailImage.src = p.image_url;
                dom.detailImage.alt = p.name || "Mascot";
                dom.detailImage.style.display = "";
            }

            dom.detailDescription.textContent = p.description || "—";
            dom.detailStyle.textContent = p.style || "—";
            dom.detailExpression.textContent = p.expression || "—";
            dom.detailColors.textContent = p.colors
                ? (Array.isArray(p.colors) ? p.colors.join(", ") : p.colors)
                : "—";
            dom.detailStatus.textContent = capitalize(p.status || "unknown");
            dom.detailPrompt.textContent = p.prompt || p.prompt_used || "—";
            dom.detailCreated.textContent = p.created_at
                ? `${new Date(p.created_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                  })} (${relativeTime(p.created_at)})`
                : "—";

            dom.detailDownloadBtn.href = `/api/projects/${projectId}/download`;
        } catch {
            closeDetailModal();
        }
    }

    function closeDetailModal() {
        dom.detailOverlay.classList.remove("open");
        currentProjectId = null;
    }

    function capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    // ── Delete Flow ──
    function openDeleteConfirm(projectId) {
        deleteTargetId = projectId;
        dom.deleteOverlay.classList.add("open");
    }

    function closeDeleteConfirm() {
        dom.deleteOverlay.classList.remove("open");
        deleteTargetId = null;
    }

    async function confirmDelete() {
        if (!deleteTargetId) return;
        const id = deleteTargetId;
        closeDeleteConfirm();
        closeDetailModal();

        try {
            await apiFetch(`/api/projects/${id}`, { method: "DELETE" });

            // Remove from local state and DOM
            projects = projects.filter((p) => String(p.id) !== String(id));
            const card = dom.projectsGrid.querySelector(`.project-card[data-id="${id}"]`);
            if (card) {
                card.style.transition = "opacity 0.3s, transform 0.3s";
                card.style.opacity = "0";
                card.style.transform = "scale(0.95)";
                card.addEventListener("transitionend", () => card.remove(), { once: true });
            }

            dom.projectCount.textContent = projects.length;

            if (projects.length === 0) {
                dom.projectsGrid.style.display = "none";
                dom.emptyState.style.display = "";
            }

            showToast("Mascot deleted", "success");
        } catch {
            // Error already shown by apiFetch
        }
    }

    // ── Download ──
    function downloadProject(projectId) {
        window.location.href = `/api/projects/${projectId}/download`;
    }

    // ── Variation ──
    function createVariation(projectId) {
        window.location.href = `/studio?variation_of=${projectId}`;
    }

    // ── Event Delegation ──
    function bindEvents() {
        // Grid button clicks
        dom.projectsGrid.addEventListener("click", (e) => {
            const btn = e.target.closest("button");
            if (!btn) return;

            const id = btn.dataset.id;
            if (!id) return;

            if (btn.classList.contains("btn-view")) {
                openDetailModal(id);
            } else if (btn.classList.contains("btn-download")) {
                downloadProject(id);
            } else if (btn.classList.contains("btn-variation")) {
                createVariation(id);
            } else if (btn.classList.contains("btn-delete")) {
                openDeleteConfirm(id);
            }
        });

        // Inline rename on double-click
        dom.projectsGrid.addEventListener("dblclick", (e) => {
            const nameEl = e.target.closest(".card-name");
            if (nameEl && !nameEl.hasAttribute("contenteditable")) {
                startRename(nameEl);
            }
        });

        // Detail modal close
        dom.detailCloseBtn.addEventListener("click", closeDetailModal);
        dom.detailOverlay.addEventListener("click", (e) => {
            if (e.target === dom.detailOverlay) closeDetailModal();
        });

        // Detail modal actions
        dom.detailVariationBtn.addEventListener("click", () => {
            if (currentProjectId) createVariation(currentProjectId);
        });

        dom.detailDeleteBtn.addEventListener("click", () => {
            if (currentProjectId) openDeleteConfirm(currentProjectId);
        });

        // Delete confirmation modal
        dom.deleteCancelBtn.addEventListener("click", closeDeleteConfirm);
        dom.deleteConfirmBtn.addEventListener("click", confirmDelete);
        dom.deleteOverlay.addEventListener("click", (e) => {
            if (e.target === dom.deleteOverlay) closeDeleteConfirm();
        });

        // Keyboard: Escape closes modals
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                if (dom.deleteOverlay.classList.contains("open")) {
                    closeDeleteConfirm();
                } else if (dom.detailOverlay.classList.contains("open")) {
                    closeDetailModal();
                }
            }
        });
    }

    // ── Initialize ──
    function init() {
        bindEvents();
        loadProjects();
    }

    // Start when DOM is ready
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }

    // Public API (optional, for debugging)
    return { loadProjects, showToast };
})();

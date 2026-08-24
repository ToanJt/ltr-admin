<!-- admin/src/pages/Projects.vue -->
<script setup lang="ts">
import { onMounted, ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { db } from '../firebaseConfig';
import { cloudinaryUrl } from '../cloudinary';
import { getDocs, collection, deleteDoc, doc, DocumentData } from 'firebase/firestore';
import slugify from 'slugify';

const projects = ref<DocumentData[]>([]);
const filterByType = ref('all');
const project360 = ref(false);
const projectAnim = ref(false);
const filterByName = ref('');
const loadingPage = ref(true);
const router = useRouter();

const convertToImageData = (id: string, d: DocumentData) => ({
    _id: id,                                          // ← lưu Firestore doc ID
    name: d.name || '',
    largeURL: d.images?.[0] || '',
    thumbnailURL: d.images?.[0] || '',
    widthOrigin: d.widthOrigin || null,
    heightOrigin: d.heightOrigin || null,
    description: d.description || null,
    client: d.client || null,
    year: d.year || null,
    type: d.type || null,
    size: d.size || null,
    is360: d.is360,
    isAnimation: d.isAnimation,
    link360: d.link360 || null,
    _isBroken: !d.name || !d.images?.length,         // ← đánh dấu project lỗi
});

const projectsFilter = computed(() => projects.value.filter((p) => {
    const typeOk = filterByType.value === 'all' || p.type === filterByType.value;
    const nameOk = !filterByName.value || p.name.toLowerCase().startsWith(filterByName.value.toLowerCase());
    const is360Ok = !project360.value || p.is360 === project360.value;
    const animOk = !projectAnim.value || p.isAnimation === projectAnim.value;
    return typeOk && nameOk && is360Ok && animOk;
}));

const typeLabel = (t: string) =>
    t === 'full-project' ? 'Full' : t === 'exterior' ? 'Ext' : t === 'interior' ? 'Int' : t;
const typeBadgeClass = (t: string) =>
    t === 'full-project' ? 'badge-blue' : t === 'exterior' ? 'badge-green' : 'badge-orange';

const deleteProject = async (id: string) => {
    if (!confirm('Xóa project lỗi này?')) return;
    await deleteDoc(doc(db, 'projects', id));
    projects.value = projects.value.filter((p) => p._id !== id);
};

onMounted(async () => {
    const snap = await getDocs(collection(db, 'projects'));
    snap.forEach((d) => projects.value.push(convertToImageData(d.id, d.data()))); // ← truyền d.id
    loadingPage.value = false;
});
</script>

<template>
    <div class="projects-page">
        <!-- Header -->
        <div class="page-header">
            <div>
                <h1 class="page-title">Projects</h1>
                <p class="page-subtitle">Quản lý toàn bộ dự án của studio</p>
            </div>
            <button class="btn btn-primary" @click="router.push('/new-project')">
                <i class="fa-solid fa-plus" /> Thêm dự án
            </button>
        </div>

        <!-- Filters -->
        <div class="filter-bar">
            <div class="search-wrap">
                <i class="fa-solid fa-magnifying-glass search-icon" />
                <input v-model="filterByName" class="search-input" placeholder="Tìm tên dự án..." />
            </div>

            <div class="filter-select-wrap">
                <select v-model="filterByType" class="filter-select">
                    <option value="all">Tất cả loại</option>
                    <option value="full-project">Full Project</option>
                    <option value="exterior">Exterior</option>
                    <option value="interior">Interior</option>
                </select>
                <i class="fa-solid fa-chevron-down select-chevron" />
            </div>

            <label class="chip-toggle" :class="{ active: project360 }">
                <input v-model="project360" type="checkbox" style="display:none" />
                <i class="fa-solid fa-rotate-3d" /> 360°
            </label>
            <label class="chip-toggle" :class="{ active: projectAnim }">
                <input v-model="projectAnim" type="checkbox" style="display:none" />
                <i class="fa-solid fa-clapperboard" /> Animation
            </label>

            <div class="filter-spacer" />
            <div class="result-pill">
                <i class="fa-solid fa-grid-2" />
                <span>{{ projectsFilter.length }} dự án</span>
            </div>
        </div>

        <!-- Loading -->
        <div v-if="loadingPage" class="loading-state">
            <div class="spinner" />
            <p>Đang tải dự án...</p>
        </div>

        <!-- Grid -->
        <div v-else-if="projectsFilter.length > 0" class="projects-grid">
            <template v-for="project in projectsFilter" :key="project._id">
        <div v-if="project._isBroken" class="project-card broken-card">
            <div class="project-img-wrap broken-img">
                <i class="fa-regular fa-image-slash broken-icon" />
            </div>
            <div class="project-meta">
                <p class="project-name broken-name">
                    <i class="fa-solid fa-triangle-exclamation" style="color:#f97316" />
                    {{ project.name || '(Không có tên)' }}
                </p>
                <div class="project-details">
                    <span>{{ project.client || '(Thiếu dữ liệu)' }}</span>
                </div>
                <button class="btn btn-danger" style="margin-top:10px"
                    @click="deleteProject(project._id)">
                    <i class="fa-solid fa-trash" /> Xóa project lỗi
                </button>
            </div>
        </div>
             <router-link v-else
            :to="{ name: 'update-project', params: { id: slugify(project.name) } }"
            class="project-card">
                <div class="project-img-wrap">
                    <img :src="cloudinaryUrl(project.thumbnailURL, 400)" :alt="project.name" class="project-img" loading="lazy" />
                    <div class="project-img-overlay">
                        <div class="edit-pill"><i class="fa-regular fa-pen-to-square" /> Edit</div>
                    </div>
                    <div class="project-badges">
                        <span class="project-badge" :class="typeBadgeClass(project.type)">{{ typeLabel(project.type)
                            }}</span>
                        <span v-if="project.is360" class="project-badge badge-purple">360°</span>
                        <span v-if="project.isAnimation" class="project-badge badge-pink">Anim</span>
                    </div>
                </div>
                <div class="project-meta">
                    <p class="project-name">{{ project.name }}</p>
                    <div class="project-details">
                        <span><i class="fa-regular fa-user" /> {{ project.client }}</span>
                        <span class="dot" />
                        <span><i class="fa-regular fa-calendar" /> {{ project.year }}</span>
                    </div>
                </div>
            </router-link>
            </template>
        </div>

        <!-- Empty -->
        <div v-else class="empty-state">
            <div class="empty-icon-wrap"><i class="fa-regular fa-folder-open" /></div>
            <p class="empty-title">Không tìm thấy dự án nào</p>
            <p class="empty-sub">Thử thay đổi bộ lọc hoặc thêm dự án mới</p>
            <button class="btn btn-ghost"
                @click="filterByType = 'all'; filterByName = ''; project360 = false; projectAnim = false">
                <i class="fa-solid fa-xmark" /> Xóa bộ lọc
            </button>
        </div>
    </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

.projects-page {
    width: 100%;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
}

.page-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 28px;
}

.page-title {
    font-size: 22px;
    font-weight: 800;
    color: #0d1117;
    letter-spacing: -0.03em;
}

.page-subtitle {
    font-size: 13px;
    color: #94a3b8;
    margin-top: 4px;
}

.btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 9px 18px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    cursor: pointer;
    transition: all 0.15s;
    border: none;
    letter-spacing: -0.01em;
    text-decoration: none;
}

.btn-primary {
    background: linear-gradient(135deg, #0d1117, #1e293b);
    color: white;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.btn-primary:hover {
    background: linear-gradient(135deg, #1e293b, #334155);
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
    transform: translateY(-1px);
}

.btn-ghost {
    background: transparent;
    color: #64748b;
    border: 1px solid #e2e8f0;
}

.btn-ghost:hover {
    background: #f8fafc;
    color: #0d1117;
    border-color: #cbd5e1;
}

/* Filter bar */
.filter-bar {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 24px;
    flex-wrap: wrap;
    padding: 12px 16px;
    background: white;
    border: 1px solid #e8ecf4;
    border-radius: 12px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.search-wrap {
    position: relative;
}

.search-icon {
    position: absolute;
    left: 11px;
    top: 50%;
    transform: translateY(-50%);
    color: #94a3b8;
    font-size: 12px;
}

.search-input {
    padding: 7px 12px 7px 32px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-size: 13px;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    outline: none;
    width: 220px;
    background: #fafbff;
    color: #0d1117;
    transition: all 0.15s;
}

.search-input:focus {
    border-color: #94a3b8;
    background: white;
    box-shadow: 0 0 0 3px rgba(148, 163, 184, 0.12);
}

.filter-select-wrap {
    position: relative;
}

.filter-select {
    padding: 7px 30px 7px 12px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-size: 13px;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    color: #0d1117;
    background: #fafbff;
    outline: none;
    appearance: none;
    cursor: pointer;
    transition: all 0.15s;
}

.filter-select:focus {
    border-color: #94a3b8;
}

.select-chevron {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    color: #94a3b8;
    font-size: 10px;
    pointer-events: none;
}

.chip-toggle {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 12px;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
    font-size: 12.5px;
    font-weight: 600;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    color: #64748b;
    cursor: pointer;
    transition: all 0.15s;
    background: #fafbff;
    user-select: none;
}

.chip-toggle:hover:not(.active) {
    border-color: #94a3b8;
    color: #0d1117;
    background: white;
}

.chip-toggle.active {
    background: #0d1117;
    color: white;
    border-color: #0d1117;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.filter-spacer {
    flex: 1;
}

.result-pill {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 600;
    color: #64748b;
    padding: 5px 12px;
    background: #f1f5f9;
    border-radius: 20px;
}

/* Grid */
.projects-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 18px;
}

.project-card {
    background: white;
    border: 1px solid #e8ecf4;
    border-radius: 14px;
    overflow: hidden;
    text-decoration: none;
    transition: all 0.22s cubic-bezier(0.34, 1.2, 0.64, 1);
    cursor: pointer;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.project-card:hover {
    box-shadow: 0 8px 28px rgba(0, 0, 0, 0.1);
    transform: translateY(-3px);
    border-color: #d1d8e8;
}

.project-img-wrap {
    position: relative;
    aspect-ratio: 16/10;
    overflow: hidden;
}

.project-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.4s;
}

.project-card:hover .project-img {
    transform: scale(1.07);
}

.project-img-overlay {
    position: absolute;
    inset: 0;
    background: rgba(7, 9, 15, 0.4);
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: opacity 0.2s;
}

.project-card:hover .project-img-overlay {
    opacity: 1;
}

.edit-pill {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 7px 14px;
    border-radius: 20px;
    background: rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255, 255, 255, 0.25);
    color: white;
    font-size: 12px;
    font-weight: 600;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
}

.project-badges {
    position: absolute;
    top: 10px;
    left: 10px;
    display: flex;
    gap: 4px;
}

.project-badge {
    font-size: 10px;
    font-weight: 700;
    padding: 3px 8px;
    border-radius: 20px;
    letter-spacing: 0.02em;
}

.badge-blue {
    background: rgba(59, 130, 246, 0.9);
    color: white;
}

.badge-green {
    background: rgba(16, 185, 129, 0.9);
    color: white;
}

.badge-orange {
    background: rgba(249, 115, 22, 0.9);
    color: white;
}

.badge-purple {
    background: rgba(139, 92, 246, 0.9);
    color: white;
}

.badge-pink {
    background: rgba(236, 72, 153, 0.9);
    color: white;
}

.project-meta {
    padding: 14px 16px;
}

.project-name {
    font-size: 13.5px;
    font-weight: 700;
    color: #0d1117;
    margin-bottom: 7px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    letter-spacing: -0.02em;
}

.project-details {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 11.5px;
    color: #94a3b8;
    font-weight: 500;
}

.project-details span {
    display: flex;
    align-items: center;
    gap: 4px;
}

.dot {
    width: 3px;
    height: 3px;
    border-radius: 50%;
    background: #cbd5e1;
}

/* Loading / Empty */
.loading-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 300px;
    gap: 14px;
    color: #94a3b8;
    font-size: 13px;
    font-weight: 500;
}

.spinner {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: 3px solid #e2e8f0;
    border-top-color: #f97316;
    animation: spin 0.75s linear infinite;
}

@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}

.empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 300px;
    gap: 12px;
    font-size: 13px;
}

.empty-icon-wrap {
    width: 64px;
    height: 64px;
    border-radius: 16px;
    background: #f8fafc;
    border: 1px solid #e8ecf4;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 26px;
    color: #cbd5e1;
}

.empty-title {
    font-size: 15px;
    font-weight: 700;
    color: #0d1117;
    letter-spacing: -0.02em;
}

.empty-sub {
    font-size: 13px;
    color: #94a3b8;
}
</style>
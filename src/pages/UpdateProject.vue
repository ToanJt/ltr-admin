<!-- admin/src/pages/UpdateProject.vue -->
<script setup lang="ts">
import { defineProps, ref, onMounted, reactive } from 'vue';
import { db } from '../firebaseConfig';
import { getDocs, doc, collection, query, updateDoc, deleteDoc } from 'firebase/firestore';
import { uploadToCloudinary, cloudinaryUrl } from '../cloudinary';
import slugify from 'slugify';
import imageCompression from 'browser-image-compression';
import { useRouter } from 'vue-router';
import { toast } from 'vue3-toastify';

const router = useRouter();
const projectId = ref();
const loadingPage = ref(true);
const projectDetails = reactive({
    name: '', largeURL: '', thumbnailURL: '', description: '', client: '',
    location: '', year: '', type: '', size: '', is360: false, isAnimation: false,
    link360: '', images: Array<string>()
});
const checkDataIsNotEmpty = reactive({
    name: true, description: true, client: true, location: true, year: true, images: true, link360: true
});
const props = defineProps({ id: String });

const checkForm = () => {
    checkDataIsNotEmpty.name = checkDataIsNotEmpty.client = checkDataIsNotEmpty.description = checkDataIsNotEmpty.location = true;
    checkDataIsNotEmpty.year = checkDataIsNotEmpty.images = checkDataIsNotEmpty.link360 = true;
    if (projectDetails.name && projectDetails.client && projectDetails.location
        && projectDetails.description && projectDetails.year
        && projectDetails.images.length > 0
        && ((projectDetails.is360 && projectDetails.link360) || !projectDetails.is360)
        && projectDetails.isAnimation || !projectDetails.isAnimation
    ) { updateProject(); toast.info('Cập nhật dự án thành công!'); }
    else {
        if (!projectDetails.name) checkDataIsNotEmpty.name = false;
        if (!projectDetails.client) checkDataIsNotEmpty.client = false;
        if (!projectDetails.location) checkDataIsNotEmpty.location = false;
        if (!projectDetails.description) checkDataIsNotEmpty.description = false;
        if (!projectDetails.year) projectDetails.year = '2026';
        if (projectDetails.images.length < 1) checkDataIsNotEmpty.images = false;
        if (projectDetails.is360 && !projectDetails.link360) checkDataIsNotEmpty.link360 = false;
    }
};

const isLoading = ref(false);
const file = ref();
const onchange = async () => {
    isLoading.value = true;
    for (let i = 0; i < file.value.files.length; i++) {
        const image = file.value.files[i];
        const compressedImage = await imageCompression(image, { maxWidthOrHeight: 1920, maxSizeMB: 1, useWebWorker: true });
        uploadToFirebase(compressedImage);
    }
};

const uploadToFirebase = async (optimizedImageBuffer: any) => {
    const blob = new Blob([optimizedImageBuffer], { type: 'image/webp' });
    const url = await uploadToCloudinary(blob, 'images');
    isLoading.value = false;
    projectDetails.images.push(url);
};

const deleteImg = (index: number) => {
    projectDetails.images.splice(index, 1);
};

async function updateProject() {
    const allProjects = await getDocs(collection(db, 'projects'));
    allProjects.forEach((project) => {
        if (projectId.value === project.id) {
            updateDoc(project.ref, {
                name: projectDetails.name, description: projectDetails.description,
                client: projectDetails.client, location: projectDetails.location,
                year: projectDetails.year, type: projectDetails.type, size: projectDetails.size,
                is360: projectDetails.is360, isAnimation: projectDetails.isAnimation,
                link360: projectDetails.link360, images: projectDetails.images
            });
            router.back();
        }
    });
}

const showDeleteConfirm = ref(false);
async function deleteProject() {
    const allProjects = await getDocs(collection(db, 'projects'));
    allProjects.forEach((project) => {
        if (project.id === projectId.value) {
            deleteDoc(doc(db, 'projects', project.id));
            toast.error('Đã xóa dự án!');
            router.back(); return;
        }
    });
}

onMounted(async () => {
    const projects = query(collection(db, 'projects'));
    const queryProjects = await getDocs(projects);
    queryProjects.forEach((doc) => {
        if (slugify(doc.data().name) === props.id) {
            projectId.value = doc.id;
            projectDetails.name = doc.data().name;
            projectDetails.largeURL = doc.data().largeURL;
            projectDetails.thumbnailURL = doc.data().thumbnailURL;
            projectDetails.description = doc.data().description;
            projectDetails.client = doc.data().client;
            projectDetails.location = doc.data().location;
            projectDetails.year = doc.data().year;
            projectDetails.type = doc.data().type;
            projectDetails.size = doc.data().size;
            projectDetails.is360 = doc.data().is360;
            projectDetails.isAnimation = doc.data().isAnimation;
            projectDetails.link360 = doc.data().link360;
            doc.data().images.forEach((img: string) => {
                isLoading.value = true;
                projectDetails.images.push(img);
            });
        }
    });
    isLoading.value = false;
    loadingPage.value = false;
});
</script>

<template>
    <!-- Loading state -->
    <div v-if="loadingPage" class="loading-page">
        <div class="loading-inner">
            <div class="spinner" />
            <p class="loading-text">Đang tải dự án...</p>
        </div>
    </div>

    <div v-else class="update-page">
        <!-- Header -->
        <div class="page-header">
            <div class="header-left">
                <button class="back-btn" @click="router.back()">
                    <i class="fa-solid fa-arrow-left" />
                </button>
                <div>
                    <div class="breadcrumb">Projects / Chỉnh sửa</div>
                    <h1 class="page-title">{{ projectDetails.name }}</h1>
                </div>
            </div>
            <div class="header-actions">
                <button class="btn btn-danger" type="button" @click="showDeleteConfirm = true">
                    <i class="fa-solid fa-trash" /> Xóa dự án
                </button>
                <button class="btn btn-primary" type="button" @click="checkForm()">
                    <i class="fa-solid fa-floppy-disk" /> Cập nhật dự án
                </button>
            </div>
        </div>

        <div class="edit-grid">
            <!-- Left: Project Info -->
            <div class="edit-left">
                <!-- Basic info card -->
                <div class="card">
                    <div class="card-header">
                        <div class="card-title-group">
                            <div class="card-icon"><i class="fa-solid fa-circle-info" /></div>
                            <span class="card-title">Thông tin dự án</span>
                        </div>
                    </div>
                    <div class="card-body">
                        <div class="form-group">
                            <label class="form-label">Tên dự án <span class="required">*</span></label>
                            <input v-model="projectDetails.name" type="text" class="form-input"
                                placeholder="Tên dự án..." />
                            <p v-if="!checkDataIsNotEmpty.name" class="form-error"><i
                                    class="fa-solid fa-circle-exclamation" /> Vui lòng nhập tên dự án!</p>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label class="form-label">Kiểu dự án</label>
                                <div class="select-wrap">
                                    <select v-model="projectDetails.type" class="form-select">
                                        <option value="full-project">Full Project</option>
                                        <option value="exterior">Exterior</option>
                                        <option value="interior">Interior</option>
                                    </select>
                                    <i class="fa-solid fa-chevron-down select-icon" />
                                </div>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Năm</label>
                                <input v-model="projectDetails.year" type="number" class="form-input"
                                    placeholder="2026" />
                            </div>
                        </div>

                        <div class="form-group">
                            <label class="form-label">Khách hàng <span class="required">*</span></label>
                            <div class="input-icon-wrap">
                                <i class="fa-regular fa-user input-icon" />
                                <input v-model="projectDetails.client" type="text" class="form-input form-input--icon"
                                    placeholder="Tên khách hàng..." />
                            </div>
                            <p v-if="!checkDataIsNotEmpty.client" class="form-error"><i
                                    class="fa-solid fa-circle-exclamation" /> Vui lòng nhập tên khách hàng!</p>
                        </div>

                        <div class="form-group">
                            <label class="form-label">Vị trí <span class="required">*</span></label>
                            <div class="input-icon-wrap">
                                <i class="fa-solid fa-location-dot input-icon" style="color:#ef4444" />
                                <input v-model="projectDetails.location" type="text" class="form-input form-input--icon"
                                    placeholder="Địa điểm dự án..." />
                            </div>
                            <p v-if="!checkDataIsNotEmpty.location" class="form-error"><i
                                    class="fa-solid fa-circle-exclamation" /> Vui lòng nhập vị trí!</p>
                        </div>

                        <!-- Flags row -->
                        <div class="flags-row">
                            <label class="flag-item" :class="{ 'flag-item--active': projectDetails.is360 }">
                                <input v-model="projectDetails.is360" type="checkbox" style="display:none" />
                                <div class="flag-icon flag-icon--360">360°</div>
                                <span class="flag-label">360° View</span>
                                <div class="flag-check" v-if="projectDetails.is360"><i class="fa-solid fa-check" />
                                </div>
                            </label>
                            <label class="flag-item" :class="{ 'flag-item--active': projectDetails.isAnimation }">
                                <input v-model="projectDetails.isAnimation" type="checkbox" style="display:none" />
                                <div class="flag-icon flag-icon--anim"><i class="fa-solid fa-clapperboard" /></div>
                                <span class="flag-label">Animation</span>
                                <div class="flag-check" v-if="projectDetails.isAnimation"><i
                                        class="fa-solid fa-check" /></div>
                            </label>
                        </div>

                        <!-- 360 link -->
                        <div v-if="projectDetails.is360" class="form-group mt-2">
                            <label class="form-label">Link 360° <span class="required">*</span></label>
                            <input v-model="projectDetails.link360" type="text" class="form-input"
                                placeholder="https://momento360.com/..." />
                            <p v-if="!checkDataIsNotEmpty.link360" class="form-error"><i
                                    class="fa-solid fa-circle-exclamation" /> Vui lòng nhập link 360°!</p>
                            <p class="form-hint">
                                Render 360° tại
                                <a href="https://momento360.com/#" target="_blank" class="hint-link">momento360.com</a>
                            </p>
                        </div>
                    </div>
                </div>

                <!-- Description card -->
                <div class="card mt-card">
                    <div class="card-header">
                        <div class="card-title-group">
                            <div class="card-icon card-icon--purple"><i class="fa-solid fa-align-left" /></div>
                            <span class="card-title">Mô tả dự án</span>
                        </div>
                    </div>
                    <div class="card-body">
                        <div class="form-group" style="margin:0">
                            <textarea v-model="projectDetails.description" class="form-textarea" rows="10"
                                placeholder="Mô tả chi tiết về dự án..." spellcheck="false" />
                            <p v-if="!checkDataIsNotEmpty.description" class="form-error mt-1"><i
                                    class="fa-solid fa-circle-exclamation" /> Vui lòng nhập mô tả!</p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Right: Images -->
            <div class="card edit-right">
                <div class="card-header">
                    <div class="card-title-group">
                        <div class="card-icon card-icon--blue"><i class="fa-solid fa-images" /></div>
                        <span class="card-title">Hình ảnh dự án</span>
                    </div>
                    <span class="img-count-badge">{{ projectDetails.images.length }} ảnh</span>
                </div>
                <div class="card-body">
                    <div class="images-grid">
                        <!-- Existing/uploaded images -->
                        <div v-for="(img, index) in projectDetails.images" :key="index" class="img-item">
                            <img :src="cloudinaryUrl(img, 400)" alt="" class="img-thumb" loading="lazy" />
                            <div class="img-overlay">
                                <button class="img-delete-btn" @click="deleteImg(index)" title="Xóa ảnh">
                                    <i class="fa-solid fa-trash" />
                                </button>
                                <div v-if="index === 0" class="img-cover-badge">Cover</div>
                            </div>
                        </div>

                        <!-- Upload loading -->
                        <div v-if="isLoading" class="img-item img-item--loading">
                            <div class="upload-spinner" />
                            <span class="upload-loading-text">Đang tải...</span>
                        </div>

                        <!-- Upload button -->
                        <label class="img-item img-item--upload">
                            <i class="fa-solid fa-plus upload-plus" />
                            <span class="upload-hint">Thêm ảnh</span>
                            <input type="file" ref="file" @input="onchange" multiple accept=".jpg,.jpeg,.png"
                                style="display:none" />
                        </label>
                    </div>

                    <p v-if="!checkDataIsNotEmpty.images" class="form-error mt-2">
                        <i class="fa-solid fa-circle-exclamation" /> Vui lòng tải ít nhất 1 ảnh!
                    </p>

                    <div class="images-info">
                        <i class="fa-solid fa-circle-info" />
                        <span>Ảnh đầu tiên sẽ là ảnh bìa. Nhấn vào ảnh để xóa.</span>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Delete confirm modal -->
    <div v-if="showDeleteConfirm" class="modal-overlay" @click.self="showDeleteConfirm = false">
        <div class="modal-box modal-box--sm">
            <div class="modal-header">
                <div class="modal-title-danger">
                    <div class="danger-icon"><i class="fa-solid fa-triangle-exclamation" /></div>
                    <span class="modal-title">Xóa dự án</span>
                </div>
                <button class="modal-close" @click="showDeleteConfirm = false"><i class="fa-solid fa-xmark" /></button>
            </div>
            <div class="modal-body">
                <p class="delete-warning">Bạn có chắc muốn xóa dự án <strong>{{ projectDetails.name }}</strong>?</p>
                <p class="delete-sub">Hành động này không thể hoàn tác. Tất cả dữ liệu và hình ảnh sẽ bị xóa vĩnh viễn.
                </p>
            </div>
            <div class="modal-footer">
                <button class="btn btn-danger-confirm" @click="deleteProject()">
                    <i class="fa-solid fa-trash" /> Xóa vĩnh viễn
                </button>
                <button class="btn btn-ghost" @click="showDeleteConfirm = false">Hủy</button>
            </div>
        </div>
    </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

* {
    box-sizing: border-box;
}

.update-page {
    width: 100%;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
}

/* Loading */
.loading-page {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 60vh;
}

.loading-inner {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
}

.spinner {
    width: 36px;
    height: 36px;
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

.loading-text {
    font-size: 13px;
    color: #94a3b8;
    font-weight: 500;
}

/* Header */
.page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 24px;
}

.header-left {
    display: flex;
    align-items: center;
    gap: 14px;
}

.back-btn {
    width: 36px;
    height: 36px;
    border-radius: 9px;
    border: 1px solid #e8ecf4;
    background: white;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #64748b;
    font-size: 13px;
    transition: all 0.15s;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.back-btn:hover {
    background: #0d1117;
    color: white;
    border-color: #0d1117;
}

.breadcrumb {
    font-size: 11.5px;
    color: #94a3b8;
    font-weight: 500;
    margin-bottom: 2px;
}

.page-title {
    font-size: 20px;
    font-weight: 800;
    color: #0d1117;
    letter-spacing: -0.03em;
    line-height: 1.2;
    max-width: 500px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.header-actions {
    display: flex;
    gap: 8px;
    flex-shrink: 0;
}

/* Buttons */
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

.btn-danger {
    background: #fef2f2;
    color: #dc2626;
    border: 1px solid #fecaca;
}

.btn-danger:hover {
    background: #dc2626;
    color: white;
    border-color: #dc2626;
    box-shadow: 0 4px 12px rgba(220, 38, 38, 0.25);
}

.btn-danger-confirm {
    background: linear-gradient(135deg, #dc2626, #b91c1c);
    color: white;
    box-shadow: 0 2px 8px rgba(220, 38, 38, 0.25);
    padding: 9px 18px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    cursor: pointer;
    transition: all 0.15s;
    border: none;
    display: inline-flex;
    align-items: center;
    gap: 7px;
}

.btn-danger-confirm:hover {
    box-shadow: 0 4px 16px rgba(220, 38, 38, 0.35);
    transform: translateY(-1px);
}

.btn-ghost {
    background: transparent;
    color: #64748b;
    border: 1px solid #e2e8f0;
    padding: 9px 18px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    cursor: pointer;
    transition: all 0.15s;
    display: inline-flex;
    align-items: center;
    gap: 7px;
}

.btn-ghost:hover {
    background: #f8fafc;
    color: #0d1117;
    border-color: #cbd5e1;
}

/* Grid layout */
.edit-grid {
    display: grid;
    grid-template-columns: 420px 1fr;
    gap: 22px;
    align-items: start;
}

/* Card */
.card {
    background: white;
    border: 1px solid #e8ecf4;
    border-radius: 14px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04), 0 4px 16px rgba(0, 0, 0, 0.04);
    overflow: hidden;
}

.mt-card {
    margin-top: 22px;
}

.card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    border-bottom: 1px solid #f1f5f9;
    background: linear-gradient(to right, #fafbff, white);
}

.card-title-group {
    display: flex;
    align-items: center;
    gap: 9px;
}

.card-title {
    font-size: 13.5px;
    font-weight: 700;
    color: #0d1117;
    letter-spacing: -0.02em;
}

.card-icon {
    width: 26px;
    height: 26px;
    border-radius: 7px;
    background: linear-gradient(135deg, #f97316, #ea580c);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    color: white;
}

.card-icon--purple {
    background: linear-gradient(135deg, #8b5cf6, #7c3aed);
}

.card-icon--blue {
    background: linear-gradient(135deg, #3b82f6, #1d4ed8);
}

.card-body {
    padding: 20px;
}

.img-count-badge {
    font-size: 11px;
    font-weight: 700;
    padding: 3px 9px;
    border-radius: 20px;
    background: #eff6ff;
    color: #1d4ed8;
    border: 1px solid #bfdbfe;
}

/* Form */
.form-group {
    margin-bottom: 16px;
}

.form-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
}

.form-label {
    display: block;
    font-size: 11px;
    font-weight: 700;
    color: #374151;
    margin-bottom: 5px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
}

.required {
    color: #ef4444;
}

.form-input,
.form-textarea,
.form-select {
    width: 100%;
    padding: 9px 12px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-size: 13.5px;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    color: #0d1117;
    background: white;
    outline: none;
    transition: border-color 0.15s, box-shadow 0.15s;
    box-sizing: border-box;
}

.form-input:focus,
.form-textarea:focus,
.form-select:focus {
    border-color: #94a3b8;
    box-shadow: 0 0 0 3px rgba(148, 163, 184, 0.15);
}

.form-textarea {
    resize: vertical;
    font-family: inherit;
    min-height: 200px;
    line-height: 1.6;
}

.form-select {
    appearance: none;
    cursor: pointer;
}

.form-error {
    font-size: 11px;
    color: #ef4444;
    margin-top: 4px;
    display: flex;
    align-items: center;
    gap: 4px;
    font-weight: 500;
}

.form-hint {
    font-size: 11px;
    color: #94a3b8;
    margin-top: 5px;
}

.hint-link {
    color: #3b82f6;
    text-decoration: none;
    font-weight: 600;
}

.hint-link:hover {
    text-decoration: underline;
}

.mt-1 {
    margin-top: 4px;
}

.mt-2 {
    margin-top: 8px;
}

.input-icon-wrap {
    position: relative;
}

.input-icon {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 13px;
    color: #94a3b8;
}

.form-input--icon {
    padding-left: 36px;
}

.select-wrap {
    position: relative;
}

.select-icon {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    color: #94a3b8;
    font-size: 10px;
    pointer-events: none;
}

/* Flags */
.flags-row {
    display: flex;
    gap: 10px;
    margin-bottom: 8px;
}

.flag-item {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 10px 12px;
    border-radius: 10px;
    border: 1.5px solid #e2e8f0;
    cursor: pointer;
    transition: all 0.15s;
    background: #fafbff;
    position: relative;
}

.flag-item:hover {
    border-color: #94a3b8;
    background: white;
}

.flag-item--active {
    border-color: #f97316;
    background: rgba(249, 115, 22, 0.06);
}

.flag-icon {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 700;
}

.flag-icon--360 {
    background: linear-gradient(135deg, #8b5cf6, #7c3aed);
    color: white;
}

.flag-icon--anim {
    background: linear-gradient(135deg, #ec4899, #db2777);
    color: white;
}

.flag-label {
    font-size: 13px;
    font-weight: 600;
    color: #475569;
    flex: 1;
}

.flag-item--active .flag-label {
    color: #f97316;
}

.flag-check {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #f97316;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 9px;
    color: white;
}

/* Images grid */
.images-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    gap: 10px;
}

.img-item {
    aspect-ratio: 4/3;
    border-radius: 10px;
    overflow: hidden;
    position: relative;
    background: #f1f5f9;
    border: 1px solid #e8ecf4;
}

.img-thumb {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.3s;
}

.img-item:hover .img-thumb {
    transform: scale(1.05);
}

.img-overlay {
    position: absolute;
    inset: 0;
    background: rgba(7, 9, 15, 0);
    transition: background 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
}

.img-item:hover .img-overlay {
    background: rgba(7, 9, 15, 0.5);
}

.img-delete-btn {
    opacity: 0;
    width: 36px;
    height: 36px;
    border-radius: 8px;
    background: rgba(220, 38, 38, 0.9);
    border: none;
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.15s;
    font-size: 13px;
    transform: scale(0.8);
}

.img-item:hover .img-delete-btn {
    opacity: 1;
    transform: scale(1);
}

.img-delete-btn:hover {
    background: #dc2626;
    transform: scale(1.1) !important;
}

.img-cover-badge {
    position: absolute;
    top: 6px;
    left: 6px;
    font-size: 9px;
    font-weight: 700;
    padding: 2px 7px;
    border-radius: 10px;
    background: rgba(249, 115, 22, 0.9);
    color: white;
    letter-spacing: 0.04em;
}

.img-item--loading {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    background: #f8fafc;
}

.upload-spinner {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    border: 2px solid #e2e8f0;
    border-top-color: #f97316;
    animation: spin 0.75s linear infinite;
}

.upload-loading-text {
    font-size: 10px;
    color: #94a3b8;
    font-weight: 500;
}

.img-item--upload {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    cursor: pointer;
    border: 1.5px dashed #d1d8e8;
    background: #fafbff;
    transition: all 0.15s;
}

.img-item--upload:hover {
    border-color: #f97316;
    background: rgba(249, 115, 22, 0.04);
}

.upload-plus {
    font-size: 22px;
    color: #cbd5e1;
    transition: color 0.15s;
}

.img-item--upload:hover .upload-plus {
    color: #f97316;
}

.upload-hint {
    font-size: 11px;
    color: #94a3b8;
    font-weight: 500;
    transition: color 0.15s;
}

.img-item--upload:hover .upload-hint {
    color: #f97316;
}

.images-info {
    display: flex;
    align-items: center;
    gap: 7px;
    margin-top: 14px;
    padding: 10px 13px;
    border-radius: 8px;
    background: #f8fafc;
    border: 1px solid #e8ecf4;
    font-size: 12px;
    color: #64748b;
    font-weight: 500;
}

.images-info i {
    color: #3b82f6;
    flex-shrink: 0;
}

/* Modal */
.modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(7, 9, 15, 0.6);
    backdrop-filter: blur(6px);
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    animation: fadeIn 0.15s ease;
}

@keyframes fadeIn {
    from {
        opacity: 0;
    }

    to {
        opacity: 1;
    }
}

.modal-box {
    background: white;
    border-radius: 16px;
    width: 100%;
    max-width: 520px;
    box-shadow: 0 32px 80px rgba(0, 0, 0, 0.25);
    animation: slideUp 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.modal-box--sm {
    max-width: 420px;
}

@keyframes slideUp {
    from {
        opacity: 0;
        transform: translateY(20px) scale(0.97);
    }

    to {
        opacity: 1;
        transform: translateY(0) scale(1);
    }
}

.modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px 24px;
    border-bottom: 1px solid #f1f5f9;
}

.modal-title-danger {
    display: flex;
    align-items: center;
    gap: 10px;
}

.danger-icon {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: #fef2f2;
    border: 1px solid #fecaca;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #dc2626;
    font-size: 14px;
}

.modal-title {
    font-size: 16px;
    font-weight: 800;
    color: #0d1117;
    letter-spacing: -0.02em;
}

.modal-close {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
    background: #f8fafc;
    color: #64748b;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s;
    font-size: 13px;
}

.modal-close:hover {
    background: #fef2f2;
    color: #dc2626;
    border-color: #fecaca;
}

.modal-body {
    padding: 22px 24px;
}

.delete-warning {
    font-size: 14px;
    font-weight: 600;
    color: #0d1117;
    margin-bottom: 8px;
}

.delete-sub {
    font-size: 13px;
    color: #64748b;
    line-height: 1.5;
}

.modal-footer {
    display: flex;
    gap: 8px;
    padding: 16px 24px;
    border-top: 1px solid #f1f5f9;
    background: #fafbff;
}

/* Suppress number input arrows */
input::-webkit-outer-spin-button,
input::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
}

input[type=number] {
    -moz-appearance: textfield;
}
</style>
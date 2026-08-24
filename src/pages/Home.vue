<!-- admin/src/pages/Home.vue -->
<script setup lang="ts">
import { collection, deleteDoc, doc, DocumentData, getDocs, setDoc, updateDoc } from 'firebase/firestore';
import { onMounted, reactive, ref } from 'vue';
import { db } from '../firebaseConfig';
import { uploadToCloudinary, cloudinaryUrl } from '../cloudinary';
import imageCompression from 'browser-image-compression';
import { toast } from 'vue3-toastify';

const inputData = reactive({ title: '', content1: '', content2: '', content3: '', image: '' });
const inputDataEdit = reactive({ title: '', content1: '', content2: '', content3: '', image: '' });
const checkDataIsNotEmpty = reactive({ title: true, content1: true, content2: true, content3: true, image: true });
const checkDataIsNotEmptyOfUpdate = reactive({ title: true, content1: true, content2: true, content3: true, image: true });

const backgrounds = ref<DocumentData[]>([]);
const isLoading = ref(false);
const isActive = ref(false);
const tempTitle = ref('');
const loadingUpdate = ref(false);

const checkForm = () => {
    checkDataIsNotEmpty.title = checkDataIsNotEmpty.content1 = checkDataIsNotEmpty.content2 = true;
    checkDataIsNotEmpty.content3 = checkDataIsNotEmpty.image = true;
    if (inputData.title && inputData.content1 && inputData.content2 && inputData.content3 && inputData.image) {
        addProjectForBackground();
        toast.success('Thêm background thành công!');
    } else {
        if (!inputData.title) checkDataIsNotEmpty.title = false;
        if (!inputData.content1) checkDataIsNotEmpty.content1 = false;
        if (!inputData.content2) checkDataIsNotEmpty.content2 = false;
        if (!inputData.content3) checkDataIsNotEmpty.content3 = false;
        if (!inputData.image) checkDataIsNotEmpty.image = false;
    }
};
const checkUpdateForm = () => {
    checkDataIsNotEmptyOfUpdate.title = checkDataIsNotEmptyOfUpdate.content1 = checkDataIsNotEmptyOfUpdate.content2 = true;
    checkDataIsNotEmptyOfUpdate.content3 = checkDataIsNotEmptyOfUpdate.image = true;
    if (inputDataEdit.title && inputDataEdit.content1 && inputDataEdit.content2 && inputDataEdit.content3 && inputDataEdit.image) {
        updateBackground(); toast.info('Cập nhật thành công!');
    } else {
        if (!inputDataEdit.title) checkDataIsNotEmptyOfUpdate.title = false;
        if (!inputDataEdit.content1) checkDataIsNotEmptyOfUpdate.content1 = false;
        if (!inputDataEdit.content2) checkDataIsNotEmptyOfUpdate.content2 = false;
        if (!inputDataEdit.content3) checkDataIsNotEmptyOfUpdate.content3 = false;
        if (!inputDataEdit.image) checkDataIsNotEmptyOfUpdate.image = false;
    }
};

const onchange = async (photo: any) => {
    isLoading.value = true;
    const image = photo.target.files[0];
    const compressed = await imageCompression(image, { maxWidthOrHeight: 1920, maxSizeMB: 1, useWebWorker: true });
    const blob = new Blob([compressed], { type: 'image/webp' });
    inputData.image = await uploadToCloudinary(blob, 'backgrounds');
    isLoading.value = false;
};
const onchangeUpdate = async (file: any) => {
    loadingUpdate.value = true;
    const image = file.target.files[0];
    const compressed = await imageCompression(image, { maxWidthOrHeight: 1920, maxSizeMB: 1, useWebWorker: true });
    const blob = new Blob([compressed], { type: 'image/webp' });
    inputDataEdit.image = await uploadToCloudinary(blob, 'backgrounds');
    loadingUpdate.value = false;
};

const addProjectForBackground = async () => {
    try {
        const newDoc = doc(collection(db, 'backgrounds/'));
        await setDoc(newDoc, inputData);
        backgrounds.value.push({ ...inputData });
    } catch (e) { console.log('Failed:', e); }
};
const updateBackground = async () => {
    try {
        const snap = await getDocs(collection(db, 'backgrounds'));
        snap.forEach((bg) => { if (bg.data().title === tempTitle.value) updateDoc(bg.ref, { ...inputDataEdit }); });
        isActive.value = false; getBackgrounds();
    } catch (e) { console.log('Failed:', e); }
};
const deleteBackground = async (title: string) => {
    try {
        const snap = await getDocs(collection(db, 'backgrounds'));
        snap.forEach((bg) => { if (bg.data().title === title) { deleteDoc(doc(db, 'backgrounds', bg.id)); getBackgrounds(); } });
        toast.error('Đã xóa background!');
    } catch (e) { console.log('Failed:', e); }
};
const editForm = (data: DocumentData) => { isActive.value = true; Object.assign(inputDataEdit, data); tempTitle.value = data.title; };
const getBackgrounds = async () => {
    const snap = await getDocs(collection(db, 'backgrounds'));
    backgrounds.value = [];
    snap.forEach((bg) => backgrounds.value.push(bg.data()));
};
const closeForm = () => { isActive.value = false; };

onMounted(async () => {
    const snap = await getDocs(collection(db, 'backgrounds'));
    snap.forEach((d) => backgrounds.value.push(d.data()));
});
</script>

<template>
    <div class="home-page">
        <!-- Header -->
        <div class="page-header">
            <div>
                <h1 class="page-title">Home Dashboard</h1>
                <p class="page-subtitle">Quản lý ảnh nền hiển thị trên trang chủ</p>
            </div>
            <div class="header-badge">
                <i class="fa-solid fa-images" />
                <span>{{ backgrounds.length }} backgrounds</span>
            </div>
        </div>

        <div class="two-col">
            <!-- Add form -->
            <div class="card">
                <div class="card-header">
                    <div class="card-title-group">
                        <div class="card-title-icon"><i class="fa-solid fa-plus" /></div>
                        <span class="card-title">Thêm background mới</span>
                    </div>
                </div>
                <div class="card-body">
                    <div class="form-group">
                        <label class="form-label">Tiêu đề <span class="required">*</span></label>
                        <input v-model="inputData.title" class="form-input" placeholder="Nhập tiêu đề..." />
                        <p v-if="!checkDataIsNotEmpty.title" class="form-error"><i
                                class="fa-solid fa-circle-exclamation" /> Vui lòng nhập tiêu đề!</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Nội dung 1 <span class="required">*</span></label>
                        <textarea v-model="inputData.content1" class="form-textarea" rows="2"
                            placeholder="Nội dung..." />
                        <p v-if="!checkDataIsNotEmpty.content1" class="form-error"><i
                                class="fa-solid fa-circle-exclamation" /> Vui lòng nhập nội dung!</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Nội dung 2 <span class="required">*</span></label>
                        <textarea v-model="inputData.content2" class="form-textarea" rows="2"
                            placeholder="Nội dung..." />
                        <p v-if="!checkDataIsNotEmpty.content2" class="form-error"><i
                                class="fa-solid fa-circle-exclamation" /> Vui lòng nhập nội dung!</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Nội dung 3 <span class="required">*</span></label>
                        <textarea v-model="inputData.content3" class="form-textarea" rows="2"
                            placeholder="Nội dung..." />
                        <p v-if="!checkDataIsNotEmpty.content3" class="form-error"><i
                                class="fa-solid fa-circle-exclamation" /> Vui lòng nhập nội dung!</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Ảnh background <span class="required">*</span></label>
                        <label class="upload-file-btn">
                            <i class="fa-solid fa-cloud-arrow-up" />
                            <span>Chọn ảnh (.jpg, .png)</span>
                            <input type="file" accept=".jpg,.jpeg,.png" @change="onchange" style="display:none" />
                        </label>
                        <p v-if="!checkDataIsNotEmpty.image" class="form-error"><i
                                class="fa-solid fa-circle-exclamation" /> Vui lòng chọn ảnh!</p>
                    </div>
                    <div v-if="isLoading" class="preview-loading">
                        <div class="spinner" />
                    </div>
                    <div v-else-if="inputData.image" class="img-preview"><img :src="cloudinaryUrl(inputData.image, 600)" alt="" loading="lazy" /></div>
                    <button class="btn btn-primary mt-4" type="button" @click="checkForm()">
                        <i class="fa-solid fa-plus" /> Thêm background
                    </button>
                </div>
            </div>

            <!-- List -->
            <div class="card">
                <div class="card-header">
                    <div class="card-title-group">
                        <div class="card-title-icon card-title-icon--purple"><i class="fa-solid fa-list" /></div>
                        <span class="card-title">Danh sách background</span>
                    </div>
                    <span class="badge">{{ backgrounds.length }}</span>
                </div>
                <div>
                    <div v-if="backgrounds.length === 0" class="empty-state">
                        <i class="fa-regular fa-image" style="font-size:32px" />
                        <p>Chưa có background nào</p>
                    </div>
                    <div v-for="bg in backgrounds" :key="bg.title" class="list-row">
                        <div class="list-thumb-wrap">
                            <img :src="cloudinaryUrl(bg.image, 140)" alt="" class="list-thumb" loading="lazy" />
                        </div>
                        <div class="list-info">
                            <p class="list-name">{{ bg.title }}</p>
                            <p class="list-sub">{{ bg.content1?.substring(0, 50) }}...</p>
                        </div>
                        <div class="list-actions">
                            <button class="icon-btn" title="Chỉnh sửa" @click="editForm(bg)">
                                <i class="fa-regular fa-pen-to-square" />
                            </button>
                            <button class="icon-btn danger" title="Xóa" @click="deleteBackground(bg.title)">
                                <i class="fa-solid fa-trash" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Edit modal -->
        <div v-if="isActive" class="modal-overlay" @click.self="closeForm()">
            <div class="modal-box">
                <div class="modal-header">
                    <span class="modal-title">Chỉnh sửa background</span>
                    <button class="modal-close" @click="closeForm()"><i class="fa-solid fa-xmark" /></button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label class="form-label">Tiêu đề</label>
                        <input v-model="inputDataEdit.title" class="form-input" placeholder="Tiêu đề..." />
                        <p v-if="!checkDataIsNotEmptyOfUpdate.title" class="form-error"><i
                                class="fa-solid fa-circle-exclamation" /> Vui lòng nhập tiêu đề!</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Nội dung 1</label>
                        <textarea v-model="inputDataEdit.content1" class="form-textarea" rows="2" />
                        <p v-if="!checkDataIsNotEmptyOfUpdate.content1" class="form-error"><i
                                class="fa-solid fa-circle-exclamation" /> Vui lòng nhập nội dung!</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Nội dung 2</label>
                        <textarea v-model="inputDataEdit.content2" class="form-textarea" rows="2" />
                    </div>
                    <div class="form-group">
                        <label class="form-label">Nội dung 3</label>
                        <textarea v-model="inputDataEdit.content3" class="form-textarea" rows="2" />
                    </div>
                    <div class="form-group">
                        <label class="form-label">Thay ảnh <span class="optional">(tùy chọn)</span></label>
                        <label class="upload-file-btn">
                            <i class="fa-solid fa-cloud-arrow-up" />
                            <span>Chọn ảnh mới</span>
                            <input type="file" accept=".jpg,.jpeg,.png" @change="onchangeUpdate" style="display:none" />
                        </label>
                    </div>
                    <div v-if="loadingUpdate" class="preview-loading">
                        <div class="spinner" />
                    </div>
                    <div v-else-if="inputDataEdit.image" class="img-preview"><img :src="cloudinaryUrl(inputDataEdit.image, 600)" alt="" loading="lazy" />
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary" type="button" @click="checkUpdateForm()">
                        <i class="fa-solid fa-check" /> Cập nhật
                    </button>
                    <button class="btn btn-ghost" type="button" @click="closeForm()">Hủy</button>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

.home-page {
    max-width: 1200px;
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

.header-badge {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 7px 14px;
    border-radius: 20px;
    background: linear-gradient(135deg, #fff7ed, #ffedd5);
    border: 1px solid #fed7aa;
    color: #c2410c;
    font-size: 12px;
    font-weight: 700;
}

.two-col {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 22px;
}

.card {
    background: white;
    border: 1px solid #e8ecf4;
    border-radius: 14px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04), 0 4px 16px rgba(0, 0, 0, 0.04);
    overflow: hidden;
}

.card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 18px 22px;
    border-bottom: 1px solid #f1f5f9;
    background: linear-gradient(to right, #fafbff, white);
}

.card-title-group {
    display: flex;
    align-items: center;
    gap: 10px;
}

.card-title {
    font-size: 14px;
    font-weight: 700;
    color: #0d1117;
    letter-spacing: -0.02em;
}

.card-title-icon {
    width: 28px;
    height: 28px;
    border-radius: 7px;
    background: linear-gradient(135deg, #f97316, #ea580c);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    color: white;
}

.card-title-icon--purple {
    background: linear-gradient(135deg, #8b5cf6, #7c3aed);
}

.card-body {
    padding: 22px;
}

.badge {
    font-size: 11px;
    font-weight: 700;
    padding: 3px 9px;
    border-radius: 20px;
    background: #f1f5f9;
    color: #64748b;
}

.form-group {
    margin-bottom: 18px;
}

.form-label {
    display: block;
    font-size: 11px;
    font-weight: 700;
    color: #374151;
    margin-bottom: 6px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
}

.required {
    color: #ef4444;
}

.optional {
    color: #94a3b8;
    font-weight: 400;
    text-transform: none;
    letter-spacing: 0;
    font-size: 11px;
}

.form-input,
.form-textarea {
    width: 100%;
    padding: 10px 13px;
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
.form-textarea:focus {
    border-color: #94a3b8;
    box-shadow: 0 0 0 3px rgba(148, 163, 184, 0.15);
}

.form-textarea {
    resize: vertical;
    font-family: inherit;
    min-height: 70px;
}

.form-error {
    font-size: 11px;
    color: #ef4444;
    margin-top: 5px;
    display: flex;
    align-items: center;
    gap: 4px;
    font-weight: 500;
}

.upload-file-btn {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 11px 16px;
    border: 1.5px dashed #d1d8e8;
    border-radius: 8px;
    cursor: pointer;
    color: #64748b;
    font-size: 13px;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    font-weight: 500;
    transition: all 0.15s;
    width: 100%;
    box-sizing: border-box;
    background: #fafbff;
}

.upload-file-btn:hover {
    border-color: #94a3b8;
    color: #0d1117;
    background: #f8fafc;
}

.upload-file-btn i {
    color: #f97316;
    font-size: 16px;
}

.img-preview {
    margin-top: 12px;
    border-radius: 8px;
    overflow: hidden;
    max-height: 180px;
    border: 1px solid #e8ecf4;
}

.img-preview img {
    width: 100%;
    object-fit: cover;
    display: block;
}

.preview-loading {
    display: flex;
    justify-content: center;
    padding: 24px;
}

.spinner {
    width: 28px;
    height: 28px;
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

.mt-4 {
    margin-top: 18px;
}

/* List */
.list-row {
    display: flex;
    align-items: center;
    gap: 13px;
    padding: 14px 22px;
    border-bottom: 1px solid #f8fafc;
    transition: background 0.12s;
}

.list-row:last-child {
    border-bottom: none;
}

.list-row:hover {
    background: #fafbff;
}

.list-thumb-wrap {
    width: 66px;
    height: 48px;
    border-radius: 8px;
    overflow: hidden;
    flex-shrink: 0;
    border: 1px solid #e8ecf4;
}

.list-thumb {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.list-info {
    flex: 1;
    min-width: 0;
}

.list-name {
    font-size: 13px;
    font-weight: 600;
    color: #0d1117;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.list-sub {
    font-size: 12px;
    color: #94a3b8;
    margin-top: 3px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.list-actions {
    display: flex;
    gap: 4px;
}

.icon-btn {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    border: 1px solid transparent;
    background: transparent;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #94a3b8;
    transition: all 0.15s;
    font-size: 13px;
}

.icon-btn:hover {
    background: #f1f5f9;
    color: #0d1117;
    border-color: #e2e8f0;
}

.icon-btn.danger:hover {
    background: #fef2f2;
    color: #dc2626;
    border-color: #fecaca;
}

.empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 56px 20px;
    color: #94a3b8;
    gap: 10px;
    font-size: 13px;
    font-weight: 500;
}

.empty-state i {
    opacity: 0.25;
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
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 32px 80px rgba(0, 0, 0, 0.25);
    animation: slideUp 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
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
    padding: 22px 26px;
    border-bottom: 1px solid #f1f5f9;
    position: sticky;
    top: 0;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(8px);
    z-index: 10;
}

.modal-title {
    font-size: 16px;
    font-weight: 800;
    color: #0d1117;
    letter-spacing: -0.02em;
}

.modal-close {
    width: 32px;
    height: 32px;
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
    padding: 26px;
}

.modal-footer {
    display: flex;
    gap: 8px;
    padding: 18px 26px;
    border-top: 1px solid #f1f5f9;
    background: #fafbff;
}
</style>
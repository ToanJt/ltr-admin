<!-- admin/src/pages/Feedback.vue -->
<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { collection, deleteDoc, doc, DocumentData, getDocs, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { uploadToCloudinary, cloudinaryUrl } from '../cloudinary';
import imageCompression from 'browser-image-compression';
import { toast } from 'vue3-toastify';

const inputData = reactive({ customerName: '', from: '', content1: '', content2: '', content3: '', avatar: '' });
const inputDataEdit = reactive({ customerName: '', from: '', content1: '', content2: '', content3: '', avatar: '' });
const checkAdd = reactive({ customerName: true, from: true, content1: true, avatar: true });
const checkEdit = reactive({ customerName: true, from: true, content1: true, avatar: true });
const isLoading = ref(false);
const loadingUpd = ref(false);
const isActive = ref(false);
const tempTitle = ref('');
const feedbacks = ref<DocumentData[]>([]);

const onchange = async (photo: any) => {
    isLoading.value = true;
    const avatar = photo.target.files[0];
    const compressed = await imageCompression(avatar, { maxWidthOrHeight: 720, maxSizeMB: 1, useWebWorker: true });
    const blob = new Blob([compressed], { type: 'image/webp' });
    inputData.avatar = await uploadToCloudinary(blob, 'feedbacks');
    isLoading.value = false;
};
const onchangeUpdate = async (photo: any) => {
    loadingUpd.value = true;
    const avatar = photo.target.files[0];
    const compressed = await imageCompression(avatar, { maxWidthOrHeight: 1920, maxSizeMB: 1, useWebWorker: true });
    const blob = new Blob([compressed], { type: 'image/webp' });
    inputDataEdit.avatar = await uploadToCloudinary(blob, 'feedbacks');
    loadingUpd.value = false;
};

const checkForm = () => {
    checkAdd.customerName = checkAdd.from = checkAdd.content1 = checkAdd.avatar = true;
    if (inputData.customerName && inputData.from && inputData.avatar && inputData.content1) createNewFeedback();
    else {
        if (!inputData.customerName) checkAdd.customerName = false;
        if (!inputData.from) checkAdd.from = false;
        if (!inputData.content1) checkAdd.content1 = false;
        if (!inputData.avatar) checkAdd.avatar = false;
    }
};
const checkUpdateForm = () => {
    checkEdit.customerName = checkEdit.from = checkEdit.content1 = checkEdit.avatar = true;
    if (inputDataEdit.customerName && inputDataEdit.from && inputDataEdit.avatar && inputDataEdit.content1) updateFeedback();
    else {
        if (!inputDataEdit.customerName) checkEdit.customerName = false;
        if (!inputDataEdit.from) checkEdit.from = false;
        if (!inputDataEdit.content1) checkEdit.content1 = false;
        if (!inputDataEdit.avatar) checkEdit.avatar = false;
    }
};
const clearData = () => Object.assign(inputData, { customerName: '', from: '', avatar: '', content1: '', content2: '', content3: '' });

const createNewFeedback = async () => {
    try {
        const newDoc = doc(collection(db, 'feedbacks/'));
        await setDoc(newDoc, inputData);
        feedbacks.value.push({ ...inputData });
        clearData(); getFeedbacksFunc();
        toast.success('Thêm feedback thành công!');
    } catch (e) { console.log('Failed:', e); }
};
const updateFeedback = async () => {
    try {
        const snap = await getDocs(collection(db, 'feedbacks'));
        snap.forEach((fb) => { if (fb.data().customerName === tempTitle.value) { updateDoc(fb.ref, { ...inputDataEdit }); toast.info('Cập nhật thành công!'); } });
        isActive.value = false; getFeedbacksFunc();
    } catch (e) { console.log('Failed:', e); }
};
const deleteFeedback = async (name: string) => {
    try {
        const snap = await getDocs(collection(db, 'feedbacks'));
        snap.forEach((fb) => { if (fb.data().customerName === name) { deleteDoc(doc(db, 'feedbacks', fb.id)); getFeedbacksFunc(); } });
        toast.error('Đã xóa feedback!');
    } catch (e) { console.log('Failed:', e); }
};
const getFeedbacksFunc = async () => {
    const snap = await getDocs(collection(db, 'feedbacks'));
    feedbacks.value = [];
    snap.forEach((fb) => feedbacks.value.push(fb.data()));
};
const editForm = (data: DocumentData) => { isActive.value = true; Object.assign(inputDataEdit, data); tempTitle.value = data.customerName; };
const closeForm = () => { isActive.value = false; };

onMounted(async () => {
    const snap = await getDocs(collection(db, 'feedbacks'));
    snap.forEach((fb) => feedbacks.value.push(fb.data()));
});
</script>

<template>
    <div class="feedback-page">
        <div class="page-header">
            <div>
                <h1 class="page-title">Feedback</h1>
                <p class="page-subtitle">Quản lý đánh giá từ khách hàng</p>
            </div>
            <div class="header-badge">
                <i class="fa-regular fa-star" />
                <span>{{ feedbacks.length }} feedback</span>
            </div>
        </div>

        <div class="two-col">
            <!-- Add form -->
            <div class="card">
                <div class="card-header">
                    <div class="card-title-group">
                        <div class="card-title-icon"><i class="fa-solid fa-plus" /></div>
                        <span class="card-title">Thêm feedback mới</span>
                    </div>
                </div>
                <div class="card-body">
                    <div class="form-group">
                        <label class="form-label">Tên khách hàng <span class="required">*</span></label>
                        <input v-model="inputData.customerName" class="form-input" placeholder="Nguyễn Văn A..." />
                        <p v-if="!checkAdd.customerName" class="form-error"><i class="fa-solid fa-circle-exclamation" />
                            Vui lòng nhập tên!</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Khách hàng đến từ <span class="required">*</span></label>
                        <div class="input-with-icon">
                            <i class="fa-solid fa-location-dot input-icon" style="color:#ef4444" />
                            <input v-model="inputData.from" class="form-input form-input--icon"
                                placeholder="Hà Nội, Việt Nam..." />
                        </div>
                        <p v-if="!checkAdd.from" class="form-error"><i class="fa-solid fa-circle-exclamation" /> Vui
                            lòng nhập xuất xứ!</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Feedback 1 <span class="required">*</span></label>
                        <textarea v-model="inputData.content1" class="form-textarea" rows="3"
                            placeholder="Nhận xét của khách hàng..." />
                        <p v-if="!checkAdd.content1" class="form-error"><i class="fa-solid fa-circle-exclamation" /> Vui
                            lòng nhập ít nhất một feedback!</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Feedback 2 <span class="optional">(tùy chọn)</span></label>
                        <textarea v-model="inputData.content2" class="form-textarea" rows="2"
                            placeholder="Nhận xét thêm..." />
                    </div>
                    <div class="form-group">
                        <label class="form-label">Feedback 3 <span class="optional">(tùy chọn)</span></label>
                        <textarea v-model="inputData.content3" class="form-textarea" rows="2"
                            placeholder="Nhận xét thêm..." />
                    </div>
                    <div class="form-group">
                        <label class="form-label">Ảnh đại diện <span class="required">*</span></label>
                        <label class="upload-file-btn">
                            <i class="fa-solid fa-cloud-arrow-up" />
                            <span>Chọn ảnh (.jpg, .png)</span>
                            <input type="file" accept=".jpg,.jpeg,.png" @change="onchange" style="display:none" />
                        </label>
                        <p v-if="!checkAdd.avatar" class="form-error"><i class="fa-solid fa-circle-exclamation" /> Vui
                            lòng chọn ảnh!</p>
                    </div>
                    <div v-if="isLoading" class="preview-loading">
                        <div class="spinner" />
                    </div>
                    <div v-else-if="inputData.avatar" class="avatar-preview">
                        <img :src="cloudinaryUrl(inputData.avatar, 150)" alt="" loading="lazy" />
                        <div class="preview-info">
                            <p class="preview-name">{{ inputData.customerName || 'Khách hàng' }}</p>
                            <p class="preview-from">{{ inputData.from || 'Chưa nhập xuất xứ' }}</p>
                        </div>
                    </div>
                    <button class="btn btn-primary mt-4" type="button" @click="checkForm()">
                        <i class="fa-solid fa-plus" /> Thêm Feedback
                    </button>
                </div>
            </div>

            <!-- List -->
            <div class="card">
                <div class="card-header">
                    <div class="card-title-group">
                        <div class="card-title-icon card-title-icon--yellow"><i class="fa-solid fa-star" /></div>
                        <span class="card-title">Danh sách feedback</span>
                    </div>
                    <span class="badge">{{ feedbacks.length }}</span>
                </div>
                <div v-if="feedbacks.length === 0" class="empty-state">
                    <div class="empty-icon-wrap"><i class="fa-regular fa-comment-dots" /></div>
                    <p class="empty-title">Chưa có feedback nào</p>
                    <p class="empty-sub">Thêm feedback đầu tiên</p>
                </div>
                <div v-for="fb in feedbacks" :key="fb.customerName" class="list-row">
                    <div class="fb-avatar-wrap">
                        <img :src="cloudinaryUrl(fb.avatar, 150)" alt="" class="fb-avatar" loading="lazy" />
                    </div>
                    <div class="list-info">
                        <p class="list-name">{{ fb.customerName }}</p>
                        <p class="list-sub"><i class="fa-solid fa-location-dot"
                                style="color:#ef4444;font-size:10px;margin-right:3px" /> {{ fb.from }}</p>
                        <p class="list-quote">"{{ fb.content1?.substring(0, 55) }}..."</p>
                    </div>
                    <div class="list-actions">
                        <button class="icon-btn" @click="editForm(fb)"><i
                                class="fa-regular fa-pen-to-square" /></button>
                        <button class="icon-btn danger" @click="deleteFeedback(fb.customerName)"><i
                                class="fa-solid fa-trash" /></button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Edit modal -->
        <div v-if="isActive" class="modal-overlay" @click.self="closeForm()">
            <div class="modal-box">
                <div class="modal-header">
                    <span class="modal-title">Chỉnh sửa feedback</span>
                    <button class="modal-close" @click="closeForm()"><i class="fa-solid fa-xmark" /></button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label class="form-label">Tên khách hàng</label>
                        <input v-model="inputDataEdit.customerName" class="form-input"
                            placeholder="Tên khách hàng..." />
                        <p v-if="!checkEdit.customerName" class="form-error"><i
                                class="fa-solid fa-circle-exclamation" /> Vui lòng nhập tên!</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Đến từ</label>
                        <input v-model="inputDataEdit.from" class="form-input" placeholder="Xuất xứ..." />
                        <p v-if="!checkEdit.from" class="form-error"><i class="fa-solid fa-circle-exclamation" /> Vui
                            lòng nhập xuất xứ!</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Feedback 1</label>
                        <textarea v-model="inputDataEdit.content1" class="form-textarea" rows="3" />
                        <p v-if="!checkEdit.content1" class="form-error"><i class="fa-solid fa-circle-exclamation" />
                            Vui lòng nhập nội dung!</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Feedback 2 <span class="optional">(tùy chọn)</span></label>
                        <textarea v-model="inputDataEdit.content2" class="form-textarea" rows="2" />
                    </div>
                    <div class="form-group">
                        <label class="form-label">Feedback 3 <span class="optional">(tùy chọn)</span></label>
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
                    <div v-if="loadingUpd" class="preview-loading">
                        <div class="spinner" />
                    </div>
                    <div v-else-if="inputDataEdit.avatar" class="avatar-preview">
                        <img :src="cloudinaryUrl(inputDataEdit.avatar, 150)" alt="" loading="lazy" />
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary" @click="checkUpdateForm()"><i class="fa-solid fa-check" /> Cập
                        nhật</button>
                    <button class="btn btn-ghost" @click="closeForm()">Hủy</button>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

.feedback-page {
    max-width: 1200px;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
}

.two-col {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 22px;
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
    background: linear-gradient(135deg, #fffbeb, #fef3c7);
    border: 1px solid #fde68a;
    color: #92400e;
    font-size: 12px;
    font-weight: 700;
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

.card-title-icon--yellow {
    background: linear-gradient(135deg, #f59e0b, #d97706);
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
    min-height: 72px;
    line-height: 1.5;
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

.input-with-icon {
    position: relative;
}

.input-icon {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 14px;
}

.form-input--icon {
    padding-left: 38px;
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

.avatar-preview {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 12px;
    padding: 12px;
    background: #fafbff;
    border-radius: 10px;
    border: 1px solid #e8ecf4;
}

.avatar-preview img {
    width: 52px;
    height: 52px;
    object-fit: cover;
    border-radius: 10px;
    flex-shrink: 0;
}

.preview-info {}

.preview-name {
    font-size: 13px;
    font-weight: 700;
    color: #0d1117;
}

.preview-from {
    font-size: 11px;
    color: #94a3b8;
    margin-top: 2px;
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

.list-row {
    display: flex;
    align-items: flex-start;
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

.fb-avatar-wrap {
    width: 50px;
    height: 50px;
    border-radius: 10px;
    overflow: hidden;
    flex-shrink: 0;
    border: 1px solid #e8ecf4;
}

.fb-avatar {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.list-info {
    flex: 1;
    min-width: 0;
}

.list-name {
    font-size: 13.5px;
    font-weight: 700;
    color: #0d1117;
    letter-spacing: -0.01em;
}

.list-sub {
    font-size: 11.5px;
    color: #94a3b8;
    margin-top: 2px;
}

.list-quote {
    font-size: 12px;
    color: #64748b;
    margin-top: 4px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-style: italic;
}

.list-actions {
    display: flex;
    gap: 4px;
    flex-shrink: 0;
    padding-top: 2px;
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
    gap: 10px;
}

.empty-icon-wrap {
    width: 60px;
    height: 60px;
    border-radius: 16px;
    background: #f8fafc;
    border: 1px solid #e8ecf4;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    color: #cbd5e1;
}

.empty-title {
    font-size: 15px;
    font-weight: 700;
    color: #0d1117;
    letter-spacing: -0.02em;
}

.empty-sub {
    font-size: 12px;
    color: #94a3b8;
}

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
    max-width: 540px;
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
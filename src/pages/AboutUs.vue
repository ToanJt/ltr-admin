<!-- admin/src/pages/AboutUs.vue -->
<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { db } from '../firebaseConfig';
import { uploadToCloudinary, cloudinaryUrl } from '../cloudinary';
import { collection, deleteDoc, doc, DocumentData, getDoc, getDocs, setDoc, updateDoc } from 'firebase/firestore';
import { toast } from 'vue3-toastify';
import imageCompression from 'browser-image-compression';

const isActive = ref(false);
const isActiveTeam = ref(false);
const loadingPage = ref(true);
const loading = ref(false);
const loadingUpdate = ref(false);

const memberData = reactive({ fullname: '', position: '', facebookLink: '', whatsappLink: '', avatar: '' });
const memberEditData = reactive({ id: '', fullname: '', position: '', facebookLink: '', whatsappLink: '', avatar: '' });
const membersList = ref<Array<DocumentData>>([]);
const checkAdd = reactive({ fullname: true, position: true, avatar: true });
const checkEdit = reactive({ fullname: true, position: true, avatar: true });

const clearMemberData = () => Object.assign(memberData, { fullname: '', position: '', facebookLink: '', whatsappLink: '', avatar: '' });

const onchange = async (file: any) => {
    loading.value = true;
    const avatar = file.target.files[0];
    const compressed = await imageCompression(avatar, { maxWidthOrHeight: 720, maxSizeMB: 1, useWebWorker: true });
    const blob = new Blob([compressed], { type: 'image/webp' });
    memberData.avatar = await uploadToCloudinary(blob, 'members');
    loading.value = false;
};
const onchangeUpdate = async (file: any) => {
    loadingUpdate.value = true;
    const avatar = file.target.files[0];
    const compressed = await imageCompression(avatar, { maxWidthOrHeight: 720, maxSizeMB: 1, useWebWorker: true });
    const blob = new Blob([compressed], { type: 'image/webp' });
    memberEditData.avatar = await uploadToCloudinary(blob, 'members');
    loadingUpdate.value = false;
};

const checkForm = () => {
    checkAdd.fullname = checkAdd.position = checkAdd.avatar = true;
    if (!memberData.fullname) checkAdd.fullname = false;
    if (!memberData.position) checkAdd.position = false;
    if (!memberData.avatar) checkAdd.avatar = false;
    if (memberData.fullname && memberData.position && memberData.avatar) createMember();
};
const checkFormUpdate = () => {
    checkEdit.fullname = checkEdit.position = checkEdit.avatar = true;
    if (!memberEditData.fullname) checkEdit.fullname = false;
    if (!memberEditData.position) checkEdit.position = false;
    if (!memberEditData.avatar) checkEdit.avatar = false;
    if (memberEditData.fullname && memberEditData.position && memberEditData.avatar) updateMemberInfo();
};

const createMember = async () => {
    try {
        const newMember = doc(collection(db, 'members'));
        await setDoc(newMember, memberData);
        toast.success('Thêm thành viên thành công!');
        getMembersList();
    } catch (e) { console.log('Failed:', e); }
    clearMemberData();
};
async function updateMemberInfo() {
    try {
        const snap = await getDocs(collection(db, 'members'));
        snap.forEach((m) => {
            if (m.id === memberEditData.id) {
                updateDoc(m.ref, { fullname: memberEditData.fullname, position: memberEditData.position, facebookLink: memberEditData.facebookLink, whatsappLink: memberEditData.whatsappLink, avatar: memberEditData.avatar });
                toast.info('Cập nhật thành công!');
            }
        });
        isActive.value = false; getMembersList();
    } catch (e) { console.log('Failed:', e); }
}
async function deleteMember(id: string) {
    try {
        const snap = await getDocs(collection(db, 'members'));
        snap.forEach((m) => { if (m.id === id) { deleteDoc(doc(db, 'members', m.id)); getMembersList(); toast.error('Đã xóa thành viên!'); } });
    } catch (e) { console.log('Failed:', e); }
}
const getMembersList = async () => {
    const snap = await getDocs(collection(db, 'members'));
    membersList.value = [];
    snap.forEach((m) => membersList.value.push({ id: m.id, ...m.data() }));
};
const getActiveTeam = async () => {
    try {
        const data = await getDoc(doc(db, 'actives', 'isActiveTeam'));
        if (data.exists()) isActiveTeam.value = data.data().isactive;
    } catch (e) { }
};
const activeTeam = async (v: boolean) => {
    try {
        const docRef = doc(db, 'actives', 'isActiveTeam');
        const data = await getDoc(docRef);
        if (data.exists()) await updateDoc(docRef, { isactive: v });
    } catch (e) { console.error(e); }
};
const hiddenTeam = () => { isActiveTeam.value = !isActiveTeam.value; activeTeam(isActiveTeam.value); };
const editForm = (data: DocumentData) => { isActive.value = true; Object.assign(memberEditData, data); };
const closeForm = () => { isActive.value = false; };

onMounted(() => { getMembersList(); getActiveTeam(); loadingPage.value = false; });
</script>

<template>
    <div class="about-page">
        <!-- Header -->
        <div class="page-header">
            <div>
                <h1 class="page-title">About Us</h1>
                <p class="page-subtitle">Quản lý thông tin thành viên trong team</p>
            </div>
            <div class="visibility-toggle" @click="hiddenTeam()">
                <div class="toggle-track" :class="{ 'toggle-on': isActiveTeam }">
                    <div class="toggle-thumb" />
                </div>
                <span class="toggle-label" :class="isActiveTeam ? 'label-on' : 'label-off'">
                    {{ isActiveTeam ? 'Team đang hiển thị' : 'Team đang ẩn' }}
                </span>
            </div>
        </div>

        <div v-if="loadingPage" class="loading-state">
            <div class="spinner" />
            <p>Đang tải...</p>
        </div>

        <div v-else class="two-col">
            <!-- Add form -->
            <div class="card">
                <div class="card-header">
                    <div class="card-title-group">
                        <div class="card-title-icon"><i class="fa-solid fa-user-plus" /></div>
                        <span class="card-title">Thêm thành viên mới</span>
                    </div>
                </div>
                <div class="card-body">
                    <div class="form-group">
                        <label class="form-label">Họ tên <span class="required">*</span></label>
                        <input v-model="memberData.fullname" class="form-input" placeholder="Nguyễn Văn A..." />
                        <p v-if="!checkAdd.fullname" class="form-error"><i class="fa-solid fa-circle-exclamation" /> Vui
                            lòng nhập họ tên!</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Chức vụ <span class="required">*</span></label>
                        <input v-model="memberData.position" class="form-input" placeholder="Senior Designer..." />
                        <p v-if="!checkAdd.position" class="form-error"><i class="fa-solid fa-circle-exclamation" /> Vui
                            lòng nhập chức vụ!</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Facebook <span class="optional">(tùy chọn)</span></label>
                        <div class="input-with-icon">
                            <i class="fa-brands fa-facebook input-icon" style="color:#1877f2" />
                            <input v-model="memberData.facebookLink" class="form-input form-input--icon"
                                placeholder="https://facebook.com/..." />
                        </div>
                    </div>
                    <div class="form-group">
                        <label class="form-label">WhatsApp <span class="optional">(tùy chọn)</span></label>
                        <div class="input-with-icon">
                            <i class="fa-brands fa-whatsapp input-icon" style="color:#25d366" />
                            <input v-model="memberData.whatsappLink" class="form-input form-input--icon"
                                placeholder="https://wa.me/..." />
                        </div>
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
                    <div v-if="loading" class="preview-loading">
                        <div class="spinner" />
                    </div>
                    <div v-else-if="memberData.avatar" class="member-preview-wrap">
                        <img :src="cloudinaryUrl(memberData.avatar, 200)" alt="" loading="lazy" />
                        <div class="preview-check"><i class="fa-solid fa-check" /></div>
                    </div>
                    <button class="btn btn-primary mt-4" type="button" @click="checkForm()">
                        <i class="fa-solid fa-user-plus" /> Thêm thành viên
                    </button>
                </div>
            </div>

            <!-- Member list -->
            <div class="card">
                <div class="card-header">
                    <div class="card-title-group">
                        <div class="card-title-icon card-title-icon--emerald"><i class="fa-solid fa-users" /></div>
                        <span class="card-title">Danh sách thành viên</span>
                    </div>
                    <span class="badge">{{ membersList.length }}</span>
                </div>
                <div v-if="membersList.length === 0" class="empty-state">
                    <div class="empty-icon-wrap"><i class="fa-solid fa-users" /></div>
                    <p class="empty-title">Chưa có thành viên</p>
                    <p class="empty-sub">Thêm thành viên đầu tiên</p>
                </div>
                <div v-for="member in membersList" :key="member.id" class="member-row">
                    <div class="member-avatar-wrap">
                        <img :src="cloudinaryUrl(member.avatar, 120)" alt="" class="member-avatar" loading="lazy" />
                    </div>
                    <div class="list-info">
                        <p class="list-name">{{ member.fullname }}</p>
                        <p class="list-sub">{{ member.position }}</p>
                        <div v-if="member.facebookLink || member.whatsappLink" class="member-links">
                            <a v-if="member.facebookLink" :href="member.facebookLink" target="_blank"
                                class="member-link member-link--fb">
                                <i class="fa-brands fa-facebook" />
                            </a>
                            <a v-if="member.whatsappLink" :href="member.whatsappLink" target="_blank"
                                class="member-link member-link--wa">
                                <i class="fa-brands fa-whatsapp" />
                            </a>
                        </div>
                    </div>
                    <div class="list-actions">
                        <button class="icon-btn" @click="editForm(member)"><i
                                class="fa-regular fa-pen-to-square" /></button>
                        <button class="icon-btn danger" @click="deleteMember(member.id)"><i
                                class="fa-solid fa-trash" /></button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Edit modal -->
        <div v-if="isActive" class="modal-overlay" @click.self="closeForm()">
            <div class="modal-box">
                <div class="modal-header">
                    <span class="modal-title">Chỉnh sửa thành viên</span>
                    <button class="modal-close" @click="closeForm()"><i class="fa-solid fa-xmark" /></button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label class="form-label">Họ tên</label>
                        <input v-model="memberEditData.fullname" class="form-input" placeholder="Họ tên..." />
                        <p v-if="!checkEdit.fullname" class="form-error"><i class="fa-solid fa-circle-exclamation" />
                            Vui lòng nhập họ tên!</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Chức vụ</label>
                        <input v-model="memberEditData.position" class="form-input" placeholder="Chức vụ..." />
                        <p v-if="!checkEdit.position" class="form-error"><i class="fa-solid fa-circle-exclamation" />
                            Vui lòng nhập chức vụ!</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Facebook</label>
                        <div class="input-with-icon">
                            <i class="fa-brands fa-facebook input-icon" style="color:#1877f2" />
                            <input v-model="memberEditData.facebookLink" class="form-input form-input--icon"
                                placeholder="https://facebook.com/..." />
                        </div>
                    </div>
                    <div class="form-group">
                        <label class="form-label">WhatsApp</label>
                        <div class="input-with-icon">
                            <i class="fa-brands fa-whatsapp input-icon" style="color:#25d366" />
                            <input v-model="memberEditData.whatsappLink" class="form-input form-input--icon"
                                placeholder="https://wa.me/..." />
                        </div>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Thay ảnh <span class="optional">(tùy chọn)</span></label>
                        <label class="upload-file-btn">
                            <i class="fa-solid fa-cloud-arrow-up" />
                            <span>Chọn ảnh mới</span>
                            <input type="file" accept=".jpg,.jpeg,.png" @change="onchangeUpdate" style="display:none" />
                        </label>
                        <p v-if="!checkEdit.avatar" class="form-error"><i class="fa-solid fa-circle-exclamation" /> Vui
                            lòng chọn ảnh!</p>
                    </div>
                    <div v-if="loadingUpdate" class="preview-loading">
                        <div class="spinner" />
                    </div>
                    <div v-else-if="memberEditData.avatar" class="member-preview-wrap">
                        <img :src="cloudinaryUrl(memberEditData.avatar, 200)" alt="" loading="lazy" />
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary" @click="checkFormUpdate()"><i class="fa-solid fa-check" /> Cập
                        nhật</button>
                    <button class="btn btn-ghost" @click="closeForm()">Hủy</button>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

.about-page {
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
    align-items: center;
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

/* Toggle */
.visibility-toggle {
    display: flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    padding: 8px 14px;
    border-radius: 10px;
    border: 1px solid #e8ecf4;
    background: white;
    transition: all 0.15s;
}

.visibility-toggle:hover {
    border-color: #cbd5e1;
    background: #fafbff;
}

.toggle-track {
    width: 40px;
    height: 22px;
    border-radius: 11px;
    background: #e2e8f0;
    position: relative;
    transition: background 0.25s;
}

.toggle-on {
    background: linear-gradient(135deg, #10b981, #059669);
}

.toggle-thumb {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: white;
    position: absolute;
    top: 2px;
    left: 2px;
    transition: transform 0.25s;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
}

.toggle-on .toggle-thumb {
    transform: translateX(18px);
}

.toggle-label {
    font-size: 13px;
    font-weight: 600;
}

.label-on {
    color: #059669;
}

.label-off {
    color: #94a3b8;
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

.card-title-icon--emerald {
    background: linear-gradient(135deg, #10b981, #059669);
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

.form-input {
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

.form-input:focus {
    border-color: #94a3b8;
    box-shadow: 0 0 0 3px rgba(148, 163, 184, 0.15);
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

.member-preview-wrap {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 12px;
    position: relative;
}

.member-preview-wrap img {
    width: 64px;
    height: 64px;
    object-fit: cover;
    border-radius: 50%;
    border: 3px solid #e2e8f0;
}

.preview-check {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #10b981;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
    color: white;
    position: absolute;
    bottom: 0;
    left: 46px;
    border: 2px solid white;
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

/* Members list */
.member-row {
    display: flex;
    align-items: center;
    gap: 13px;
    padding: 14px 22px;
    border-bottom: 1px solid #f8fafc;
    transition: background 0.12s;
}

.member-row:last-child {
    border-bottom: none;
}

.member-row:hover {
    background: #fafbff;
}

.member-avatar-wrap {
    width: 46px;
    height: 46px;
    border-radius: 50%;
    overflow: hidden;
    flex-shrink: 0;
    border: 2px solid #e8ecf4;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}

.member-avatar {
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
    font-size: 12px;
    color: #94a3b8;
    margin-top: 2px;
}

.member-links {
    display: flex;
    gap: 5px;
    margin-top: 6px;
}

.member-link {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    text-decoration: none;
    transition: all 0.15s;
}

.member-link--fb {
    background: #dbeafe;
    color: #2563eb;
}

.member-link--fb:hover {
    background: #2563eb;
    color: white;
}

.member-link--wa {
    background: #d1fae5;
    color: #059669;
}

.member-link--wa:hover {
    background: #059669;
    color: white;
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
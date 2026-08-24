<!-- admin/src/pages/Contact.vue -->
<script setup lang="ts">
import { collection, getDocs, updateDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { onMounted, reactive, ref } from 'vue';
import { toast } from 'vue3-toastify';

const contact = reactive({
    facebookLink: '', whatsappLink: '', instagramLink: '', fiverrLink: '',
    locationEmbed: '', address: '', emailAddress: '', phone: '', slogan: '',
});
const check = reactive({
    facebookLink: true, whatsappLink: true, instagramLink: true,
    locationEmbed: true, address: true, emailAddress: true, phone: true,
});
const loadingPage = ref(true);
const saving = ref(false);

const checkForm = () => {
    check.facebookLink = check.whatsappLink = check.instagramLink = true;
    check.locationEmbed = check.address = check.emailAddress = check.phone = true;
    if (contact.facebookLink && contact.whatsappLink && contact.instagramLink &&
        contact.locationEmbed && contact.address && contact.emailAddress && contact.phone) {
        updateContact();
    } else {
        if (!contact.facebookLink) check.facebookLink = false;
        if (!contact.whatsappLink) check.whatsappLink = false;
        if (!contact.instagramLink) check.instagramLink = false;
        if (!contact.locationEmbed) check.locationEmbed = false;
        if (!contact.address) check.address = false;
        if (!contact.emailAddress) check.emailAddress = false;
        if (!contact.phone) check.phone = false;
    }
};

function convertEmbedToSrc(link: string): string {
    if (link[0] !== '<') return link;
    let end = 0;
    for (let i = 13; i < link.length; i++) { if (link[i] === '"') { end = i; break; } }
    return link.substring(13, end);
}

async function updateContact() {
    saving.value = true;
    contact.locationEmbed = convertEmbedToSrc(contact.locationEmbed);
    try {
        const snap = await getDocs(collection(db, 'contacts'));
        snap.forEach((item) => {
            updateDoc(item.ref, {
                facebook: contact.facebookLink, instagram: contact.instagramLink,
                whatsapp: contact.whatsappLink, fiverr: contact.fiverrLink,
                location: contact.locationEmbed, address: contact.address,
                email: contact.emailAddress, phone: contact.phone, slogan: contact.slogan,
            });
            toast.info('Cập nhật thành công!');
        });
    } catch (e) { console.log('Failed:', e); }
    saving.value = false;
}

onMounted(async () => {
    try {
        const snap = await getDocs(collection(db, 'contacts'));
        snap.forEach((item) => {
            contact.facebookLink = item.data().facebook;
            contact.whatsappLink = item.data().whatsapp;
            contact.instagramLink = item.data().instagram;
            contact.fiverrLink = item.data().fiverr;
            contact.locationEmbed = item.data().location;
            contact.address = item.data().address;
            contact.emailAddress = item.data().email;
            contact.phone = item.data().phone;
            contact.slogan = item.data().slogan;
        });
    } catch (e) { console.log('Failed:', e); }
    loadingPage.value = false;
});
</script>

<template>
    <div class="contact-page">
        <div class="page-header">
            <div>
                <h1 class="page-title">Contact</h1>
                <p class="page-subtitle">Quản lý thông tin liên hệ và mạng xã hội</p>
            </div>
            <button class="btn btn-primary btn-lg" type="button" @click="checkForm()" :disabled="saving">
                <i :class="`fa-solid ${saving ? 'fa-circle-notch fa-spin' : 'fa-floppy-disk'}`" />
                {{ saving ? 'Đang lưu...' : 'Lưu thay đổi' }}
            </button>
        </div>

        <div v-if="loadingPage" class="loading-state">
            <div class="spinner" />
            <p>Đang tải...</p>
        </div>

        <div v-else class="contact-layout">
            <!-- Social links -->
            <div class="card">
                <div class="card-header">
                    <div class="card-title-group">
                        <div class="card-title-icon card-title-icon--blue"><i class="fa-solid fa-share-nodes" /></div>
                        <span class="card-title">Mạng xã hội</span>
                    </div>
                </div>
                <div class="card-body">
                    <div class="form-group">
                        <label class="form-label"><i class="fa-brands fa-facebook social-icon" style="color:#1877f2" />
                            Facebook <span class="required">*</span></label>
                        <input v-model="contact.facebookLink" class="form-input"
                            placeholder="https://facebook.com/..." />
                        <p v-if="!check.facebookLink" class="form-error"><i class="fa-solid fa-circle-exclamation" />
                            Không được để trống!</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label"><i class="fa-brands fa-whatsapp social-icon" style="color:#25d366" />
                            WhatsApp <span class="required">*</span></label>
                        <input v-model="contact.whatsappLink" class="form-input" placeholder="https://wa.me/..." />
                        <p v-if="!check.whatsappLink" class="form-error"><i class="fa-solid fa-circle-exclamation" />
                            Không được để trống!</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label"><i class="fa-brands fa-instagram social-icon" style="color:#e1306c" />
                            Instagram <span class="required">*</span></label>
                        <input v-model="contact.instagramLink" class="form-input"
                            placeholder="https://instagram.com/..." />
                        <p v-if="!check.instagramLink" class="form-error"><i class="fa-solid fa-circle-exclamation" />
                            Không được để trống!</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label"><i class="fa-brands fa-fiverr social-icon" style="color:#1dbf73" />
                            Fiverr <span class="optional">(tùy chọn)</span></label>
                        <input v-model="contact.fiverrLink" class="form-input" placeholder="https://fiverr.com/..." />
                    </div>
                </div>
            </div>

            <!-- Contact info -->
            <div class="card">
                <div class="card-header">
                    <div class="card-title-group">
                        <div class="card-title-icon card-title-icon--emerald"><i class="fa-solid fa-address-card" />
                        </div>
                        <span class="card-title">Thông tin liên hệ</span>
                    </div>
                </div>
                <div class="card-body">
                    <div class="form-group">
                        <label class="form-label"><i class="fa-solid fa-location-dot social-icon"
                                style="color:#ef4444" /> Địa chỉ <span class="required">*</span></label>
                        <input v-model="contact.address" class="form-input" placeholder="123 Đường ABC, Thành phố..." />
                        <p v-if="!check.address" class="form-error"><i class="fa-solid fa-circle-exclamation" /> Không
                            được để trống!</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label"><i class="fa-solid fa-at social-icon" style="color:#3b82f6" /> Email
                            <span class="required">*</span></label>
                        <input v-model="contact.emailAddress" type="email" class="form-input"
                            placeholder="contact@studio.com" />
                        <p v-if="!check.emailAddress" class="form-error"><i class="fa-solid fa-circle-exclamation" />
                            Không được để trống!</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label"><i class="fa-solid fa-phone social-icon" style="color:#22c55e" /> Số
                            điện thoại <span class="required">*</span></label>
                        <input v-model="contact.phone" type="number" class="form-input" placeholder="0123 456 789" />
                        <p v-if="!check.phone" class="form-error"><i class="fa-solid fa-circle-exclamation" /> Không
                            được để trống!</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label"><i class="fa-solid fa-quote-left social-icon" style="color:#8b5cf6" />
                            Slogan <span class="optional">(tùy chọn)</span></label>
                        <input v-model="contact.slogan" class="form-input" placeholder="Slogan của studio..." />
                    </div>
                </div>
            </div>

            <!-- Map embed -->
            <div class="card card--full">
                <div class="card-header">
                    <div class="card-title-group">
                        <div class="card-title-icon card-title-icon--orange"><i class="fa-solid fa-map-location-dot" />
                        </div>
                        <span class="card-title">Google Maps Embed</span>
                    </div>
                </div>
                <div class="card-body">
                    <div class="form-group">
                        <label class="form-label">Link nhúng bản đồ <span class="required">*</span></label>
                        <input v-model="contact.locationEmbed" class="form-input"
                            placeholder="Dán thẻ <iframe ...> hoặc link src từ Google Maps..." />
                        <p v-if="!check.locationEmbed" class="form-error"><i class="fa-solid fa-circle-exclamation" />
                            Không được để trống!</p>
                        <p class="form-hint"><i class="fa-solid fa-circle-info"
                                style="color:#3b82f6;margin-right:4px" /> Vào Google Maps → Chia sẻ → Nhúng bản đồ →
                            Copy thẻ iframe và dán vào đây</p>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

.contact-page {
    max-width: 900px;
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

.contact-layout {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 22px;
}

.card--full {
    grid-column: 1/-1;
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

.card-title-icon--blue {
    background: linear-gradient(135deg, #3b82f6, #1d4ed8);
}

.card-title-icon--emerald {
    background: linear-gradient(135deg, #10b981, #059669);
}

.card-title-icon--orange {
    background: linear-gradient(135deg, #f97316, #ea580c);
}

.card-body {
    padding: 22px;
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

.social-icon {
    margin-right: 4px;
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

.form-hint {
    font-size: 11px;
    color: #94a3b8;
    margin-top: 6px;
    line-height: 1.5;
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

.btn-primary:hover:not(:disabled) {
    background: linear-gradient(135deg, #1e293b, #334155);
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
    transform: translateY(-1px);
}

.btn-primary:disabled {
    opacity: 0.7;
    cursor: not-allowed;
}

.btn-lg {
    padding: 11px 24px;
    font-size: 14px;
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
</style>
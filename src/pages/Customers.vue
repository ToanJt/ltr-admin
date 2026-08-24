<!-- admin/src/pages/Customers.vue -->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { collection, doc, DocumentData, getDocs, orderBy, query, updateDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';

const customers = ref<DocumentData[]>([]);
const sortOrder = ref('desc');
const activeTab = ref<'unread' | 'read'>('unread');

function copyToClipboard(text: string) { navigator.clipboard.writeText(text); }
function sendEmail(email: string) { window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${email}`); }

const newCustomers = computed(() => {
    const filtered = customers.value.filter(c => !c.isRead);
    return filtered.sort((a, b) => {
        const dA = a.createAt?.toDate ? a.createAt.toDate() : new Date(a.createAt);
        const dB = b.createAt?.toDate ? b.createAt.toDate() : new Date(b.createAt);
        return sortOrder.value === 'desc' ? dB - dA : dA - dB;
    });
});
const readCustomers = computed(() => customers.value.filter(c => c.isRead === true));

async function readEmail(id: any) {
    try {
        await updateDoc(doc(db, 'customers', id), { isRead: true });
        const idx = customers.value.findIndex(c => c.id === id);
        if (idx !== -1) customers.value[idx].isRead = true;
    } catch (e) { console.error(e); }
}
async function unReadEmail(id: any) {
    try {
        await updateDoc(doc(db, 'customers', id), { isRead: false });
        const idx = customers.value.findIndex(c => c.id === id);
        if (idx !== -1) customers.value[idx].isRead = false;
    } catch (e) { console.error(e); }
}
function formatDate(date: any): string {
    if (!date) return '';
    const d = date.toDate ? date.toDate() : new Date(date);
    const h = d.getHours().toString().padStart(2, '0');
    const m = d.getMinutes().toString().padStart(2, '0');
    return `${h}:${m} · ${d.getDate()} thg ${d.getMonth() + 1}, ${d.getFullYear()}`;
}

onMounted(async () => {
    const q = query(collection(db, 'customers'), orderBy('createAt', 'desc'));
    const snap = await getDocs(q);
    customers.value = snap.docs.map(d => ({
        id: d.id, ...d.data(),
        createAt: d.data().createAt?.toDate() || new Date(),
    }));
});
</script>

<template>
    <div class="customers-page">
        <!-- Header -->
        <div class="page-header">
            <div>
                <h1 class="page-title">Customers</h1>
                <p class="page-subtitle">Email gửi đến từ khách hàng trên trang web</p>
            </div>
            <div class="header-stats">
                <div class="stat-pill stat-pill--blue">
                    <div class="stat-icon"><i class="fa-regular fa-envelope" /></div>
                    <div>
                        <div class="stat-num">{{ newCustomers.length }}</div>
                        <div class="stat-lbl">Chưa đọc</div>
                    </div>
                </div>
                <div class="stat-pill stat-pill--gray">
                    <div class="stat-icon stat-icon--gray"><i class="fa-solid fa-check" /></div>
                    <div>
                        <div class="stat-num">{{ readCustomers.length }}</div>
                        <div class="stat-lbl">Đã xem</div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Tabs -->
        <div class="tab-bar">
            <button class="tab" :class="{ 'tab--active': activeTab === 'unread' }" @click="activeTab = 'unread'">
                <i class="fa-regular fa-envelope" />
                Email mới
                <span v-if="newCustomers.length" class="tab-count">{{ newCustomers.length }}</span>
            </button>
            <button class="tab" :class="{ 'tab--active': activeTab === 'read' }" @click="activeTab = 'read'">
                <i class="fa-solid fa-envelope-open" />
                Đã xem
                <span v-if="readCustomers.length" class="tab-count tab-count--gray">{{ readCustomers.length }}</span>
            </button>
        </div>

        <!-- Unread list -->
        <div v-if="activeTab === 'unread'" class="card">
            <div class="card-header">
                <div class="card-title-group">
                    <div class="unread-dot-indicator" />
                    <span class="card-title">Email chưa xem</span>
                </div>
                <button class="sort-btn" @click="sortOrder = sortOrder === 'desc' ? 'asc' : 'desc'">
                    <i
                        :class="`fa-solid ${sortOrder === 'desc' ? 'fa-arrow-down-wide-short' : 'fa-arrow-up-wide-short'}`" />
                    {{ sortOrder === 'desc' ? 'Mới nhất' : 'Cũ nhất' }}
                </button>
            </div>
            <div v-if="newCustomers.length === 0" class="empty-state">
                <div class="empty-icon-wrap"><i class="fa-regular fa-envelope-open" /></div>
                <p class="empty-title">Không có email mới</p>
                <p class="empty-sub">Tất cả email đã được xử lý</p>
            </div>
            <div v-for="customer in newCustomers" :key="customer.id" class="email-row email-row--unread">
                <div class="email-dot-wrap">
                    <div class="email-dot" />
                </div>
                <div class="email-address">
                    <div class="email-avatar">{{ customer.email[0].toUpperCase() }}</div>
                    <span class="email-text">{{ customer.email }}</span>
                </div>
                <span class="email-date">{{ formatDate(customer.createAt) }}</span>
                <div class="email-actions">
                    <button class="action-btn" @click="copyToClipboard(customer.email)">
                        <i class="fa-solid fa-copy" /> Copy
                    </button>
                    <button class="action-btn action-btn--send" @click="sendEmail(customer.email)">
                        <i class="fa-solid fa-paper-plane" /> Gửi
                    </button>
                    <button class="action-btn action-btn--check" @click="readEmail(customer.id)">
                        <i class="fa-solid fa-check" /> Xong
                    </button>
                </div>
            </div>
        </div>

        <!-- Read list -->
        <div v-if="activeTab === 'read'" class="card">
            <div class="card-header">
                <span class="card-title">Email đã xem</span>
            </div>
            <div v-if="readCustomers.length === 0" class="empty-state">
                <div class="empty-icon-wrap"><i class="fa-regular fa-folder-open" /></div>
                <p class="empty-title">Chưa có email nào</p>
                <p class="empty-sub">Đánh dấu email đã xem để lưu vào đây</p>
            </div>
            <div v-for="customer in readCustomers" :key="customer.id" class="email-row">
                <div class="email-address email-address--read">
                    <div class="email-avatar email-avatar--muted">{{ customer.email[0].toUpperCase() }}</div>
                    <span class="email-text email-text--read">{{ customer.email }}</span>
                </div>
                <span class="email-date">{{ formatDate(customer.createAt) }}</span>
                <div class="email-actions">
                    <button class="action-btn" @click="copyToClipboard(customer.email)">
                        <i class="fa-solid fa-copy" /> Copy
                    </button>
                    <button class="action-btn" @click="unReadEmail(customer.id)">
                        <i class="fa-solid fa-rotate-left" /> Hoàn tác
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

.customers-page {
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

.header-stats {
    display: flex;
    gap: 12px;
}

.stat-pill {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    border-radius: 12px;
    min-width: 110px;
}

.stat-pill--blue {
    background: linear-gradient(135deg, #eff6ff, #dbeafe);
    border: 1px solid #bfdbfe;
}

.stat-pill--gray {
    background: #f8fafc;
    border: 1px solid #e8ecf4;
}

.stat-icon {
    width: 34px;
    height: 34px;
    border-radius: 9px;
    background: #3b82f6;
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
}

.stat-icon--gray {
    background: #e2e8f0;
    color: #64748b;
}

.stat-num {
    font-size: 18px;
    font-weight: 800;
    color: #0d1117;
    letter-spacing: -0.03em;
    line-height: 1;
}

.stat-lbl {
    font-size: 11px;
    color: #94a3b8;
    margin-top: 2px;
}

/* Tabs */
.tab-bar {
    display: flex;
    gap: 4px;
    margin-bottom: 18px;
    background: white;
    padding: 5px;
    border-radius: 12px;
    width: fit-content;
    border: 1px solid #e8ecf4;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.tab {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 8px 18px;
    border-radius: 8px;
    border: none;
    background: transparent;
    font-size: 13px;
    font-weight: 600;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    color: #64748b;
    cursor: pointer;
    transition: all 0.15s;
    letter-spacing: -0.01em;
}

.tab--active {
    background: #0d1117;
    color: white;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.tab-count {
    font-size: 10px;
    font-weight: 700;
    padding: 2px 7px;
    border-radius: 10px;
    background: #3b82f6;
    color: white;
}

.tab-count--gray {
    background: #e2e8f0;
    color: #64748b;
}

/* Card */
.card {
    background: white;
    border: 1px solid #e8ecf4;
    border-radius: 14px;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04), 0 4px 16px rgba(0, 0, 0, 0.04);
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

.unread-dot-indicator {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #3b82f6;
    box-shadow: 0 0 8px rgba(59, 130, 246, 0.5);
}

.sort-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    background: white;
    font-size: 12px;
    font-weight: 600;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    color: #64748b;
    cursor: pointer;
    transition: all 0.15s;
}

.sort-btn:hover {
    background: #f8fafc;
    color: #0d1117;
    border-color: #cbd5e1;
}

/* Email rows */
.email-row {
    display: flex;
    align-items: center;
    gap: 13px;
    padding: 14px 22px;
    border-bottom: 1px solid #f8fafc;
    transition: background 0.1s;
}

.email-row:last-child {
    border-bottom: none;
}

.email-row:hover {
    background: #fafbff;
}

.email-row--unread {
    border-left: 3px solid #3b82f6;
}

.email-dot-wrap {
    flex-shrink: 0;
}

.email-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #3b82f6;
    box-shadow: 0 0 8px rgba(59, 130, 246, 0.5);
}

.email-address {
    display: flex;
    align-items: center;
    gap: 10px;
    flex: 1;
    min-width: 0;
}

.email-address--read {
    opacity: 0.7;
}

.email-avatar {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    flex-shrink: 0;
    background: linear-gradient(135deg, #3b82f6, #1d4ed8);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 700;
    color: white;
}

.email-avatar--muted {
    background: linear-gradient(135deg, #94a3b8, #64748b);
}

.email-text {
    font-size: 13.5px;
    font-weight: 600;
    color: #0d1117;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.email-text--read {
    font-weight: 400;
    color: #64748b;
}

.email-date {
    font-size: 11px;
    color: #94a3b8;
    white-space: nowrap;
    flex-shrink: 0;
    font-weight: 500;
}

.email-actions {
    display: flex;
    gap: 6px;
    flex-shrink: 0;
}

.action-btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 6px 11px;
    border-radius: 7px;
    border: 1px solid #e2e8f0;
    background: white;
    font-size: 11.5px;
    font-weight: 600;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    color: #64748b;
    cursor: pointer;
    transition: all 0.15s;
}

.action-btn:hover {
    background: #f1f5f9;
    color: #0d1117;
    border-color: #cbd5e1;
}

.action-btn--send {
    border-color: #bfdbfe;
    color: #2563eb;
    background: #eff6ff;
}

.action-btn--send:hover {
    background: #2563eb;
    color: white;
    border-color: #2563eb;
}

.action-btn--check {
    border-color: #a7f3d0;
    color: #059669;
    background: #ecfdf5;
}

.action-btn--check:hover {
    background: #059669;
    color: white;
    border-color: #059669;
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
    margin-bottom: 4px;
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
</style>
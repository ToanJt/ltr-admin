<!-- admin/src/pages/Visitors.vue -->
<script setup lang="ts">
import { onMounted, ref, computed } from 'vue';
import { collection, getDocs, orderBy, query, limit } from 'firebase/firestore';
import { db } from '../firebaseConfig';

interface VisitorRecord {
    id: string; country: string; countryCode: string; city: string;
    region: string; page: string; userAgent: string; visitedAt: Date;
}
interface ProjectViewRecord {
    slug: string; name: string; views: number; lastViewed: Date;
}

const visitors = ref<VisitorRecord[]>([]);
const projectViews = ref<ProjectViewRecord[]>([]);
const loadingPage = ref(true);
const searchQuery = ref('');
const sortField = ref<'visitedAt' | 'country' | 'city'>('visitedAt');
const sortDir = ref<'asc' | 'desc'>('desc');

onMounted(async () => {
    try {
        const [vSnap, pSnap] = await Promise.all([
            getDocs(query(collection(db, 'visitors'), orderBy('visitedAt', 'desc'), limit(500))),
            getDocs(query(collection(db, 'projectViews'), orderBy('views', 'desc'))),
        ]);
        visitors.value = vSnap.docs.map(d => ({ id: d.id, country: d.data().country || 'Unknown', countryCode: d.data().countryCode || '', city: d.data().city || 'Unknown', region: d.data().region || '', page: d.data().page || '/', userAgent: d.data().userAgent || '', visitedAt: d.data().visitedAt?.toDate?.() ?? new Date(d.data().visitedAt), }));
        projectViews.value = pSnap.docs.map(d => ({ slug: d.data().slug || d.id, name: d.data().name || d.id, views: d.data().views || 0, lastViewed: d.data().lastViewed?.toDate?.() ?? new Date(d.data().lastViewed), }));
    } catch (e) { console.error('Failed to load visitors:', e); }
    finally { loadingPage.value = false; }
});

const totalVisits = computed(() => visitors.value.length);

const byCountry = computed(() => {
    const map = new Map<string, { country: string; code: string; count: number }>();
    for (const v of visitors.value) { const e = map.get(v.country); if (e) e.count++; else map.set(v.country, { country: v.country, code: v.countryCode, count: 1 }); }
    return [...map.values()].sort((a, b) => b.count - a.count);
});

const byCity = computed(() => {
    const map = new Map<string, { city: string; country: string; count: number }>();
    for (const v of visitors.value) { const key = `${v.city}__${v.country}`; const e = map.get(key); if (e) e.count++; else map.set(key, { city: v.city, country: v.country, count: 1 }); }
    return [...map.values()].sort((a, b) => b.count - a.count).slice(0, 10);
});

const byPage = computed(() => {
    const map = new Map<string, number>();
    for (const v of visitors.value) map.set(v.page, (map.get(v.page) ?? 0) + 1);
    return [...map.entries()].map(([page, count]) => ({ page, count })).sort((a, b) => b.count - a.count);
});

const last7Days = computed(() => {
    const now = new Date();
    return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(now); d.setDate(d.getDate() - (6 - i));
        const count = visitors.value.filter(v => { const vd = new Date(v.visitedAt); return vd.getDate() === d.getDate() && vd.getMonth() === d.getMonth() && vd.getFullYear() === d.getFullYear(); }).length;
        return { label: `${d.getDate()}/${d.getMonth() + 1}`, count, isToday: i === 6 };
    });
});
const maxDay = computed(() => Math.max(...last7Days.value.map(d => d.count), 1));
const maxProjectViews = computed(() => Math.max(...projectViews.value.map(p => p.views), 1));

const filteredVisitors = computed(() => {
    let list = [...visitors.value];
    const q = searchQuery.value.toLowerCase();
    if (q) list = list.filter(v => v.country.toLowerCase().includes(q) || v.city.toLowerCase().includes(q) || v.region.toLowerCase().includes(q) || v.page.toLowerCase().includes(q));
    list.sort((a, b) => {
        const va: any = sortField.value === 'visitedAt' ? new Date(a.visitedAt).getTime() : (a[sortField.value] ?? '').toLowerCase();
        const vb: any = sortField.value === 'visitedAt' ? new Date(b.visitedAt).getTime() : (b[sortField.value] ?? '').toLowerCase();
        return sortDir.value === 'asc' ? (va < vb ? -1 : 1) : (va > vb ? -1 : 1);
    });
    return list.slice(0, 100);
});

function toggleSort(f: typeof sortField.value) {
    if (sortField.value === f) sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc';
    else { sortField.value = f; sortDir.value = 'desc'; }
}

function formatDate(d: Date): string {
    if (!d) return '';
    const dt = new Date(d);
    return `${dt.getHours().toString().padStart(2, '0')}:${dt.getMinutes().toString().padStart(2, '0')} · ${dt.getDate()} thg ${dt.getMonth() + 1}, ${dt.getFullYear()}`;
}
function flag(code: string): string {
    if (!code || code.length !== 2) return '🌐';
    return String.fromCodePoint(...[...code.toUpperCase()].map(c => 0x1f1e6 - 65 + c.charCodeAt(0)));
}
function pageLabel(p: string): string {
    if (!p || p === '/') return 'Home';
    return p.replace(/^\//, '').replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}
function rankColor(i: number) { return i === 0 ? '#f59e0b' : i === 1 ? '#94a3b8' : i === 2 ? '#f97316' : '#3b82f6'; }
function rankBg(i: number) { return i === 0 ? 'rgba(245,158,11,0.12)' : i === 1 ? 'rgba(148,163,184,0.12)' : i === 2 ? 'rgba(249,115,22,0.12)' : 'rgba(59,130,246,0.08)'; }
function barColor(i: number) { return i === 0 ? '#f59e0b' : i === 1 ? '#94a3b8' : i === 2 ? '#f97316' : '#3b82f6'; }
</script>

<template>
    <div class="visitors-page">
        <div class="page-header">
            <div>
                <h1 class="page-title">Visitor Analytics</h1>
                <p class="page-subtitle">Theo dõi lượt truy cập và hành vi người dùng</p>
            </div>
            <div v-if="!loadingPage" class="total-stat">
                <span class="total-num">{{ totalVisits.toLocaleString() }}</span>
                <span class="total-lbl">Tổng lượt truy cập</span>
            </div>
        </div>

        <div v-if="loadingPage" class="loading-state">
            <div class="spinner" />
            <p>Đang tải dữ liệu...</p>
        </div>

        <template v-else>
            <!-- KPI cards -->
            <div class="kpi-grid">
                <div class="kpi-card kpi-card--blue">
                    <div class="kpi-icon"><i class="fa-solid fa-users" /></div>
                    <div class="kpi-content">
                        <p class="kpi-value">{{ totalVisits.toLocaleString() }}</p>
                        <p class="kpi-label">Tổng lượt truy cập</p>
                    </div>
                    <div class="kpi-bg-icon"><i class="fa-solid fa-users" /></div>
                </div>
                <div class="kpi-card kpi-card--emerald">
                    <div class="kpi-icon"><i class="fa-solid fa-earth-asia" /></div>
                    <div class="kpi-content">
                        <p class="kpi-value">{{ byCountry.length }}</p>
                        <p class="kpi-label">Quốc gia</p>
                    </div>
                    <div class="kpi-bg-icon"><i class="fa-solid fa-earth-asia" /></div>
                </div>
                <div class="kpi-card kpi-card--purple">
                    <div class="kpi-icon"><i class="fa-solid fa-city" /></div>
                    <div class="kpi-content">
                        <p class="kpi-value">{{ byCity.length }}</p>
                        <p class="kpi-label">Thành phố</p>
                    </div>
                    <div class="kpi-bg-icon"><i class="fa-solid fa-city" /></div>
                </div>
                <div class="kpi-card kpi-card--orange">
                    <div class="kpi-icon"><i class="fa-solid fa-bolt" /></div>
                    <div class="kpi-content">
                        <p class="kpi-value">{{ last7Days[6]?.count ?? 0 }}</p>
                        <p class="kpi-label">Hôm nay</p>
                    </div>
                    <div class="kpi-bg-icon"><i class="fa-solid fa-bolt" /></div>
                </div>
            </div>

            <!-- 7-day chart -->
            <div class="card mb">
                <div class="card-header">
                    <div class="card-title-group">
                        <div class="card-title-icon"><i class="fa-solid fa-chart-bar" /></div>
                        <h2 class="card-title">Lượt truy cập 7 ngày gần nhất</h2>
                    </div>
                    <span class="badge">7 ngày</span>
                </div>
                <div class="chart-wrap">
                    <div v-for="day in last7Days" :key="day.label" class="chart-col">
                        <span class="chart-count" :class="{ 'chart-count--today': day.isToday }">{{ day.count }}</span>
                        <div class="chart-bar-track">
                            <div class="chart-bar" :class="{ 'chart-bar--today': day.isToday }"
                                :style="{ height: Math.max((day.count / maxDay) * 100, day.count > 0 ? 4 : 2) + '%' }" />
                        </div>
                        <span class="chart-label" :class="{ 'chart-label--today': day.isToday }">{{ day.label }}</span>
                    </div>
                </div>
            </div>

            <!-- Country + City -->
            <div class="two-col mb">
                <div class="card">
                    <div class="card-header">
                        <h2 class="card-title">Theo quốc gia</h2>
                        <span class="badge">{{ byCountry.length }}</span>
                    </div>
                    <div class="scroll-list">
                        <div v-for="item in byCountry" :key="item.country" class="stat-row">
                            <span class="flag-cell">{{ flag(item.code) }}</span>
                            <div class="stat-info">
                                <div class="stat-name-row">
                                    <span class="stat-name">{{ item.country }}</span>
                                    <span class="stat-count">{{ item.count }}</span>
                                </div>
                                <div class="progress-track">
                                    <div class="progress-fill"
                                        :style="{ width: (item.count / totalVisits) * 100 + '%' }" />
                                </div>
                            </div>
                            <span class="stat-pct">{{ ((item.count / totalVisits) * 100).toFixed(0) }}%</span>
                        </div>
                    </div>
                </div>
                <div class="card">
                    <div class="card-header">
                        <h2 class="card-title">Top 10 thành phố</h2>
                    </div>
                    <div class="scroll-list">
                        <div v-for="(item, idx) in byCity" :key="item.city" class="stat-row">
                            <span class="rank-badge" :style="{ color: rankColor(idx), background: rankBg(idx) }">{{ idx
                                + 1 }}</span>
                            <div class="stat-info">
                                <div class="stat-name-row">
                                    <span class="stat-name">{{ item.city }}</span>
                                    <span class="stat-count">{{ item.count }}</span>
                                </div>
                                <p class="stat-sub">{{ item.country }}</p>
                            </div>
                            <div class="mini-bar-track">
                                <div class="mini-bar"
                                    :style="{ width: (item.count / (byCity[0]?.count || 1)) * 100 + '%', background: barColor(idx) }" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Top Projects -->
            <div class="card mb">
                <div class="card-header">
                    <div class="card-title-group">
                        <div class="card-title-icon card-title-icon--yellow"><i class="fa-solid fa-trophy" /></div>
                        <h2 class="card-title">Dự án được xem nhiều nhất</h2>
                    </div>
                    <span class="badge">{{ projectViews.length }} dự án</span>
                </div>
                <div v-if="projectViews.length === 0" class="empty-state">
                    <div class="empty-icon-wrap"><i class="fa-regular fa-chart-bar" /></div>
                    <p class="empty-title">Chưa có dữ liệu</p>
                    <p class="empty-sub">Sẽ xuất hiện khi có người xem trang dự án</p>
                </div>
                <div v-else class="project-list">
                    <div v-for="(project, idx) in projectViews" :key="project.slug" class="project-row">
                        <div class="project-rank" :style="{ color: rankColor(idx), background: rankBg(idx) }">{{ idx + 1
                        }}</div>
                        <div class="project-info">
                            <div class="project-name-row">
                                <span class="project-name">{{ project.name }}</span>
                                <div class="project-actions">
                                    <span class="project-views"><i class="fa-regular fa-eye" /> {{
                                        project.views.toLocaleString() }}</span>
                                    <a :href="`/project-details/${project.slug}`" target="_blank"
                                        class="project-link-btn">
                                        <i class="fa-solid fa-arrow-up-right-from-square" /> Xem
                                    </a>
                                </div>
                            </div>
                            <div class="project-bar-row">
                                <div class="project-bar-track">
                                    <div class="project-bar"
                                        :style="{ width: (project.views / maxProjectViews) * 100 + '%', background: barColor(idx) }" />
                                </div>
                                <span class="project-date">{{ formatDate(project.lastViewed) }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Pages -->
            <div class="card mb">
                <div class="card-header">
                    <h2 class="card-title">Trang được xem nhiều nhất</h2>
                </div>
                <div class="page-chips">
                    <div v-for="item in byPage" :key="item.page" class="page-chip">
                        <span class="page-chip-name">{{ pageLabel(item.page) }}</span>
                        <span class="page-chip-count">{{ item.count }}</span>
                    </div>
                </div>
            </div>

            <!-- Table -->
            <div class="card">
                <div class="card-header">
                    <h2 class="card-title">Lịch sử truy cập</h2>
                    <div class="search-box">
                        <i class="fa-solid fa-magnifying-glass search-icon" />
                        <input v-model="searchQuery" type="text" placeholder="Tìm quốc gia, thành phố..."
                            class="search-input" />
                    </div>
                </div>
                <div class="table-wrap">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th style="width:36px">#</th>
                                <th class="th-sort" @click="toggleSort('country')">Quốc gia <i
                                        :class="`fa-solid ml-1 ${sortField === 'country' ? (sortDir === 'asc' ? 'fa-arrow-up' : 'fa-arrow-down') : 'fa-arrows-up-down opacity-30'}`" />
                                </th>
                                <th class="th-sort" @click="toggleSort('city')">Thành phố <i
                                        :class="`fa-solid ml-1 ${sortField === 'city' ? (sortDir === 'asc' ? 'fa-arrow-up' : 'fa-arrow-down') : 'fa-arrows-up-down opacity-30'}`" />
                                </th>
                                <th>Trang</th>
                                <th class="th-sort" @click="toggleSort('visitedAt')">Thời gian <i
                                        :class="`fa-solid ml-1 ${sortField === 'visitedAt' ? (sortDir === 'asc' ? 'fa-arrow-up' : 'fa-arrow-down') : 'fa-arrows-up-down opacity-30'}`" />
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="(v, i) in filteredVisitors" :key="v.id" class="table-row">
                                <td class="td-index">{{ i + 1 }}</td>
                                <td>
                                    <div class="country-cell"><span class="flag-sm">{{ flag(v.countryCode)
                                    }}</span><span class="country-name">{{ v.country }}</span></div>
                                </td>
                                <td class="city-cell">{{ v.city }}<span v-if="v.region && v.region !== v.city"
                                        class="region-tag">{{ v.region }}</span></td>
                                <td><span class="page-tag">{{ pageLabel(v.page) }}</span></td>
                                <td class="date-cell">{{ formatDate(v.visitedAt) }}</td>
                            </tr>
                            <tr v-if="filteredVisitors.length === 0">
                                <td colspan="5" class="empty-row">Không tìm thấy kết quả</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <p v-if="filteredVisitors.length === 100" class="table-limit">Hiển thị 100 kết quả. Dùng tìm kiếm để lọc
                    thêm.</p>
            </div>
        </template>
    </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');

.visitors-page {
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

.total-stat {
    text-align: right;
}

.total-num {
    display: block;
    font-size: 32px;
    font-weight: 800;
    color: #0d1117;
    line-height: 1;
    letter-spacing: -0.04em;
    font-family: 'JetBrains Mono', monospace;
}

.total-lbl {
    font-size: 11px;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    margin-top: 2px;
    display: block;
}

.loading-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 300px;
    gap: 14px;
    color: #94a3b8;
    font-weight: 500;
    font-size: 13px;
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

/* KPI Grid */
.kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 22px;
}

.kpi-card {
    border-radius: 14px;
    padding: 20px;
    display: flex;
    align-items: center;
    gap: 14px;
    position: relative;
    overflow: hidden;
    transition: transform 0.15s, box-shadow 0.15s;
}

.kpi-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.kpi-card--blue {
    background: linear-gradient(135deg, #eff6ff, #dbeafe);
    border: 1px solid #bfdbfe;
}

.kpi-card--emerald {
    background: linear-gradient(135deg, #ecfdf5, #d1fae5);
    border: 1px solid #a7f3d0;
}

.kpi-card--purple {
    background: linear-gradient(135deg, #f5f3ff, #ede9fe);
    border: 1px solid #ddd6fe;
}

.kpi-card--orange {
    background: linear-gradient(135deg, #fff7ed, #ffedd5);
    border: 1px solid #fed7aa;
}

.kpi-icon {
    width: 44px;
    height: 44px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 17px;
    flex-shrink: 0;
}

.kpi-card--blue .kpi-icon {
    background: #3b82f6;
    color: white;
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.kpi-card--emerald .kpi-icon {
    background: #10b981;
    color: white;
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

.kpi-card--purple .kpi-icon {
    background: #8b5cf6;
    color: white;
    box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
}

.kpi-card--orange .kpi-icon {
    background: #f97316;
    color: white;
    box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
}

.kpi-value {
    font-size: 26px;
    font-weight: 800;
    color: #0d1117;
    line-height: 1.1;
    letter-spacing: -0.03em;
    font-family: 'JetBrains Mono', monospace;
}

.kpi-label {
    font-size: 12px;
    color: #64748b;
    margin-top: 3px;
    font-weight: 500;
}

.kpi-bg-icon {
    position: absolute;
    right: -8px;
    bottom: -8px;
    font-size: 56px;
    opacity: 0.05;
    color: #0d1117;
}

/* Card */
.card {
    background: white;
    border: 1px solid #e8ecf4;
    border-radius: 14px;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04), 0 4px 16px rgba(0, 0, 0, 0.04);
}

.mb {
    margin-bottom: 22px;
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

.badge {
    font-size: 11px;
    font-weight: 700;
    padding: 3px 9px;
    border-radius: 20px;
    background: #f1f5f9;
    color: #64748b;
}

/* Chart */
.chart-wrap {
    display: flex;
    align-items: flex-end;
    gap: 8px;
    padding: 20px 24px 18px;
    height: 150px;
}

.chart-col {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
    height: 100%;
}

.chart-count {
    font-size: 11px;
    font-weight: 700;
    color: #94a3b8;
    font-family: 'JetBrains Mono', monospace;
}

.chart-count--today {
    color: #f97316;
}

.chart-bar-track {
    flex: 1;
    width: 100%;
    display: flex;
    align-items: flex-end;
}

.chart-bar {
    width: 100%;
    background: #e8ecf4;
    border-radius: 5px 5px 0 0;
    transition: height 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    min-height: 2px;
}

.chart-bar--today {
    background: linear-gradient(to top, #f97316, #fb923c);
}

.chart-label {
    font-size: 10px;
    color: #94a3b8;
    white-space: nowrap;
    font-weight: 500;
}

.chart-label--today {
    color: #f97316;
    font-weight: 700;
}

.two-col {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 22px;
}

.scroll-list {
    padding: 6px 0;
    max-height: 290px;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: #e2e8f0 transparent;
}

.scroll-list::-webkit-scrollbar {
    width: 4px;
}

.scroll-list::-webkit-scrollbar-thumb {
    background: #e2e8f0;
    border-radius: 2px;
}

.stat-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 22px;
    transition: background 0.1s;
}

.stat-row:hover {
    background: #fafbff;
}

.flag-cell {
    font-size: 18px;
    flex-shrink: 0;
    width: 26px;
    text-align: center;
}

.rank-badge {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 700;
    flex-shrink: 0;
}

.stat-info {
    flex: 1;
    min-width: 0;
}

.stat-name-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 4px;
}

.stat-name {
    font-size: 13px;
    font-weight: 600;
    color: #0d1117;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 130px;
}

.stat-count {
    font-size: 12px;
    font-weight: 700;
    color: #475569;
    flex-shrink: 0;
    font-family: 'JetBrains Mono', monospace;
}

.stat-sub {
    font-size: 11px;
    color: #94a3b8;
}

.stat-pct {
    font-size: 11px;
    color: #94a3b8;
    flex-shrink: 0;
    width: 32px;
    text-align: right;
    font-family: 'JetBrains Mono', monospace;
}

.progress-track {
    height: 4px;
    background: #f1f5f9;
    border-radius: 2px;
    overflow: hidden;
}

.progress-fill {
    height: 100%;
    border-radius: 2px;
    background: linear-gradient(to right, #3b82f6, #60a5fa);
    transition: width 0.6s;
}

.mini-bar-track {
    width: 60px;
    height: 4px;
    background: #f1f5f9;
    border-radius: 2px;
    overflow: hidden;
    flex-shrink: 0;
}

.mini-bar {
    height: 100%;
    border-radius: 2px;
    transition: width 0.5s;
}

/* Projects */
.project-list {
    padding: 4px 0 8px;
}

.project-row {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    padding: 13px 22px;
    border-bottom: 1px solid #f8fafc;
    transition: background 0.1s;
}

.project-row:last-child {
    border-bottom: none;
}

.project-row:hover {
    background: #fafbff;
}

.project-rank {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 700;
    margin-top: 2px;
}

.project-info {
    flex: 1;
    min-width: 0;
}

.project-name-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 8px;
}

.project-name {
    font-size: 14px;
    font-weight: 700;
    color: #0d1117;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    letter-spacing: -0.02em;
}

.project-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
}

.project-views {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 13px;
    font-weight: 700;
    color: #475569;
    font-family: 'JetBrains Mono', monospace;
}

.project-views i {
    color: #94a3b8;
    font-size: 12px;
}

.project-link-btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 10px;
    border-radius: 7px;
    background: #f1f5f9;
    border: 1px solid #e2e8f0;
    color: #475569;
    font-size: 12px;
    font-weight: 600;
    text-decoration: none;
    transition: all 0.15s;
    white-space: nowrap;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
}

.project-link-btn:hover {
    background: #0d1117;
    border-color: #0d1117;
    color: white;
    transform: translateY(-1px);
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.12);
}

.project-bar-row {
    display: flex;
    align-items: center;
    gap: 12px;
}

.project-bar-track {
    flex: 1;
    height: 5px;
    background: #f1f5f9;
    border-radius: 3px;
    overflow: hidden;
}

.project-bar {
    height: 100%;
    border-radius: 3px;
    transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.project-date {
    font-size: 11px;
    color: #94a3b8;
    white-space: nowrap;
    flex-shrink: 0;
}

/* Page chips */
.page-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding: 18px 22px;
}

.page-chip {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 6px 12px;
    background: #f8fafc;
    border: 1px solid #e8ecf4;
    border-radius: 8px;
    transition: all 0.15s;
}

.page-chip:hover {
    border-color: #cbd5e1;
    background: white;
}

.page-chip-name {
    font-size: 12px;
    font-weight: 600;
    color: #475569;
}

.page-chip-count {
    font-size: 11px;
    font-weight: 700;
    background: linear-gradient(135deg, #3b82f6, #1d4ed8);
    color: white;
    border-radius: 10px;
    padding: 2px 8px;
    font-family: 'JetBrains Mono', monospace;
}

/* Search */
.search-box {
    position: relative;
}

.search-icon {
    position: absolute;
    left: 10px;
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

/* Table */
.table-wrap {
    overflow-x: auto;
}

.data-table {
    width: 100%;
    border-collapse: collapse;
}

.data-table thead tr {
    border-bottom: 1px solid #f1f5f9;
    background: #fafbff;
}

.data-table th {
    padding: 10px 22px;
    text-align: left;
    font-size: 11px;
    font-weight: 700;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    white-space: nowrap;
}

.th-sort {
    cursor: pointer;
    user-select: none;
    transition: color 0.15s;
}

.th-sort:hover {
    color: #475569;
}

.table-row {
    border-bottom: 1px solid #f8fafc;
    transition: background 0.1s;
}

.table-row:last-child {
    border-bottom: none;
}

.table-row:hover {
    background: #fafbff;
}

.data-table td {
    padding: 11px 22px;
    font-size: 13px;
    color: #475569;
}

.td-index {
    color: #cbd5e1;
    font-size: 12px;
    font-family: 'JetBrains Mono', monospace;
}

.country-cell {
    display: flex;
    align-items: center;
    gap: 8px;
}

.flag-sm {
    font-size: 16px;
}

.country-name {
    font-weight: 600;
    color: #0d1117;
}

.city-cell {
    color: #475569;
}

.region-tag {
    font-size: 11px;
    color: #94a3b8;
    margin-left: 5px;
}

.page-tag {
    font-size: 11px;
    padding: 3px 9px;
    background: #f1f5f9;
    border-radius: 6px;
    color: #475569;
    font-weight: 500;
}

.date-cell {
    color: #94a3b8;
    font-size: 12px;
    white-space: nowrap;
    font-family: 'JetBrains Mono', monospace;
}

.empty-row {
    text-align: center;
    padding: 40px !important;
    color: #94a3b8;
    font-size: 13px;
}

.table-limit {
    font-size: 11px;
    color: #94a3b8;
    text-align: center;
    padding: 12px;
}

.empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 48px 20px;
    gap: 10px;
}

.empty-icon-wrap {
    width: 56px;
    height: 56px;
    border-radius: 14px;
    background: #f8fafc;
    border: 1px solid #e8ecf4;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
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
</style>
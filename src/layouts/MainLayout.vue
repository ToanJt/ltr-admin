<!-- admin/src/layouts/MainLayout.vue -->
<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
import Navbar from '../components/Navbar.vue';

const collapsed = ref(false);
const route = useRoute();

const routeMeta = computed(() => {
    const path = route.path;
    if (path === '/') return { title: 'Dashboard', icon: 'fa-house', desc: 'Manage homepage backgrounds' };
    if (path.startsWith('/projects')) return { title: 'Projects', icon: 'fa-layer-group', desc: 'All studio projects' };
    if (path.startsWith('/visitors')) return { title: 'Visitor Analytics', icon: 'fa-earth-asia', desc: 'Traffic & behavior insights' };
    if (path.startsWith('/customer')) return { title: 'Customers', icon: 'fa-inbox', desc: 'Incoming contact emails' };
    if (path.startsWith('/feedback')) return { title: 'Feedback', icon: 'fa-comment-dots', desc: 'Client testimonials' };
    if (path.startsWith('/about-us')) return { title: 'About Us', icon: 'fa-users', desc: 'Team member management' };
    if (path.startsWith('/contact')) return { title: 'Contact', icon: 'fa-headset', desc: 'Contact info & social links' };
    if (path.startsWith('/new-project')) return { title: 'New Project', icon: 'fa-plus', desc: 'Add a new project' };
    return { title: 'Admin', icon: 'fa-grid-2', desc: '' };
});
</script>

<template>
    <div class="admin-shell">
        <!-- Sidebar -->
        <div class="admin-sidebar" :class="{ 'admin-sidebar--collapsed': collapsed }">
            <Navbar />
        </div>

        <!-- Main -->
        <div class="admin-main">
            <!-- Top bar -->
            <header class="admin-topbar">
                <button class="topbar-toggle" @click="collapsed = !collapsed">
                    <i class="fa-solid fa-bars" />
                </button>

                <div class="topbar-breadcrumb">
                    <div class="topbar-icon">
                        <i :class="`fa-solid ${routeMeta.icon}`" />
                    </div>
                    <div>
                        <span class="topbar-title">{{ routeMeta.title }}</span>
                        <span v-if="routeMeta.desc" class="topbar-desc">{{ routeMeta.desc }}</span>
                    </div>
                </div>

                <div class="topbar-right">
                    <div class="topbar-time">
                        {{ new Date().toLocaleDateString('vi-VN', { weekday: 'short', day: 'numeric', month: 'short' })
                        }}
                    </div>
                    <div class="topbar-divider" />
                    <a href="/" target="_blank" class="topbar-preview">
                        <i class="fa-solid fa-arrow-up-right-from-square" />
                        <span>View Site</span>
                    </a>
                </div>
            </header>

            <!-- Content -->
            <main class="admin-content">
                <router-view />
            </main>
        </div>
    </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

* {
    box-sizing: border-box;
}

.admin-shell {
    display: flex;
    height: 100vh;
    overflow: hidden;
    background: #f0f2f8;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
}

/* Sidebar */
.admin-sidebar {
    width: 232px;
    flex-shrink: 0;
    transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    overflow: hidden;
}

.admin-sidebar--collapsed {
    width: 0;
}

/* Main */
.admin-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    overflow: hidden;
}

/* Top bar */
.admin-topbar {
    height: 60px;
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid rgba(226, 232, 240, 0.8);
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 0 28px;
    flex-shrink: 0;
    position: sticky;
    top: 0;
    z-index: 20;
}

.topbar-toggle {
    width: 34px;
    height: 34px;
    border: 1px solid #e8ecf4;
    background: white;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    color: #64748b;
    font-size: 13px;
    transition: all 0.15s;
    flex-shrink: 0;
}

.topbar-toggle:hover {
    background: #f8fafc;
    color: #0f172a;
    border-color: #cbd5e1;
}

.topbar-breadcrumb {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 10px;
}

.topbar-icon {
    width: 32px;
    height: 32px;
    background: linear-gradient(135deg, #f97316, #ea580c);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    color: white;
    flex-shrink: 0;
    box-shadow: 0 2px 8px rgba(249, 115, 22, 0.3);
}

.topbar-title {
    font-size: 14px;
    font-weight: 700;
    color: #0d1117;
    display: block;
    line-height: 1.2;
    letter-spacing: -0.01em;
}

.topbar-desc {
    font-size: 11px;
    color: #94a3b8;
    display: block;
    line-height: 1;
    margin-top: 1px;
}

.topbar-right {
    display: flex;
    align-items: center;
    gap: 12px;
}

.topbar-time {
    font-size: 12px;
    color: #94a3b8;
    font-weight: 500;
}

.topbar-divider {
    width: 1px;
    height: 20px;
    background: #e2e8f0;
}

.topbar-preview {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 7px 14px;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
    background: white;
    color: #475569;
    font-size: 12px;
    font-weight: 600;
    text-decoration: none;
    transition: all 0.15s;
    letter-spacing: -0.01em;
}

.topbar-preview:hover {
    background: #0d1117;
    color: white;
    border-color: #0d1117;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* Content */
.admin-content {
    flex: 1;
    overflow-y: auto;
    padding: 28px 32px;
    scrollbar-width: thin;
    scrollbar-color: #dde1ed transparent;
}

.admin-content::-webkit-scrollbar {
    width: 6px;
}

.admin-content::-webkit-scrollbar-thumb {
    background: #dde1ed;
    border-radius: 3px;
}
</style>
<!-- admin/src/components/Navbar.vue -->
<script setup lang="ts">
import { useRoute } from 'vue-router';
const route = useRoute();

const navItems = [
    { path: '/', icon: 'fa-house', label: 'Dashboard' },
    { path: '/projects', icon: 'fa-layer-group', label: 'Projects' },
    { path: '/visitors', icon: 'fa-earth-asia', label: 'Visitors' },
    { path: '/customer', icon: 'fa-inbox', label: 'Customers' },
    { path: '/feedback', icon: 'fa-comment-dots', label: 'Feedback' },
    { path: '/about-us', icon: 'fa-users', label: 'About Us' },
    { path: '/contact', icon: 'fa-headset', label: 'Contact' },
];

function isActive(path: string) {
    if (path === '/') return route.path === '/';
    return route.path.startsWith(path);
}
</script>

<template>
    <aside class="sidebar">
        <!-- Logo -->
        <div class="sidebar-logo">
            <div class="logo-mark">
                <span>T</span>
                <div class="logo-pulse" />
            </div>
            <div class="logo-text">
                <span class="logo-name">T1A Studio</span>
                <span class="logo-role">Admin Panel</span>
            </div>
        </div>

        <div class="sidebar-divider" />

        <!-- Nav -->
        <nav class="sidebar-nav">
            <p class="nav-section-label">Navigation</p>
            <router-link v-for="item in navItems" :key="item.path" :to="item.path" class="nav-item"
                :class="{ 'nav-item--active': isActive(item.path) }">
                <span class="nav-icon">
                    <i :class="`fa-solid ${item.icon}`" />
                </span>
                <span class="nav-label">{{ item.label }}</span>
                <span v-if="isActive(item.path)" class="nav-active-dot" />
            </router-link>
        </nav>

        <!-- Footer -->
        <div class="sidebar-footer">
            <div class="sidebar-divider" />
            <div class="user-card">
                <div class="user-avatar">
                    <span>TL</span>
                    <div class="user-status" />
                </div>
                <div class="user-info">
                    <p class="user-name">Trung Lê</p>
                    <p class="user-role">Administrator</p>
                </div>
                <button class="user-menu-btn" title="Settings">
                    <i class="fa-solid fa-ellipsis-vertical" />
                </button>
            </div>
        </div>
    </aside>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

.sidebar {
    width: 100%;
    height: 100vh;
    background: #07090f;
    display: flex;
    flex-direction: column;
    border-right: 1px solid rgba(255, 255, 255, 0.04);
    overflow: hidden;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    position: relative;
}

/* Subtle background texture */
.sidebar::before {
    content: '';
    position: absolute;
    inset: 0;
    background:
        radial-gradient(ellipse 120% 60% at 50% -20%, rgba(249, 115, 22, 0.08) 0%, transparent 60%),
        radial-gradient(ellipse 80% 40% at 110% 100%, rgba(59, 130, 246, 0.05) 0%, transparent 50%);
    pointer-events: none;
}

/* Logo */
.sidebar-logo {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 24px 20px 20px;
    position: relative;
    z-index: 1;
}

.logo-mark {
    width: 38px;
    height: 38px;
    background: linear-gradient(145deg, #f97316, #ea580c);
    border-radius: 11px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 17px;
    font-weight: 800;
    color: white;
    box-shadow: 0 4px 16px rgba(249, 115, 22, 0.4), 0 0 0 1px rgba(249, 115, 22, 0.2);
    flex-shrink: 0;
    position: relative;
}

.logo-pulse {
    position: absolute;
    inset: -3px;
    border-radius: 13px;
    border: 1px solid rgba(249, 115, 22, 0.3);
    animation: logoPulse 3s ease-in-out infinite;
}

@keyframes logoPulse {

    0%,
    100% {
        opacity: 0.4;
        transform: scale(1);
    }

    50% {
        opacity: 0.8;
        transform: scale(1.05);
    }
}

.logo-name {
    font-size: 14px;
    font-weight: 700;
    color: #f1f5f9;
    letter-spacing: -0.01em;
    display: block;
    line-height: 1.2;
}

.logo-role {
    font-size: 10px;
    color: #3d4a5e;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    display: block;
    margin-top: 1px;
}

/* Divider */
.sidebar-divider {
    height: 1px;
    background: linear-gradient(to right, transparent, rgba(255, 255, 255, 0.05), transparent);
    margin: 0 16px;
}

/* Nav */
.sidebar-nav {
    flex: 1;
    padding: 16px 10px;
    overflow-y: auto;
    scrollbar-width: none;
    position: relative;
    z-index: 1;
}

.sidebar-nav::-webkit-scrollbar {
    display: none;
}

.nav-section-label {
    font-size: 9.5px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: #233047;
    padding: 0 10px;
    margin-bottom: 8px;
}

.nav-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 10px;
    border-radius: 10px;
    margin-bottom: 2px;
    text-decoration: none;
    color: #4a5568;
    font-size: 13.5px;
    font-weight: 500;
    transition: all 0.2s ease;
    position: relative;
    letter-spacing: -0.01em;
}

.nav-item:hover {
    background: rgba(255, 255, 255, 0.04);
    color: #94a3b8;
}

.nav-item--active {
    background: linear-gradient(135deg, rgba(249, 115, 22, 0.15), rgba(249, 115, 22, 0.08));
    color: #fdba74;
    border: 1px solid rgba(249, 115, 22, 0.12);
}

.nav-item--active:hover {
    background: linear-gradient(135deg, rgba(249, 115, 22, 0.18), rgba(249, 115, 22, 0.1));
}

.nav-icon {
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12.5px;
    flex-shrink: 0;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.03);
    transition: all 0.2s;
}

.nav-item--active .nav-icon {
    background: rgba(249, 115, 22, 0.15);
    color: #f97316;
}

.nav-label {
    flex: 1;
}

.nav-active-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #f97316;
    box-shadow: 0 0 8px rgba(249, 115, 22, 0.8);
    flex-shrink: 0;
}

/* Footer */
.sidebar-footer {
    padding: 0 10px 20px;
    position: relative;
    z-index: 1;
}

.user-card {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 8px;
    border-radius: 10px;
    cursor: default;
    transition: background 0.15s;
    margin-top: 14px;
}

.user-card:hover {
    background: rgba(255, 255, 255, 0.04);
}

.user-avatar {
    width: 34px;
    height: 34px;
    border-radius: 9px;
    background: linear-gradient(135deg, #1d4ed8, #3b82f6);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 700;
    color: white;
    flex-shrink: 0;
    position: relative;
    box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
}

.user-status {
    position: absolute;
    bottom: -1px;
    right: -1px;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: #22c55e;
    border: 2px solid #07090f;
    box-shadow: 0 0 6px rgba(34, 197, 94, 0.6);
}

.user-info {
    flex: 1;
    min-width: 0;
}

.user-name {
    font-size: 13px;
    font-weight: 600;
    color: #e2e8f0;
    line-height: 1.2;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.user-role {
    font-size: 11px;
    color: #3d4a5e;
    margin-top: 1px;
}

.user-menu-btn {
    width: 28px;
    height: 28px;
    border: none;
    background: transparent;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
    color: #3d4a5e;
    font-size: 12px;
    transition: all 0.15s;
    flex-shrink: 0;
}

.user-menu-btn:hover {
    background: rgba(255, 255, 255, 0.06);
    color: #94a3b8;
}
</style>
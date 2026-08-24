<!-- admin/src/components/Loading.vue -->
<template>
    <div class="loading-wrap">
        <div class="ring">
            <div class="ring-inner" />
        </div>
        <p class="loading-text">Loading...</p>
    </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500&display=swap');

.loading-wrap {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    padding: 20px;
}

.ring {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    padding: 3px;
    background: conic-gradient(from 0deg, rgba(249, 115, 22, 0) 0%, #f97316 80%, #ea580c 100%);
    animation: spin 0.9s linear infinite;
}

.ring-inner {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: white;
}

.loading-text {
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    font-size: 13px;
    font-weight: 500;
    color: #94a3b8;
    letter-spacing: 0.02em;
}

@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}
</style>
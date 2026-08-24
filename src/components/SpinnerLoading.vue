<!-- admin/src/components/SpinnerLoading.vue -->
<template>
    <div class="spinner-wrap">
        <div class="spinner-track">
            <div class="spinner-fill" />
        </div>
        <div class="spinner-center">
            <i class="fa-solid fa-bolt" />
        </div>
    </div>
</template>

<style scoped>
.spinner-wrap {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 80px;
    height: 80px;
    position: relative;
}

.spinner-track {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    padding: 3px;
    background: conic-gradient(from 0deg, rgba(249, 115, 22, 0) 0%, #f97316 70%, #fb923c 100%);
    animation: spin 0.8s linear infinite;
}

.spinner-fill {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: white;
}

.spinner-center {
    position: relative;
    z-index: 1;
    font-size: 20px;
    color: #f97316;
}

@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}
</style>
<template>
  <Teleport to="body">
    <div v-if="visible" class="modal-overlay" @click.self="closeOnOverlay && $emit('close')">
      <div class="modal-dialog" :class="type">
        <div class="modal-title" v-if="title">{{ title }}</div>
        <div class="modal-body">
          <template v-if="message">{{ message }}</template>
          <slot></slot>
        </div>
        <div class="modal-actions">
          <button
            v-if="showCancel"
            class="modal-btn btn-cancel"
            @click="$emit('cancel')"
          >{{ cancelText }}</button>
          <button
            v-if="showConfirm"
            class="modal-btn btn-confirm"
            @click="$emit('confirm')"
          >{{ confirmText }}</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
defineProps({
  visible: { type: Boolean, default: false },
  title: { type: String, default: '提示' },
  message: { type: String, default: '' },
  type: { type: String, default: 'info' }, // 'info' | 'warning' | 'success' | 'result'
  showCancel: { type: Boolean, default: true },
  showConfirm: { type: Boolean, default: true },
  confirmText: { type: String, default: '确定' },
  cancelText: { type: String, default: '取消' },
  closeOnOverlay: { type: Boolean, default: true }
})

defineEmits(['close', 'confirm', 'cancel'])
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.2s ease;
}

.modal-dialog {
  background: #FFF;
  border-radius: 12px;
  padding: 24px;
  min-width: 280px;
  max-width: 90vw;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  animation: scaleIn 0.2s ease;
}

.modal-title {
  font-size: 22px;
  font-weight: bold;
  color: #2C3E50;
  margin-bottom: 12px;
  text-align: center;
}

.modal-body {
  font-size: 18px;
  color: #2C3E50;
  text-align: center;
  margin-bottom: 20px;
  line-height: 1.6;
}

.modal-dialog.result .modal-title {
  font-size: 28px;
}

.modal-dialog.result .modal-body {
  font-size: 20px;
  font-weight: bold;
}

.modal-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
}

.modal-btn {
  min-width: 100px;
  height: 48px;
  padding: 0 24px;
  border: none;
  border-radius: 8px;
  font-size: 18px;
  font-weight: bold;
  cursor: pointer;
  font-family: inherit;
  transition: background-color 0.15s;
  -webkit-tap-highlight-color: transparent;
}

.btn-confirm {
  background-color: #C0392B;
  color: #FFF;
}

.btn-confirm:active {
  background-color: #A93226;
}

.btn-cancel {
  background-color: #7F8C8D;
  color: #FFF;
}

.btn-cancel:active {
  background-color: #6C7A7A;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes scaleIn {
  from { transform: scale(0.9); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
</style>

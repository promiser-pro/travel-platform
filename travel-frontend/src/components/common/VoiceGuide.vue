<template>
  <div class="voice-guide">
    <button @click="toggleVoice" :disabled="!supported" class="voice-btn" :class="{ playing: isPlaying }">
      <i class="fas" :class="isPlaying ? 'fa-stop' : 'fa-microphone-alt'"></i> {{ isPlaying ? '停止导览' : '语音导览' }}
      <div v-if="isPlaying" class="wave-animation">
        <span class="wave-bar"></span>
        <span class="wave-bar"></span>
        <span class="wave-bar"></span>
      </div>
    </button>
    <div v-if="showFallback" class="fallback-text">
      <p>{{ guideText }}</p>
      <button @click="copyText" class="copy-btn">复制文本</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, defineProps } from 'vue';

const props = defineProps({
  guideScript: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  }
});

const supported = ref('speechSynthesis' in window);
const showFallback = ref(false);
const isPlaying = ref(false);
const utterance = ref(null);

const guideText = computed(() => props.guideScript || props.description.slice(0, 200));

const toggleVoice = () => {
  if (!supported.value) {
    showFallback.value = true;
    return;
  }
  
  if (isPlaying.value) {
    stopVoice();
  } else {
    startVoice();
  }
};

const startVoice = () => {
  // 停止当前可能正在播放的语音
  window.speechSynthesis.cancel();
  
  utterance.value = new SpeechSynthesisUtterance(guideText.value);
  utterance.value.lang = 'zh-CN';
  utterance.value.rate = 0.9;
  utterance.value.onerror = () => {
    showFallback.value = true;
    isPlaying.value = false;
  };
  utterance.value.onend = () => {
    isPlaying.value = false;
  };
  
  window.speechSynthesis.speak(utterance.value);
  isPlaying.value = true;
};

const stopVoice = () => {
  if (utterance.value) {
    window.speechSynthesis.cancel();
    isPlaying.value = false;
  }
};

const copyText = () => {
  navigator.clipboard.writeText(guideText.value)
    .then(() => {
      alert('导游词已复制到剪贴板');
    })
    .catch(err => {
      console.error('复制失败:', err);
      alert('复制失败，请手动复制');
    });
};
</script>

<style scoped>
.voice-guide {
  margin: 20px 0;
}

.voice-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%);
  color: #333;
  border: none;
  border-radius: 50px;
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(255, 150, 100, 0.3);
}

.voice-btn:hover:not(:disabled) {
  transform: scale(1.05);
  box-shadow: 0 6px 16px rgba(255, 150, 100, 0.4);
}

.voice-btn:disabled {
  background: rgba(255, 200, 150, 0.3);
  color: rgba(255, 255, 255, 0.5);
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.wave-animation {
  display: flex;
  gap: 4px;
  align-items: center;
}

.wave-bar {
  display: block;
  width: 4px;
  height: 12px;
  background: #333;
  border-radius: 2px;
  animation: wave 1.5s infinite ease-in-out;
}

.wave-bar:nth-child(2) {
  animation-delay: 0.2s;
}

.wave-bar:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes wave {
  0%, 100% {
    height: 12px;
  }
  50% {
    height: 20px;
  }
}

.fallback-text {
  margin-top: 15px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 12px;
}

.fallback-text p {
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.5;
  margin-bottom: 15px;
}

.copy-btn {
  background: rgba(255, 200, 150, 0.2);
  color: #fff;
  border: 1px solid rgba(255, 200, 150, 0.5);
  border-radius: 8px;
  padding: 8px 16px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.copy-btn:hover {
  background: rgba(255, 200, 150, 0.3);
  transform: translateY(-1px);
}
</style>
<template>
  <svg 
    :viewBox="viewBox" 
    fill="none" 
    :stroke="color" 
    :stroke-width="strokeWidth"
    class="line-art-svg"
    xmlns="http://www.w3.org/2000/svg"
  >
    <!-- 酒店通用：建筑+床 -->
    <g v-if="variant === 'default'">
      <!-- 建筑主体 -->
      <rect x="40" y="40" width="120" height="100"/>
      <!-- 屋顶 -->
      <path d="M30 40 L100 15 L170 40" stroke-linejoin="round"/>
      <!-- 楼层线 -->
      <line x1="40" y1="70" x2="160" y2="70"/>
      <line x1="40" y1="100" x2="160" y2="100"/>
      <!-- 窗户阵列 -->
      <rect x="50" y="50" width="15" height="12"/>
      <rect x="75" y="50" width="15" height="12"/>
      <rect x="110" y="50" width="15" height="12"/>
      <rect x="135" y="50" width="15" height="12"/>
      
      <rect x="50" y="80" width="15" height="12"/>
      <rect x="75" y="80" width="15" height="12"/>
      <rect x="110" y="80" width="15" height="12"/>
      <rect x="135" y="80" width="15" height="12"/>
      
      <!-- 大门 -->
      <rect x="85" y="110" width="30" height="30"/>
      <line x1="100" y1="110" x2="100" y2="140"/>
      <!-- 门把手 -->
      <circle cx="95" cy="125" r="1.5"/>
      <circle cx="105" cy="125" r="1.5"/>
      
      <!-- 装饰性植物 -->
      <path d="M20 140 Q25 120 20 110" stroke-linecap="round"/>
      <path d="M20 120 Q30 115 35 120" stroke-linecap="round"/>
      <path d="M180 140 Q175 120 180 110" stroke-linecap="round"/>
      <path d="M180 120 Q170 115 165 120" stroke-linecap="round"/>
    </g>
    
    <!-- 度假村 -->
    <g v-else-if="variant === 'resort'">
      <!-- 主楼 -->
      <rect x="60" y="60" width="80" height="80"/>
      <!-- 屋顶 -->
      <path d="M50 60 L100 30 L150 60" stroke-linejoin="round"/>
      <!-- 茅草纹理 -->
      <path d="M55 55 L100 25 L145 55" opacity="0.5"/>
      <path d="M60 50 L100 20 L140 50" opacity="0.3"/>
      <!-- 窗户 -->
      <rect x="75" y="80" width="20" height="25"/>
      <rect x="105" y="80" width="20" height="25"/>
      <!-- 门 -->
      <rect x="90" y="110" width="20" height="30"/>
      <!-- 泳池 -->
      <ellipse cx="40" cy="130" rx="25" ry="10"/>
      <path d="M25 130 Q35 125 45 130 Q55 135 65 130" opacity="0.5"/>
      <!-- 椰子树 -->
      <path d="M160 140 L160 90" stroke-linecap="round"/>
      <path d="M160 90 Q140 80 135 95" stroke-linecap="round"/>
      <path d="M160 90 Q180 80 185 95" stroke-linecap="round"/>
      <path d="M160 90 Q150 70 145 65" stroke-linecap="round"/>
      <!-- 太阳伞 -->
      <line x1="140" y1="140" x2="140" y2="115"/>
      <path d="M125 115 Q140 105 155 115" stroke-linejoin="round"/>
    </g>
    
    <!-- 精品酒店 -->
    <g v-else-if="variant === 'boutique'">
      <!-- 建筑主体 -->
      <rect x="50" y="50" width="100" height="90"/>
      <!-- 欧式屋顶 -->
      <path d="M40 50 L100 20 L160 50" stroke-linejoin="round"/>
      <!-- 阁楼窗 -->
      <circle cx="100" cy="40" r="8"/>
      <!-- 窗户 -->
      <rect x="65" y="70" width="20" height="25"/>
      <rect x="115" y="70" width="20" height="25"/>
      <!-- 窗格 -->
      <line x1="75" y1="70" x2="75" y2="95"/>
      <line x1="65" y1="82" x2="85" y2="82"/>
      <line x1="125" y1="70" x2="125" y2="95"/>
      <line x1="115" y1="82" x2="135" y2="82"/>
      <!-- 门 -->
      <rect x="90" y="100" width="20" height="40"/>
      <path d="M90 100 L100 90 L110 100" stroke-linejoin="round"/>
      <!-- 门廊柱子 -->
      <rect x="85" y="100" width="4" height="40"/>
      <rect x="111" y="100" width="4" height="40"/>
      <!-- 花园 -->
      <path d="M30 140 Q50 130 70 140" opacity="0.5"/>
      <path d="M130 140 Q150 130 170 140" opacity="0.5"/>
    </g>
    
    <!-- 默认 -->
    <g v-else>
      <rect x="40" y="40" width="120" height="100"/>
      <path d="M30 40 L100 15 L170 40" stroke-linejoin="round"/>
      <line x1="40" y1="70" x2="160" y2="70"/>
      <line x1="40" y1="100" x2="160" y2="100"/>
      <rect x="85" y="110" width="30" height="30"/>
    </g>
  </svg>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  variant: {
    type: String,
    default: 'default' // default, resort, boutique
  },
  color: {
    type: String,
    default: '#E60000'
  },
  strokeWidth: {
    type: Number,
    default: 1.5
  }
});

const viewBox = computed(() => '0 0 200 150');
</script>

<style scoped>
.line-art-svg {
  width: 100%;
  height: 100%;
  display: block;
}
</style>
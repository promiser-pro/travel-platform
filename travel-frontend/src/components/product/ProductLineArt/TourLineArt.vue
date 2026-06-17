<template>
  <svg 
    :viewBox="viewBox" 
    fill="none" 
    :stroke="color" 
    :stroke-width="strokeWidth"
    class="line-art-svg"
    xmlns="http://www.w3.org/2000/svg"
  >
    <!-- 线路通用：路线+交通工具 -->
    <g v-if="variant === 'default'">
      <!-- 起点 -->
      <circle cx="30" cy="120" r="8"/>
      <circle cx="30" cy="120" r="4"/>
      <!-- 路线 -->
      <path d="M38 120 Q60 100 80 110 T120 90 T160 100 L180 80" stroke-linecap="round" stroke-dasharray="5,3"/>
      <!-- 途经点 -->
      <circle cx="80" cy="110" r="4"/>
      <circle cx="120" cy="90" r="4"/>
      <!-- 终点/指南针 -->
      <circle cx="180" cy="80" r="12"/>
      <path d="M180 72 L184 80 L180 88 L176 80 Z" stroke-linejoin="round"/>
      <!-- 山脉背景 -->
      <path d="M0 140 L30 110 L60 130 L90 100 L120 125 L150 95 L180 115 L200 100 L200 140 L0 140" opacity="0.3"/>
      <!-- 行李箱 -->
      <rect x="140" y="115" width="25" height="20"/>
      <rect x="150" y="110" width="5" height="5"/>
      <line x1="145" y1="125" x2="145" y2="130"/>
      <line x1="160" y1="125" x2="160" y2="130"/>
    </g>
    
    <!-- 徒步线路 -->
    <g v-else-if="variant === 'hiking'">
      <!-- 山峰 -->
      <path d="M20 140 L60 60 L100 100 L140 50 L180 140" stroke-linejoin="round"/>
      <!-- 徒步路线 -->
      <path d="M30 130 Q50 110 70 115 T110 95 T150 105" stroke-linecap="round" stroke-dasharray="4,2"/>
      <!-- 起点标记 -->
      <circle cx="30" cy="130" r="5"/>
      <text x="25" y="145" font-size="8" fill="currentColor" stroke="none">起</text>
      <!-- 终点标记 -->
      <circle cx="150" cy="105" r="5"/>
      <text x="145" y="95" font-size="8" fill="currentColor" stroke="none">终</text>
      <!-- 营地 -->
      <path d="M100 120 L110 105 L120 120" stroke-linejoin="round"/>
      <line x1="105" y1="115" x2="115" y2="115"/>
      <!-- 树木 -->
      <path d="M160 140 L160 120" stroke-linecap="round"/>
      <path d="M160 120 Q150 115 148 122 M160 120 Q170 115 172 122" stroke-linecap="round"/>
    </g>
    
    <!-- 自驾线路 -->
    <g v-else-if="variant === 'driving'">
      <!-- 公路 -->
      <path d="M10 130 Q60 130 100 110 T190 90" stroke-linecap="round" stroke-width="3"/>
      <path d="M10 130 Q60 130 100 110 T190 90" stroke-linecap="round" stroke-dasharray="10,5" opacity="0.5"/>
      <!-- 汽车 -->
      <path d="M140 95 L165 95 Q175 95 175 105 L175 110 L140 110 Q135 110 135 105 L135 100 Q135 95 140 95" stroke-linejoin="round"/>
      <circle cx="145" cy="110" r="5"/>
      <circle cx="165" cy="110" r="5"/>
      <!-- 车窗 -->
      <rect x="150" y="98" width="12" height="7"/>
      <!-- 路标 -->
      <line x1="60" y1="130" x2="60" y2="100"/>
      <rect x="50" y="85" width="20" height="15"/>
      <path d="M55 92 L65 92 M60 88 L60 97"/>
      <!-- 加油站 -->
      <rect x="170" y="70" width="20" height="25"/>
      <rect x="175" y="75" width="10" height="10"/>
      <path d="M177 80 L183 80 M180 77 L180 83"/>
    </g>
    
    <!-- 飞机线路 -->
    <g v-else-if="variant === 'flight'">
      <!-- 航线 -->
      <path d="M30 100 Q80 80 120 100 T180 70" stroke-linecap="round" stroke-dasharray="5,3"/>
      <!-- 起点机场 -->
      <circle cx="30" cy="100" r="6"/>
      <path d="M24 100 L36 100 M30 94 L30 106"/>
      <!-- 终点机场 -->
      <circle cx="180" cy="70" r="6"/>
      <path d="M174 70 L186 70 M180 64 L180 76"/>
      <!-- 飞机 -->
      <g transform="translate(100, 75) rotate(-15)">
        <ellipse cx="0" cy="0" rx="20" ry="6"/>
        <path d="M-5 -5 L-15 -15 L-10 -18 L5 -5" stroke-linejoin="round"/>
        <path d="M0 0 L-8 12 L-3 15 L8 0" stroke-linejoin="round"/>
        <path d="M-12 0 L-18 0" stroke-linecap="round"/>
      </g>
      <!-- 云朵 -->
      <path d="M40 60 Q50 50 60 60 Q70 50 80 60 Q90 55 95 65 Q90 75 80 70 Q70 80 60 70 Q50 80 40 70 Q30 75 35 65 Q30 55 40 60" opacity="0.4"/>
      <path d="M140 50 Q150 40 160 50 Q170 40 180 50 Q190 45 195 55 Q190 65 180 60 Q170 70 160 60 Q150 70 140 60 Q130 65 135 55 Q130 45 140 50" opacity="0.4"/>
    </g>
    
    <!-- 默认 -->
    <g v-else>
      <circle cx="30" cy="120" r="8"/>
      <path d="M38 120 Q60 100 80 110 T120 90 T160 100 L180 80" stroke-linecap="round" stroke-dasharray="5,3"/>
      <circle cx="80" cy="110" r="4"/>
      <circle cx="120" cy="90" r="4"/>
      <circle cx="180" cy="80" r="12"/>
      <path d="M180 72 L184 80 L180 88 L176 80 Z" stroke-linejoin="round"/>
    </g>
  </svg>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  variant: {
    type: String,
    default: 'default' // default, hiking, driving, flight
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
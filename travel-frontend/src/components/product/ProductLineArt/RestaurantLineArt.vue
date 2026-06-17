<template>
  <svg 
    :viewBox="viewBox" 
    fill="none" 
    :stroke="color" 
    :stroke-width="strokeWidth"
    class="line-art-svg"
    xmlns="http://www.w3.org/2000/svg"
  >
    <!-- 餐饮通用：餐具+餐桌 -->
    <g v-if="variant === 'default'">
      <!-- 餐桌 -->
      <ellipse cx="100" cy="100" rx="60" ry="25"/>
      <!-- 桌腿 -->
      <line x1="60" y1="115" x2="50" y2="140"/>
      <line x1="140" y1="115" x2="150" y2="140"/>
      <line x1="100" y1="125" x2="100" y2="140"/>
      <!-- 桌布褶皱 -->
      <path d="M70 105 Q80 110 90 105" opacity="0.5"/>
      <path d="M110 105 Q120 110 130 105" opacity="0.5"/>
      <!-- 盘子 -->
      <ellipse cx="100" cy="95" rx="20" ry="10"/>
      <ellipse cx="100" cy="95" rx="12" ry="6"/>
      <!-- 筷子 -->
      <line x1="130" y1="85" x2="160" y2="75" stroke-linecap="round"/>
      <line x1="132" y1="90" x2="162" y2="80" stroke-linecap="round"/>
      <!-- 勺子 -->
      <ellipse cx="45" cy="90" rx="6" ry="8"/>
      <line x1="48" y1="95" x2="55" y2="110" stroke-linecap="round"/>
      <!-- 酒杯 -->
      <path d="M150 70 L150 85 Q150 95 160 95 Q170 95 170 85 L170 70" stroke-linejoin="round"/>
      <line x1="160" y1="95" x2="160" y2="105"/>
      <line x1="155" y1="105" x2="165" y2="105"/>
      <!-- 装饰花 -->
      <circle cx="100" cy="75" r="8"/>
      <path d="M100 67 L100 83 M92 75 L108 75" opacity="0.5"/>
    </g>
    
    <!-- 中餐厅 -->
    <g v-else-if="variant === 'chinese'">
      <!-- 圆桌 -->
      <ellipse cx="100" cy="110" rx="70" ry="25"/>
      <!-- 转盘 -->
      <ellipse cx="100" cy="105" rx="45" ry="15"/>
      <!-- 蒸笼 -->
      <rect x="70" y="80" width="25" height="20"/>
      <rect x="72" y="78" width="21" height="2"/>
      <line x1="70" y1="88" x2="95" y2="88"/>
      <line x1="70" y1="93" x2="95" y2="93"/>
      <!-- 茶壶 -->
      <ellipse cx="130" cy="95" rx="12" ry="10"/>
      <path d="M118 90 Q110 85 112 95 Q114 105 118 100"/>
      <line x1="130" y1="85" x2="130" y2="80"/>
      <path d="M125 80 Q130 75 135 80" stroke-linejoin="round"/>
      <!-- 筷子 -->
      <line x1="150" y1="100" x2="180" y2="90" stroke-linecap="round"/>
      <line x1="152" y1="105" x2="182" y2="95" stroke-linecap="round"/>
      <!-- 筷子架 -->
      <rect x="145" y="100" width="8" height="4"/>
      <!-- 碗 -->
      <path d="M40 100 Q40 115 55 115 Q70 115 70 100" stroke-linejoin="round"/>
      <ellipse cx="55" cy="100" rx="15" ry="5"/>
    </g>
    
    <!-- 西餐厅 -->
    <g v-else-if="variant === 'western'">
      <!-- 餐桌 -->
      <rect x="40" y="90" width="120" height="40"/>
      <line x1="40" y1="100" x2="160" y2="100" opacity="0.3"/>
      <!-- 桌布下垂 -->
      <path d="M40 130 Q60 135 80 130 Q100 125 120 130 Q140 135 160 130"/>
      <!-- 餐盘 -->
      <circle cx="100" cy="110" r="18"/>
      <circle cx="100" cy="110" r="12"/>
      <!-- 刀叉 -->
      <line x1="65" y1="85" x2="65" y2="125" stroke-linecap="round"/>
      <line x1="70" y1="85" x2="70" y2="120" stroke-linecap="round"/>
      <path d="M135 85 L135 110 Q135 115 140 115 Q145 115 145 110 L145 85" stroke-linejoin="round"/>
      <!-- 酒杯 -->
      <path d="M50 80 L50 90 Q50 95 55 95 Q60 95 60 90 L60 80" stroke-linejoin="round"/>
      <line x1="55" y1="95" x2="55" y2="100"/>
      <line x1="52" y1="100" x2="58" y2="100"/>
      <!-- 蜡烛 -->
      <rect x="140" y="75" width="6" height="15"/>
      <circle cx="143" cy="72" r="2"/>
      <path d="M143 72 Q143 68 145 70" opacity="0.5"/>
    </g>
    
    <!-- 咖啡厅 -->
    <g v-else-if="variant === 'cafe'">
      <!-- 咖啡杯 -->
      <path d="M70 90 L70 115 Q70 125 85 125 Q100 125 100 115 L100 90" stroke-linejoin="round"/>
      <ellipse cx="85" cy="90" rx="15" ry="5"/>
      <!-- 杯把手 -->
      <path d="M100 95 Q110 95 110 105 Q110 115 100 115"/>
      <!-- 咖啡拉花 -->
      <circle cx="85" cy="92" r="6" opacity="0.5"/>
      <path d="M82 92 Q85 88 88 92" opacity="0.5"/>
      <!-- 碟子 -->
      <ellipse cx="85" cy="125" rx="20" ry="5"/>
      <!-- 咖啡豆 -->
      <ellipse cx="130" cy="100" rx="6" ry="4" transform="rotate(30 130 100)"/>
      <ellipse cx="145" cy="95" rx="6" ry="4" transform="rotate(-20 145 95)"/>
      <ellipse cx="140" cy="110" rx="6" ry="4" transform="rotate(45 140 110)"/>
      <!-- 咖啡壶 -->
      <path d="M150 80 L150 110 Q150 120 165 120 Q180 120 180 110 L180 80" stroke-linejoin="round"/>
      <path d="M150 80 Q165 70 180 80" stroke-linejoin="round"/>
      <line x1="165" y1="70" x2="165" y2="60"/>
      <path d="M160 60 Q165 55 170 60" stroke-linejoin="round"/>
      <!-- 蒸汽 -->
      <path d="M80 75 Q75 65 80 55" opacity="0.4" stroke-linecap="round"/>
      <path d="M90 75 Q95 65 90 55" opacity="0.4" stroke-linecap="round"/>
    </g>
    
    <!-- 默认 -->
    <g v-else>
      <ellipse cx="100" cy="100" rx="60" ry="25"/>
      <ellipse cx="100" cy="95" rx="20" ry="10"/>
      <line x1="130" y1="85" x2="160" y2="75" stroke-linecap="round"/>
      <line x1="132" y1="90" x2="162" y2="80" stroke-linecap="round"/>
    </g>
  </svg>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  variant: {
    type: String,
    default: 'default' // default, chinese, western, cafe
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
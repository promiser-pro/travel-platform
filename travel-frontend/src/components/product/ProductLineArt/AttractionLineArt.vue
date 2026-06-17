<template>
  <svg 
    :viewBox="viewBox" 
    fill="none" 
    :stroke="color" 
    :stroke-width="strokeWidth"
    class="line-art-svg"
    xmlns="http://www.w3.org/2000/svg"
  >
    <!-- 景点通用：山形+楼阁 -->
    <g v-if="variant === 'default'">
      <!-- 远山轮廓 -->
      <path d="M10 140 L40 100 L70 120 L100 80 L130 110 L160 70 L190 140" stroke-linejoin="round"/>
      <!-- 中景山峦 -->
      <path d="M20 140 L50 110 L80 130 L110 100 L140 125 L170 95 L200 140" stroke-linejoin="round"/>
      <!-- 楼阁基座 -->
      <rect x="85" y="100" width="30" height="40"/>
      <!-- 楼阁一层 -->
      <rect x="82" y="85" width="36" height="15"/>
      <!-- 楼阁屋顶 -->
      <path d="M78 85 L100 65 L122 85" stroke-linejoin="round"/>
      <!-- 飞檐 -->
      <path d="M78 85 L75 82 M122 85 L125 82"/>
      <!-- 门 -->
      <rect x="95" y="120" width="10" height="20"/>
      <!-- 装饰线条 -->
      <path d="M90 92 L100 92 M90 108 L110 108"/>
    </g>
    
    <!-- 故宫太和殿 -->
    <g v-else-if="variant === 'forbidden-city'">
      <!-- 基座 -->
      <rect x="40" y="120" width="120" height="20"/>
      <!-- 一层 -->
      <rect x="50" y="95" width="100" height="25"/>
      <path d="M45 95 L100 75 L155 95" stroke-linejoin="round"/>
      <!-- 二层 -->
      <rect x="60" y="70" width="80" height="25"/>
      <path d="M55 70 L100 50 L145 70" stroke-linejoin="round"/>
      <!-- 顶层 -->
      <rect x="70" y="45" width="60" height="25"/>
      <path d="M65 45 L100 25 L135 45" stroke-linejoin="round"/>
      <!-- 宝顶 -->
      <circle cx="100" cy="20" r="3"/>
      <!-- 门 -->
      <rect x="90" y="130" width="20" height="10"/>
      <!-- 台阶 -->
      <path d="M80 140 L100 150 L120 140"/>
    </g>
    
    <!-- 长城 -->
    <g v-else-if="variant === 'great-wall'">
      <!-- 城墙主体 -->
      <path d="M10 100 Q50 90 100 100 T190 90" stroke-linecap="round"/>
      <!-- 城墙厚度 -->
      <path d="M10 100 L10 115 Q50 105 100 115 T190 105 L190 90"/>
      <!-- 烽火台1 -->
      <rect x="30" y="70" width="20" height="30"/>
      <path d="M28 70 L40 55 L52 70" stroke-linejoin="round"/>
      <rect x="35" y="80" width="4" height="8"/>
      <rect x="41" y="80" width="4" height="8"/>
      <!-- 烽火台2 -->
      <rect x="130" y="65" width="20" height="30"/>
      <path d="M128 65 L140 50 L152 65" stroke-linejoin="round"/>
      <rect x="135" y="75" width="4" height="8"/>
      <rect x="141" y="75" width="4" height="8"/>
      <!-- 垛口 -->
      <path d="M50 100 L50 95 M70 100 L70 95 M90 100 L90 95 M150 95 L150 90"/>
      <!-- 山脉背景 -->
      <path d="M0 140 L40 110 L80 130 L120 100 L160 125 L200 110 L200 140 L0 140" opacity="0.3"/>
    </g>
    
    <!-- 山岳（黄山） -->
    <g v-else-if="variant === 'mountain'">
      <!-- 主峰 -->
      <path d="M60 140 L100 40 L140 140" stroke-linejoin="round"/>
      <!-- 左侧山峰 -->
      <path d="M20 140 L50 80 L80 140" stroke-linejoin="round"/>
      <!-- 右侧山峰 -->
      <path d="M120 140 L150 70 L180 140" stroke-linejoin="round"/>
      <!-- 迎客松 -->
      <path d="M95 90 Q85 85 80 95 Q75 100 70 95" stroke-linecap="round"/>
      <path d="M95 90 Q105 80 110 85" stroke-linecap="round"/>
      <path d="M95 90 L95 110"/>
      <!-- 云雾 -->
      <path d="M30 120 Q50 115 70 120" opacity="0.5"/>
      <path d="M130 110 Q150 105 170 110" opacity="0.5"/>
    </g>
    
    <!-- 湖泊（西湖） -->
    <g v-else-if="variant === 'lake'">
      <!-- 湖面 -->
      <path d="M20 100 Q60 90 100 100 T180 95 L180 140 L20 140 Z"/>
      <!-- 波纹 -->
      <path d="M40 110 Q60 105 80 110" opacity="0.5"/>
      <path d="M100 115 Q120 110 140 115" opacity="0.5"/>
      <path d="M60 125 Q80 120 100 125" opacity="0.5"/>
      <!-- 断桥 -->
      <path d="M80 100 L80 85 Q100 80 120 85 L120 100" stroke-linejoin="round"/>
      <!-- 桥拱 -->
      <path d="M90 85 Q100 75 110 85"/>
      <!-- 雷峰塔 -->
      <rect x="150" y="60" width="15" height="35"/>
      <path d="M148 60 L157.5 45 L167 60" stroke-linejoin="round"/>
      <!-- 柳树 -->
      <path d="M30 100 L30 70 Q25 60 20 65 M30 70 Q35 60 40 65" stroke-linecap="round"/>
      <!-- 荷叶 -->
      <ellipse cx="140" cy="120" rx="8" ry="4"/>
      <ellipse cx="160" cy="125" rx="6" ry="3"/>
    </g>
    
    <!-- 海滩（三亚） -->
    <g v-else-if="variant === 'beach'">
      <!-- 天空 -->
      <path d="M0 80 Q50 70 100 80 T200 75" opacity="0.3"/>
      <!-- 太阳 -->
      <circle cx="160" cy="40" r="15"/>
      <path d="M160 20 L160 25 M160 55 L160 60 M140 40 L145 40 M175 40 L180 40" opacity="0.5"/>
      <!-- 椰子树 -->
      <path d="M40 140 L40 80" stroke-linecap="round"/>
      <path d="M40 80 Q20 70 15 85 M40 80 Q60 70 65 85 M40 80 Q30 60 25 55" stroke-linecap="round"/>
      <!-- 树干纹理 -->
      <path d="M38 120 L42 118 M38 100 L42 98"/>
      <!-- 海浪 -->
      <path d="M0 130 Q50 125 100 130 T200 128 L200 140 L0 140 Z"/>
      <path d="M20 125 Q40 122 60 125" opacity="0.5"/>
      <path d="M120 128 Q140 125 160 128" opacity="0.5"/>
      <!-- 沙滩 -->
      <path d="M0 140 L200 140" stroke-linecap="round"/>
    </g>
    
    <!-- 古城（丽江） -->
    <g v-else-if="variant === 'ancient-town'">
      <!-- 远山 -->
      <path d="M0 100 L30 70 L60 90 L90 60 L120 85 L150 65 L180 90 L200 80 L200 140 L0 140" opacity="0.3"/>
      <!-- 房屋1 -->
      <rect x="20" y="100" width="35" height="40"/>
      <path d="M18 100 L37.5 80 L57 100" stroke-linejoin="round"/>
      <rect x="30" y="115" width="8" height="15"/>
      <!-- 房屋2 -->
      <rect x="70" y="90" width="40" height="50"/>
      <path d="M68 90 L90 65 L112 90" stroke-linejoin="round"/>
      <rect x="80" y="110" width="10" height="15"/>
      <rect x="95" y="110" width="10" height="15"/>
      <!-- 房屋3 -->
      <rect x="130" y="105" width="35" height="35"/>
      <path d="M128 105 L147.5 85 L167 105" stroke-linejoin="round"/>
      <rect x="140" y="120" width="8" height="15"/>
      <!-- 灯笼 -->
      <ellipse cx="55" cy="95" rx="4" ry="6"/>
      <line x1="55" y1="89" x2="55" y2="85"/>
      <ellipse cx="115" cy="85" rx="4" ry="6"/>
      <line x1="115" y1="79" x2="115" y2="75"/>
    </g>
    
    <!-- 默认：通用景点 -->
    <g v-else>
      <path d="M10 140 L50 80 L90 110 L130 60 L170 100 L200 70 L200 140 L10 140" stroke-linejoin="round"/>
      <circle cx="160" cy="40" r="12"/>
      <path d="M80 140 L80 100 L110 100 L110 140" stroke-linejoin="round"/>
      <path d="M78 100 L95 80 L112 100" stroke-linejoin="round"/>
    </g>
  </svg>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  variant: {
    type: String,
    default: 'default' // default, forbidden-city, great-wall, mountain, lake, beach, ancient-town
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
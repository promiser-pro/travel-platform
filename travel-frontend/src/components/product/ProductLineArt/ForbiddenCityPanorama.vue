<template>
  <svg 
    :viewBox="viewBox" 
    xmlns="http://www.w3.org/2000/svg" 
    fill="none" 
    :stroke="color" 
    :stroke-width="strokeWidth"
    stroke-linecap="round" 
    stroke-linejoin="round"
    class="forbidden-city-panorama"
  >
    <title>故宫博物院中轴线线条图</title>
    
    <!-- 护城河 -->
    <path d="M50 400 Q200 390 400 395 Q600 400 750 390" stroke-width="1" />
    <path d="M50 415 Q200 405 400 410 Q600 415 750 405" stroke-width="1" />
    
    <!-- 城墙轮廓 -->
    <rect x="80" y="280" width="640" height="100" rx="4" />
    
    <!-- 垛口 -->
    <g stroke-width="1">
      <line x1="90" y1="280" x2="90" y2="270" />
      <line x1="110" y1="280" x2="110" y2="270" />
      <line x1="130" y1="280" x2="130" y2="270" />
      <line x1="150" y1="280" x2="150" y2="270" />
      <line x1="170" y1="280" x2="170" y2="270" />
      <line x1="190" y1="280" x2="190" y2="270" />
      <line x1="210" y1="280" x2="210" y2="270" />
      <line x1="230" y1="280" x2="230" y2="270" />
      <line x1="250" y1="280" x2="250" y2="270" />
      <line x1="270" y1="280" x2="270" y2="270" />
      <line x1="290" y1="280" x2="290" y2="270" />
      <line x1="310" y1="280" x2="310" y2="270" />
      <line x1="330" y1="280" x2="330" y2="270" />
      <line x1="350" y1="280" x2="350" y2="270" />
      <line x1="370" y1="280" x2="370" y2="270" />
      <line x1="390" y1="280" x2="390" y2="270" />
      <line x1="410" y1="280" x2="410" y2="270" />
      <line x1="430" y1="280" x2="430" y2="270" />
      <line x1="450" y1="280" x2="450" y2="270" />
      <line x1="470" y1="280" x2="470" y2="270" />
      <line x1="490" y1="280" x2="490" y2="270" />
      <line x1="510" y1="280" x2="510" y2="270" />
      <line x1="530" y1="280" x2="530" y2="270" />
      <line x1="550" y1="280" x2="550" y2="270" />
      <line x1="570" y1="280" x2="570" y2="270" />
      <line x1="590" y1="280" x2="590" y2="270" />
      <line x1="610" y1="280" x2="610" y2="270" />
      <line x1="630" y1="280" x2="630" y2="270" />
      <line x1="650" y1="280" x2="650" y2="270" />
      <line x1="670" y1="280" x2="670" y2="270" />
      <line x1="690" y1="280" x2="690" y2="270" />
      <line x1="710" y1="280" x2="710" y2="270" />
    </g>
    
    <!-- 角楼（四个） -->
    <!-- 西南角楼 -->
    <g id="corner-southwest">
      <rect x="80" y="240" width="30" height="40" />
      <polygon points="80,240 95,210 110,240" />
      <polygon points="85,240 95,220 105,240" stroke-width="1" />
    </g>
    
    <!-- 东南角楼 -->
    <g id="corner-southeast">
      <rect x="690" y="240" width="30" height="40" />
      <polygon points="690,240 705,210 720,240" />
      <polygon points="695,240 705,220 715,240" stroke-width="1" />
    </g>
    
    <!-- 西北角楼 -->
    <g id="corner-northwest">
      <rect x="80" y="140" width="30" height="40" />
      <polygon points="80,140 95,110 110,140" />
      <polygon points="85,140 95,120 105,140" stroke-width="1" />
    </g>
    
    <!-- 东北角楼 -->
    <g id="corner-northeast">
      <rect x="690" y="140" width="30" height="40" />
      <polygon points="690,140 705,110 720,140" />
      <polygon points="695,140 705,120 715,140" stroke-width="1" />
    </g>
    
    <!-- 午门 -->
    <g id="wumen">
      <!-- 城台 -->
      <rect x="300" y="240" width="200" height="40" />
      <!-- 门洞 -->
      <path d="M350 280 L350 260 A15 15 0 0 1 380 260 L380 280" />
      <path d="M390 280 L390 260 A15 15 0 0 1 420 260 L420 280" />
      <!-- 五凤楼 -->
      <rect x="320" y="200" width="160" height="40" />
      <polygon points="320,200 400,150 480,200" />
      <polygon points="340,200 400,165 460,200" stroke-width="1" />
    </g>
    
    <!-- 太和门 -->
    <g id="taihemen">
      <rect x="330" y="180" width="140" height="30" />
      <polygon points="330,180 400,150 470,180" />
    </g>
    
    <!-- 三大殿台基 -->
    <rect x="240" y="160" width="320" height="30" />
    <rect x="250" y="150" width="300" height="10" />
    <rect x="260" y="140" width="280" height="10" />
    
    <!-- 太和殿 -->
    <g id="taihedian">
      <!-- 立柱 -->
      <line x1="280" y1="110" x2="280" y2="140" />
      <line x1="310" y1="110" x2="310" y2="140" />
      <line x1="340" y1="110" x2="340" y2="140" />
      <line x1="370" y1="110" x2="370" y2="140" />
      <line x1="400" y1="110" x2="400" y2="140" />
      <line x1="430" y1="110" x2="430" y2="140" />
      <line x1="460" y1="110" x2="460" y2="140" />
      <line x1="490" y1="110" x2="490" y2="140" />
      <line x1="520" y1="110" x2="520" y2="140" />
      <!-- 屋顶 -->
      <path d="M270 110 L400 50 L530 110" />
      <path d="M290 110 L400 65 L510 110" stroke-width="1" />
      <!-- 正脊兽 -->
      <circle cx="400" cy="50" r="3" />
      <path d="M380 55 L390 60 M410 55 L420 60" />
    </g>
    
    <!-- 中和殿 -->
    <g id="zhonghedian">
      <rect x="360" y="120" width="80" height="20" />
      <polygon points="360,120 400,90 440,120" />
      <polygon points="370,120 400,100 430,120" stroke-width="1" />
    </g>
    
    <!-- 保和殿 -->
    <g id="baohedian">
      <rect x="320" y="120" width="160" height="25" />
      <polygon points="320,120 400,80 480,120" />
      <polygon points="340,120 400,90 460,120" stroke-width="1" />
    </g>
    
    <!-- 乾清宫（后三宫） -->
    <g id="qianqinggong">
      <rect x="330" y="80" width="140" height="25" />
      <path d="M330 80 L400 40 L470 80" />
      <path d="M350 80 L400 50 L450 80" stroke-width="1" />
    </g>
    
    <!-- 神武门 -->
    <g id="shenwumen">
      <rect x="340" y="40" width="120" height="30" />
      <polygon points="340,40 400,10 460,40" />
      <rect x="370" y="70" width="60" height="10" />
    </g>
    
    <!-- 装饰：云纹、仙鹤（简略） -->
    <path d="M100 100 Q120 90 130 100 Q140 90 150 100" stroke-width="1" />
    <path d="M650 100 Q670 90 680 100 Q690 90 700 100" stroke-width="1" />
  </svg>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  color: {
    type: String,
    default: '#E60000'
  },
  strokeWidth: {
    type: Number,
    default: 1.5
  }
});

const viewBox = computed(() => '0 0 800 450');
</script>

<style scoped>
.forbidden-city-panorama {
  width: 100%;
  height: 100%;
  display: block;
  transition: all 0.3s ease;
}

.forbidden-city-panorama:hover {
  transform: scale(1.02);
}
</style>
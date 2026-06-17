<template>
  <div class="season-border" :class="currentSeason">
    <div class="border-corner top-left">
      <svg viewBox="0 0 200 200" class="branch-svg">
        <defs>
          <linearGradient id="branchGradient-tl" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" :stop-color="branchColors.dark" />
            <stop offset="100%" :stop-color="branchColors.light" />
          </linearGradient>
          <filter id="glow-tl">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <g class="branch-group">
          <path class="main-branch" d="M20,180 Q60,140 80,100 Q100,60 140,30 Q160,15 180,10" />
          <path class="sub-branch sub-1" d="M60,140 Q70,120 90,115" />
          <path class="sub-branch sub-2" d="M80,100 Q95,85 115,80" />
          <path class="sub-branch sub-3" d="M100,60 Q115,45 135,40" />
          <path class="sub-branch sub-4" d="M140,30 Q155,20 170,25" />
        </g>
        <g class="buds-group">
          <circle v-for="(bud, i) in budsData" :key="'bud-'+i"
                  :cx="bud.x" :cy="bud.y" :r="bud.r"
                  class="bud" :style="{ animationDelay: bud.delay + 's' }" />
        </g>
        <g class="leaves-group">
          <g v-for="(leaf, i) in leavesData" :key="'leaf-'+i"
             :transform="'translate(' + leaf.x + ',' + leaf.y + ') rotate(' + leaf.angle + ')'">
            <ellipse cx="0" cy="0" :rx="leaf.rx" :ry="leaf.ry"
                     class="leaf" :style="{ animationDelay: leaf.delay + 's' }" />
            <line x1="0" y1="-leaf.ry*0.8" x2="0" y2="leaf.ry*0.8" 
                  class="leaf-vein" :style="{ animationDelay: leaf.delay + 's' }" />
          </g>
        </g>
        <g class="flowers-group">
          <g v-for="(flower, i) in flowersData" :key="'flower-'+i"
             :transform="'translate(' + flower.x + ',' + flower.y + ')'"
             class="flower" :style="{ animationDelay: flower.delay + 's' }">
            <ellipse v-for="p in 6" :key="'p'+p"
                     :cx="Math.cos((p-1) * 60 * Math.PI / 180) * flower.petalDist"
                     :cy="Math.sin((p-1) * 60 * Math.PI / 180) * flower.petalDist"
                     :rx="flower.petalW" :ry="flower.petalH"
                     :transform="'rotate(' + (p-1) * 60 + ')'"
                     class="petal" />
            <circle cx="0" cy="0" :r="flower.center" class="flower-center" />
          </g>
        </g>
        <g class="seasonal-elements">
          <text v-for="(el, i) in seasonalElements" :key="'el-'+i"
                :x="el.x" :y="el.y" class="seasonal-emoji"
                :style="{ animationDelay: el.delay + 's', fontSize: el.size + 'px' }">
            {{ el.emoji }}
          </text>
        </g>
      </svg>
    </div>
    
    <div class="border-corner top-right">
      <svg viewBox="0 0 200 200" class="branch-svg">
        <defs>
          <linearGradient id="branchGradient-tr" x1="100%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" :stop-color="branchColors.dark" />
            <stop offset="100%" :stop-color="branchColors.light" />
          </linearGradient>
        </defs>
        <g class="branch-group" transform="scale(-1, 1) translate(-200, 0)">
          <path class="main-branch" d="M20,180 Q60,140 80,100 Q100,60 140,30 Q160,15 180,10" />
          <path class="sub-branch sub-1" d="M60,140 Q70,120 90,115" />
          <path class="sub-branch sub-2" d="M80,100 Q95,85 115,80" />
          <path class="sub-branch sub-3" d="M100,60 Q115,45 135,40" />
          <path class="sub-branch sub-4" d="M140,30 Q155,20 170,25" />
        </g>
        <g class="buds-group" transform="scale(-1, 1) translate(-200, 0)">
          <circle v-for="(bud, i) in budsData" :key="'bud-'+i"
                  :cx="bud.x" :cy="bud.y" :r="bud.r"
                  class="bud" :style="{ animationDelay: (bud.delay + 0.3) + 's' }" />
        </g>
        <g class="leaves-group" transform="scale(-1, 1) translate(-200, 0)">
          <g v-for="(leaf, i) in leavesData" :key="'leaf-'+i"
             :transform="'translate(' + leaf.x + ',' + leaf.y + ') rotate(' + leaf.angle + ')'">
            <ellipse cx="0" cy="0" :rx="leaf.rx" :ry="leaf.ry"
                     class="leaf" :style="{ animationDelay: (leaf.delay + 0.3) + 's' }" />
          </g>
        </g>
        <g class="flowers-group" transform="scale(-1, 1) translate(-200, 0)">
          <g v-for="(flower, i) in flowersData" :key="'flower-'+i"
             :transform="'translate(' + flower.x + ',' + flower.y + ')'"
             class="flower" :style="{ animationDelay: (flower.delay + 0.3) + 's' }">
            <ellipse v-for="p in 6" :key="'p'+p"
                     :cx="Math.cos((p-1) * 60 * Math.PI / 180) * flower.petalDist"
                     :cy="Math.sin((p-1) * 60 * Math.PI / 180) * flower.petalDist"
                     :rx="flower.petalW" :ry="flower.petalH"
                     :transform="'rotate(' + (p-1) * 60 + ')'"
                     class="petal" />
            <circle cx="0" cy="0" :r="flower.center" class="flower-center" />
          </g>
        </g>
      </svg>
    </div>
    
    <div class="border-corner bottom-left">
      <svg viewBox="0 0 200 200" class="branch-svg">
        <g class="branch-group" transform="scale(1, -1) translate(0, -200)">
          <path class="main-branch" d="M20,180 Q60,140 80,100 Q100,60 140,30 Q160,15 180,10" />
          <path class="sub-branch sub-1" d="M60,140 Q70,120 90,115" />
          <path class="sub-branch sub-2" d="M80,100 Q95,85 115,80" />
          <path class="sub-branch sub-3" d="M100,60 Q115,45 135,40" />
          <path class="sub-branch sub-4" d="M140,30 Q155,20 170,25" />
        </g>
        <g class="buds-group" transform="scale(1, -1) translate(0, -200)">
          <circle v-for="(bud, i) in budsData" :key="'bud-'+i"
                  :cx="bud.x" :cy="bud.y" :r="bud.r"
                  class="bud" :style="{ animationDelay: (bud.delay + 0.6) + 's' }" />
        </g>
        <g class="leaves-group" transform="scale(1, -1) translate(0, -200)">
          <g v-for="(leaf, i) in leavesData" :key="'leaf-'+i"
             :transform="'translate(' + leaf.x + ',' + leaf.y + ') rotate(' + leaf.angle + ')'">
            <ellipse cx="0" cy="0" :rx="leaf.rx" :ry="leaf.ry"
                     class="leaf" :style="{ animationDelay: (leaf.delay + 0.6) + 's' }" />
          </g>
        </g>
        <g class="flowers-group" transform="scale(1, -1) translate(0, -200)">
          <g v-for="(flower, i) in flowersData" :key="'flower-'+i"
             :transform="'translate(' + flower.x + ',' + flower.y + ')'"
             class="flower" :style="{ animationDelay: (flower.delay + 0.6) + 's' }">
            <ellipse v-for="p in 6" :key="'p'+p"
                     :cx="Math.cos((p-1) * 60 * Math.PI / 180) * flower.petalDist"
                     :cy="Math.sin((p-1) * 60 * Math.PI / 180) * flower.petalDist"
                     :rx="flower.petalW" :ry="flower.petalH"
                     :transform="'rotate(' + (p-1) * 60 + ')'"
                     class="petal" />
            <circle cx="0" cy="0" :r="flower.center" class="flower-center" />
          </g>
        </g>
      </svg>
    </div>
    
    <div class="border-corner bottom-right">
      <svg viewBox="0 0 200 200" class="branch-svg">
        <g class="branch-group" transform="scale(-1, -1) translate(-200, -200)">
          <path class="main-branch" d="M20,180 Q60,140 80,100 Q100,60 140,30 Q160,15 180,10" />
          <path class="sub-branch sub-1" d="M60,140 Q70,120 90,115" />
          <path class="sub-branch sub-2" d="M80,100 Q95,85 115,80" />
          <path class="sub-branch sub-3" d="M100,60 Q115,45 135,40" />
          <path class="sub-branch sub-4" d="M140,30 Q155,20 170,25" />
        </g>
        <g class="buds-group" transform="scale(-1, -1) translate(-200, -200)">
          <circle v-for="(bud, i) in budsData" :key="'bud-'+i"
                  :cx="bud.x" :cy="bud.y" :r="bud.r"
                  class="bud" :style="{ animationDelay: (bud.delay + 0.9) + 's' }" />
        </g>
        <g class="leaves-group" transform="scale(-1, -1) translate(-200, -200)">
          <g v-for="(leaf, i) in leavesData" :key="'leaf-'+i"
             :transform="'translate(' + leaf.x + ',' + leaf.y + ') rotate(' + leaf.angle + ')'">
            <ellipse cx="0" cy="0" :rx="leaf.rx" :ry="leaf.ry"
                     class="leaf" :style="{ animationDelay: (leaf.delay + 0.9) + 's' }" />
          </g>
        </g>
        <g class="flowers-group" transform="scale(-1, -1) translate(-200, -200)">
          <g v-for="(flower, i) in flowersData" :key="'flower-'+i"
             :transform="'translate(' + flower.x + ',' + flower.y + ')'"
             class="flower" :style="{ animationDelay: (flower.delay + 0.9) + 's' }">
            <ellipse v-for="p in 6" :key="'p'+p"
                     :cx="Math.cos((p-1) * 60 * Math.PI / 180) * flower.petalDist"
                     :cy="Math.sin((p-1) * 60 * Math.PI / 180) * flower.petalDist"
                     :rx="flower.petalW" :ry="flower.petalH"
                     :transform="'rotate(' + (p-1) * 60 + ')'"
                     class="petal" />
            <circle cx="0" cy="0" :r="flower.center" class="flower-center" />
          </g>
        </g>
      </svg>
    </div>
    
    <div class="border-edge top"></div>
    <div class="border-edge bottom"></div>
    <div class="border-edge left"></div>
    <div class="border-edge right"></div>
    
    <div class="floating-elements">
      <span v-for="(el, i) in floatingElements" :key="'float-'+i"
            class="floating-item"
            :style="{
              left: el.left + '%',
              top: el.top + '%',
              animationDelay: el.delay + 's',
              animationDuration: el.duration + 's'
            }">
        {{ el.emoji }}
      </span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'

const props = defineProps({
  season: {
    type: String,
    default: 'spring'
  },
  transitionProgress: {
    type: Number,
    default: 0
  }
})

const currentSeason = computed(() => {
  const validSeasons = ['spring', 'summer', 'autumn', 'winter']
  return validSeasons.includes(props.season) ? props.season : 'spring'
})

const seasonConfigs = {
  spring: {
    branchDark: '#5D4037',
    branchLight: '#8D6E63',
    budColor: '#A5D6A7',
    leafColor: '#66BB6A',
    flowerColor: '#F48FB1',
    flowerCenter: '#FFD54F',
    floatingItems: ['🌸', '🌷', '🌺', '🦋', '🐝', '🌼'],
    borderColor: 'rgba(244, 143, 177, 0.4)'
  },
  summer: {
    branchDark: '#4E342E',
    branchLight: '#6D4C41',
    budColor: '#81C784',
    leafColor: '#43A047',
    flowerColor: '#FFD54F',
    flowerCenter: '#FF8F00',
    floatingItems: ['☀️', '🌻', '🍉', '🦋', '🌺', '🌿'],
    borderColor: 'rgba(129, 199, 132, 0.4)'
  },
  autumn: {
    branchDark: '#5D4037',
    branchLight: '#795548',
    budColor: '#FFB74D',
    leafColor: '#FF8A65',
    flowerColor: '#FF7043',
    flowerCenter: '#D84315',
    floatingItems: ['🍂', '🍁', '🌰', '🦊', '🎃', '🌾'],
    borderColor: 'rgba(255, 138, 101, 0.4)'
  },
  winter: {
    branchDark: '#455A64',
    branchLight: '#78909C',
    budColor: '#B0BEC5',
    leafColor: '#90A4AE',
    flowerColor: '#E3F2FD',
    flowerCenter: '#B3E5FC',
    floatingItems: ['❄️', '⛄', '🌨️', '🦌', '🎄', '✨'],
    borderColor: 'rgba(176, 190, 197, 0.4)'
  }
}

const branchColors = computed(() => ({
  dark: seasonConfigs[currentSeason.value]?.branchDark || '#5D4037',
  light: seasonConfigs[currentSeason.value]?.branchLight || '#8D6E63'
}))

const budsData = computed(() => [
  { x: 65, y: 135, r: 4, delay: 0.2 },
  { x: 85, y: 110, r: 3.5, delay: 0.4 },
  { x: 95, y: 95, r: 4, delay: 0.6 },
  { x: 110, y: 75, r: 3.5, delay: 0.8 },
  { x: 125, y: 55, r: 4, delay: 1.0 },
  { x: 145, y: 35, r: 3.5, delay: 1.2 },
  { x: 165, y: 20, r: 4, delay: 1.4 }
])

const leavesData = computed(() => [
  { x: 75, y: 125, rx: 6, ry: 12, angle: -30, delay: 0.5 },
  { x: 90, y: 105, rx: 7, ry: 14, angle: -15, delay: 0.7 },
  { x: 105, y: 85, rx: 6, ry: 13, angle: 0, delay: 0.9 },
  { x: 120, y: 65, rx: 7, ry: 14, angle: 15, delay: 1.1 },
  { x: 140, y: 45, rx: 6, ry: 12, angle: 30, delay: 1.3 },
  { x: 160, y: 25, rx: 5, ry: 10, angle: 45, delay: 1.5 }
])

const flowersData = computed(() => [
  { x: 80, y: 120, petalDist: 6, petalW: 4, petalH: 7, center: 3, delay: 1.0 },
  { x: 100, y: 90, petalDist: 7, petalW: 5, petalH: 8, center: 3.5, delay: 1.3 },
  { x: 130, y: 55, petalDist: 6, petalW: 4, petalH: 7, center: 3, delay: 1.6 },
  { x: 155, y: 30, petalDist: 5, petalW: 3.5, petalH: 6, center: 2.5, delay: 1.9 }
])

const seasonalElements = computed(() => {
  const config = seasonConfigs[currentSeason.value]
  const elements = []
  const positions = [
    { x: 50, y: 150 }, { x: 100, y: 130 }, { x: 150, y: 100 },
    { x: 120, y: 60 }, { x: 170, y: 40 }
  ]
  positions.forEach((pos, i) => {
    elements.push({
      x: pos.x,
      y: pos.y,
      emoji: config.floatingItems[i % config.floatingItems.length],
      size: 12 + Math.random() * 6,
      delay: 0.5 + i * 0.3
    })
  })
  return elements
})

const floatingElements = ref([])

const generateFloatingElements = () => {
  const config = seasonConfigs[currentSeason.value]
  const count = 20
  const elements = []
  
  for (let i = 0; i < count; i++) {
    elements.push({
      emoji: config.floatingItems[Math.floor(Math.random() * config.floatingItems.length)],
      left: Math.random() * 100,
      top: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 15 + Math.random() * 10
    })
  }
  
  floatingElements.value = elements
}

watch(() => props.season, () => {
  generateFloatingElements()
}, { immediate: true })

onMounted(() => {
  generateFloatingElements()
})
</script>

<style scoped>
.season-border {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 5;
  overflow: hidden;
}

.border-corner {
  position: absolute;
  width: 180px;
  height: 180px;
  pointer-events: none;
}

.border-corner.top-left {
  top: 0;
  left: 0;
}

.border-corner.top-right {
  top: 0;
  right: 0;
}

.border-corner.bottom-left {
  bottom: 0;
  left: 0;
}

.border-corner.bottom-right {
  bottom: 0;
  right: 0;
}

.branch-svg {
  width: 100%;
  height: 100%;
}

.branch-group .main-branch {
  fill: none;
  stroke-width: 4;
  stroke-linecap: round;
  stroke-linejoin: round;
  animation: drawBranch 2.5s ease-out forwards;
  filter: url(#glow-tl);
}

.branch-group .sub-branch {
  fill: none;
  stroke-width: 2.5;
  stroke-linecap: round;
  opacity: 0;
  animation: drawSubBranch 1.5s ease-out forwards;
}

.branch-group .sub-branch.sub-1 { animation-delay: 0.5s; }
.branch-group .sub-branch.sub-2 { animation-delay: 0.7s; }
.branch-group .sub-branch.sub-3 { animation-delay: 0.9s; }
.branch-group .sub-branch.sub-4 { animation-delay: 1.1s; }

@keyframes drawBranch {
  from {
    stroke-dasharray: 300;
    stroke-dashoffset: 300;
  }
  to {
    stroke-dasharray: 300;
    stroke-dashoffset: 0;
  }
}

@keyframes drawSubBranch {
  from {
    stroke-dasharray: 50;
    stroke-dashoffset: 50;
    opacity: 0;
  }
  to {
    stroke-dasharray: 50;
    stroke-dashoffset: 0;
    opacity: 1;
  }
}

.buds-group .bud {
  opacity: 0;
  animation: budGrow 0.8s ease-out forwards;
}

@keyframes budGrow {
  0% {
    opacity: 0;
    transform: scale(0);
  }
  50% {
    opacity: 0.8;
    transform: scale(1.3);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

.leaves-group .leaf {
  opacity: 0;
  animation: leafGrow 1.2s ease-out forwards;
}

.leaves-group .leaf-vein {
  stroke-width: 0.5;
  opacity: 0;
  animation: leafGrow 1.2s ease-out forwards;
}

@keyframes leafGrow {
  0% {
    opacity: 0;
    transform: scale(0) rotate(0deg);
  }
  60% {
    opacity: 0.7;
    transform: scale(1.1) rotate(180deg);
  }
  100% {
    opacity: 1;
    transform: scale(1) rotate(360deg);
  }
}

.flowers-group .flower {
  opacity: 0;
  animation: flowerBloom 1.5s ease-out forwards;
}

.flowers-group .petal {
  opacity: 0;
  animation: petalBloom 0.8s ease-out forwards;
}

.flowers-group .flower-center {
  opacity: 0;
  animation: centerAppear 0.5s ease-out forwards;
  animation-delay: 0.5s;
}

@keyframes flowerBloom {
  0% {
    opacity: 0;
    transform: scale(0);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes petalBloom {
  0% {
    opacity: 0;
    transform: scale(0);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes centerAppear {
  0% {
    opacity: 0;
    transform: scale(0);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

.seasonal-emoji {
  opacity: 0;
  animation: emojiAppear 1s ease-out forwards;
}

@keyframes emojiAppear {
  0% {
    opacity: 0;
    transform: scale(0) rotate(-30deg);
  }
  100% {
    opacity: 0.8;
    transform: scale(1) rotate(0deg);
  }
}

.border-edge {
  position: absolute;
}

.border-edge.top,
.border-edge.bottom {
  left: 180px;
  right: 180px;
  height: 3px;
}

.border-edge.top {
  top: 0;
}

.border-edge.bottom {
  bottom: 0;
}

.border-edge.left,
.border-edge.right {
  top: 180px;
  bottom: 180px;
  width: 3px;
}

.border-edge.left {
  left: 0;
}

.border-edge.right {
  right: 0;
}

.floating-elements {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
}

.floating-item {
  position: absolute;
  font-size: 18px;
  opacity: 0.5;
  animation: floatAround 20s ease-in-out infinite;
}

@keyframes floatAround {
  0%, 100% {
    transform: translate(0, 0) rotate(0deg);
  }
  25% {
    transform: translate(30px, -40px) rotate(90deg);
  }
  50% {
    transform: translate(-20px, -60px) rotate(180deg);
  }
  75% {
    transform: translate(-40px, -30px) rotate(270deg);
  }
}

.season-border.spring .main-branch,
.season-border.spring .sub-branch {
  stroke: url(#branchGradient-tl);
}

.season-border.spring .bud {
  fill: #A5D6A7;
}

.season-border.spring .leaf {
  fill: #66BB6A;
}

.season-border.spring .leaf-vein {
  stroke: #43A047;
}

.season-border.spring .petal {
  fill: #F48FB1;
}

.season-border.spring .flower-center {
  fill: #FFD54F;
}

.season-border.spring .border-edge {
  background: linear-gradient(90deg, transparent, rgba(244, 143, 177, 0.5), transparent);
}

.season-border.summer .main-branch,
.season-border.summer .sub-branch {
  stroke: url(#branchGradient-tl);
}

.season-border.summer .bud {
  fill: #81C784;
}

.season-border.summer .leaf {
  fill: #43A047;
}

.season-border.summer .leaf-vein {
  stroke: #2E7D32;
}

.season-border.summer .petal {
  fill: #FFD54F;
}

.season-border.summer .flower-center {
  fill: #FF8F00;
}

.season-border.summer .border-edge {
  background: linear-gradient(90deg, transparent, rgba(129, 199, 132, 0.5), transparent);
}

.season-border.autumn .main-branch,
.season-border.autumn .sub-branch {
  stroke: url(#branchGradient-tl);
}

.season-border.autumn .bud {
  fill: #FFB74D;
}

.season-border.autumn .leaf {
  fill: #FF8A65;
}

.season-border.autumn .leaf-vein {
  stroke: #E64A19;
}

.season-border.autumn .petal {
  fill: #FF7043;
}

.season-border.autumn .flower-center {
  fill: #D84315;
}

.season-border.autumn .border-edge {
  background: linear-gradient(90deg, transparent, rgba(255, 138, 101, 0.5), transparent);
}

.season-border.winter .main-branch,
.season-border.winter .sub-branch {
  stroke: url(#branchGradient-tl);
}

.season-border.winter .bud {
  fill: #B0BEC5;
}

.season-border.winter .leaf {
  fill: #90A4AE;
}

.season-border.winter .leaf-vein {
  stroke: #607D8B;
}

.season-border.winter .petal {
  fill: #E3F2FD;
}

.season-border.winter .flower-center {
  fill: #B3E5FC;
}

.season-border.winter .border-edge {
  background: linear-gradient(90deg, transparent, rgba(176, 190, 197, 0.5), transparent);
}

.season-border.winter .floating-item {
  opacity: 0.7;
  animation: snowFall 10s linear infinite;
}

@keyframes snowFall {
  0% {
    transform: translateY(-20px) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 0.7;
  }
  90% {
    opacity: 0.7;
  }
  100% {
    transform: translateY(100vh) rotate(360deg);
    opacity: 0;
  }
}
</style>

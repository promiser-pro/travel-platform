<template>
  <div>
    <h1>简单测试</h1>
    <button @click="test">点击测试</button>
    <p>{{ message }}</p>
  </div>
</template>

<script>
export default {
  data() {
    return {
      message: 'Hello World'
    }
  },
  methods: {
    test() {
      this.message = 'Button clicked!'
      alert('Button clicked!')
      console.log('Button clicked!')
    }
  }
}
</script>
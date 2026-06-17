// 图片懒加载工具
const lazyLoadUtils = {
  // 初始化懒加载
  initLazyLoad() {
    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = entry.target;
            const src = img.dataset.src;
            
            if (src) {
              img.src = src;
              img.classList.remove('lazy');
              imageObserver.unobserve(img);
            }
          }
        });
      }, {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
      });

      // 观察所有带有lazy类的图片
      document.querySelectorAll('img.lazy').forEach((img) => {
        imageObserver.observe(img);
      });
    } else {
      // 降级方案：使用滚动事件
      this.fallbackLazyLoad();
    }
  },

  // 降级方案：使用滚动事件
  fallbackLazyLoad() {
    const lazyImages = document.querySelectorAll('img.lazy');
    
    const loadLazyImages = () => {
      lazyImages.forEach((img) => {
        const rect = img.getBoundingClientRect();
        if (rect.top <= window.innerHeight && rect.bottom >= 0) {
          const src = img.dataset.src;
          if (src) {
            img.src = src;
            img.classList.remove('lazy');
          }
        }
      });
    };

    // 初始加载
    loadLazyImages();

    // 滚动时加载
    window.addEventListener('scroll', loadLazyImages);
    window.addEventListener('resize', loadLazyImages);
  },

  // 为图片添加懒加载属性
  addLazyLoad(img, src) {
    img.classList.add('lazy');
    img.dataset.src = src;
    img.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"%3E%3Crect width="100" height="100" fill="%23f0f0f0"/%3E%3C/svg%3E';
  },

  // 批量处理图片懒加载
  processLazyImages(images) {
    images.forEach((img) => {
      if (img.dataset.src) {
        this.addLazyLoad(img, img.dataset.src);
      }
    });
  }
};

export default lazyLoadUtils;
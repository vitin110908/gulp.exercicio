// Gallery Application
const GalleryApp = (function() {
  'use strict';

  // Configuration
  const config = {
    animationDuration: 300,
    lazyLoadOffset: 100,
    maxZoom: 3,
    minZoom: 1
  };

  // State
  let currentIndex = 0;
  let isModalOpen = false;
  let zoomLevel = 1;

  // DOM Elements
  const elements = {
    gallery: document.querySelector('.gallery'),
    modal: document.querySelector('.modal'),
    modalImage: document.querySelector('.modal__image'),
    prevBtn: document.querySelector('.modal__prev'),
    nextBtn: document.querySelector('.modal__next'),
    closeBtn: document.querySelector('.modal__close')
  };

  // Utility functions
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  // Image lazy loading
  function lazyLoadImages() {
    const images = document.querySelectorAll('img[data-src]');
    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
          observer.unobserve(img);
        }
      });
    }, { rootMargin: `${config.lazyLoadOffset}px` });

    images.forEach(img => imageObserver.observe(img));
  }

  // Modal functions
  function openModal(index) {
    currentIndex = index;
    isModalOpen = true;
    updateModalImage();
    elements.modal.classList.add('modal--active');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    isModalOpen = false;
    zoomLevel = 1;
    elements.modal.classList.remove('modal--active');
    document.body.style.overflow = '';
  }

  function updateModalImage() {
    const items = document.querySelectorAll('.gallery__item img');
    if (items[currentIndex]) {
      elements.modalImage.src = items[currentIndex].src;
      elements.modalImage.alt = items[currentIndex].alt;
    }
  }

  function navigateModal(direction) {
    const items = document.querySelectorAll('.gallery__item img');
    currentIndex = (currentIndex + direction + items.length) % items.length;
    updateModalImage();
  }

  // Zoom functionality
  function handleZoom(event) {
    if (!isModalOpen) return;
    event.preventDefault();
    const delta = event.deltaY > 0 ? -0.1 : 0.1;
    zoomLevel = Math.min(Math.max(zoomLevel + delta, config.minZoom), config.maxZoom);
    elements.modalImage.style.transform = `scale(${zoomLevel})`;
  }

  // Keyboard navigation
  function handleKeyboard(event) {
    if (!isModalOpen) return;
    switch(event.key) {
      case 'ArrowLeft':
        navigateModal(-1);
        break;
      case 'ArrowRight':
        navigateModal(1);
        break;
      case 'Escape':
        closeModal();
        break;
      case '+':
        zoomLevel = Math.min(zoomLevel + 0.2, config.maxZoom);
        elements.modalImage.style.transform = `scale(${zoomLevel})`;
        break;
      case '-':
        zoomLevel = Math.max(zoomLevel - 0.2, config.minZoom);
        elements.modalImage.style.transform = `scale(${zoomLevel})`;
        break;
    }
  }

  // Event listeners
  function bindEvents() {
    if (elements.gallery) {
      elements.gallery.addEventListener('click', function(e) {
        const item = e.target.closest('.gallery__item');
        if (item) {
          const items = document.querySelectorAll('.gallery__item');
          const index = Array.from(items).indexOf(item);
          openModal(index);
        }
      });
    }

    if (elements.closeBtn) {
      elements.closeBtn.addEventListener('click', closeModal);
    }

    if (elements.prevBtn) {
      elements.prevBtn.addEventListener('click', () => navigateModal(-1));
    }

    if (elements.nextBtn) {
      elements.nextBtn.addEventListener('click', () => navigateModal(1));
    }

    if (elements.modal) {
      elements.modal.addEventListener('click', function(e) {
        if (e.target === elements.modal) closeModal();
      });
    }

    document.addEventListener('keydown', handleKeyboard);
    document.addEventListener('wheel', throttle(handleZoom, 50), { passive: false });
    window.addEventListener('resize', debounce(lazyLoadImages, 200));
  }

  // Initialize
  function init() {
    lazyLoadImages();
    bindEvents();
    console.log('GalleryApp initialized successfully');
  }

  // Public API
  return {
    init,
    openModal,
    closeModal,
    navigate: navigateModal
  };
})();

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', GalleryApp.init);

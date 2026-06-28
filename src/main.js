import './style.css'

document.addEventListener('DOMContentLoaded', () => {
  initVariantSwitcher();
  initMobileMenu();
  initIntersectionObserver();
  initStatsCounter();
});

// 1. STITCH VARIANT SWITCHER LOGIC
function initVariantSwitcher() {
  const toggleBtn = document.getElementById('switcher-toggle');
  const menu = document.getElementById('switcher-menu');
  
  if (toggleBtn && menu) {
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isHidden = menu.classList.contains('hidden');
      if (isHidden) {
        menu.classList.remove('hidden');
        // Let animation play in next frame
        setTimeout(() => {
          menu.classList.remove('scale-95', 'opacity-0');
          menu.classList.add('scale-100', 'opacity-100');
        }, 10);
      } else {
        closeSwitcher();
      }
    });

    document.addEventListener('click', (e) => {
      if (!menu.contains(e.target) && e.target !== toggleBtn) {
        closeSwitcher();
      }
    });
  }

  function closeSwitcher() {
    if (menu) {
      menu.classList.remove('scale-100', 'opacity-100');
      menu.classList.add('scale-95', 'opacity-0');
      setTimeout(() => {
        menu.classList.add('hidden');
      }, 300);
    }
  }

  // Highlight active variant
  const currentPath = window.location.pathname;
  let activeVariant = 'main';
  if (currentPath.includes('modern-corporate')) activeVariant = 'modern-corporate';
  else if (currentPath.includes('tech-first')) activeVariant = 'tech-first';
  else if (currentPath.includes('info-hub')) activeVariant = 'info-hub';

  document.querySelectorAll('.switcher-item').forEach(item => {
    if (item.getAttribute('data-variant') === activeVariant) {
      item.classList.add('bg-surface-container', 'text-primary', 'font-bold');
      const activeIcon = item.querySelector('.active-icon');
      if (activeIcon) activeIcon.classList.remove('hidden');
    }
  });
}

// 2. MOBILE MENU DRAWER LOGIC
function initMobileMenu() {
  const menuButtons = document.querySelectorAll('header span.material-symbols-outlined');
  menuButtons.forEach(btn => {
    if (btn.textContent.trim() === 'menu') {
      btn.addEventListener('click', () => {
        // Toggle mobile drawer
        let drawer = document.getElementById('mobile-drawer');
        if (!drawer) {
          drawer = createMobileDrawer();
        }
        drawer.classList.remove('translate-x-full');
      });
    }
  });
}

function createMobileDrawer() {
  const drawer = document.createElement('div');
  drawer.id = 'mobile-drawer';
  drawer.className = 'fixed inset-y-0 right-0 w-80 bg-white shadow-2xl z-[10000] p-8 transition-transform duration-300 transform translate-x-full flex flex-col justify-between border-l border-outline-variant/30 font-label-md';
  
  // Extract links from header
  const navLinks = Array.from(document.querySelectorAll('header nav a')).map(a => {
    return `<a class="text-lg text-primary hover:text-deep-maroon border-b border-outline-variant/20 py-3" href="${a.href}">${a.textContent}</a>`;
  }).join('');

  const applyBtn = document.querySelector('header nav button');
  const applyHtml = applyBtn ? `<button class="w-full bg-deep-maroon text-white py-4 rounded-lg font-label-md mt-6">${applyBtn.textContent}</button>` : '';

  drawer.innerHTML = `
    <div class="flex flex-col">
      <div class="flex justify-between items-center mb-8 border-b pb-4">
        <span class="font-bold text-primary">Menu</span>
        <button id="close-drawer" class="material-symbols-outlined text-primary text-2xl hover:text-deep-maroon">close</button>
      </div>
      <nav class="flex flex-col gap-2">
        ${navLinks}
      </nav>
    </div>
    <div>
      ${applyHtml}
    </div>
  `;

  document.body.appendChild(drawer);

  drawer.querySelector('#close-drawer').addEventListener('click', () => {
    drawer.classList.add('translate-x-full');
  });

  // Close when clicking backdrop
  const backdrop = document.createElement('div');
  backdrop.id = 'drawer-backdrop';
  backdrop.className = 'fixed inset-0 bg-black/30 z-[9999] hidden';
  document.body.appendChild(backdrop);

  const observer = new MutationObserver(() => {
    if (drawer.classList.contains('translate-x-full')) {
      backdrop.classList.add('hidden');
    } else {
      backdrop.classList.remove('hidden');
    }
  });
  observer.observe(drawer, { attributes: true, attributeFilter: ['class'] });

  backdrop.addEventListener('click', () => {
    drawer.classList.add('translate-x-full');
  });

  return drawer;
}

// 3. INTERSECTION OBSERVER ANIMATIONS
function initIntersectionObserver() {
  const revealOptions = {
    threshold: 0.05,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('opacity-100', 'translate-y-0');
        entry.target.classList.remove('opacity-0', 'translate-y-12', 'translate-y-10', 'translate-y-4');
        observer.unobserve(entry.target);
      }
    });
  }, revealOptions);

  document.querySelectorAll('section').forEach(section => {
    section.classList.add('transition-all', 'duration-1000', 'opacity-0', 'translate-y-12', 'ease-out');
    observer.observe(section);
  });
}

// 4. INCREMENTING STATS COUNTER ANIMATION
function initStatsCounter() {
  const statsElements = document.querySelectorAll('.stats-number, .text-display-lg.text-prestige-gold, .text-display-lg.text-deep-maroon');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statsElements.forEach(elem => {
    const text = elem.textContent.trim();
    // Parse value. E.g., "26+", "8,090", "24k+", "15.7", "122L", "82.11%"
    const numberMatch = text.match(/[\d,.]+/);
    if (numberMatch) {
      const rawNum = numberMatch[0].replace(/,/g, '');
      const parsedVal = parseFloat(rawNum);
      if (!isNaN(parsedVal)) {
        elem.setAttribute('data-target-value', parsedVal);
        elem.setAttribute('data-original-text', text);
        // Temporarily clear or set to 0
        elem.textContent = text.replace(numberMatch[0], '0');
        observer.observe(elem);
      }
    }
  });
}

function animateCounter(elem) {
  const target = parseFloat(elem.getAttribute('data-target-value'));
  const originalText = elem.getAttribute('data-original-text');
  const numberString = originalText.match(/[\d,.]+/)[0];
  const isDecimal = numberString.includes('.');
  const isComma = originalText.includes(',');

  let current = 0;
  const duration = 1500; // 1.5s
  const stepTime = 16; // ~60fps
  const totalSteps = duration / stepTime;
  const increment = target / totalSteps;
  
  let step = 0;
  const interval = setInterval(() => {
    current += increment;
    step++;
    
    if (step >= totalSteps || current >= target) {
      elem.textContent = originalText;
      clearInterval(interval);
    } else {
      let displayVal = current;
      if (isDecimal) {
        displayVal = current.toFixed(isDecimal ? numberString.split('.')[1].length : 0);
      } else {
        displayVal = Math.floor(current);
      }
      
      if (isComma) {
        displayVal = displayVal.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
      }
      
      elem.textContent = originalText.replace(numberString, displayVal);
    }
  }, stepTime);
}

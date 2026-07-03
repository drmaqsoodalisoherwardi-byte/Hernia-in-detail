/* ============================================================
   HERNIA VIVA NOTES — Interactive Functionality
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  // ===== Background Particles =====
  const particlesContainer = document.getElementById('bgParticles');
  const PARTICLE_COUNT = 25;
  const colors = [
    'rgba(74, 138, 244, 0.15)',
    'rgba(167, 139, 250, 0.12)',
    'rgba(34, 211, 238, 0.10)',
    'rgba(52, 211, 153, 0.08)',
  ];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const particle = document.createElement('div');
    particle.classList.add('particle');
    const size = Math.random() * 4 + 2;
    const color = colors[Math.floor(Math.random() * colors.length)];
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.background = color;
    particle.style.animationDuration = `${Math.random() * 20 + 15}s`;
    particle.style.animationDelay = `${Math.random() * 15}s`;
    particlesContainer.appendChild(particle);
  }

  // ===== Reading Progress Bar =====
  const progressBar = document.getElementById('readingProgress');
  const updateProgress = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = `${progress}%`;
  };

  // ===== Search Container Scroll State =====
  const searchContainer = document.getElementById('searchContainer');
  const updateSearchScroll = () => {
    if (window.scrollY > 100) {
      searchContainer.classList.add('scrolled');
    } else {
      searchContainer.classList.remove('scrolled');
    }
  };

  // ===== Intersection Observer for TOC Active State =====
  const sections = document.querySelectorAll('.section');
  const tocLinks = document.querySelectorAll('.toc-link');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const sectionId = entry.target.id;
        tocLinks.forEach((link) => {
          link.classList.toggle('active', link.dataset.section === sectionId);
        });
      }
    });
  }, {
    rootMargin: '-80px 0px -60% 0px',
    threshold: 0,
  });

  sections.forEach((section) => sectionObserver.observe(section));

  // ===== Intersection Observer for Topic Fade-In =====
  const topics = document.querySelectorAll('.topic');
  const topicObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        topicObserver.unobserve(entry.target);
      }
    });
  }, {
    rootMargin: '0px 0px -50px 0px',
    threshold: 0.05,
  });

  topics.forEach((topic) => topicObserver.observe(topic));

  // ===== TOC Link Click — Smooth Scroll =====
  tocLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('href').slice(1);
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Close mobile TOC
        toc.classList.remove('open');
      }
    });
  });

  // ===== Back to Top =====
  document.getElementById('backToTop').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ===== Mobile TOC Toggle =====
  const toc = document.getElementById('toc');
  const tocToggle = document.getElementById('tocToggle');
  tocToggle.addEventListener('click', () => {
    toc.classList.toggle('open');
  });

  // Close TOC when clicking outside on mobile
  document.addEventListener('click', (e) => {
    if (toc.classList.contains('open') && !toc.contains(e.target) && !tocToggle.contains(e.target)) {
      toc.classList.remove('open');
    }
  });

  // ===== Search Functionality =====
  const searchInput = document.getElementById('searchInput');
  const searchClear = document.getElementById('searchClear');
  const searchResultsCount = document.getElementById('searchResultsCount');
  const searchShortcut = document.getElementById('searchShortcut');

  // Keyboard shortcut Ctrl+K
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      searchInput.focus();
    }
    if (e.key === 'Escape' && document.activeElement === searchInput) {
      searchInput.blur();
      clearSearch();
    }
  });

  let searchTimeout;
  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(performSearch, 200);

    // Show/hide clear button
    if (searchInput.value.trim()) {
      searchClear.classList.add('visible');
      searchShortcut.style.display = 'none';
    } else {
      searchClear.classList.remove('visible');
      searchShortcut.style.display = '';
    }
  });

  searchClear.addEventListener('click', clearSearch);

  function clearSearch() {
    searchInput.value = '';
    searchClear.classList.remove('visible');
    searchShortcut.style.display = '';
    searchResultsCount.textContent = '';

    // Remove all highlights
    document.querySelectorAll('mark.search-highlight').forEach((mark) => {
      const parent = mark.parentNode;
      parent.replaceChild(document.createTextNode(mark.textContent), mark);
      parent.normalize();
    });

    // Show all topics and sections
    document.querySelectorAll('.topic').forEach((t) => t.classList.remove('search-hidden'));
    document.querySelectorAll('.section').forEach((s) => s.classList.remove('search-hidden'));
  }

  function performSearch() {
    const query = searchInput.value.trim().toLowerCase();

    // Clear previous highlights
    document.querySelectorAll('mark.search-highlight').forEach((mark) => {
      const parent = mark.parentNode;
      parent.replaceChild(document.createTextNode(mark.textContent), mark);
      parent.normalize();
    });

    if (!query || query.length < 2) {
      searchResultsCount.textContent = '';
      document.querySelectorAll('.topic').forEach((t) => t.classList.remove('search-hidden'));
      document.querySelectorAll('.section').forEach((s) => s.classList.remove('search-hidden'));
      return;
    }

    let matchCount = 0;

    // Process each topic
    topics.forEach((topic) => {
      const text = topic.textContent.toLowerCase();
      if (text.includes(query)) {
        topic.classList.remove('search-hidden');
        topic.classList.add('visible'); // ensure visible
        matchCount++;
        highlightText(topic, query);
      } else {
        topic.classList.add('search-hidden');
      }
    });

    // Hide sections with all topics hidden
    sections.forEach((section) => {
      const visibleTopics = section.querySelectorAll('.topic:not(.search-hidden)');
      if (visibleTopics.length === 0) {
        section.classList.add('search-hidden');
      } else {
        section.classList.remove('search-hidden');
      }
    });

    searchResultsCount.textContent = matchCount > 0
      ? `${matchCount} topic${matchCount !== 1 ? 's' : ''} found`
      : 'No results found';
  }

  function highlightText(container, query) {
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null, false);
    const textNodes = [];
    while (walker.nextNode()) {
      textNodes.push(walker.currentNode);
    }

    textNodes.forEach((node) => {
      const text = node.textContent;
      const lowerText = text.toLowerCase();
      const index = lowerText.indexOf(query);

      if (index === -1) return;

      // Only highlight the first occurrence per text node to keep things clean
      const before = text.substring(0, index);
      const match = text.substring(index, index + query.length);
      const after = text.substring(index + query.length);

      const frag = document.createDocumentFragment();
      if (before) frag.appendChild(document.createTextNode(before));

      const mark = document.createElement('mark');
      mark.classList.add('search-highlight');
      mark.textContent = match;
      frag.appendChild(mark);

      if (after) frag.appendChild(document.createTextNode(after));

      node.parentNode.replaceChild(frag, node);
    });
  }

  // ===== Scroll Event Listener (throttled) =====
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        updateProgress();
        updateSearchScroll();
        ticking = false;
      });
      ticking = true;
    }
  });

  // Initial calls
  updateProgress();
  updateSearchScroll();
});

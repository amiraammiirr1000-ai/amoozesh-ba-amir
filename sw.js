const CACHE = 'danarestan-v146';
// Reinstall this worker to refresh the full bilingual dictionary asset.
const PDF_ASSETS = [...Array.from({length:6},(_,i)=>['./assets/pdfs/primary-grade-'+(i+1)+'-english-reader.pdf','./assets/pdfs/primary-grade-'+(i+1)+'-science-workbook.pdf','./assets/pdfs/primary-grade-'+(i+1)+'-persian-writing.pdf']).flat(), ...Array.from({length:5},(_,i)=>'./assets/pdfs/primary-grade-'+(i+1)+'-math-pack.pdf'), ...Array.from({length:26},(_,i)=>'./assets/pdfs/grade6-lesson-'+String(i+1).padStart(2,'0')+'.pdf'), ...Array.from({length:7},(_,i)=>'./assets/pdfs/grade6-chapter-'+(i+1)+'.pdf')];
const ASSETS = ['./', './index.html', './privacy.html', './manifest.webmanifest', './icon.svg', './assets/illustrations/hero-learning.svg', './assets/illustrations/hero-library-gold.svg', './assets/illustrations/folder-classroom.svg', './assets/illustrations/folder-english.svg', './assets/illustrations/folder-dictionary.svg', './assets/illustrations/folder-tests.svg', './assets/illustrations/folder-tools.svg', './assets/illustrations/folder-resources.svg', './assets/illustrations/math-lab.svg', './assets/illustrations/math-lab-premium.svg', './assets/illustrations/english-world.svg', './assets/illustrations/worksheets-studio.svg', './study-hero.svg', './art-math.svg', './art-english.svg', './art-science.svg', './primary-grades-v1.js', './primary-grade-extension-v1.js', './primary-cross-curricular-v1.js', './primary-resource-center-v1.js', './app-home-v2.js', './app-home-v3.js', './danarestan-home-v27.js', './danarestan-reference-v28.js', './dictionary-openjam.js', './app-tree-menu.js', './english-hybrid-library-v1.js', './english-dictionary-search-refinement-v1.js', './biamoz-library.js', './visual-polish-v14.css', './visual-polish-v15.css', './visual-polish-v16.css', './home-refresh-v17.css', './support-center-v1.css', './visual-polish-v18.css', './visual-polish-v19.css', './visual-identity-v20.css', './visual-polish-v21.css', './danarestan-premium-v22.css', './danarestan-design-v23.css', './danarestan-design-v24.css', './danarestan-mobile-v25.css', './danarestan-english-typography-v26.css', './danarestan-ui-v27.css', './danarestan-reference-v28.css', './learning-tools-grade-v2.css', './desktop-workspace-v1.css', './desktop-workspace-v1.js', './learning-tools-grade-v2.js', './support-center-v1.js', './subscriptions-v1.js', './subscriptions-v1.css', './global-toolbar-v1.js', './video-library-v1.js', './online-classroom-v1.js', './online-classroom-v2.js', './online-assessment-v1.js', './backup-restore-v2.js', './backend-config.js', './auth.js', './guided-onboarding-v1.js', './english-studio-v3.js', './math-game-engine-v2.js', './math-worksheets-v2.js','./worksheet-quality-v3.js', './primary-worksheet-studio-v1.js', './math-lesson-depth-v1.js', './navigation-history-v2.js', './learning-tools-suite-v1.js', './whiteboard-pro-v1.js', './dictionary-unified-v1.js', './dictionary-lookup-v2.js', './persian-dictionary-inapp-v1.js', './grade6-ch1-worksheet-pack.js', './grade6-pdf-library-v1.js', './official-book-catalog-v1.js', './pdf-library-viewer-v1.js', './student-growth-suite-v1.js', './group-progress-board-v1.js', './smart-tutor-input-v1.js', './504-essential-words.json', ...PDF_ASSETS];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.includes('/api/') || url.pathname.endsWith('/health')) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      if (response.ok) caches.open(CACHE).then(cache => cache.put('./index.html', response.clone()));
      return response;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  event.respondWith(caches.match(request,{ignoreSearch:true}).then(cached => cached || fetch(request).then(response => {
    if (response.ok) caches.open(CACHE).then(cache => cache.put(request, response.clone()));
    return response;
  })));
});
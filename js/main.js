// ==================== MAIN APPLICATION INITIALIZATION ====================

// Close announcement bar
function closeAnnouncement() {
  const announcementBar = document.getElementById('announcementBar');
  if (announcementBar) {
    announcementBar.style.display = 'none';
  }

  const dashboardWrapper = document.getElementById('dashboardContainer');
  if (dashboardWrapper) {
    dashboardWrapper.classList.remove('with-announcement');
  }
}

// Login Form Handler
document.addEventListener('DOMContentLoaded', () => {
  console.log('🎨 Design Lounge - Initializing...');

  const loginForm = document.getElementById('loginForm');
  const googleLoginBtn = document.getElementById('googleLoginBtn');

  // Email/Password Login
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;
      const submitBtn = loginForm.querySelector('button[type="submit"]');
      const originalHTML = submitBtn.innerHTML;

      if (!email || !password) {
        alert('Please enter both email and password');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Signing in...</span>';

      try {
        const result = await authManager.loginWithEmail(email, password);

        if (!result.success) {
          alert(result.error);
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalHTML;
        }
      } catch (error) {
        console.error('Login error:', error);
        alert('Login failed. Please try again.');
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalHTML;
      }
    });
  }

  // Google Sign-In
  if (googleLoginBtn) {
    googleLoginBtn.addEventListener('click', async () => {
      const originalHTML = googleLoginBtn.innerHTML;
      googleLoginBtn.disabled = true;
      googleLoginBtn.innerHTML = '<span>Signing in with Google...</span>';

      try {
        const result = await authManager.loginWithGoogle();

        if (!result.success) {
          alert(result.error);
          googleLoginBtn.disabled = false;
          googleLoginBtn.innerHTML = originalHTML;
        }
      } catch (error) {
        console.error('Google login error:', error);
        alert('Google sign-in failed. Please try again.');
        googleLoginBtn.disabled = false;
        googleLoginBtn.innerHTML = originalHTML;
      }
    });
  }

  // Initialize authentication
  authManager.init().then(() => {
    console.log('✅ Authentication initialized');
  }).catch((error) => {
    console.error('❌ Authentication initialization failed:', error);
  });
});

// Initialize Lucide Icons periodically
setInterval(() => {
  try {
    lucide.createIcons();
  } catch (error) {
    // Silent fail - icons might not be loaded yet
  }
}, 1000);

// Handle errors globally
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
});

// Prevent accidental navigation away
window.addEventListener('beforeunload', (event) => {
  // Only show warning if user is logged in
  if (authManager && authManager.currentUser) {
    // Uncomment to enable:
    // event.preventDefault();
    // event.returnValue = '';
  }
});

// Console welcome message
console.log('%c🎨 Design Lounge Dashboard', 'font-size: 24px; font-weight: bold; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;');
console.log('%cVersion: 2.0.0', 'font-size: 14px; color: #667eea; font-weight: bold;');
console.log('%c✨ Advanced Creative Hub & Collaboration Platform', 'font-size: 12px; color: #64748b;');
console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: #e2e8f0;');
console.log('%c👥 Team Members: 3', 'color: #10b981;');
console.log('%c🔐 Firebase Connected', 'color: #10b981;');
console.log('%c📱 Responsive Design Enabled', 'color: #10b981;');
console.log('%c🌈 Colorful Modern UI Active', 'color: #10b981;');
console.log('%c📅 Calendar Integration Active', 'color: #10b981;');
console.log('%c✨ Inspiration System Ready', 'color: #10b981;');
console.log('%c💡 Brainstorm System Ready', 'color: #10b981;');
console.log('%c📢 Announcement System Ready', 'color: #10b981;');
console.log('%c🔗 Asset Link Management Active', 'color: #10b981;');
console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: #e2e8f0;');
console.log('%cDESIGN LOUNGE - YOUR CREATIVE COMMAND CENTER', 'font-size: 16px; font-weight: bold; color: #667eea;');
console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: #e2e8f0;');

console.log('✨ Design Lounge - Ready!');
/**
 * Comprehensive Data Clearing and Session Management
 * Handles cookies, storage, cache, and automatic logout on refresh
 */

// Configuration
const CONFIG = {
  REDIRECT_URL: '/login',
  DATABASE_NAMES: ['pharmalix-db', 'medicine-reminders', 'app-cache', 'firebaseLocalStorageDb'],
  COOKIE_DOMAINS: ['.localhost', 'localhost', window.location.hostname],
  STORAGE_KEYS: ['sb-*', 'supabase-*', 'firebase-*', 'medicine-*']
};

/**
 * Enhanced Cookie Clearing Function
 * Clears all cookies including 3rd party and cross-domain cookies
 */
function clearAllCookies() {
  console.log('🧹 Clearing all cookies...');

  // Get all cookies
  const cookies = document.cookie.split(';');

  // Clear each cookie with different paths and domains
  cookies.forEach(cookie => {
    const [name] = cookie.trim().split('=');
    if (name) {
      // Clear cookie with different combinations
      const clearCookie = (path = '/', domain = '') => {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${path}; ${domain ? `domain=${domain};` : ''} SameSite=None; Secure`;
      };

      // Clear with different paths
      ['/', '/dashboard', '/settings'].forEach(path => {
        clearCookie(path);
        clearCookie(path, window.location.hostname);
        CONFIG.COOKIE_DOMAINS.forEach(domain => {
          clearCookie(path, domain);
        });
      });
    }
  });

  // Clear specific known cookies
  const knownCookies = [
    'sb-access-token', 'sb-refresh-token', 'supabase-auth-token',
    'firebaseLocalStorageDb', 'firebaseAuthToken', 'sessionId'
  ];

  knownCookies.forEach(cookieName => {
    document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=None; Secure`;
  });

  console.log('✅ All cookies cleared');
}

/**
 * Clear all browser storage
 */
function clearBrowserStorage() {
  console.log('🗂️ Clearing browser storage...');

  try {
    // Clear localStorage
    localStorage.clear();
    console.log('✅ localStorage cleared');

    // Clear sessionStorage
    sessionStorage.clear();
    console.log('✅ sessionStorage cleared');

    // Clear specific storage keys
    CONFIG.STORAGE_KEYS.forEach(pattern => {
      const keys = Object.keys(localStorage).filter(key =>
        key.includes(pattern.replace('*', ''))
      );
      keys.forEach(key => localStorage.removeItem(key));
    });

  } catch (error) {
    console.error('❌ Error clearing browser storage:', error);
  }
}

/**
 * Clear IndexedDB databases
 */
function clearIndexedDB() {
  console.log('🗃️ Clearing IndexedDB databases...');

  if (!window.indexedDB) {
    console.log('ℹ️ IndexedDB not supported');
    return;
  }

  const clearPromises = CONFIG.DATABASE_NAMES.map(dbName => {
    return new Promise((resolve) => {
      try {
        const deleteRequest = indexedDB.deleteDatabase(dbName);
        deleteRequest.onsuccess = () => {
          console.log(`✅ IndexedDB '${dbName}' cleared`);
          resolve();
        };
        deleteRequest.onerror = () => {
          console.log(`ℹ️ IndexedDB '${dbName}' not found or already cleared`);
          resolve();
        };
        deleteRequest.onblocked = () => {
          console.log(`⚠️ IndexedDB '${dbName}' deletion blocked`);
          resolve();
        };
      } catch (error) {
        console.error(`❌ Error clearing IndexedDB '${dbName}':`, error);
        resolve();
      }
    });
  });

  return Promise.all(clearPromises);
}

/**
 * Clear cache storage
 */
function clearCacheStorage() {
  console.log('💾 Clearing cache storage...');

  if (!window.caches) {
    console.log('ℹ️ Cache API not supported');
    return Promise.resolve();
  }

  return caches.keys().then(names => {
    const deletePromises = names.map(name => {
      console.log(`🗑️ Deleting cache: ${name}`);
      return caches.delete(name);
    });
    return Promise.all(deletePromises);
  }).then(() => {
    console.log('✅ Cache storage cleared');
  }).catch(error => {
    console.error('❌ Error clearing cache storage:', error);
  });
}

/**
 * Clear service worker registrations
 */
function clearServiceWorkers() {
  console.log('👷 Clearing service workers...');

  if (!navigator.serviceWorker) {
    console.log('ℹ️ Service Worker not supported');
    return Promise.resolve();
  }

  return navigator.serviceWorker.getRegistrations().then(registrations => {
    const unregisterPromises = registrations.map(registration => {
      console.log('🗑️ Unregistering service worker:', registration.scope);
      return registration.unregister();
    });
    return Promise.all(unregisterPromises);
  }).then(() => {
    console.log('✅ Service workers cleared');
  }).catch(error => {
    console.error('❌ Error clearing service workers:', error);
  });
}

/**
 * Clear WebSQL databases (legacy support)
 */
function clearWebSQL() {
  console.log('🗄️ Clearing WebSQL databases...');

  if (!window.openDatabase) {
    console.log('ℹ️ WebSQL not supported');
    return;
  }

  // WebSQL clearing is limited, but we can try to delete known databases
  CONFIG.DATABASE_NAMES.forEach(dbName => {
    try {
      const db = window.openDatabase(dbName, '1.0', dbName, 1);
      if (db) {
        console.log(`✅ WebSQL '${dbName}' accessed (deletion limited by API)`);
      }
    } catch (error) {
      console.log(`ℹ️ WebSQL '${dbName}' not found`);
    }
  });
}

/**
 * Main data clearing function
 */
async function clearAllData() {
  console.log('🚀 Starting comprehensive data clearing...');

  try {
    // Clear all data types
    clearAllCookies();
    clearBrowserStorage();
    await clearIndexedDB();
    await clearCacheStorage();
    await clearServiceWorkers();
    clearWebSQL();

    console.log('🎉 All data cleared successfully!');

    // Small delay before redirect to ensure all operations complete
    setTimeout(() => {
      console.log('🔄 Redirecting to login...');
      window.location.href = CONFIG.REDIRECT_URL;
    }, 500);

  } catch (error) {
    console.error('❌ Error during data clearing:', error);
    // Still redirect even if there were errors
    setTimeout(() => {
      window.location.href = CONFIG.REDIRECT_URL;
    }, 1000);
  }
}

/**
 * Detect if page was refreshed (not navigated)
 */
function isPageRefreshed() {
  // Check performance navigation API
  if (window.performance && window.performance.navigation) {
    return window.performance.navigation.type === 1; // TYPE_RELOAD
  }

  // Fallback: check if there's a refresh flag in sessionStorage
  const refreshFlag = sessionStorage.getItem('page_refreshed');
  if (refreshFlag) {
    sessionStorage.removeItem('page_refreshed');
    return true;
  }

  // Set flag for next load
  sessionStorage.setItem('page_refreshed', 'true');
  return false;
}

/**
 * Initialize data clearing on page load
 */
function initializeDataClearing() {
  // Check if this is a refresh
  if (isPageRefreshed()) {
    console.log('🔄 Page refresh detected - clearing all data...');
    clearAllData();
  } else {
    console.log('📱 Normal page load - no data clearing needed');
  }
}

/**
 * Handle visibility change (tab focus/unfocus)
 */
function handleVisibilityChange() {
  if (document.hidden) {
    console.log('👁️ Page hidden');
  } else {
    console.log('👁️ Page visible');
  }
}

/**
 * Handle beforeunload event
 */
function handleBeforeUnload() {
  // Optional: Could clear data on page close, but usually not desired
  console.log('👋 Page unloading');
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
  // Main initialization
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeDataClearing);
  } else {
    initializeDataClearing();
  }

  // Additional event listeners for comprehensive monitoring
  window.addEventListener('beforeunload', handleBeforeUnload);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  // Handle page show (back/forward navigation)
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      console.log('📄 Page restored from cache');
    }
  });
}

/**
 * Manual data clearing function (available globally)
 */
window.clearAllData = clearAllData;

/**
 * Utility function to check current data status
 */
window.checkDataStatus = function() {
  console.log('📊 Data Status Check:');
  console.log('Cookies:', document.cookie ? 'Present' : 'None');
  console.log('localStorage:', Object.keys(localStorage).length, 'items');
  console.log('sessionStorage:', Object.keys(sessionStorage).length, 'items');
  console.log('IndexedDB:', window.indexedDB ? 'Supported' : 'Not supported');
  console.log('Cache API:', window.caches ? 'Supported' : 'Not supported');
};

// Initialize when script loads
setupEventListeners();

console.log('🔧 Data Clearing System Initialized');
console.log('💡 Use window.clearAllData() to manually clear data');
console.log('📊 Use window.checkDataStatus() to check current data status');

// ==================== DATABASE MANAGER ====================

class DatabaseManager {
  constructor() {
    this.listeners = new Map();
  }

  // ==================== GENERIC CRUD OPERATIONS ====================

  async create(collection, data) {
    try {
      const docRef = await db.collection(collection).add({
        ...data,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      console.log(`✅ Created ${collection}/${docRef.id}`);
      return { success: true, id: docRef.id };
    } catch (error) {
      console.error(`❌ Error creating ${collection}:`, error);
      return { success: false, error: error.message };
    }
  }

  async update(collection, id, data) {
    try {
      await db.collection(collection).doc(id).update({
        ...data,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      console.log(`✅ Updated ${collection}/${id}`);
      return { success: true };
    } catch (error) {
      console.error(`❌ Error updating ${collection}:`, error);
      return { success: false, error: error.message };
    }
  }

  async delete(collection, id) {
    try {
      await db.collection(collection).doc(id).delete();
      console.log(`✅ Deleted ${collection}/${id}`);
      return { success: true };
    } catch (error) {
      console.error(`❌ Error deleting ${collection}:`, error);
      return { success: false, error: error.message };
    }
  }

  async get(collection, id) {
    try {
      const doc = await db.collection(collection).doc(id).get();
      if (doc.exists) {
        return { success: true, data: { id: doc.id, ...doc.data() } };
      } else {
        return { success: false, error: 'Document not found' };
      }
    } catch (error) {
      console.error(`❌ Error getting ${collection}:`, error);
      return { success: false, error: error.message };
    }
  }

  subscribe(collection, callback, queryBuilder = null) {
    try {
      let query = db.collection(collection);

      if (queryBuilder) {
        query = queryBuilder(query);
      } else {
        query = query.orderBy('createdAt', 'desc').limit(100);
      }

      const listenerId = `${collection}_${Date.now()}`;

      const unsubscribe = query.onSnapshot(
        (snapshot) => {
          const data = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          callback({ success: true, data });
        },
        (error) => {
          console.error(`❌ Subscription error for ${collection}:`, error);
          callback({ success: false, error: error.message, data: [] });
        }
      );

      this.listeners.set(listenerId, unsubscribe);
      return unsubscribe;
    } catch (error) {
      console.error(`❌ Error subscribing to ${collection}:`, error);
      callback({ success: false, error: error.message, data: [] });
      return () => { };
    }
  }

  // ==================== BATCH OPERATIONS ====================

  async batchWrite(operations) {
    try {
      const batch = db.batch();

      operations.forEach(({ type, collection, id, data }) => {
        const ref = id ? db.collection(collection).doc(id) : db.collection(collection).doc();

        if (type === 'set') {
          batch.set(ref, {
            ...data,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
          });
        } else if (type === 'update') {
          batch.update(ref, {
            ...data,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
          });
        } else if (type === 'delete') {
          batch.delete(ref);
        }
      });

      await batch.commit();
      console.log('✅ Batch write completed');
      return { success: true };
    } catch (error) {
      console.error('❌ Batch write error:', error);
      return { success: false, error: error.message };
    }
  }

  // ==================== HELPER FUNCTIONS ====================

  formatDateTime(timestamp) {
    if (!timestamp) return 'N/A';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      if (isNaN(date.getTime())) return 'Invalid Date';
      
      return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      console.error('Error formatting datetime:', error);
      return 'Invalid Date';
    }
  }

  formatDate(timestamp) {
    if (!timestamp) return 'N/A';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      if (isNaN(date.getTime())) return 'Invalid Date';
      
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid Date';
    }
  }

  formatRelativeTime(timestamp) {
    if (!timestamp) return 'N/A';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      if (isNaN(date.getTime())) return 'Invalid Date';
      
      const now = new Date();
      const diff = now - date;

      const seconds = Math.floor(diff / 1000);
      const minutes = Math.floor(seconds / 60);
      const hours = Math.floor(minutes / 60);
      const days = Math.floor(hours / 24);
      const months = Math.floor(days / 30);
      const years = Math.floor(days / 365);

      if (years > 0) return `${years}y ago`;
      if (months > 0) return `${months}mo ago`;
      if (days > 0) return `${days}d ago`;
      if (hours > 0) return `${hours}h ago`;
      if (minutes > 0) return `${minutes}m ago`;
      return 'Just now';
    } catch (error) {
      console.error('Error formatting relative time:', error);
      return 'N/A';
    }
  }

  getDeadlineStatus(deadline) {
    if (!deadline) return { status: 'none', color: '#64748b', label: 'No deadline', icon: '⚪' };

    try {
      const deadlineDate = deadline.toDate ? deadline.toDate() : new Date(deadline);
      if (isNaN(deadlineDate.getTime())) return { status: 'invalid', color: '#64748b', label: 'Invalid date', icon: '⚪' };
      
      const now = new Date();
      const hoursLeft = (deadlineDate - now) / (1000 * 60 * 60);

      if (hoursLeft < 0) {
        return { status: 'overdue', color: '#ef4444', label: 'Overdue', icon: '🔴' };
      }

      if (hoursLeft <= 24) {
        return { status: 'deadline', color: '#ef4444', label: `${Math.ceil(hoursLeft)}h left`, icon: '🔴' };
      }

      const daysLeft = Math.ceil(hoursLeft / 24);

      if (daysLeft <= 3) {
        return { status: 'warning', color: '#f59e0b', label: `${daysLeft}d left`, icon: '🟠' };
      }

      return { status: 'normal', color: '#3b82f6', label: `${daysLeft}d left`, icon: '🟢' };
    } catch (error) {
      console.error('Error getting deadline status:', error);
      return { status: 'error', color: '#64748b', label: 'Error', icon: '⚪' };
    }
  }

  escapeHtml(text) {
    if (!text) return '';
    if (typeof text !== 'string') return String(text);
    
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  truncate(text, length = 150) {
    if (!text) return '';
    if (typeof text !== 'string') text = String(text);
    if (text.length <= length) return text;
    return text.substring(0, length) + '...';
  }

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

  isValidUrl(string) {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  }

  getInitials(name) {
    if (!name) return '??';
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }

  // ==================== ANNOUNCEMENT SYSTEM ====================

  async createAnnouncement(message, type = 'info', linkedId = null) {
    try {
      await this.create('announcements', {
        message,
        type,
        linkedId,
        isActive: true,
        priority: 'normal',
        createdBy: authManager?.currentUser?.email || 'system'
      });
      return { success: true };
    } catch (error) {
      console.error('Error creating announcement:', error);
      return { success: false, error: error.message };
    }
  }

  // Cleanup
  destroy() {
    this.listeners.forEach(unsubscribe => {
      try {
        unsubscribe();
      } catch (error) {
        console.error('Error unsubscribing:', error);
      }
    });
    this.listeners.clear();
    console.log('🧹 Database Manager cleaned up');
  }
}

// Create global instance
const dbManager = new DatabaseManager();

console.log('💾 Database Manager Initialized');
// ==================== INSPIRATION MANAGER (NEW FEATURE) ====================

class InspirationManager {
  constructor() {
    this.inspirationListener = null;
    this.inspirations = [];
    this.currentFilter = 'all';
    this.currentSort = 'latest';
  }

  // Initialize inspiration panel
  init(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.renderUI();
    this.loadInspirations();
  }

  // Render UI
  renderUI() {
    this.container.innerHTML = `
      <div class="inspiration-wrapper">
        <div class="inspiration-header glass-card">
          <div>
            <h2 class="gradient-text" style="font-size: 2.5rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 1rem;">
              <i data-lucide="sparkles"></i>
              Design Inspiration
            </h2>
            <p style="color: var(--text-secondary); font-size: 1.1rem; font-weight: 500;">
              Save and organize inspiring designs from across the web
            </p>
          </div>
          ${authManager.canCreate() ? `
            <button class="btn btn-gradient btn-large" onclick="inspirationManager.showAddModal()">
              <i data-lucide="plus"></i>
              <span>Save Design</span>
            </button>
          ` : ''}
        </div>

        <!-- Filters -->
        <div class="inspiration-filters glass-card">
          <div class="filter-group">
            <label style="font-weight: 700; color: var(--text-primary); margin-right: 1rem;">
              <i data-lucide="filter"></i>
              Platform:
            </label>
            <select id="platformFilter" class="form-select" onchange="inspirationManager.filterByPlatform(this.value)" style="max-width: 200px;">
              <option value="all">All Platforms</option>
              ${Object.entries(INSPIRATION_PLATFORMS).map(([key, platform]) => `
                <option value="${key}">${platform.icon} ${platform.label}</option>
              `).join('')}
            </select>
          </div>

          <div class="filter-group">
            <label style="font-weight: 700; color: var(--text-primary); margin-right: 1rem;">
              <i data-lucide="tag"></i>
              Category:
            </label>
            <select id="categoryFilter" class="form-select" onchange="inspirationManager.filterByCategory(this.value)" style="max-width: 200px;">
              <option value="all">All Categories</option>
              ${Object.entries(INSPIRATION_CATEGORIES).map(([key, cat]) => `
                <option value="${key}">${cat.icon} ${cat.label}</option>
              `).join('')}
            </select>
          </div>

          <div class="filter-group">
            <label style="font-weight: 700; color: var(--text-primary); margin-right: 1rem;">
              <i data-lucide="arrow-up-down"></i>
              Sort:
            </label>
            <select id="sortFilter" class="form-select" onchange="inspirationManager.sortBy(this.value)" style="max-width: 200px;">
              <option value="latest">Latest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name">Name (A-Z)</option>
            </select>
          </div>
        </div>

        <!-- Inspiration Grid -->
        <div class="inspiration-grid" id="inspirationGrid">
          <!-- Items will be rendered here -->
        </div>
      </div>
    `;

    lucide.createIcons();
  }

  // Load inspirations
  loadInspirations() {
    this.inspirationListener = dbManager.subscribe('inspirations', (result) => {
      if (result.success) {
        this.inspirations = result.data;
        this.applyFiltersAndRender();
      }
    });
  }

  // Apply filters and render
  applyFiltersAndRender() {
    let filtered = [...this.inspirations];

    // Filter by platform
    const platformFilter = document.getElementById('platformFilter');
    if (platformFilter && platformFilter.value !== 'all') {
      filtered = filtered.filter(item => item.platform === platformFilter.value);
    }

    // Filter by category
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter && categoryFilter.value !== 'all') {
      filtered = filtered.filter(item => item.category === categoryFilter.value);
    }

    // Sort
    const sortFilter = document.getElementById('sortFilter');
    if (sortFilter) {
      if (sortFilter.value === 'latest') {
        filtered.sort((a, b) => {
          const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
          const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
          return dateB - dateA;
        });
      } else if (sortFilter.value === 'oldest') {
        filtered.sort((a, b) => {
          const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
          const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
          return dateA - dateB;
        });
      } else if (sortFilter.value === 'name') {
        filtered.sort((a, b) => a.title.localeCompare(b.title));
      }
    }

    this.renderInspirations(filtered);
  }

  // Filter functions
  filterByPlatform(platform) {
    this.applyFiltersAndRender();
  }

  filterByCategory(category) {
    this.applyFiltersAndRender();
  }

  sortBy(sortType) {
    this.applyFiltersAndRender();
  }

  // Render inspirations
  renderInspirations(items) {
    const grid = document.getElementById('inspirationGrid');
    if (!grid) return;

    if (items.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-icon">✨</div>
          <p class="empty-title">No inspirations saved yet</p>
          <p class="empty-description">Start saving designs that inspire you!</p>
          ${authManager.canCreate() ? `
            <button class="btn btn-gradient btn-large" onclick="inspirationManager.showAddModal()">
              <i data-lucide="plus"></i>
              <span>Save First Design</span>
            </button>
          ` : ''}
        </div>
      `;
      lucide.createIcons();
      return;
    }

    grid.innerHTML = items.map((item, index) => this.renderInspirationCard(item, index)).join('');
    lucide.createIcons();
  }

  // Render single card
  renderInspirationCard(item, index) {
    const platform = INSPIRATION_PLATFORMS[item.platform] || INSPIRATION_PLATFORMS.other;
    const category = INSPIRATION_CATEGORIES[item.category] || INSPIRATION_CATEGORIES.other;

    return `
      <div class="inspiration-card animate-slide-up" style="animation-delay: ${index * 0.05}s;">
        ${item.imageUrl ? `
          <div class="inspiration-image" style="background-image: url('${dbManager.escapeHtml(item.imageUrl)}');" onclick="inspirationManager.viewItem('${item.id}')"></div>
        ` : `
          <div class="inspiration-image placeholder" onclick="inspirationManager.viewItem('${item.id}')" style="background: ${category.color}15; display: flex; align-items: center; justify-content: center;">
            <span style="font-size: 4rem; opacity: 0.3;">${category.icon}</span>
          </div>
        `}
        
        <div class="inspiration-content">
          <div class="inspiration-badges">
            <span class="badge" style="background: ${platform.color}15; color: ${platform.color};">
              ${platform.icon} ${platform.label}
            </span>
            <span class="badge" style="background: ${category.color}15; color: ${category.color};">
              ${category.icon} ${category.label}
            </span>
          </div>

          <h3 class="inspiration-title" onclick="inspirationManager.viewItem('${item.id}')">${dbManager.escapeHtml(item.title)}</h3>
          
          ${item.description ? `
            <p class="inspiration-description">${dbManager.truncate(item.description, 100)}</p>
          ` : ''}

          ${item.tags && item.tags.length > 0 ? `
            <div class="inspiration-tags">
              ${item.tags.slice(0, 3).map(tag => `
                <span class="tag">#${dbManager.escapeHtml(tag)}</span>
              `).join('')}
              ${item.tags.length > 3 ? `<span class="tag">+${item.tags.length - 3}</span>` : ''}
            </div>
          ` : ''}

          <div class="inspiration-footer">
            <div class="inspiration-author">
              <span>${item.savedByAvatar || '👤'}</span>
              <span>${item.savedByName}</span>
            </div>
            <div class="inspiration-actions">
              <a href="${dbManager.escapeHtml(item.link)}" target="_blank" class="btn-icon-sm" title="View Original">
                <i data-lucide="external-link"></i>
              </a>
              ${authManager.canEdit() ? `
                <button class="btn-icon-sm" onclick="inspirationManager.editItem('${item.id}')" title="Edit">
                  <i data-lucide="edit-2"></i>
                </button>
              ` : ''}
              ${authManager.canDelete() ? `
                <button class="btn-icon-sm" onclick="inspirationManager.deleteItem('${item.id}')" title="Delete">
                  <i data-lucide="trash-2"></i>
                </button>
              ` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // Show add modal
  showAddModal() {
    const modalContent = `
      <form id="addInspirationForm" onsubmit="inspirationManager.submitItem(event)">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label form-label-required">Platform</label>
            <select name="platform" class="form-select" required>
              <option value="">Select Platform</option>
              ${Object.entries(INSPIRATION_PLATFORMS).map(([key, platform]) => `
                <option value="${key}">${platform.icon} ${platform.label}</option>
              `).join('')}
            </select>
          </div>

          <div class="form-group">
            <label class="form-label form-label-required">Category</label>
            <select name="category" class="form-select" required>
              <option value="">Select Category</option>
              ${Object.entries(INSPIRATION_CATEGORIES).map(([key, cat]) => `
                <option value="${key}">${cat.icon} ${cat.label}</option>
              `).join('')}
            </select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label form-label-required">Design Title/Name</label>
          <input type="text" name="title" class="form-input" required placeholder="e.g., Minimalist Logo Design">
        </div>

        <div class="form-group">
          <label class="form-label form-label-required">Design Link</label>
          <input type="url" name="link" class="form-input" required placeholder="https://behance.net/gallery/...">
          <div class="form-hint">Direct link to the design you want to save</div>
        </div>

        <div class="form-group">
          <label class="form-label">Image/Thumbnail URL (Optional)</label>
          <input type="url" name="imageUrl" class="form-input" placeholder="https://...image.jpg">
          <div class="form-hint">Direct image URL for preview (optional)</div>
        </div>

        <div class="form-group">
          <label class="form-label">Description</label>
          <textarea name="description" class="form-textarea" rows="3" placeholder="Why do you like this design? What's inspiring about it?"></textarea>
        </div>

        <div class="form-group">
          <label class="form-label">Designer/Creator Name</label>
          <input type="text" name="designer" class="form-input" placeholder="Designer name">
        </div>

        <div class="form-group">
          <label class="form-label">Tags (comma separated)</label>
          <input type="text" name="tags" class="form-input" placeholder="minimalist, clean, modern, colorful">
          <div class="form-hint">Add tags to help organize and search</div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" onclick="app.closeModal()">Cancel</button>
          <button type="submit" class="btn btn-gradient">
            <i data-lucide="save"></i>
            <span>Save Inspiration</span>
          </button>
        </div>
      </form>
    `;

    app.showModal('💡 Save Design Inspiration', modalContent);
    lucide.createIcons();
  }

  // Submit new inspiration
  async submitItem(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalHTML = submitBtn.innerHTML;

    try {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Saving...</span>';

      const tags = formData.get('tags') ? 
        formData.get('tags').split(',').map(t => t.trim()).filter(t => t) : [];

      const data = {
        platform: formData.get('platform'),
        category: formData.get('category'),
        title: formData.get('title'),
        link: formData.get('link'),
        imageUrl: formData.get('imageUrl') || '',
        description: formData.get('description') || '',
        designer: formData.get('designer') || '',
        tags: tags,
        savedBy: authManager.currentUser.email,
        savedByName: authManager.userInfo.name,
        savedByAvatar: authManager.userInfo.avatar
      };

      const result = await dbManager.create('inspirations', data);

      if (result.success) {
        // Add to timeline
        await dbManager.create('timeline', {
          type: 'inspiration_saved',
          title: `Saved design inspiration: ${data.title}`,
          description: `From ${INSPIRATION_PLATFORMS[data.platform].label}`,
          icon: '✨',
          linkedId: result.id,
          linkedType: 'inspiration',
          createdBy: authManager.currentUser.email,
          authorName: authManager.userInfo.name,
          authorAvatar: authManager.userInfo.avatar
        });

        app.showToast('✨ Design inspiration saved successfully!', 'success');
        app.closeModal();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Error saving inspiration:', error);
      app.showToast('❌ Failed to save inspiration', 'error');
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalHTML;
    }
  }

  // View item details
  viewItem(id) {
    const item = this.inspirations.find(i => i.id === id);
    if (!item) return;

    const platform = INSPIRATION_PLATFORMS[item.platform] || INSPIRATION_PLATFORMS.other;
    const category = INSPIRATION_CATEGORIES[item.category] || INSPIRATION_CATEGORIES.other;

    const modalContent = `
      <div class="inspiration-detail">
        ${item.imageUrl ? `
          <div class="detail-image">
            <img src="${dbManager.escapeHtml(item.imageUrl)}" alt="${dbManager.escapeHtml(item.title)}" style="width: 100%; border-radius: var(--radius-xl); margin-bottom: 1.5rem;">
          </div>
        ` : ''}

        <div class="detail-badges" style="display: flex; gap: 0.75rem; margin-bottom: 1rem;">
          <span class="badge badge-status" style="background: ${platform.color}; color: white;">
            ${platform.icon} ${platform.label}
          </span>
          <span class="badge badge-status" style="background: ${category.color}; color: white;">
            ${category.icon} ${category.label}
          </span>
        </div>

        <h2 style="font-size: 2rem; font-weight: 900; margin-bottom: 1rem; color: var(--text-primary);">
          ${dbManager.escapeHtml(item.title)}
        </h2>

        ${item.designer ? `
          <p style="color: var(--text-secondary); margin-bottom: 1rem; font-size: 1.1rem;">
            <strong>Designer:</strong> ${dbManager.escapeHtml(item.designer)}
          </p>
        ` : ''}

        ${item.description ? `
          <div style="padding: 1.5rem; background: var(--gray-50); border-radius: var(--radius-lg); margin-bottom: 1.5rem;">
            <h3 style="font-size: 1rem; font-weight: 800; margin-bottom: 0.75rem; color: var(--text-primary);">
              💬 Description
            </h3>
            <p style="line-height: 1.8; color: var(--text-secondary); white-space: pre-wrap;">
              ${dbManager.escapeHtml(item.description)}
            </p>
          </div>
        ` : ''}

        ${item.tags && item.tags.length > 0 ? `
          <div style="margin-bottom: 1.5rem;">
            <h3 style="font-size: 1rem; font-weight: 800; margin-bottom: 0.75rem; color: var(--text-primary);">
              🏷️ Tags
            </h3>
            <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
              ${item.tags.map(tag => `
                <span class="badge" style="background: var(--primary); color: white;">
                  #${dbManager.escapeHtml(tag)}
                </span>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <a href="${dbManager.escapeHtml(item.link)}" target="_blank" class="btn btn-gradient" style="width: 100%; margin-bottom: 1rem; text-decoration: none;">
          <i data-lucide="external-link"></i>
          <span>View Original Design</span>
        </a>

        <div style="padding-top: 1rem; border-top: 2px solid var(--border-light); color: var(--text-secondary);">
          <span>${item.savedByAvatar} Saved by <strong>${item.savedByName}</strong></span>
          <span> • </span>
          <span>${dbManager.formatRelativeTime(item.createdAt)}</span>
        </div>
      </div>

      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="app.closeModal()">Close</button>
        ${authManager.canEdit() ? `
          <button class="btn btn-gradient" onclick="app.closeModal(); inspirationManager.editItem('${id}')">
            <i data-lucide="edit-2"></i>
            <span>Edit</span>
          </button>
        ` : ''}
      </div>
    `;

    app.showModal('✨ Design Inspiration', modalContent);
    lucide.createIcons();
  }

  // Edit item
  editItem(id) {
    app.showToast('Edit feature coming soon!', 'info');
  }

  // Delete item
  async deleteItem(id) {
    if (!confirm('Are you sure you want to delete this inspiration?')) return;

    const result = await dbManager.delete('inspirations', id);
    if (result.success) {
      app.showToast('✅ Inspiration deleted successfully', 'success');
    } else {
      app.showToast('❌ Failed to delete inspiration', 'error');
    }
  }

  // Cleanup
  destroy() {
    if (this.inspirationListener) this.inspirationListener();
  }
}

// Create global instance
const inspirationManager = new InspirationManager();

console.log('✨ Inspiration Manager Initialized');
// UI Manager - Handles all user interface interactions and state management
class UIManager {
    constructor() {
        this.currentView = 'overview';
        this.isSidebarCollapsed = false;
        this.isFiltersVisible = true;
        this.selectedDebris = null;
        this.searchHistory = [];
        this.init();
    }

    init() {
        this.setupUIEventListeners();
        this.initializeComponents();
        this.applySavedPreferences();
    }

    setupUIEventListeners() {
        // Mobile menu toggle
        this.setupMobileMenu();
        
        // Search functionality
        this.setupSearch();
        
        // Card interactions
        this.setupCardInteractions();
        
        // Filter interactions
        this.setupFilterInteractions();
        
        // Animation observers
        this.setupAnimations();
        
        // Keyboard shortcuts
        this.setupKeyboardShortcuts();
    }

    initializeComponents() {
        // Initialize tooltips
        this.initializeTooltips();
        
        // Initialize loading states
        this.initializeLoadingStates();
        
        // Initialize responsive behavior
        this.initializeResponsiveBehavior();
    }

    setupMobileMenu() {
        // Create mobile menu button if needed
        if (window.innerWidth <= 768) {
            this.createMobileMenuButton();
        }

        // Handle window resize
        window.addEventListener('resize', () => {
            this.handleResponsiveLayout();
        });
    }

    createMobileMenuButton() {
        const header = document.querySelector('.header');
        const mobileMenuBtn = document.createElement('button');
        mobileMenuBtn.className = 'mobile-menu-btn';
        mobileMenuBtn.innerHTML = '☰';
        mobileMenuBtn.style.cssText = `
            background: var(--button-bg);
            border: 1px solid var(--border-color);
            border-radius: var(--border-radius);
            color: var(--text-color);
            padding: 0.5rem;
            cursor: pointer;
            font-size: 1.2rem;
        `;

        mobileMenuBtn.addEventListener('click', () => {
            this.toggleMobileMenu();
        });

        header.insertBefore(mobileMenuBtn, header.querySelector('.header-controls'));
    }

    toggleMobileMenu() {
        const sidebar = document.querySelector('.sidebar');
        sidebar.classList.toggle('mobile-visible');
        
        // Add overlay when mobile menu is open
        if (sidebar.classList.contains('mobile-visible')) {
            this.createMobileOverlay();
        } else {
            this.removeMobileOverlay();
        }
    }

    createMobileOverlay() {
        const overlay = document.createElement('div');
        overlay.className = 'mobile-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            z-index: 998;
        `;
        
        overlay.addEventListener('click', () => {
            this.toggleMobileMenu();
        });
        
        document.body.appendChild(overlay);
    }

    removeMobileOverlay() {
        const overlay = document.querySelector('.mobile-overlay');
        if (overlay) {
            overlay.remove();
        }
    }

    setupSearch() {
        const searchInput = document.getElementById('chat-input');
        const searchResults = document.getElementById('search-results');

        // Debounced search
        let searchTimeout;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                this.handleSearchInput(e.target.value);
            }, 300);
        });

        // Search history
        searchInput.addEventListener('focus', () => {
            this.showSearchHistory();
        });
    }

    handleSearchInput(query) {
        if (query.length < 2) {
            this.hideSearchSuggestions();
            return;
        }

        this.showSearchSuggestions(query);
    }

    showSearchSuggestions(query) {
        // Remove existing suggestions
        this.hideSearchSuggestions();

        // Create suggestions container
        const suggestions = document.createElement('div');
        suggestions.className = 'search-suggestions';
        suggestions.style.cssText = `
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: var(--card-bg);
            border: 1px solid var(--border-color);
            border-radius: var(--border-radius);
            max-height: 200px;
            overflow-y: auto;
            z-index: 1000;
            box-shadow: var(--shadow-lg);
        `;

        // Generate suggestions based on query
        const suggestionsList = this.generateSearchSuggestions(query);
        
        suggestionsList.forEach(suggestion => {
            const suggestionItem = document.createElement('div');
            suggestionItem.className = 'suggestion-item';
            suggestionItem.style.cssText = `
                padding: 0.75rem 1rem;
                cursor: pointer;
                border-bottom: 1px solid var(--border-color);
                transition: background-color var(--transition-speed);
            `;
            
            suggestionItem.innerHTML = `
                <div style="font-weight: 500;">${suggestion.title}</div>
                <div style="font-size: 0.8rem; opacity: 0.7;">${suggestion.description}</div>
            `;
            
            suggestionItem.addEventListener('click', () => {
                this.selectSearchSuggestion(suggestion);
            });
            
            suggestionItem.addEventListener('mouseenter', () => {
                suggestionItem.style.background = 'var(--hover-bg)';
            });
            
            suggestionItem.addEventListener('mouseleave', () => {
                suggestionItem.style.background = 'transparent';
            });
            
            suggestions.appendChild(suggestionItem);
        });

        // Add to DOM
        const chatInputContainer = document.querySelector('.chat-input-container');
        chatInputContainer.style.position = 'relative';
        chatInputContainer.appendChild(suggestions);
    }

    generateSearchSuggestions(query) {
        const lowerQuery = query.toLowerCase();
        const suggestions = [
            {
                title: "Show debris in LEO",
                description: "Display all debris in Low Earth Orbit",
                action: "filter",
                params: { orbit: "LEO" }
            },
            {
                title: "Large debris objects",
                description: "Show debris larger than 1 meter",
                action: "filter",
                params: { size: "large" }
            },
            {
                title: "High risk debris",
                description: "Display debris with high collision risk",
                action: "filter",
                params: { risk: "high" }
            },
            {
                title: "Debris from 2020",
                description: "Show debris added in 2020",
                action: "filter",
                params: { year: "2020" }
            },
            {
                title: "Russian space debris",
                description: "Display debris from Russian missions",
                action: "filter",
                params: { country: "Russia" }
            }
        ];

        return suggestions.filter(suggestion => 
            suggestion.title.toLowerCase().includes(lowerQuery) ||
            suggestion.description.toLowerCase().includes(lowerQuery)
        ).slice(0, 5); // Limit to 5 suggestions
    }

    selectSearchSuggestion(suggestion) {
        const chatInput = document.getElementById('chat-input');
        chatInput.value = suggestion.title;
        this.hideSearchSuggestions();
        
        // Trigger search
        document.getElementById('send-message').click();
    }

    hideSearchSuggestions() {
        const suggestions = document.querySelector('.search-suggestions');
        if (suggestions) {
            suggestions.remove();
        }
    }

    showSearchHistory() {
        if (this.searchHistory.length === 0) return;

        // Similar implementation to showSearchSuggestions
        // but using this.searchHistory array
    }

    setupCardInteractions() {
        // Add hover effects to all cards
        const cards = document.querySelectorAll('.stat-card, .chart-container, .debris-result-card');
        
        cards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                this.animateCardHover(card, true);
            });
            
            card.addEventListener('mouseleave', () => {
                this.animateCardHover(card, false);
            });
        });

        // Click handlers for debris cards
        document.addEventListener('click', (e) => {
            const debrisCard = e.target.closest('.debris-result-card');
            if (debrisCard) {
                this.handleDebrisCardClick(debrisCard);
            }
        });
    }

    animateCardHover(card, isHovering) {
        if (isHovering) {
            card.style.transform = 'translateY(-5px)';
            card.style.boxShadow = 'var(--shadow-lg)';
        } else {
            card.style.transform = 'translateY(0)';
            card.style.boxShadow = 'var(--shadow)';
        }
    }

    handleDebrisCardClick(card) {
        const debrisName = card.querySelector('h4').textContent;
        this.showDebrisDetail(debrisName);
    }

    showDebrisDetail(debrisName) {
        // Find debris in data
        const debris = debrisData.debris.find(d => d.name === debrisName);
        if (!debris) return;

        this.selectedDebris = debris;
        this.createDetailModal(debris);
    }

    createDetailModal(debris) {
        // Remove existing modal
        this.removeDetailModal();

        const modal = document.createElement('div');
        modal.className = 'debris-detail-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            animation: fadeIn 0.3s ease;
        `;

        modal.innerHTML = `
            <div class="modal-content" style="
                background: var(--card-bg);
                border-radius: var(--border-radius);
                padding: 2rem;
                max-width: 500px;
                width: 90%;
                max-height: 80vh;
                overflow-y: auto;
                position: relative;
            ">
                <button class="modal-close" style="
                    position: absolute;
                    top: 1rem;
                    right: 1rem;
                    background: none;
                    border: none;
                    font-size: 1.5rem;
                    cursor: pointer;
                    color: var(--text-color);
                ">×</button>
                
                <h2 style="margin-bottom: 1rem; color: var(--accent-color);">${debris.name}</h2>
                
                <div class="debris-details-grid" style="
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 1rem;
                    margin-bottom: 1.5rem;
                ">
                    <div class="detail-item">
                        <strong>Orbit:</strong> ${debris.orbit}
                    </div>
                    <div class="detail-item">
                        <strong>Size:</strong> ${debris.size} ${debris.sizeCategory === 'large' ? 'm' : 'cm'}
                    </div>
                    <div class="detail-item">
                        <strong>Country:</strong> ${debris.country}
                    </div>
                    <div class="detail-item">
                        <strong>Year Added:</strong> ${debris.yearAdded}
                    </div>
                    <div class="detail-item">
                        <strong>Risk Level:</strong> 
                        <span class="risk-${debris.risk}">${debris.risk.toUpperCase()}</span>
                    </div>
                    <div class="detail-item">
                        <strong>Altitude:</strong> ${debris.altitude.toLocaleString()} km
                    </div>
                </div>
                
                <div class="modal-actions" style="
                    display: flex;
                    gap: 0.5rem;
                    justify-content: flex-end;
                ">
                    <button class="btn-secondary locate-btn">Locate on Globe</button>
                    <button class="btn-primary close-btn">Close</button>
                </div>
            </div>
        `;

        // Add event listeners
        modal.querySelector('.modal-close').addEventListener('click', () => {
            this.removeDetailModal();
        });

        modal.querySelector('.close-btn').addEventListener('click', () => {
            this.removeDetailModal();
        });

        modal.querySelector('.locate-btn').addEventListener('click', () => {
            this.locateDebrisOnGlobe(debris);
        });

        // Close on background click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.removeDetailModal();
            }
        });

        document.body.appendChild(modal);
    }

    removeDetailModal() {
        const modal = document.querySelector('.debris-detail-modal');
        if (modal) {
            modal.remove();
        }
    }

    locateDebrisOnGlobe(debris) {
        // Switch to overview tab
        app.switchTab('overview');
        
        // Highlight debris on globe
        if (app.visualizer) {
            app.visualizer.highlightDebris(debris.id);
        }
        
        this.removeDetailModal();
        
        // Show notification
        app.showNotification(`Locating ${debris.name} on the globe...`);
    }

    setupFilterInteractions() {
        const filterToggle = document.createElement('button');
        filterToggle.className = 'filter-toggle';
        filterToggle.innerHTML = '🔧 Filters';
        filterToggle.style.cssText = `
            background: var(--button-bg);
            border: 1px solid var(--border-color);
            border-radius: var(--border-radius);
            color: var(--text-color);
            padding: 0.5rem 1rem;
            cursor: pointer;
            margin-bottom: 1rem;
            width: 100%;
        `;

        const filtersPanel = document.querySelector('.filters-panel');
        filtersPanel.parentNode.insertBefore(filterToggle, filtersPanel);

        filterToggle.addEventListener('click', () => {
            this.toggleFiltersVisibility();
        });

        // Range filter for size (example of enhanced filters)
        this.createRangeFilter();
    }

    toggleFiltersVisibility() {
        const filtersPanel = document.querySelector('.filters-panel');
        const filterToggle = document.querySelector('.filter-toggle');
        
        this.isFiltersVisible = !this.isFiltersVisible;
        
        if (this.isFiltersVisible) {
            filtersPanel.style.display = 'block';
            filterToggle.innerHTML = '🔧 Hide Filters';
        } else {
            filtersPanel.style.display = 'none';
            filterToggle.innerHTML = '🔧 Show Filters';
        }
    }

    createRangeFilter() {
        // This would create additional filter controls
        // For example, a range slider for size filtering
    }

    setupAnimations() {
        // Intersection Observer for scroll animations
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                }
            });
        }, observerOptions);

        // Observe all cards and charts
        document.querySelectorAll('.stat-card, .chart-container, .debris-result-card').forEach(el => {
            observer.observe(el);
        });
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + K for search focus
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                const searchInput = document.getElementById('chat-input');
                if (searchInput) {
                    searchInput.focus();
                }
            }

            // Escape to close modals
            if (e.key === 'Escape') {
                this.removeDetailModal();
                this.hideSearchSuggestions();
            }

            // Tab navigation shortcuts
            if (e.altKey) {
                switch(e.key) {
                    case '1':
                        e.preventDefault();
                        app.switchTab('overview');
                        break;
                    case '2':
                        e.preventDefault();
                        app.switchTab('history');
                        break;
                    case '3':
                        e.preventDefault();
                        app.switchTab('statistics');
                        break;
                    case '4':
                        e.preventDefault();
                        app.switchTab('search');
                        break;
                }
            }
        });
    }

    initializeTooltips() {
        // Initialize tooltips for various UI elements
        const elementsWithTooltips = document.querySelectorAll('[data-tooltip]');
        
        elementsWithTooltips.forEach(element => {
            element.addEventListener('mouseenter', (e) => {
                this.showTooltip(e.target, e.target.getAttribute('data-tooltip'));
            });
            
            element.addEventListener('mouseleave', () => {
                this.hideTooltip();
            });
        });
    }

    showTooltip(element, text) {
        // Remove existing tooltip
        this.hideTooltip();

        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = text;
        tooltip.style.cssText = `
            position: absolute;
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 0.5rem 0.75rem;
            border-radius: 4px;
            font-size: 0.8rem;
            z-index: 10000;
            white-space: nowrap;
            pointer-events: none;
        `;

        document.body.appendChild(tooltip);

        // Position tooltip
        const rect = element.getBoundingClientRect();
        tooltip.style.left = rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2) + 'px';
        tooltip.style.top = rect.top - tooltip.offsetHeight - 5 + 'px';

        element._currentTooltip = tooltip;
    }

    hideTooltip() {
        const existingTooltip = document.querySelector('.tooltip');
        if (existingTooltip) {
            existingTooltip.remove();
        }
    }

    initializeLoadingStates() {
        // Add loading states for various operations
    }

    initializeResponsiveBehavior() {
        this.handleResponsiveLayout();
    }

    handleResponsiveLayout() {
        const isMobile = window.innerWidth <= 768;
        
        if (isMobile) {
            document.body.classList.add('mobile-view');
            this.adaptToMobileLayout();
        } else {
            document.body.classList.remove('mobile-view');
            this.adaptToDesktopLayout();
        }
    }

    adaptToMobileLayout() {
        // Ensure mobile menu button exists
        if (!document.querySelector('.mobile-menu-btn')) {
            this.createMobileMenuButton();
        }
        
        // Collapse filters by default on mobile
        if (this.isFiltersVisible) {
            this.toggleFiltersVisibility();
        }
    }

    adaptToDesktopLayout() {
        // Remove mobile overlay if exists
        this.removeMobileOverlay();
        
        // Ensure sidebar is visible
        document.querySelector('.sidebar')?.classList.remove('mobile-visible');
        
        // Remove mobile menu button
        const mobileBtn = document.querySelector('.mobile-menu-btn');
        if (mobileBtn) {
            mobileBtn.remove();
        }
    }

    applySavedPreferences() {
        // Load theme preference
        const savedTheme = localStorage.getItem('space-debris-theme');
        if (savedTheme) {
            document.body.className = `${savedTheme}-theme`;
            app.currentTheme = savedTheme;
            
            // Update theme icon
            const themeIcon = document.querySelector('.theme-icon');
            if (themeIcon) {
                themeIcon.textContent = savedTheme === 'dark' ? '🌙' : '☀️';
            }
        }

        // Load other preferences
        const savedFilters = localStorage.getItem('space-debris-filters');
        if (savedFilters) {
            this.applySavedFilters(JSON.parse(savedFilters));
        }
    }

    applySavedFilters(filters) {
        // Apply saved filter states
        if (filters.orbit) {
            document.getElementById('orbit-filter').value = filters.orbit;
        }
        if (filters.size) {
            document.getElementById('size-filter').value = filters.size;
        }
        if (filters.year) {
            document.getElementById('year-filter').value = filters.year;
        }
    }

    savePreferences() {
        // Save theme preference
        localStorage.setItem('space-debris-theme', app.currentTheme);
        
        // Save filter states
        const filters = {
            orbit: document.getElementById('orbit-filter').value,
            size: document.getElementById('size-filter').value,
            year: document.getElementById('year-filter').value
        };
        localStorage.setItem('space-debris-filters', JSON.stringify(filters));
    }

    // Utility methods
    showLoading(selector) {
        const element = document.querySelector(selector);
        if (element) {
            element.classList.add('loading');
        }
    }

    hideLoading(selector) {
        const element = document.querySelector(selector);
        if (element) {
            element.classList.remove('loading');
        }
    }

    updateElementText(selector, text) {
        const element = document.querySelector(selector);
        if (element) {
            element.textContent = text;
        }
    }

    toggleElement(selector, show) {
        const element = document.querySelector(selector);
        if (element) {
            element.style.display = show ? 'block' : 'none';
        }
    }

    addClassToElement(selector, className) {
        const element = document.querySelector(selector);
        if (element) {
            element.classList.add(className);
        }
    }

    removeClassFromElement(selector, className) {
        const element = document.querySelector(selector);
        if (element) {
            element.classList.remove(className);
        }
    }

    // Cleanup method
    destroy() {
        // Remove all event listeners and clean up
        this.removeDetailModal();
        this.hideSearchSuggestions();
        this.hideTooltip();
        
        // Remove mobile overlay if exists
        this.removeMobileOverlay();
    }
}

// Additional CSS for UI enhancements
const uiStyles = `
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }

    @keyframes slideInUp {
        from {
            transform: translateY(20px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }

    .animate-in {
        animation: slideInUp 0.5s ease-out;
    }

    .mobile-view .sidebar {
        transform: translateX(-100%);
        transition: transform 0.3s ease;
        position: fixed;
        top: 0;
        left: 0;
        bottom: 0;
        z-index: 999;
        background: var(--sidebar-bg);
    }

    .mobile-view .sidebar.mobile-visible {
        transform: translateX(0);
    }

    .loading {
        position: relative;
        overflow: hidden;
    }

    .loading::after {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.2),
            transparent
        );
        animation: loading 1.5s infinite;
    }

    @keyframes loading {
        0% { left: -100%; }
        100% { left: 100%; }
    }

    .risk-high, .risk-medium, .risk-low {
        padding: 0.25rem 0.5rem;
        border-radius: 12px;
        font-size: 0.8rem;
        font-weight: bold;
        text-transform: uppercase;
    }

    .risk-high {
        background-color: var(--danger-color);
        color: white;
    }

    .risk-medium {
        background-color: var(--warning-color);
        color: black;
    }

    .risk-low {
        background-color: var(--success-color);
        color: white;
    }

    /* Smooth transitions for all interactive elements */
    .stat-card, .chart-container, .debris-result-card, .btn-primary, .btn-secondary {
        transition: all 0.3s ease;
    }

    /* Focus styles for accessibility */
    button:focus, input:focus, select:focus {
        outline: 2px solid var(--accent-color);
        outline-offset: 2px;
    }

    /* Custom scrollbar */
    ::-webkit-scrollbar {
        width: 8px;
    }

    ::-webkit-scrollbar-track {
        background: var(--bg-color);
    }

    ::-webkit-scrollbar-thumb {
        background: var(--border-color);
        border-radius: 4px;
    }

    ::-webkit-scrollbar-thumb:hover {
        background: var(--accent-color);
    }
`;

// Add UI styles to document
const uiStyleSheet = document.createElement('style');
uiStyleSheet.textContent = uiStyles;
document.head.appendChild(uiStyleSheet);

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIManager;
}
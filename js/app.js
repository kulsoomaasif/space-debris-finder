
class SpaceDebrisApp {
    constructor() {
        this.currentTheme = 'dark';
        this.activeTab = 'overview';
        this.visualizer = null;
        this.aiAgent = null;
        this.uiManager = null;
        this.init();
    }

    init() {
        // Initialize components after DOM is loaded
        document.addEventListener('DOMContentLoaded', () => {
            this.initializeComponents();
            this.setupEventListeners();
            this.loadInitialData();
        });
    }

    initializeComponents() {
        // Initialize visualization
        try {
            this.visualizer = new SpaceDebrisVisualizer();
        } catch (error) {
            console.error('Failed to initialize visualizer:', error);
            this.showError('3D visualization failed to load. Charts and other features are still available.');
        }

        // Initialize AI agent
        this.aiAgent = new AIAgent();

        // Initialize UI manager
        this.uiManager = new UIManager();

        console.log('Space Debris App initialized successfully');
    }

    setupEventListeners() {
        console.log('Setting up event listeners...'); // Debug log

        // Theme toggle - with multiple fallbacks
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            console.log('Theme toggle button found'); // Debug log
            themeToggle.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Theme button clicked!'); // Debug log
                this.toggleTheme();
            });
            
            // Also allow Enter key on the button
            themeToggle.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.toggleTheme();
                }
            });
        } else {
            console.error('Theme toggle button not found!');
        }

        // Tab navigation - Fixed event delegation
        const tabContainer = document.querySelector('.nav-tabs');
        if (tabContainer) {
            tabContainer.addEventListener('click', (e) => {
                const tabBtn = e.target.closest('.tab-btn');
                if (tabBtn) {
                    const tab = tabBtn.getAttribute('data-tab');
                    console.log('Tab clicked:', tab); // Debug log
                    this.switchTab(tab);
                }
            });
        }

        // Filter controls
        const applyFiltersBtn = document.getElementById('apply-filters');
        if (applyFiltersBtn) {
            applyFiltersBtn.addEventListener('click', () => this.applyFilters());
        }

        // Visualization controls
        const rotateToggle = document.getElementById('rotate-toggle');
        if (rotateToggle) {
            rotateToggle.addEventListener('click', () => this.toggleGlobeRotation());
        }

        const resetView = document.getElementById('reset-view');
        if (resetView) {
            resetView.addEventListener('click', () => this.resetGlobeView());
        }

        // AI Search
        const sendMessageBtn = document.getElementById('send-message');
        const chatInput = document.getElementById('chat-input');
        
        if (sendMessageBtn && chatInput) {
            sendMessageBtn.addEventListener('click', () => this.handleAISearch());
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.handleAISearch();
                }
            });
        }

        // Force initial tab setup
        this.setupInitialTab();
    }

    setupInitialTab() {
        // Ensure overview tab is properly activated
        const overviewTab = document.querySelector('[data-tab="overview"]');
        if (overviewTab && !overviewTab.classList.contains('active')) {
            this.switchTab('overview');
        }
    }

    toggleTheme() {
        console.log('Theme toggle clicked'); // Debug log
        
        this.currentTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        console.log('Switching to theme:', this.currentTheme); // Debug log
        
        // Apply the theme to body
        document.body.className = `${this.currentTheme}-theme`;
        
        // Update theme icon with better selection
        const themeIcon = document.querySelector('.theme-icon');
        if (themeIcon) {
            themeIcon.textContent = this.currentTheme === 'dark' ? '🌙' : '☀️';
            console.log('Theme icon updated'); // Debug log
        } else {
            console.error('Theme icon not found!');
        }
        
        // Update charts if they exist
        if (this.visualizer && this.visualizer.updateChartsTheme) {
            this.visualizer.updateChartsTheme();
        }
        
        // Save preference
        if (this.uiManager && this.uiManager.savePreferences) {
            this.uiManager.savePreferences();
        }
        
        console.log('Theme toggle completed'); // Debug log
    }

    switchTab(tabName) {
        console.log('Switching to tab:', tabName);
        
        // Update active tab button
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        const targetTabBtn = document.querySelector(`[data-tab="${tabName}"]`);
        if (targetTabBtn) {
            targetTabBtn.classList.add('active');
        }

        // Update active tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        
        const targetTabContent = document.getElementById(`${tabName}-tab`);
        if (targetTabContent) {
            targetTabContent.classList.add('active');
        }

        this.activeTab = tabName;

        // Tab-specific initialization
        setTimeout(() => {
            switch(tabName) {
                case 'overview':
                    this.initializeOverviewTab();
                    break;
                case 'history':
                    this.initializeHistoryTab();
                    break;
                case 'statistics':
                    this.initializeStatisticsTab();
                    break;
                case 'search':
                    this.initializeSearchTab();
                    break;
            }
        }, 100);
    }

    initializeOverviewTab() {
        // Ensure globe is visible and properly sized
        setTimeout(() => {
            if (this.visualizer) {
                this.visualizer.onWindowResize();
            }
        }, 100);
    }

    initializeHistoryTab() {
        this.populateTimeline();
    }

    initializeStatisticsTab() {
        this.populateStatistics();
    }

    initializeSearchTab() {
        // Focus on chat input when switching to search tab
        setTimeout(() => {
            const chatInput = document.getElementById('chat-input');
            if (chatInput) {
                chatInput.focus();
            }
        }, 100);
    }

    applyFilters() {
        const orbitFilter = document.getElementById('orbit-filter');
        const sizeFilter = document.getElementById('size-filter');
        const yearFilter = document.getElementById('year-filter');

        if (!orbitFilter || !sizeFilter || !yearFilter) return;

        const orbitValue = orbitFilter.value;
        const sizeValue = sizeFilter.value;
        const yearValue = yearFilter.value;

        let filteredData = debrisData.debris;

        // Apply filters sequentially
        if (orbitValue !== 'all') {
            filteredData = filteredData.filter(d => d.orbit === orbitValue.toUpperCase());
        }

        if (sizeValue !== 'all') {
            filteredData = filteredData.filter(d => d.sizeCategory === sizeValue);
        }

        if (yearValue !== 'all') {
            filteredData = filteredData.filter(d => d.yearAdded === parseInt(yearValue));
        }

        // Update visualizations with filtered data
        this.updateVisualizations(filteredData);
        
        // Show filter results
        this.showNotification(`Found ${filteredData.length} debris objects matching your filters`);
    }

    updateVisualizations(filteredData) {
        // Update stats cards
        this.updateStatsCards(filteredData);
        
        // Update charts with filtered data
        if (this.visualizer && this.visualizer.updateChartsWithData) {
            this.visualizer.updateChartsWithData(filteredData);
        }
        
        // Update globe with filtered data (simplified)
        this.updateGlobeDebris(filteredData);
    }

    updateStatsCards(filteredData) {
        const total = filteredData.length;
        const active = filteredData.filter(d => d.risk !== 'destroyed').length;
        const highRisk = filteredData.filter(d => d.risk === 'high').length;
        const riskLevel = highRisk > total * 0.1 ? 'High' : highRisk > total * 0.05 ? 'Medium' : 'Low';
        
        this.updateElementText('#total-debris', total.toLocaleString());
        this.updateElementText('#active-tracking', active.toLocaleString());
        this.updateElementText('#risk-level', riskLevel);
        
        // For demo purposes, show a random recent count
        const recent = Math.floor(Math.random() * 50) + 10;
        this.updateElementText('#recent-additions', recent);
    }

    updateElementText(selector, text) {
        const element = document.querySelector(selector);
        if (element) {
            element.textContent = text;
        }
    }

    updateChartsWithData(filteredData) {
        // This would update charts with the filtered dataset
        // For now, we'll just refresh with current data
        if (this.visualizer.charts.orbit) {
            this.visualizer.charts.orbit.destroy();
        }
        if (this.visualizer.charts.size) {
            this.visualizer.charts.size.destroy();
        }
        
        this.visualizer.createOrbitChart();
        this.visualizer.createSizeChart();
    }

    updateGlobeDebris(filteredData) {
        // In a real implementation, this would update the 3D visualization
        // For now, we'll just show a notification
        console.log(`Updating globe with ${filteredData.length} debris objects`);
    }

    toggleGlobeRotation() {
        if (this.visualizer) {
            const isRotating = this.visualizer.toggleRotation();
            const button = document.getElementById('rotate-toggle');
            if (button) {
                button.textContent = isRotating ? 'Pause Rotation' : 'Resume Rotation';
            }
        }
    }

    resetGlobeView() {
        if (this.visualizer) {
            this.visualizer.resetView();
        }
    }

    async handleAISearch() {
        const chatInput = document.getElementById('chat-input');
        if (!chatInput) return;

        const query = chatInput.value.trim();
        if (!query) return;

        // Add user message to chat
        this.addChatMessage('user', query);
        chatInput.value = '';

        // Show typing indicator
        this.showTypingIndicator();

        // Process query with AI agent
        try {
            const response = await this.aiAgent.processQuery(query);
            this.hideTypingIndicator();
            this.addChatMessage('ai', response.message);
            
            // Show results if any
            if (response.results && response.results.length > 0) {
                this.displaySearchResults(response.results);
            }
        } catch (error) {
            this.hideTypingIndicator();
            this.addChatMessage('ai', 'Sorry, I encountered an error processing your request.');
            console.error('AI search error:', error);
        }
    }

    addChatMessage(sender, content) {
        const chatMessages = document.getElementById('chat-messages');
        if (!chatMessages) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.textContent = sender === 'user' ? 'You' : 'AI';
        
        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        
        if (typeof content === 'string') {
            const paragraphs = content.split('\n');
            paragraphs.forEach(p => {
                if (p.trim()) {
                    const pElem = document.createElement('p');
                    pElem.textContent = p;
                    messageContent.appendChild(pElem);
                }
            });
        } else {
            messageContent.appendChild(content);
        }
        
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(messageContent);
        chatMessages.appendChild(messageDiv);
        
        // Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    showTypingIndicator() {
        const chatMessages = document.getElementById('chat-messages');
        if (!chatMessages) return;

        const typingDiv = document.createElement('div');
        typingDiv.className = 'message ai-message typing-indicator';
        typingDiv.id = 'typing-indicator';
        
        typingDiv.innerHTML = `
            <div class="message-avatar">AI</div>
            <div class="message-content">
                <div class="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(typingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    displaySearchResults(results) {
        const resultsContainer = document.getElementById('search-results');
        if (!resultsContainer) return;

        resultsContainer.innerHTML = '';

        if (results.length === 0) {
            resultsContainer.innerHTML = '<p>No results found for your query.</p>';
            return;
        }

        const resultsHeader = document.createElement('h3');
        resultsHeader.textContent = `Found ${results.length} Results:`;
        resultsContainer.appendChild(resultsHeader);

        const resultsList = document.createElement('div');
        resultsList.className = 'results-list';

        results.slice(0, 10).forEach(debris => {
            const debrisCard = document.createElement('div');
            debrisCard.className = 'debris-result-card';
            debrisCard.innerHTML = `
                <h4>${debris.name}</h4>
                <div class="debris-details">
                    <span class="detail"><strong>Orbit:</strong> ${debris.orbit}</span>
                    <span class="detail"><strong>Size:</strong> ${debris.size} ${debris.sizeCategory === 'large' ? 'm' : 'cm'}</span>
                    <span class="detail"><strong>Year:</strong> ${debris.yearAdded}</span>
                    <span class="detail"><strong>Risk:</strong> <span class="risk-${debris.risk}">${debris.risk}</span></span>
                </div>
            `;
            resultsList.appendChild(debrisCard);
        });

        if (results.length > 10) {
            const moreText = document.createElement('p');
            moreText.textContent = `... and ${results.length - 10} more results.`;
            resultsList.appendChild(moreText);
        }

        resultsContainer.appendChild(resultsList);
    }

    populateTimeline() {
        const timeline = document.querySelector('.timeline');
        if (!timeline) return;

        timeline.innerHTML = '';

        // Group debris by year
        const byYear = debrisData.groupByYear();
        const years = Object.keys(byYear).sort((a, b) => b - a);

        years.forEach(year => {
            const timelineItem = document.createElement('div');
            timelineItem.className = 'timeline-item';
            timelineItem.innerHTML = `
                <div class="timeline-year">${year}</div>
                <div class="timeline-content">
                    <h4>${byYear[year]} New Debris Objects Tracked</h4>
                    <p>Space debris monitoring systems identified ${byYear[year]} new objects in orbit.</p>
                    <div class="timeline-stats">
                        <span>LEO: ${debrisData.debris.filter(d => d.yearAdded == year && d.orbit === 'LEO').length}</span>
                        <span>MEO: ${debrisData.debris.filter(d => d.yearAdded == year && d.orbit === 'MEO').length}</span>
                        <span>GEO: ${debrisData.debris.filter(d => d.yearAdded == year && d.orbit === 'GEO').length}</span>
                    </div>
                </div>
            `;
            timeline.appendChild(timelineItem);
        });
    }

    populateStatistics() {
        const stats = debrisData.getStats();
        
        // Populate crowded orbits
        const crowdedOrbits = document.getElementById('crowded-orbits');
        if (crowdedOrbits) {
            crowdedOrbits.innerHTML = '';
            
            Object.entries(stats.byOrbit)
                .sort((a, b) => b[1] - a[1])
                .forEach(([orbit, count]) => {
                    const orbitItem = document.createElement('div');
                    orbitItem.className = 'stat-item';
                    orbitItem.innerHTML = `
                        <span class="stat-label">${orbit}</span>
                        <span class="stat-value">${count.toLocaleString()}</span>
                    `;
                    crowdedOrbits.appendChild(orbitItem);
                });
        }

        // Populate largest debris
        const largestDebris = document.getElementById('largest-debris');
        if (largestDebris) {
            largestDebris.innerHTML = '';
            
            const largeDebris = debrisData.debris
                .filter(d => d.sizeCategory === 'large')
                .sort((a, b) => b.size - a.size)
                .slice(0, 5);
            
            largeDebris.forEach(debris => {
                const debrisItem = document.createElement('div');
                debrisItem.className = 'stat-item';
                debrisItem.innerHTML = `
                    <span class="stat-label">${debris.name}</span>
                    <span class="stat-value">${debris.size}m (${debris.orbit})</span>
                `;
                largestDebris.appendChild(debrisItem);
            });
        }
    }

    loadInitialData() {
        // Update UI with initial data
        this.updateStatsCards(debrisData.debris);
        this.populateTimeline();
        this.populateStatistics();
    }

    showNotification(message, type = 'info') {
        // Create and show a temporary notification
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            background: var(--card-bg);
            color: var(--text-color);
            border-radius: var(--border-radius);
            box-shadow: var(--shadow-lg);
            z-index: 1000;
            border-left: 4px solid var(--accent-color);
        `;
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    showError(message) {
        this.showNotification(message, 'error');
    }
}

// CSS for additional UI elements
const additionalStyles = `
    .typing-indicator .typing-dots {
        display: flex;
        gap: 4px;
    }
    
    .typing-indicator .typing-dots span {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--text-muted);
        animation: typing-bounce 1.4s infinite ease-in-out;
    }
    
    .typing-indicator .typing-dots span:nth-child(1) { animation-delay: -0.32s; }
    .typing-indicator .typing-dots span:nth-child(2) { animation-delay: -0.16s; }
    
    @keyframes typing-bounce {
        0%, 80%, 100% { transform: scale(0.8); opacity: 0.5; }
        40% { transform: scale(1); opacity: 1; }
    }
    
    .debris-result-card {
        background: var(--card-bg);
        border: 1px solid var(--border-color);
        border-radius: var(--border-radius);
        padding: 1rem;
        margin-bottom: 0.75rem;
        transition: all var(--transition-speed);
    }
    
    .debris-result-card:hover {
        transform: translateX(5px);
        border-left: 3px solid var(--accent-color);
    }
    
    .debris-result-card h4 {
        margin-bottom: 0.5rem;
        color: var(--accent-color);
    }
    
    .debris-details {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0.5rem;
        font-size: 0.9rem;
    }
    
    .detail {
        display: flex;
        justify-content: space-between;
    }
    
    .risk-high { color: var(--danger-color); }
    .risk-medium { color: var(--warning-color); }
    .risk-low { color: var(--success-color); }
    
    .timeline-item {
        display: flex;
        margin-bottom: 2rem;
        position: relative;
    }
    
    .timeline-item::before {
        content: '';
        position: absolute;
        left: 80px;
        top: 0;
        bottom: -2rem;
        width: 2px;
        background: var(--accent-color);
        opacity: 0.3;
    }
    
    .timeline-year {
        width: 80px;
        font-weight: bold;
        color: var(--accent-color);
    }
    
    .timeline-content {
        flex: 1;
        background: var(--card-bg);
        padding: 1rem;
        border-radius: var(--border-radius);
        box-shadow: var(--shadow);
    }
    
    .timeline-stats {
        display: flex;
        gap: 1rem;
        margin-top: 0.5rem;
        font-size: 0.9rem;
    }
    
    .stat-item {
        display: flex;
        justify-content: space-between;
        padding: 0.5rem 0;
        border-bottom: 1px solid var(--border-color);
    }
    
    .stat-item:last-child {
        border-bottom: none;
    }
    
    .notification-error {
        border-left-color: var(--danger-color) !important;
    }
`;

// Add additional styles to document
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

// Initialize the application
const app = new SpaceDebrisApp();
  
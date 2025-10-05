// AI Personal Search Agent - Simulates natural language processing for space debris queries
class AIAgent {
    constructor() {
        this.name = "Space Debris Assistant";
        this.version = "1.0";
        this.conversationHistory = [];
        this.responseTemplates = {
            greeting: [
                "Hello! I'm your Space Debris Assistant. I can help you explore and analyze orbital debris data.",
                "Hi there! I'm here to help you find information about space debris. What would you like to know?",
                "Welcome! I can help you search through space debris data using natural language."
            ],
            help: [
                "You can ask me things like:\n• 'Show me debris in LEO'\n• 'What's the largest debris object?'\n• 'Find high-risk debris'\n• 'Show debris from 2020'\n• 'Russian space debris'",
                "Try asking about:\n• Debris by orbit type (LEO, MEO, GEO)\n• Debris by size (small, medium, large)\n• High-risk objects\n• Debris by country or year",
                "I can help you filter debris by:\n• Orbit location\n• Size category\n• Risk level\n• Country of origin\n• Year added to tracking"
            ],
            noResults: [
                "I couldn't find any debris matching your search. Try using different keywords like 'LEO', 'large debris', or 'high risk'.",
                "No results found for your query. You might try:\n• 'Show all debris'\n• 'Debris in low earth orbit'\n• 'Large objects'\n• 'Recent debris'",
                "I didn't find any matching debris. Try being more specific or use terms like:\n• Orbit types: LEO, MEO, GEO\n• Sizes: small, medium, large\n• Risk levels: low, medium, high"
            ],
            error: [
                "I'm having trouble processing your request right now. Please try again with a different query.",
                "There seems to be an issue with your request. Try rephrasing your question about space debris.",
                "I couldn't understand that query. Try asking about debris orbits, sizes, or risk levels."
            ]
        };
        this.init();
    }

    init() {
        console.log(`${this.name} v${this.version} initialized`);
        this.loadConversationHistory();
    }

    // Main method to process user queries
    async processQuery(query) {
        console.log(`Processing query: "${query}"`);
        
        // Add to conversation history
        this.addToHistory('user', query);
        
        // Normalize the query
        const normalizedQuery = this.normalizeQuery(query);
        
        try {
            // Parse the query and get results
            const parsedQuery = this.parseQuery(normalizedQuery);
            const results = this.executeQuery(parsedQuery);
            const response = this.generateResponse(parsedQuery, results, normalizedQuery);
            
            // Add AI response to history
            this.addToHistory('assistant', response.message);
            
            return response;
        } catch (error) {
            console.error('AI Agent error:', error);
            return this.generateErrorResponse();
        }
    }

    // Normalize the query text
    normalizeQuery(query) {
        return query.toLowerCase()
            .replace(/[^\w\s]/g, '') // Remove punctuation
            .replace(/\s+/g, ' ')    // Normalize whitespace
            .trim();
    }

    // Parse the natural language query
    parseQuery(query) {
        const parsed = {
            intent: 'unknown',
            filters: {},
            sort: null,
            limit: 10,
            originalQuery: query
        };

        // Greeting detection
        if (this.isGreeting(query)) {
            parsed.intent = 'greeting';
            return parsed;
        }

        // Help request detection
        if (this.isHelpRequest(query)) {
            parsed.intent = 'help';
            return parsed;
        }

        // Orbit filters
        parsed.filters.orbit = this.extractOrbitFilter(query);
        
        // Size filters
        parsed.filters.size = this.extractSizeFilter(query);
        
        // Risk filters
        parsed.filters.risk = this.extractRiskFilter(query);
        
        // Year filters
        parsed.filters.year = this.extractYearFilter(query);
        
        // Country filters
        parsed.filters.country = this.extractCountryFilter(query);
        
        // Special queries
        parsed.intent = this.detectSpecialIntent(query);
        
        // If no specific intent detected but we have filters, set to search
        if (parsed.intent === 'unknown' && Object.keys(parsed.filters).length > 0) {
            parsed.intent = 'search';
        }

        // Extract limit if specified
        parsed.limit = this.extractLimit(query);

        return parsed;
    }

    // Execute the parsed query against the data
    executeQuery(parsedQuery) {
        if (parsedQuery.intent === 'greeting' || parsedQuery.intent === 'help') {
            return []; // No data results for these intents
        }

        let results = debrisData.debris;

        // Apply filters
        if (parsedQuery.filters.orbit) {
            results = results.filter(d => d.orbit === parsedQuery.filters.orbit);
        }

        if (parsedQuery.filters.size) {
            results = results.filter(d => d.sizeCategory === parsedQuery.filters.size);
        }

        if (parsedQuery.filters.risk) {
            results = results.filter(d => d.risk === parsedQuery.filters.risk);
        }

        if (parsedQuery.filters.year) {
            results = results.filter(d => d.yearAdded === parsedQuery.filters.year);
        }

        if (parsedQuery.filters.country) {
            results = results.filter(d => 
                d.country.toLowerCase().includes(parsedQuery.filters.country.toLowerCase())
            );
        }

        // Apply special sorting for specific intents
        if (parsedQuery.intent === 'largest') {
            results.sort((a, b) => parseFloat(b.size) - parseFloat(a.size));
        } else if (parsedQuery.intent === 'newest') {
            results.sort((a, b) => b.yearAdded - a.yearAdded);
        } else if (parsedQuery.intent === 'oldest') {
            results.sort((a, b) => a.yearAdded - b.yearAdded);
        }

        // Apply limit
        if (parsedQuery.limit && parsedQuery.limit > 0) {
            results = results.slice(0, parsedQuery.limit);
        }

        return results;
    }

    // Generate human-readable response
    generateResponse(parsedQuery, results, originalQuery) {
        let message = '';
        let responseType = 'info';

        switch (parsedQuery.intent) {
            case 'greeting':
                message = this.getRandomResponse('greeting');
                responseType = 'greeting';
                break;

            case 'help':
                message = this.getRandomResponse('help');
                responseType = 'help';
                break;

            case 'search':
            case 'largest':
            case 'newest':
            case 'oldest':
                if (results.length > 0) {
                    message = this.generateSearchResponse(parsedQuery, results, originalQuery);
                    responseType = 'success';
                } else {
                    message = this.getRandomResponse('noResults');
                    responseType = 'warning';
                }
                break;

            default:
                if (results.length > 0) {
                    message = this.generateSearchResponse(parsedQuery, results, originalQuery);
                    responseType = 'success';
                } else {
                    message = `I found ${results.length} results for "${originalQuery}". `;
                    message += this.getRandomResponse('noResults');
                    responseType = 'info';
                }
        }

        return {
            message: message,
            results: results,
            type: responseType,
            query: parsedQuery
        };
    }

    // Generate response for search results
    generateSearchResponse(parsedQuery, results, originalQuery) {
        let message = '';
        const resultCount = results.length;

        // Special case responses
        if (parsedQuery.intent === 'largest') {
            message = `The largest debris object is ${results[0].name} (${results[0].size}${results[0].sizeCategory === 'large' ? 'm' : 'cm'}) in ${results[0].orbit} orbit. `;
            if (resultCount > 1) {
                message += `I found ${resultCount} large debris objects.`;
            }
        } else if (parsedQuery.intent === 'newest') {
            message = `The most recent debris objects were added in ${results[0].yearAdded}. `;
            message += `I found ${resultCount} recent debris objects.`;
        } else if (parsedQuery.intent === 'oldest') {
            message = `The oldest tracked debris dates back to ${results[0].yearAdded}. `;
            message += `I found ${resultCount} historical debris objects.`;
        } else {
            // General search response
            message = `I found ${resultCount} debris objects`;
            
            // Add filter details
            const filterDetails = [];
            if (parsedQuery.filters.orbit) {
                filterDetails.push(`in ${parsedQuery.filters.orbit} orbit`);
            }
            if (parsedQuery.filters.size) {
                filterDetails.push(`of ${parsedQuery.filters.size} size`);
            }
            if (parsedQuery.filters.risk) {
                filterDetails.push(`with ${parsedQuery.filters.risk} risk`);
            }
            if (parsedQuery.filters.year) {
                filterDetails.push(`from ${parsedQuery.filters.year}`);
            }
            
            if (filterDetails.length > 0) {
                message += ` ${filterDetails.join(', ')}`;
            }
            
            message += '.';
            
            // Add summary statistics if we have many results
            if (resultCount > 5) {
                const orbits = [...new Set(results.map(d => d.orbit))];
                const risks = results.reduce((acc, d) => {
                    acc[d.risk] = (acc[d.risk] || 0) + 1;
                    return acc;
                }, {});
                
                message += ` Includes ${orbits.join(', ')} orbits.`;
                if (risks.high) {
                    message += ` ${risks.high} high-risk objects.`;
                }
            }
        }

        return message;
    }

    // Helper methods for query parsing

    isGreeting(query) {
        const greetings = ['hello', 'hi', 'hey', 'greetings', 'good morning', 'good afternoon'];
        return greetings.some(greeting => query.includes(greeting));
    }

    isHelpRequest(query) {
        const helpWords = ['help', 'what can you do', 'how to', 'options', 'commands'];
        return helpWords.some(help => query.includes(help));
    }

    extractOrbitFilter(query) {
        const orbitKeywords = {
            'leo': 'LEO',
            'low earth': 'LEO',
            'low earth orbit': 'LEO',
            'meo': 'MEO', 
            'medium earth': 'MEO',
            'medium earth orbit': 'MEO',
            'geo': 'GEO',
            'geostationary': 'GEO',
            'geostationary orbit': 'GEO',
            'heo': 'HEO',
            'high earth': 'HEO',
            'high earth orbit': 'HEO'
        };

        for (const [keyword, orbit] of Object.entries(orbitKeywords)) {
            if (query.includes(keyword)) {
                return orbit;
            }
        }
        return null;
    }

    extractSizeFilter(query) {
        if (query.includes('large') || query.includes('big') || query.includes('huge')) {
            return 'large';
        }
        if (query.includes('medium') || query.includes('average')) {
            return 'medium';
        }
        if (query.includes('small') || query.includes('tiny')) {
            return 'small';
        }
        return null;
    }

    extractRiskFilter(query) {
        if (query.includes('high risk') || query.includes('dangerous') || query.includes('hazard')) {
            return 'high';
        }
        if (query.includes('medium risk') || query.includes('moderate')) {
            return 'medium';
        }
        if (query.includes('low risk') || query.includes('safe')) {
            return 'low';
        }
        return null;
    }

    extractYearFilter(query) {
        const yearMatch = query.match(/(?:year|from|in)\s+(\d{4})/);
        if (yearMatch) {
            return parseInt(yearMatch[1]);
        }
        
        // Check for recent years
        if (query.includes('recent') || query.includes('new') || query.includes('latest')) {
            return new Date().getFullYear() - 1; // Last year
        }
        
        if (query.includes('old') || query.includes('historical')) {
            return 2018; // Early year in dataset
        }
        
        return null;
    }

    extractCountryFilter(query) {
        const countries = ['usa', 'united states', 'russia', 'china', 'esa', 'europe', 'india', 'japan'];
        for (const country of countries) {
            if (query.includes(country)) {
                return country;
            }
        }
        return null;
    }

    detectSpecialIntent(query) {
        if (query.includes('largest') || query.includes('biggest')) {
            return 'largest';
        }
        if (query.includes('newest') || query.includes('latest') || query.includes('recent')) {
            return 'newest';
        }
        if (query.includes('oldest') || query.includes('old') || query.includes('historical')) {
            return 'oldest';
        }
        if (query.includes('all') || query.includes('everything') || query.includes('show all')) {
            return 'search';
        }
        return 'unknown';
    }

    extractLimit(query) {
        const limitMatch = query.match(/(?:show|display|find)\s+(\d+)/);
        if (limitMatch) {
            return parseInt(limitMatch[1]);
        }
        return 10; // Default limit
    }

    // Response template management
    getRandomResponse(type) {
        const templates = this.responseTemplates[type];
        if (!templates || templates.length === 0) {
            return "I'm here to help with space debris information.";
        }
        return templates[Math.floor(Math.random() * templates.length)];
    }

    generateErrorResponse() {
        return {
            message: this.getRandomResponse('error'),
            results: [],
            type: 'error'
        };
    }

    // Conversation history management
    addToHistory(role, content) {
        this.conversationHistory.push({
            role: role,
            content: content,
            timestamp: new Date().toISOString()
        });
        
        // Keep only last 50 messages to prevent memory issues
        if (this.conversationHistory.length > 50) {
            this.conversationHistory = this.conversationHistory.slice(-50);
        }
        
        this.saveConversationHistory();
    }

    saveConversationHistory() {
        try {
            localStorage.setItem('spaceDebrisAIConversation', JSON.stringify(this.conversationHistory));
        } catch (error) {
            console.warn('Could not save conversation history:', error);
        }
    }

    loadConversationHistory() {
        try {
            const saved = localStorage.getItem('spaceDebrisAIConversation');
            if (saved) {
                this.conversationHistory = JSON.parse(saved);
            }
        } catch (error) {
            console.warn('Could not load conversation history:', error);
        }
    }

    clearConversationHistory() {
        this.conversationHistory = [];
        localStorage.removeItem('spaceDebrisAIConversation');
    }

    // Utility methods
    getStats() {
        return {
            totalQueries: this.conversationHistory.filter(msg => msg.role === 'user').length,
            sessionStart: this.conversationHistory.length > 0 ? this.conversationHistory[0].timestamp : null
        };
    }
}

// Create global instance
const aiAgent = new AIAgent();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AIAgent;
}
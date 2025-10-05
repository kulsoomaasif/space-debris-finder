// Space Debris Data Structure and Mock Data
class SpaceDebrisData {
    constructor() {
        this.debris = [];
        this.orbitTypes = ['LEO', 'MEO', 'GEO', 'HEO'];
        this.sizeCategories = ['small', 'medium', 'large'];
        this.countries = ['USA', 'Russia', 'China', 'ESA', 'India', 'Japan', 'Other'];
        this.initMockData();
        
    }

    initMockData() {
        // Generate mock debris data
        for (let i = 0; i < 1000; i++) {
            const year = Math.floor(Math.random() * 5) + 2018;
            const sizeCat = this.sizeCategories[Math.floor(Math.random() * this.sizeCategories.length)];
            const orbit = this.orbitTypes[Math.floor(Math.random() * this.orbitTypes.length)];
            
            this.debris.push({
                id: i + 1,
                name: `DEB-${String(i + 1).padStart(4, '0')}`,
                size: this.generateSize(sizeCat),
                sizeCategory: sizeCat,
                orbit: orbit,
                country: this.countries[Math.floor(Math.random() * this.countries.length)],
                yearAdded: year,
                risk: Math.random() > 0.7 ? 'high' : Math.random() > 0.4 ? 'medium' : 'low',
                latitude: Math.random() * 180 - 90,
                longitude: Math.random() * 360 - 180,
                altitude: this.generateAltitude(orbit)
            });
        }
    }

    generateSize(category) {
        switch(category) {
            case 'small': return (Math.random() * 9 + 1).toFixed(1); // 1-10 cm
            case 'medium': return (Math.random() * 90 + 10).toFixed(1); // 10-100 cm
            case 'large': return (Math.random() * 9 + 1).toFixed(1); // 1-10 m
            default: return (Math.random() * 9 + 1).toFixed(1);
        }
    }

    generateAltitude(orbit) {
        switch(orbit) {
            case 'LEO': return Math.floor(Math.random() * 1000) + 200; // 200-1200 km
            case 'MEO': return Math.floor(Math.random() * 15000) + 2000; // 2000-17000 km
            case 'GEO': return Math.floor(Math.random() * 500) + 35786; // ~35786 km
            case 'HEO': return Math.floor(Math.random() * 40000) + 1000; // 1000-41000 km
            default: return Math.floor(Math.random() * 1000) + 200;
        }
    }

    // Filter methods
    filterByOrbit(orbit) {
        if (orbit === 'all') return this.debris;
        return this.debris.filter(d => d.orbit === orbit);
    }

    filterBySize(size) {
        if (size === 'all') return this.debris;
        return this.debris.filter(d => d.sizeCategory === size);
    }

    filterByYear(year) {
        if (year === 'all') return this.debris;
        return this.debris.filter(d => d.yearAdded === parseInt(year));
    }

    // Statistical methods
    getStats() {
        const total = this.debris.length;
        const byOrbit = this.groupByOrbit();
        const bySize = this.groupBySize();
        const byYear = this.groupByYear();
        
        return {
            total,
            byOrbit,
            bySize,
            byYear,
            riskLevel: this.calculateRiskLevel()
        };
    }

    groupByOrbit() {
        return this.orbitTypes.reduce((acc, orbit) => {
            acc[orbit] = this.debris.filter(d => d.orbit === orbit).length;
            return acc;
        }, {});
    }

    groupBySize() {
        return this.sizeCategories.reduce((acc, size) => {
            acc[size] = this.debris.filter(d => d.sizeCategory === size).length;
            return acc;
        }, {});
    }

    groupByYear() {
        const years = [...new Set(this.debris.map(d => d.yearAdded))].sort();
        return years.reduce((acc, year) => {
            acc[year] = this.debris.filter(d => d.yearAdded === year).length;
            return acc;
        }, {});
    }

    calculateRiskLevel() {
        const highRisk = this.debris.filter(d => d.risk === 'high').length;
        const percentage = (highRisk / this.debris.length) * 100;
        
        if (percentage > 10) return 'High';
        if (percentage > 5) return 'Medium';
        return 'Low';
    }

    // Search method for AI agent
    searchDebris(query) {
        const lowerQuery = query.toLowerCase();
        
        // Simple keyword matching for demo purposes
        if (lowerQuery.includes('leo') || lowerQuery.includes('low earth')) {
            return this.filterByOrbit('LEO');
        } else if (lowerQuery.includes('meo') || lowerQuery.includes('medium earth')) {
            return this.filterByOrbit('MEO');
        } else if (lowerQuery.includes('geo') || lowerQuery.includes('geostationary')) {
            return this.filterByOrbit('GEO');
        } else if (lowerQuery.includes('large')) {
            return this.filterBySize('large');
        } else if (lowerQuery.includes('small')) {
            return this.filterBySize('small');
        } else if (lowerQuery.includes('medium size')) {
            return this.filterBySize('medium');
        } else if (lowerQuery.includes('2020')) {
            return this.filterByYear('2020');
        } else if (lowerQuery.includes('risk') || lowerQuery.includes('danger')) {
            return this.debris.filter(d => d.risk === 'high');
        }
        
        // Default: return some sample data
        return this.debris.slice(0, 10);
    }
}

// Create global instance
const debrisData = new SpaceDebrisData();

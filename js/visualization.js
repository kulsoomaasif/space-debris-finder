// 3D Visualization and Charts

class SpaceDebrisVisualizer {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.globe = null;
        this.debrisPoints = [];
        this.isRotating = true;
        this.rotationSpeed = 0.001;
        this.charts = {};
        this.animationId = null;
        this.init();
    }

    init() {
        console.log('Initializing SpaceDebrisVisualizer...');
        try {
            this.initCharts();
            this.init3DGlobe();
            console.log('Visualization initialized successfully');
        } catch (error) {
            console.error('Failed to initialize visualization:', error);
            this.showFallbackVisualization();
        }
    }

    init3DGlobe() {
        const container = document.getElementById('globe-container');
        if (!container) {
            console.error('Globe container not found!');
            return;
        }

        // Clear loading message
        container.innerHTML = '';
        
        // Check if Three.js is available
        if (typeof THREE === 'undefined') {
            console.error('Three.js not loaded!');
            this.showFallbackMessage(container, '3D library not loaded');
            return;
        }

        try {
            // Scene
            this.scene = new THREE.Scene();
            
            // Camera
            const aspectRatio = container.clientWidth / container.clientHeight;
            this.camera = new THREE.PerspectiveCamera(75, aspectRatio, 0.1, 1000);
            this.camera.position.z = 5;
            
            // Renderer
            this.renderer = new THREE.WebGLRenderer({ 
                antialias: true, 
                alpha: true,
                powerPreference: "high-performance"
            });
            this.renderer.setSize(container.clientWidth, container.clientHeight);
            this.renderer.setClearColor(0x000000, 0);
            container.appendChild(this.renderer.domElement);
            
            // Create Earth globe
            this.createGlobe();
            
            // Add debris points
            this.addDebrisPoints();
            
            // Add lighting
            this.addLighting();
            
            // Handle window resize
            window.addEventListener('resize', () => this.onWindowResize());
            
            // Start animation
            this.startAnimation();
            
            console.log('3D Globe initialized successfully');
            
        } catch (error) {
            console.error('Error initializing 3D globe:', error);
            this.showFallbackMessage(container, '3D visualization failed');
        }
    }

    createGlobe() {
        // Earth geometry
        const geometry = new THREE.SphereGeometry(2, 32, 32);
        
        // Earth material
        const material = new THREE.MeshPhongMaterial({
            color: 0x1E90FF,
            specular: 0x555555,
            shininess: 30,
            transparent: false
        });
        
        this.globe = new THREE.Mesh(geometry, material);
        this.scene.add(this.globe);
        
        // Add cloud layer
        const cloudGeometry = new THREE.SphereGeometry(2.05, 32, 32);
        const cloudMaterial = new THREE.MeshPhongMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.2,
            side: THREE.DoubleSide
        });
        
        const clouds = new THREE.Mesh(cloudGeometry, cloudMaterial);
        this.scene.add(clouds);

        // Add orbit rings
        this.addOrbitRings();
    }

    addOrbitRings() {
        // Add orbital rings for context
        const orbitDistances = [2.2, 2.5, 2.8]; // LEO, MEO, GEO distances
        
        orbitDistances.forEach((distance, index) => {
            const geometry = new THREE.RingGeometry(distance - 0.02, distance + 0.02, 64);
            const material = new THREE.MeshBasicMaterial({ 
                color: 0x444444,
                transparent: true,
                opacity: 0.3,
                side: THREE.DoubleSide
            });
            
            const ring = new THREE.Mesh(geometry, material);
            ring.rotation.x = Math.PI / 2; // Make it horizontal
            this.scene.add(ring);
        });
    }

    addDebrisPoints() {
        // Clear existing points
        this.debrisPoints.forEach(point => {
            if (point && this.scene) {
                this.scene.remove(point);
            }
        });
        this.debrisPoints = [];
        
        // Create debris material based on risk level
        const riskMaterials = {
            low: new THREE.MeshBasicMaterial({ color: 0x00ff88 }),    // Green
            medium: new THREE.MeshBasicMaterial({ color: 0xffdd57 }), // Yellow
            high: new THREE.MeshBasicMaterial({ color: 0xff3860 })    // Red
        };

        // Create sample debris (in real app, use actual data)
        const debrisCount = 100; // Reduced for better performance
        
        for (let i = 0; i < debrisCount; i++) {
            const riskLevel = Math.random() > 0.7 ? 'high' : Math.random() > 0.4 ? 'medium' : 'low';
            const material = riskMaterials[riskLevel];
            
            // Different sizes based on risk for visual distinction
            const size = riskLevel === 'high' ? 0.03 : riskLevel === 'medium' ? 0.02 : 0.015;
            const geometry = new THREE.SphereGeometry(size, 6, 6);
            
            const debris = new THREE.Mesh(geometry, material);
            
            // Position debris in different orbits
            const orbitType = Math.floor(Math.random() * 3); // 0: LEO, 1: MEO, 2: GEO
            const baseRadius = 2.2 + (orbitType * 0.3); // LEO: 2.2, MEO: 2.5, GEO: 2.8
            
            // Random position in orbit
            const radius = baseRadius + (Math.random() * 0.1 - 0.05); // Slight variation
            const theta = Math.random() * Math.PI * 2; // Longitude
            const phi = Math.random() * Math.PI;       // Latitude
            
            debris.position.x = radius * Math.sin(phi) * Math.cos(theta);
            debris.position.y = radius * Math.sin(phi) * Math.sin(theta);
            debris.position.z = radius * Math.cos(phi);
            
            // Store metadata
            debris.userData = {
                id: i,
                risk: riskLevel,
                orbit: ['LEO', 'MEO', 'GEO'][orbitType],
                size: size
            };
            
            this.scene.add(debris);
            this.debrisPoints.push(debris);
        }
        
        console.log(`Added ${debrisCount} debris points to the scene`);
    }

    addLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);
        
        // Directional light (simulating sunlight)
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 3, 5);
        directionalLight.castShadow = true;
        this.scene.add(directionalLight);
        
        // Add a point light for better debris visibility
        const pointLight = new THREE.PointLight(0xffffff, 0.5, 100);
        pointLight.position.set(0, 0, 0);
        this.scene.add(pointLight);
    }

    startAnimation() {
        if (!this.animationId) {
            console.log('Starting animation loop...');
            this.animate();
        }
    }

    stopAnimation() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
            console.log('Animation stopped');
        }
    }

    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());
        
        try {
            // Rotate globe if enabled
            if (this.isRotating && this.globe) {
                this.globe.rotation.y += this.rotationSpeed;
            }
            
            // Render the scene
            if (this.renderer && this.scene && this.camera) {
                this.renderer.render(this.scene, this.camera);
            }
        } catch (error) {
            console.error('Animation error:', error);
            this.stopAnimation();
        }
    }

    toggleRotation() {
        this.isRotating = !this.isRotating;
        console.log('Globe rotation:', this.isRotating ? 'ON' : 'OFF');
        
        // Ensure animation continues running even when not rotating
        // (needed for potential future interactions)
        if (!this.animationId) {
            this.startAnimation();
        }
        
        return this.isRotating;
    }

    resetView() {
        if (this.globe) {
            this.globe.rotation.x = 0;
            this.globe.rotation.y = 0;
            this.globe.rotation.z = 0;
            console.log('View reset');
        }
    }

    onWindowResize() {
        const container = document.getElementById('globe-container');
        if (!container || !this.camera || !this.renderer) return;
        
        const width = container.clientWidth;
        const height = container.clientHeight;
        
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
        
        console.log('Globe resized:', width, 'x', height);
    }

    showFallbackMessage(container, message) {
        container.innerHTML = `
            <div style="
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                height: 100%;
                color: var(--text-color);
                text-align: center;
                padding: 2rem;
            ">
                <div style="font-size: 3rem; margin-bottom: 1rem;">🌍</div>
                <h3 style="margin-bottom: 0.5rem;">3D Visualization Unavailable</h3>
                <p style="opacity: 0.7;">${message}</p>
                <p style="opacity: 0.7; font-size: 0.9rem; margin-top: 1rem;">
                    Other features like charts and statistics are still available.
                </p>
            </div>
        `;
    }

    showFallbackVisualization() {
        const container = document.getElementById('globe-container');
        if (container) {
            this.showFallbackMessage(container, '3D visualization could not be loaded');
        }
    }

    // Chart methods (keep your existing chart code)
    initCharts() {
        console.log('Initializing charts...');
        this.createOrbitChart();
        this.createSizeChart();
        this.createGrowthChart();
    }

    createOrbitChart() {
        const ctx = document.getElementById('orbit-chart');
        if (!ctx) return;

        const stats = debrisData.getStats();
        
        this.charts.orbit = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(stats.byOrbit),
                datasets: [{
                    data: Object.values(stats.byOrbit),
                    backgroundColor: [
                        '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0'
                    ],
                    borderWidth: 2,
                    borderColor: '#1a1a2e'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: getComputedStyle(document.body).getPropertyValue('--text-color'),
                            font: {
                                size: 11
                            }
                        }
                    }
                }
            }
        });
    }

    createSizeChart() {
        const ctx = document.getElementById('size-chart');
        if (!ctx) return;

        const stats = debrisData.getStats();
        
        this.charts.size = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(stats.bySize).map(s => s.charAt(0).toUpperCase() + s.slice(1)),
                datasets: [{
                    label: 'Number of Objects',
                    data: Object.values(stats.bySize),
                    backgroundColor: [
                        'rgba(54, 162, 235, 0.8)',
                        'rgba(255, 206, 86, 0.8)',
                        'rgba(255, 99, 132, 0.8)'
                    ],
                    borderColor: [
                        'rgba(54, 162, 235, 1)',
                        'rgba(255, 206, 86, 1)',
                        'rgba(255, 99, 132, 1)'
                    ],
                    borderWidth: 2,
                    borderRadius: 4,
                    borderSkipped: false,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#ffffff',
                        bodyColor: '#ffffff',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)',
                            drawBorder: false
                        },
                        ticks: {
                            color: getComputedStyle(document.body).getPropertyValue('--text-color'),
                            font: {
                                size: 11
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false,
                            drawBorder: false
                        },
                        ticks: {
                            color: getComputedStyle(document.body).getPropertyValue('--text-color'),
                            font: {
                                size: 11,
                                weight: 'bold'
                            }
                        }
                    }
                },
                animation: {
                    duration: 1000,
                    easing: 'easeOutQuart'
                }
            }
        });
    }

  createGrowthChart() {
    const ctx = document.getElementById('growth-chart');
    if (!ctx) return;

    const stats = debrisData.getStats();
    
    // Check if byYear data exists and has the expected structure
    if (!stats.byYear || Object.keys(stats.byYear).length === 0) {
        console.warn('No yearly data available for growth chart');
        // Create sample data for demonstration
        const currentYear = new Date().getFullYear();
        const years = [];
        const cumulativeData = [];
        let total = 0;
        
        // Generate sample data for the last 10 years
        for (let i = 9; i >= 0; i--) {
            const year = currentYear - i;
            years.push(year.toString());
            // Simulate growth: start with 1000 and add random growth each year
            const yearlyGrowth = Math.floor(Math.random() * 500) + 200;
            total += yearlyGrowth;
            cumulativeData.push(total);
        }
        
        this.createGrowthChartWithData(years, cumulativeData, ctx);
    } else {
        // Use actual data
        const years = Object.keys(stats.byYear).sort();
        const cumulativeData = [];
        let total = 0;
        
        years.forEach(year => {
            total += stats.byYear[year];
            cumulativeData.push(total);
        });
        
        this.createGrowthChartWithData(years, cumulativeData, ctx);
    }
}

// Helper method to create the chart with data
createGrowthChartWithData(years, cumulativeData, ctx) {
    this.charts.growth = new Chart(ctx, {
        type: 'line',
        data: {
            labels: years,
            datasets: [{
                label: 'Cumulative Space Debris',
                data: cumulativeData,
                backgroundColor: 'rgba(0, 212, 255, 0.1)',
                borderColor: '#00d4ff',
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#00d4ff',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: getComputedStyle(document.body).getPropertyValue('--text-color'),
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#ffffff',
                    bodyColor: '#ffffff',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    callbacks: {
                        label: function(context) {
                            return `Debris: ${context.parsed.y.toLocaleString()}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)',
                        drawBorder: false
                    },
                    ticks: {
                        color: getComputedStyle(document.body).getPropertyValue('--text-color'),
                        font: {
                            size: 11
                        },
                        callback: function(value) {
                            return value.toLocaleString();
                        }
                    },
                    title: {
                        display: true,
                        text: 'Number of Objects',
                        color: getComputedStyle(document.body).getPropertyValue('--text-color')
                    }
                },
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)',
                        drawBorder: false
                    },
                    ticks: {
                        color: getComputedStyle(document.body).getPropertyValue('--text-color'),
                        font: {
                            size: 11
                        }
                    },
                    title: {
                        display: true,
                        text: 'Year',
                        color: getComputedStyle(document.body).getPropertyValue('--text-color')
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            },
            animation: {
                duration: 2000,
                easing: 'easeOutQuart'
            }
        }
    });
}

    updateChartsTheme() {
        Object.values(this.charts).forEach(chart => {
            if (chart) {
                chart.update('none');
            }
        });
    }

    destroy() {
        this.stopAnimation();
        
        if (this.renderer) {
            this.renderer.dispose();
        }
        
        Object.values(this.charts).forEach(chart => {
            if (chart) {
                chart.destroy();
            }
        });
        
        window.removeEventListener('resize', this.onWindowResize);
        console.log('Visualization cleaned up');
    }
}
// Dashboard JavaScript
// Fetches and displays summary statistics and charts

const API_BASE = '/api';

// Initialize dashboard on page load
document.addEventListener('DOMContentLoaded', () => {
    loadDashboardData();
});

// Load all dashboard data
async function loadDashboardData() {
    try {
        await Promise.all([
            loadSummaryStats(),
            loadHotspotChart(),
            loadStatusChart(),
            loadRecentCrimes()
        ]);
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

// Load summary statistics
async function loadSummaryStats() {
    try {
        const response = await fetch(`${API_BASE}/crimes`);
        const data = await response.json();
        
        const crimes = data.crimes || [];
        const total = crimes.length;
        const open = crimes.filter(c => c.status === 'Open').length;
        const investigation = crimes.filter(c => c.status === 'Under Investigation').length;
        const closed = crimes.filter(c => c.status === 'Closed').length;
        
        document.getElementById('totalCrimes').textContent = total;
        document.getElementById('openCases').textContent = open;
        document.getElementById('investigationCases').textContent = investigation;
        document.getElementById('closedCases').textContent = closed;
    } catch (error) {
        console.error('Error loading summary stats:', error);
    }
}

// Load hotspot chart
async function loadHotspotChart() {
    try {
        const response = await fetch(`${API_BASE}/hotspots/scores`);
        const data = await response.json();
        
        // Get top 5
        const top5 = data.slice(0, 5);
        const labels = top5.map(h => h.area_name);
        const counts = top5.map(h => h.crimes_last_30_days || 0);
        
        const ctx = document.getElementById('hotspotChart').getContext('2d');
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Crimes (Last 30 Days)',
                    data: counts,
                    backgroundColor: 'rgba(52, 152, 219, 0.8)',
                    borderColor: 'rgba(52, 152, 219, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error loading hotspot chart:', error);
    }
}

// Load status distribution chart
async function loadStatusChart() {
    try {
        const response = await fetch(`${API_BASE}/crimes`);
        const data = await response.json();
        
        const crimes = data.crimes || [];
        const open = crimes.filter(c => c.status === 'Open').length;
        const investigation = crimes.filter(c => c.status === 'Under Investigation').length;
        const closed = crimes.filter(c => c.status === 'Closed').length;
        
        const ctx = document.getElementById('statusChart').getContext('2d');
        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Open', 'Under Investigation', 'Closed'],
                datasets: [{
                    data: [open, investigation, closed],
                    backgroundColor: [
                        'rgba(243, 156, 18, 0.8)',
                        'rgba(52, 152, 219, 0.8)',
                        'rgba(39, 174, 96, 0.8)'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true
            }
        });
    } catch (error) {
        console.error('Error loading status chart:', error);
    }
}

// Load recent crimes table
async function loadRecentCrimes() {
    try {
        const response = await fetch(`${API_BASE}/crimes?limit=10`);
        const data = await response.json();
        
        const crimes = data.crimes || [];
        const tbody = document.getElementById('recentCrimesTable');
        
        if (crimes.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">No crimes found</td></tr>';
            return;
        }
        
        tbody.innerHTML = crimes.map(crime => `
            <tr>
                <td>${crime.crime_id}</td>
                <td>${crime.crime_type}</td>
                <td>${crime.area_name}</td>
                <td>${new Date(crime.crime_date).toLocaleDateString()}</td>
                <td><span class="badge status-${crime.status.toLowerCase().replace(' ', '-')}">${crime.status}</span></td>
                <td>${crime.severity_score}</td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading recent crimes:', error);
        document.getElementById('recentCrimesTable').innerHTML = 
            '<tr><td colspan="6" class="text-center text-danger">Error loading crimes</td></tr>';
    }
}


// Hotspots page JavaScript
const API_BASE = '/api';

document.addEventListener('DOMContentLoaded', () => {
    // Set current month
    const now = new Date();
    document.getElementById('filterMonth').value = now.getMonth() + 1;
    document.getElementById('filterYear').value = now.getFullYear();
    
    loadHotspots();
    loadHotspotScores();
    loadRepeatOffenders();
});

async function loadHotspots() {
    try {
        const month = document.getElementById('filterMonth').value;
        const year = document.getElementById('filterYear').value;
        const limit = document.getElementById('filterLimit').value;
        
        const response = await fetch(`${API_BASE}/hotspots?month=${month}&year=${year}&limit=${limit}`);
        const hotspots = await response.json();
        
        if (hotspots.length === 0) {
            document.getElementById('hotspotList').innerHTML = '<p class="text-center">No hotspots found for selected period</p>';
            return;
        }
        
        const listHtml = hotspots.map((h, index) => `
            <div class="hotspot-item">
                <h6>#${index + 1} - ${h.area_name}</h6>
                <div class="hotspot-stats">
                    <span class="me-3"><strong>City:</strong> ${h.city}, ${h.state}</span>
                    <span class="me-3"><strong>Crimes:</strong> ${h.crime_count}</span>
                    <span><strong>Avg Severity:</strong> ${h.avg_severity ? h.avg_severity.toFixed(1) : 'N/A'}</span>
                </div>
                <div class="mt-2">
                    <small class="text-muted">Types: ${h.crime_types || 'N/A'}</small>
                </div>
            </div>
        `).join('');
        
        document.getElementById('hotspotList').innerHTML = listHtml;
    } catch (error) {
        console.error('Error loading hotspots:', error);
        document.getElementById('hotspotList').innerHTML = '<p class="text-center text-danger">Error loading hotspots</p>';
    }
}

async function loadHotspotScores() {
    try {
        const response = await fetch(`${API_BASE}/hotspots/scores`);
        const data = await response.json();
        
        const top10 = data.slice(0, 10);
        const labels = top10.map(h => h.area_name);
        const counts = top10.map(h => h.crimes_last_30_days || 0);
        
        const ctx = document.getElementById('hotspotChart').getContext('2d');
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Crimes (Last 30 Days)',
                    data: counts,
                    backgroundColor: 'rgba(231, 76, 60, 0.8)',
                    borderColor: 'rgba(231, 76, 60, 1)',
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

async function loadRepeatOffenders() {
    try {
        const response = await fetch(`${API_BASE}/hotspots/repeat-offenders?min=2`);
        const offenders = await response.json();
        
        const tbody = document.getElementById('repeatOffendersTable');
        
        if (offenders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">No repeat offenders found</td></tr>';
            return;
        }
        
        tbody.innerHTML = offenders.map(o => `
            <tr>
                <td>${o.name}</td>
                <td>${o.age || '-'}</td>
                <td><span class="badge risk-${o.risk_level.toLowerCase()}">${o.risk_level}</span></td>
                <td>${o.total_crimes}</td>
                <td>${o.conviction_count}</td>
                <td>${o.last_crime_date ? new Date(o.last_crime_date).toLocaleDateString() : '-'}</td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading repeat offenders:', error);
        document.getElementById('repeatOffendersTable').innerHTML = 
            '<tr><td colspan="6" class="text-center text-danger">Error loading data</td></tr>';
    }
}


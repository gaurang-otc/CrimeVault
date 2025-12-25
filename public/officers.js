// Officers page JavaScript
const API_BASE = '/api';

document.addEventListener('DOMContentLoaded', () => {
    loadOfficers();
});

async function loadOfficers() {
    try {
        const response = await fetch(`${API_BASE}/officers`);
        const officers = await response.json();
        
        const tbody = document.getElementById('officersTable');
        
        if (officers.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center">No officers found</td></tr>';
            return;
        }
        
        tbody.innerHTML = officers.map(o => `
            <tr>
                <td>${o.officer_id}</td>
                <td>${o.name}</td>
                <td>${o.rank || '-'}</td>
                <td>${o.department || '-'}</td>
                <td>${o.phone || '-'}</td>
                <td>${o.email || '-'}</td>
                <td><span class="badge ${o.status === 'Active' ? 'bg-success' : o.status === 'On Leave' ? 'bg-warning' : 'bg-danger'}">${o.status}</span></td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading officers:', error);
        document.getElementById('officersTable').innerHTML = 
            '<tr><td colspan="7" class="text-center text-danger">Error loading officers</td></tr>';
    }
}


// Victims page JavaScript
const API_BASE = '/api';

document.addEventListener('DOMContentLoaded', () => {
    loadVictims();
});

async function loadVictims() {
    try {
        const response = await fetch(`${API_BASE}/victims`);
        const victims = await response.json();
        
        const tbody = document.getElementById('victimsTable');
        
        if (victims.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center">No victims found</td></tr>';
            return;
        }
        
        tbody.innerHTML = victims.map(v => `
            <tr>
                <td>${v.victim_id}</td>
                <td>${v.name}</td>
                <td>${v.age || '-'}</td>
                <td>${v.gender || '-'}</td>
                <td>${v.injury_level}</td>
                <td>${v.victim_status}</td>
                <td>${v.phone || '-'}</td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading victims:', error);
        document.getElementById('victimsTable').innerHTML = 
            '<tr><td colspan="7" class="text-center text-danger">Error loading victims</td></tr>';
    }
}


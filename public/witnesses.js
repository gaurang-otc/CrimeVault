// Witnesses page JavaScript
const API_BASE = '/api';

document.addEventListener('DOMContentLoaded', () => {
    loadWitnesses();
});

async function loadWitnesses() {
    try {
        const response = await fetch(`${API_BASE}/witnesses`);
        const witnesses = await response.json();
        
        const tbody = document.getElementById('witnessesTable');
        
        if (witnesses.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">No witnesses found</td></tr>';
            return;
        }
        
        tbody.innerHTML = witnesses.map(w => `
            <tr>
                <td>${w.witness_id}</td>
                <td>${w.name}</td>
                <td>${w.age || '-'}</td>
                <td>${w.gender || '-'}</td>
                <td>${w.phone || '-'}</td>
                <td>${w.email || '-'}</td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading witnesses:', error);
        document.getElementById('witnessesTable').innerHTML = 
            '<tr><td colspan="6" class="text-center text-danger">Error loading witnesses</td></tr>';
    }
}


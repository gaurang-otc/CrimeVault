// Crime details page JavaScript
const API_BASE = '/api';

document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const crimeId = urlParams.get('id');
    
    if (crimeId) {
        loadCrimeDetails(crimeId);
    } else {
        document.getElementById('loading').innerHTML = 'Error: No crime ID provided';
    }
});

async function loadCrimeDetails(id) {
    try {
        const response = await fetch(`${API_BASE}/crimes/${id}`);
        const crime = await response.json();
        
        // Populate crime info
        document.getElementById('crimeId').textContent = crime.crime_id;
        document.getElementById('crimeType').textContent = crime.crime_type;
        document.getElementById('location').textContent = `${crime.area_name}, ${crime.city}, ${crime.state}`;
        document.getElementById('crimeDate').textContent = new Date(crime.crime_date).toLocaleString();
        document.getElementById('reportedDate').textContent = new Date(crime.reported_date).toLocaleString();
        document.getElementById('status').innerHTML = `<span class="badge status-${crime.status.toLowerCase().replace(' ', '-')}">${crime.status}</span>`;
        document.getElementById('severityScore').textContent = crime.severity_score;
        document.getElementById('description').textContent = crime.description || 'No description provided';
        
        // Populate persons
        if (crime.persons && crime.persons.length > 0) {
            document.getElementById('personsTable').innerHTML = crime.persons.map(p => `
                <tr>
                    <td>${p.name}</td>
                    <td>${p.age || '-'}</td>
                    <td><span class="badge">${p.involvement_role}</span></td>
                    <td><span class="badge risk-${p.risk_level.toLowerCase()}">${p.risk_level}</span></td>
                    <td>${p.is_convicted ? 'Yes' : 'No'}</td>
                </tr>
            `).join('');
        }
        
        // Populate victims
        if (crime.victims && crime.victims.length > 0) {
            document.getElementById('victimsTable').innerHTML = crime.victims.map(v => `
                <tr>
                    <td>${v.name}</td>
                    <td>${v.age || '-'}</td>
                    <td>${v.injury_level}</td>
                    <td>${v.victim_status}</td>
                    <td>${v.harm_description || '-'}</td>
                </tr>
            `).join('');
        }
        
        // Populate witnesses
        if (crime.witnesses && crime.witnesses.length > 0) {
            document.getElementById('witnessesTable').innerHTML = crime.witnesses.map(w => `
                <tr>
                    <td>${w.name}</td>
                    <td>${w.age || '-'}</td>
                    <td>${w.phone || '-'}</td>
                    <td>${w.email || '-'}</td>
                    <td>${w.testimony_date ? new Date(w.testimony_date).toLocaleDateString() : '-'}</td>
                </tr>
            `).join('');
        }
        
        // Populate officers
        if (crime.officers && crime.officers.length > 0) {
            document.getElementById('officersTable').innerHTML = crime.officers.map(o => `
                <tr>
                    <td>${o.name}</td>
                    <td>${o.rank || '-'}</td>
                    <td>${o.department || '-'}</td>
                    <td>${o.role || 'Investigator'}</td>
                    <td>${new Date(o.assigned_date).toLocaleDateString()}</td>
                </tr>
            `).join('');
        }
        
        document.getElementById('loading').style.display = 'none';
        document.getElementById('crimeDetails').style.display = 'block';
    } catch (error) {
        console.error('Error loading crime details:', error);
        document.getElementById('loading').innerHTML = 'Error loading crime details';
    }
}


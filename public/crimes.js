// Crimes page JavaScript
// Handles crime listing, filtering, and CRUD operations

const API_BASE = '/api';
let currentPage = 0;
const pageSize = 20;

// Store selected entities
let selectedPersons = new Map(); // {personId: {person, role}}
let selectedVictims = new Map(); // {victimId: {victim, harm}}
let selectedWitnesses = new Set(); // witnessIds
let selectedOfficers = new Map(); // {officerId: {officer, role}}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadLocations();
    loadCrimes();
    
    // Setup event listeners for multi-select dropdowns
    const personsSelect = document.getElementById('personsSelect');
    const victimsSelect = document.getElementById('victimsSelect');
    const witnessesSelect = document.getElementById('witnessesSelect');
    const officersSelect = document.getElementById('officersSelect');
    
    if (personsSelect) {
        personsSelect.addEventListener('change', handlePersonSelection);
    }
    if (victimsSelect) {
        victimsSelect.addEventListener('change', handleVictimSelection);
    }
    if (witnessesSelect) {
        witnessesSelect.addEventListener('change', handleWitnessSelection);
    }
    if (officersSelect) {
        officersSelect.addEventListener('change', handleOfficerSelection);
    }
});

// Load locations for filter dropdown
async function loadLocations() {
    try {
        const response = await fetch(`${API_BASE}/locations`);
        const locations = await response.json();
        
        const select = document.getElementById('filterLocation');
        const modalSelect = document.getElementById('locationId');
        
        locations.forEach(loc => {
            const option1 = document.createElement('option');
            option1.value = loc.location_id;
            option1.textContent = `${loc.area_name}, ${loc.city}`;
            select.appendChild(option1);
            
            const option2 = document.createElement('option');
            option2.value = loc.location_id;
            option2.textContent = `${loc.area_name}, ${loc.city}`;
            modalSelect.appendChild(option2);
        });
    } catch (error) {
        console.error('Error loading locations:', error);
    }
}

// Load crimes with filters
async function loadCrimes() {
    try {
        const status = document.getElementById('filterStatus').value;
        const locationId = document.getElementById('filterLocation').value;
        const startDate = document.getElementById('filterStartDate').value;
        const endDate = document.getElementById('filterEndDate').value;
        
        let url = `${API_BASE}/crimes?limit=${pageSize}&offset=${currentPage * pageSize}`;
        if (status) url += `&status=${encodeURIComponent(status)}`;
        if (locationId) url += `&location_id=${locationId}`;
        if (startDate) url += `&start_date=${startDate}`;
        if (endDate) url += `&end_date=${endDate}`;
        
        const response = await fetch(url);
        const data = await response.json();
        
        displayCrimes(data.crimes || []);
        updatePagination(data.total || 0);
    } catch (error) {
        console.error('Error loading crimes:', error);
        document.getElementById('crimesTable').innerHTML = 
            '<tr><td colspan="7" class="text-center text-danger">Error loading crimes</td></tr>';
    }
}

// Display crimes in table
function displayCrimes(crimes) {
    const tbody = document.getElementById('crimesTable');
    
    if (crimes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No crimes found</td></tr>';
        return;
    }
    
    tbody.innerHTML = crimes.map(crime => `
        <tr>
            <td>${crime.crime_id}</td>
            <td>${crime.crime_type}</td>
            <td>${crime.area_name}</td>
            <td>${new Date(crime.crime_date).toLocaleString()}</td>
            <td><span class="badge status-${crime.status.toLowerCase().replace(' ', '-')}">${crime.status}</span></td>
            <td>${crime.severity_score}</td>
            <td>
                <button class="btn btn-sm btn-info" onclick="viewCrime(${crime.crime_id})">View</button>
                <button class="btn btn-sm btn-warning" onclick="editCrime(${crime.crime_id})">Edit</button>
                <button class="btn btn-sm btn-danger" onclick="deleteCrime(${crime.crime_id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Update pagination
function updatePagination(total) {
    const totalPages = Math.ceil(total / pageSize);
    const pagination = document.getElementById('pagination');
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let html = '<nav><ul class="pagination">';
    
    // Previous button
    html += `<li class="page-item ${currentPage === 0 ? 'disabled' : ''}">
        <a class="page-link" href="#" onclick="changePage(${currentPage - 1}); return false;">Previous</a>
    </li>`;
    
    // Page numbers
    for (let i = 0; i < totalPages; i++) {
        html += `<li class="page-item ${i === currentPage ? 'active' : ''}">
            <a class="page-link" href="#" onclick="changePage(${i}); return false;">${i + 1}</a>
        </li>`;
    }
    
    // Next button
    html += `<li class="page-item ${currentPage >= totalPages - 1 ? 'disabled' : ''}">
        <a class="page-link" href="#" onclick="changePage(${currentPage + 1}); return false;">Next</a>
    </li>`;
    
    html += '</ul></nav>';
    pagination.innerHTML = html;
}

// Change page
function changePage(page) {
    currentPage = page;
    loadCrimes();
}

// Load all related entities for dropdowns
async function loadRelatedEntities() {
    try {
        // Load persons
        const personsRes = await fetch(`${API_BASE}/persons`);
        const persons = await personsRes.json();
        const personsSelect = document.getElementById('personsSelect');
        personsSelect.innerHTML = '';
        persons.forEach(p => {
            const option = document.createElement('option');
            option.value = p.person_id;
            option.textContent = `${p.name}${p.age ? ` (${p.age})` : ''}${p.risk_level ? ` - ${p.risk_level}` : ''}`;
            personsSelect.appendChild(option);
        });
        
        // Load victims
        const victimsRes = await fetch(`${API_BASE}/victims`);
        const victims = await victimsRes.json();
        const victimsSelect = document.getElementById('victimsSelect');
        victimsSelect.innerHTML = '';
        victims.forEach(v => {
            const option = document.createElement('option');
            option.value = v.victim_id;
            option.textContent = `${v.name}${v.age ? ` (${v.age})` : ''}`;
            victimsSelect.appendChild(option);
        });
        
        // Load witnesses
        const witnessesRes = await fetch(`${API_BASE}/witnesses`);
        const witnesses = await witnessesRes.json();
        const witnessesSelect = document.getElementById('witnessesSelect');
        witnessesSelect.innerHTML = '';
        witnesses.forEach(w => {
            const option = document.createElement('option');
            option.value = w.witness_id;
            option.textContent = `${w.name}${w.age ? ` (${w.age})` : ''}`;
            witnessesSelect.appendChild(option);
        });
        
        // Load officers
        const officersRes = await fetch(`${API_BASE}/officers`);
        const officers = await officersRes.json();
        const officersSelect = document.getElementById('officersSelect');
        officersSelect.innerHTML = '';
        officers.filter(o => o.status === 'Active').forEach(o => {
            const option = document.createElement('option');
            option.value = o.officer_id;
            option.textContent = `${o.name}${o.rank ? ` - ${o.rank}` : ''}${o.department ? ` (${o.department})` : ''}`;
            officersSelect.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading related entities:', error);
    }
}

// Handle person selection
function handlePersonSelection(e) {
    const selected = Array.from(e.target.selectedOptions);
    selected.forEach(option => {
        const personId = parseInt(option.value);
        if (!selectedPersons.has(personId)) {
            const person = {
                person_id: personId,
                name: option.textContent.split(' (')[0]
            };
            selectedPersons.set(personId, { person, role: 'Suspect' });
        }
    });
    updateSelectedPersonsDisplay();
    e.target.selectedIndex = -1; // Clear selection
}

// Handle victim selection
function handleVictimSelection(e) {
    const selected = Array.from(e.target.selectedOptions);
    selected.forEach(option => {
        const victimId = parseInt(option.value);
        if (!selectedVictims.has(victimId)) {
            const victim = {
                victim_id: victimId,
                name: option.textContent.split(' (')[0]
            };
            selectedVictims.set(victimId, { victim, harm: '' });
        }
    });
    updateSelectedVictimsDisplay();
    e.target.selectedIndex = -1;
}

// Handle witness selection
function handleWitnessSelection(e) {
    const selected = Array.from(e.target.selectedOptions);
    selected.forEach(option => {
        const witnessId = parseInt(option.value);
        selectedWitnesses.add(witnessId);
    });
    updateSelectedWitnessesDisplay();
    e.target.selectedIndex = -1;
}

// Handle officer selection
function handleOfficerSelection(e) {
    const selected = Array.from(e.target.selectedOptions);
    selected.forEach(option => {
        const officerId = parseInt(option.value);
        if (!selectedOfficers.has(officerId)) {
            const officer = {
                officer_id: officerId,
                name: option.textContent.split(' - ')[0]
            };
            selectedOfficers.set(officerId, { officer, role: 'Investigator' });
        }
    });
    updateSelectedOfficersDisplay();
    e.target.selectedIndex = -1;
}

// Update selected persons display
function updateSelectedPersonsDisplay() {
    const container = document.getElementById('selectedPersons');
    if (selectedPersons.size === 0) {
        container.innerHTML = '';
        return;
    }
    
    let html = '<div class="d-flex flex-wrap gap-2">';
    selectedPersons.forEach((data, personId) => {
        html += `
            <div class="badge bg-secondary d-flex align-items-center gap-2 p-2">
                <span>${data.person.name}</span>
                <select class="form-select form-select-sm" style="width: auto;" onchange="updatePersonRole(${personId}, this.value)">
                    <option value="Suspect" ${data.role === 'Suspect' ? 'selected' : ''}>Suspect</option>
                    <option value="Accomplice" ${data.role === 'Accomplice' ? 'selected' : ''}>Accomplice</option>
                    <option value="Convicted" ${data.role === 'Convicted' ? 'selected' : ''}>Convicted</option>
                </select>
                <button type="button" class="btn-close btn-close-white" onclick="removePerson(${personId})"></button>
            </div>
        `;
    });
    html += '</div>';
    container.innerHTML = html;
}

// Update selected victims display
function updateSelectedVictimsDisplay() {
    const container = document.getElementById('selectedVictims');
    if (selectedVictims.size === 0) {
        container.innerHTML = '';
        return;
    }
    
    let html = '<div class="d-flex flex-column gap-2">';
    selectedVictims.forEach((data, victimId) => {
        html += `
            <div class="badge bg-danger d-flex align-items-center gap-2 p-2">
                <span>${data.victim.name}</span>
                <input type="text" class="form-control form-control-sm" placeholder="Harm description" 
                       value="${data.harm}" style="width: 200px;"
                       onchange="updateVictimHarm(${victimId}, this.value)">
                <button type="button" class="btn-close btn-close-white" onclick="removeVictim(${victimId})"></button>
            </div>
        `;
    });
    html += '</div>';
    container.innerHTML = html;
}

// Update selected witnesses display
function updateSelectedWitnessesDisplay() {
    const container = document.getElementById('selectedWitnesses');
    if (selectedWitnesses.size === 0) {
        container.innerHTML = '';
        return;
    }
    
    let html = '<div class="d-flex flex-wrap gap-2">';
    selectedWitnesses.forEach(witnessId => {
        const select = document.getElementById('witnessesSelect');
        const option = Array.from(select.options).find(opt => parseInt(opt.value) === witnessId);
        const name = option ? option.textContent.split(' (')[0] : `Witness ${witnessId}`;
        html += `
            <div class="badge bg-info d-flex align-items-center gap-2 p-2">
                <span>${name}</span>
                <button type="button" class="btn-close btn-close-white" onclick="removeWitness(${witnessId})"></button>
            </div>
        `;
    });
    html += '</div>';
    container.innerHTML = html;
}

// Update selected officers display
function updateSelectedOfficersDisplay() {
    const container = document.getElementById('selectedOfficers');
    if (selectedOfficers.size === 0) {
        container.innerHTML = '';
        return;
    }
    
    let html = '<div class="d-flex flex-wrap gap-2">';
    selectedOfficers.forEach((data, officerId) => {
        html += `
            <div class="badge bg-primary d-flex align-items-center gap-2 p-2">
                <span>${data.officer.name}</span>
                <select class="form-select form-select-sm" style="width: auto;" onchange="updateOfficerRole(${officerId}, this.value)">
                    <option value="Investigator" ${data.role === 'Investigator' ? 'selected' : ''}>Investigator</option>
                    <option value="Lead Investigator" ${data.role === 'Lead Investigator' ? 'selected' : ''}>Lead Investigator</option>
                    <option value="Supervisor" ${data.role === 'Supervisor' ? 'selected' : ''}>Supervisor</option>
                </select>
                <button type="button" class="btn-close btn-close-white" onclick="removeOfficer(${officerId})"></button>
            </div>
        `;
    });
    html += '</div>';
    container.innerHTML = html;
}

// Helper functions for updating roles/harm
function updatePersonRole(personId, role) {
    if (selectedPersons.has(personId)) {
        selectedPersons.get(personId).role = role;
    }
}

function updateVictimHarm(victimId, harm) {
    if (selectedVictims.has(victimId)) {
        selectedVictims.get(victimId).harm = harm;
    }
}

function updateOfficerRole(officerId, role) {
    if (selectedOfficers.has(officerId)) {
        selectedOfficers.get(officerId).role = role;
    }
}

// Remove functions
function removePerson(personId) {
    selectedPersons.delete(personId);
    updateSelectedPersonsDisplay();
}

function removeVictim(victimId) {
    selectedVictims.delete(victimId);
    updateSelectedVictimsDisplay();
}

function removeWitness(witnessId) {
    selectedWitnesses.delete(witnessId);
    updateSelectedWitnessesDisplay();
}

function removeOfficer(officerId) {
    selectedOfficers.delete(officerId);
    updateSelectedOfficersDisplay();
}

// Show add crime modal
function showAddCrimeModal() {
    document.getElementById('modalTitle').textContent = 'Add Crime';
    document.getElementById('crimeForm').reset();
    document.getElementById('crimeId').value = '';
    
    // Reset selections
    selectedPersons.clear();
    selectedVictims.clear();
    selectedWitnesses.clear();
    selectedOfficers.clear();
    updateSelectedPersonsDisplay();
    updateSelectedVictimsDisplay();
    updateSelectedWitnessesDisplay();
    updateSelectedOfficersDisplay();
    
    // Load related entities
    loadRelatedEntities();
    
    const modal = new bootstrap.Modal(document.getElementById('crimeModal'));
    modal.show();
}

// View crime details
function viewCrime(id) {
    window.location.href = `crime-details.html?id=${id}`;
}

// Edit crime
async function editCrime(id) {
    try {
        const response = await fetch(`${API_BASE}/crimes/${id}`);
        const crime = await response.json();
        
        document.getElementById('modalTitle').textContent = 'Edit Crime';
        document.getElementById('crimeId').value = crime.crime_id;
        document.getElementById('crimeType').value = crime.crime_type;
        document.getElementById('locationId').value = crime.location_id;
        document.getElementById('crimeDate').value = new Date(crime.crime_date).toISOString().slice(0, 16);
        document.getElementById('description').value = crime.description || '';
        document.getElementById('status').value = crime.status;
        document.getElementById('severityScore').value = crime.severity_score;
        
        // Load related entities and populate selections
        await loadRelatedEntities();
        
        // Note: For editing, we're not pre-populating related entities in this version
        // You can add that functionality if needed
        
        const modal = new bootstrap.Modal(document.getElementById('crimeModal'));
        modal.show();
    } catch (error) {
        console.error('Error loading crime:', error);
        alert('Error loading crime details');
    }
}

// Save crime (create or update)
async function saveCrime() {
    try {
        const crimeId = document.getElementById('crimeId').value;
        const crimeData = {
            crime_type: document.getElementById('crimeType').value,
            location_id: parseInt(document.getElementById('locationId').value),
            crime_date: document.getElementById('crimeDate').value,
            description: document.getElementById('description').value,
            status: document.getElementById('status').value,
            severity_score: parseInt(document.getElementById('severityScore').value) || 0
        };
        
        // Add related entities (only for new crimes)
        if (!crimeId) {
            crimeData.person_ids = Array.from(selectedPersons.keys());
            crimeData.person_roles = Array.from(selectedPersons.values()).map(v => v.role);
            crimeData.victim_ids = Array.from(selectedVictims.keys());
            crimeData.victim_harm = Array.from(selectedVictims.values()).map(v => v.harm);
            crimeData.witness_ids = Array.from(selectedWitnesses);
            crimeData.officer_ids = Array.from(selectedOfficers.keys());
            crimeData.officer_roles = Array.from(selectedOfficers.values()).map(v => v.role);
        }
        
        let url = `${API_BASE}/crimes`;
        let method = 'POST';
        
        if (crimeId) {
            url += `/${crimeId}`;
            method = 'PUT';
        }
        
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(crimeData)
        });
        
        if (response.ok) {
            const modal = bootstrap.Modal.getInstance(document.getElementById('crimeModal'));
            modal.hide();
            loadCrimes();
            alert('Crime saved successfully');
            
            // Reset selections
            selectedPersons.clear();
            selectedVictims.clear();
            selectedWitnesses.clear();
            selectedOfficers.clear();
        } else {
            const error = await response.json();
            alert('Error: ' + (error.message || 'Failed to save crime'));
        }
    } catch (error) {
        console.error('Error saving crime:', error);
        alert('Error saving crime');
    }
}

// Delete crime
async function deleteCrime(id) {
    if (!confirm('Are you sure you want to delete this crime?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/crimes/${id}`, { method: 'DELETE' });
        
        if (response.ok) {
            loadCrimes();
            alert('Crime deleted successfully');
        } else {
            const error = await response.json();
            alert('Error: ' + (error.message || 'Failed to delete crime'));
        }
    } catch (error) {
        console.error('Error deleting crime:', error);
        alert('Error deleting crime');
    }
}

// Add new person
async function showAddPersonModal() {
    const modal = new bootstrap.Modal(document.getElementById('addPersonModal'));
    modal.show();
}

async function saveNewPerson() {
    try {
        const personData = {
            name: document.getElementById('personName').value,
            age: document.getElementById('personAge').value ? parseInt(document.getElementById('personAge').value) : null,
            gender: document.getElementById('personGender').value || null,
            address: document.getElementById('personAddress').value || null,
            phone: document.getElementById('personPhone').value || null,
            risk_level: document.getElementById('personRiskLevel').value || 'Low'
        };
        
        const response = await fetch(`${API_BASE}/persons`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(personData)
        });
        
        if (response.ok) {
            const result = await response.json();
            const modal = bootstrap.Modal.getInstance(document.getElementById('addPersonModal'));
            modal.hide();
            document.getElementById('personForm').reset();
            
            // Reload persons and select the new one
            await loadRelatedEntities();
            const personsSelect = document.getElementById('personsSelect');
            personsSelect.value = result.id;
            handlePersonSelection({ target: personsSelect });
            
            alert('Person added successfully');
        } else {
            const error = await response.json();
            alert('Error: ' + (error.message || 'Failed to add person'));
        }
    } catch (error) {
        console.error('Error adding person:', error);
        alert('Error adding person');
    }
}

// Add new victim
async function showAddVictimModal() {
    const modal = new bootstrap.Modal(document.getElementById('addVictimModal'));
    modal.show();
}

async function saveNewVictim() {
    try {
        const victimData = {
            name: document.getElementById('victimName').value,
            age: document.getElementById('victimAge').value ? parseInt(document.getElementById('victimAge').value) : null,
            gender: document.getElementById('victimGender').value || null,
            address: document.getElementById('victimAddress').value || null,
            phone: document.getElementById('victimPhone').value || null,
            injury_level: document.getElementById('victimInjuryLevel').value || 'None'
        };
        
        const response = await fetch(`${API_BASE}/victims`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(victimData)
        });
        
        if (response.ok) {
            const result = await response.json();
            const modal = bootstrap.Modal.getInstance(document.getElementById('addVictimModal'));
            modal.hide();
            document.getElementById('victimForm').reset();
            
            // Reload victims and select the new one
            await loadRelatedEntities();
            const victimsSelect = document.getElementById('victimsSelect');
            victimsSelect.value = result.id;
            handleVictimSelection({ target: victimsSelect });
            
            alert('Victim added successfully');
        } else {
            const error = await response.json();
            alert('Error: ' + (error.message || 'Failed to add victim'));
        }
    } catch (error) {
        console.error('Error adding victim:', error);
        alert('Error adding victim');
    }
}

// Add new witness
async function showAddWitnessModal() {
    const modal = new bootstrap.Modal(document.getElementById('addWitnessModal'));
    modal.show();
}

async function saveNewWitness() {
    try {
        const witnessData = {
            name: document.getElementById('witnessName').value,
            age: document.getElementById('witnessAge').value ? parseInt(document.getElementById('witnessAge').value) : null,
            gender: document.getElementById('witnessGender').value || null,
            address: document.getElementById('witnessAddress').value || null,
            phone: document.getElementById('witnessPhone').value || null,
            email: document.getElementById('witnessEmail').value || null,
            statement: document.getElementById('witnessStatement').value || null
        };
        
        const response = await fetch(`${API_BASE}/witnesses`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(witnessData)
        });
        
        if (response.ok) {
            const result = await response.json();
            const modal = bootstrap.Modal.getInstance(document.getElementById('addWitnessModal'));
            modal.hide();
            document.getElementById('witnessForm').reset();
            
            // Reload witnesses and select the new one
            await loadRelatedEntities();
            const witnessesSelect = document.getElementById('witnessesSelect');
            witnessesSelect.value = result.id;
            handleWitnessSelection({ target: witnessesSelect });
            
            alert('Witness added successfully');
        } else {
            const error = await response.json();
            alert('Error: ' + (error.message || 'Failed to add witness'));
        }
    } catch (error) {
        console.error('Error adding witness:', error);
        alert('Error adding witness');
    }
}

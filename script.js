// DOM Elements
const payrollForm = document.getElementById('payrollForm');
const payrollTbody = document.getElementById('payrollTbody');
const clearAllBtn = document.getElementById('clearAllBtn');
const resetBtn = document.getElementById('resetBtn');
const msgDiv = document.getElementById('msg');

// Summary elements
const sumEmployees = document.getElementById('sumEmployees');
const sumGross = document.getElementById('sumGross');
const sumDed = document.getElementById('sumDed');
const sumNet = document.getElementById('sumNet');

// Form inputs
const empNameInput = document.getElementById('empName');
const hoursInput = document.getElementById('hours');
const rateInput = document.getElementById('rate');
const taxInput = document.getElementById('tax');
const otherDedInput = document.getElementById('otherDed');
const submitBtn = document.getElementById('submitBtn');

// State variables
let records = JSON.parse(localStorage.getItem('payrollRecords')) || [];
let editIndex = -1; // -1 means not editing, otherwise index of record being edited

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadRecords();
    updateSummary();
});

// Calculate payroll values
function calculatePayroll(hours, rate, taxPercent, otherDed) {
    const gross = hours * rate;
    const taxAmount = gross * (taxPercent / 100);
    const totalDeductions = taxAmount + otherDed;
    const netPay = gross - totalDeductions;
    
    return {
        gross: parseFloat(gross.toFixed(2)),
        taxAmount: parseFloat(taxAmount.toFixed(2)),
        totalDeductions: parseFloat(totalDeductions.toFixed(2)),
        netPay: parseFloat(netPay.toFixed(2))
    };
}

// Format currency
function formatCurrency(amount) {
    return `₱${amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}`;
}

// Display message
function showMessage(text, type = 'info') {
    msgDiv.textContent = text;
    msgDiv.style.color = type === 'error' ? 'var(--danger)' : 
                         type === 'success' ? 'var(--ok)' : 'var(--muted)';
    
    if (type === 'error' || type === 'success') {
        setTimeout(() => {
            msgDiv.textContent = '';
        }, 3000);
    }
}

// Add or update record
function addOrUpdateRecord(record) {
    if (editIndex === -1) {
        // Add new record
        records.push(record);
        showMessage('Payroll record added successfully!', 'success');
    } else {
        // Update existing record
        records[editIndex] = record;
        editIndex = -1;
        submitBtn.textContent = 'Add Payroll';
        showMessage('Payroll record updated successfully!', 'success');
    }
    
    saveRecords();
    loadRecords();
    updateSummary();
    resetForm();
}

// Create table row
function createTableRow(record, index) {
    const row = document.createElement('tr');
    const calc = calculatePayroll(
        record.hours, 
        record.rate, 
        record.tax, 
        record.otherDed
    );
    
    row.innerHTML = `
        <td>${index + 1}</td>
        <td>${record.name}</td>
        <td>${record.hours}</td>
        <td>${formatCurrency(record.rate)}</td>
        <td>${formatCurrency(calc.gross)}</td>
        <td>${formatCurrency(calc.taxAmount)}</td>
        <td>${formatCurrency(record.otherDed)}</td>
        <td>${formatCurrency(calc.netPay)}</td>
        <td>
            <button type="button" class="editBtn" data-index="${index}">Edit</button>
            <button type="button" class="deleteBtn" data-index="${index}">Delete</button>
        </td>
    `;
    
    return row;
}

// Load records to table
function loadRecords() {
    payrollTbody.innerHTML = '';
    
    if (records.length === 0) {
        const emptyRow = document.createElement('tr');
        emptyRow.innerHTML = `
            <td colspan="9" style="text-align: center; color: var(--muted); padding: 20px;">
                No payroll records yet. Add one using the form.
            </td>
        `;
        payrollTbody.appendChild(emptyRow);
        return;
    }
    
    records.forEach((record, index) => {
        const row = createTableRow(record, index);
        payrollTbody.appendChild(row);
    });
    
    // Add event listeners to edit and delete buttons
    document.querySelectorAll('.editBtn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.target.dataset.index);
            editRecord(index);
        });
    });
    
    document.querySelectorAll('.deleteBtn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.target.dataset.index);
            deleteRecord(index);
        });
    });
}

// Edit record
function editRecord(index) {
    if (index >= 0 && index < records.length) {
        const record = records[index];
        
        // Load record into form
        empNameInput.value = record.name;
        hoursInput.value = record.hours;
        rateInput.value = record.rate;
        taxInput.value = record.tax;
        otherDedInput.value = record.otherDed;
        
        // Change button text and set edit index
        editIndex = index;
        submitBtn.textContent = 'Update Payroll';
        showMessage(`Editing record for ${record.name}`, 'info');
        
        // Scroll to form
        empNameInput.focus();
    }
}

// Delete record
function deleteRecord(index) {
    if (confirm('Are you sure you want to delete this payroll record?')) {
        records.splice(index, 1);
        saveRecords();
        loadRecords();
        updateSummary();
        showMessage('Record deleted successfully!', 'success');
        
        // If we were editing this record, reset form
        if (editIndex === index) {
            editIndex = -1;
            submitBtn.textContent = 'Add Payroll';
            resetForm();
        }
    }
}

// Update summary totals
function updateSummary() {
    const employeeCount = records.length;
    
    let totalGross = 0;
    let totalDeductions = 0;
    let totalNet = 0;
    
    records.forEach(record => {
        const calc = calculatePayroll(
            record.hours, 
            record.rate, 
            record.tax, 
            record.otherDed
        );
        
        totalGross += calc.gross;
        totalDeductions += calc.totalDeductions;
        totalNet += calc.netPay;
    });
    
    sumEmployees.textContent = employeeCount;
    sumGross.textContent = formatCurrency(totalGross);
    sumDed.textContent = formatCurrency(totalDeductions);
    sumNet.textContent = formatCurrency(totalNet);
}

// Reset form
function resetForm() {
    payrollForm.reset();
    editIndex = -1;
    submitBtn.textContent = 'Add Payroll';
    msgDiv.textContent = '';
    empNameInput.focus();
}

// Save records to localStorage
function saveRecords() {
    localStorage.setItem('payrollRecords', JSON.stringify(records));
}

// Clear all records
function clearAllRecords() {
    if (records.length === 0) {
        showMessage('No records to clear.', 'info');
        return;
    }
    
    if (confirm('Are you sure you want to clear ALL payroll records? This cannot be undone.')) {
        records = [];
        saveRecords();
        loadRecords();
        updateSummary();
        resetForm();
        showMessage('All records cleared successfully!', 'success');
    }
}

// Form submission
payrollForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Get form values
    const name = empNameInput.value.trim();
    const hours = parseFloat(hoursInput.value);
    const rate = parseFloat(rateInput.value);
    const tax = parseFloat(taxInput.value);
    const otherDed = parseFloat(otherDedInput.value);
    
    // Validation
    if (!name) {
        showMessage('Please enter employee name.', 'error');
        empNameInput.focus();
        return;
    }
    
    if (hours <= 0 || isNaN(hours)) {
        showMessage('Please enter valid hours worked (greater than 0).', 'error');
        hoursInput.focus();
        return;
    }
    
    if (rate <= 0 || isNaN(rate)) {
        showMessage('Please enter valid hourly rate (greater than 0).', 'error');
        rateInput.focus();
        return;
    }
    
    if (tax < 0 || isNaN(tax)) {
        showMessage('Please enter valid tax percentage (0 or greater).', 'error');
        taxInput.focus();
        return;
    }
    
    if (otherDed < 0 || isNaN(otherDed)) {
        showMessage('Please enter valid other deductions (0 or greater).', 'error');
        otherDedInput.focus();
        return;
    }
    
    // Create record object
    const record = {
        name: name,
        hours: hours,
        rate: rate,
        tax: tax,
        otherDed: otherDed,
        timestamp: new Date().toISOString()
    };
    
    // Add or update record
    addOrUpdateRecord(record);
});

// Clear form button
resetBtn.addEventListener('click', resetForm);

// Clear all button
clearAllBtn.addEventListener('click', clearAllRecords);

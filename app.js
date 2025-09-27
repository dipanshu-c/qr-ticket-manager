// QR Ticket Management System - JavaScript Application
class QRTicketManager {
    constructor() {
        this.currentUser = null;
        this.currentView = 'dashboard-view';
        this.attendees = [];
        this.scanHistory = [];
        this.emailTemplate = {};
        this.eventSettings = {};
        this.selectedTicketId = null;
        this.scanner = null;
        this.scannerActive = false;
        
        this.initializeApp();
    }

    initializeApp() {
        this.loadSampleData();
        this.setupEventListeners();
        this.showView('login-view');
        
        // Ensure bottom nav is visible initially (will be hidden until login)
        document.getElementById('app-container').classList.add('hidden');
    }

    loadSampleData() {
        this.emailTemplate = {
            subject: "Your QR Ticket for {eventName} - {eventDate}",
            body: "Dear {name},\n\nGreetings! You're all set for {eventName} on {eventDate}.\n\nYour QR ticket is attached below. Please:\n\n• Save this email on your phone\n• Show the QR code at the entry gate\n• Arrive 15 minutes early for smooth entry\n• Keep your ticket ready for scanning\n\nEvent Details:\n📅 Date: {eventDate}\n📍 Venue: {eventLocation}\n⏰ Time: 4:00 PM onwards\n\nFor any queries, contact us at events@rangjaas.com\n\nSee you at the event!\n\nTeam Rang Raas"
        };

        this.eventSettings = {
            eventName: "Rang Raas - Dandiya Night",
            eventDate: "September 29, 2025",
            eventLocation: "College Auditorium",
            organizerEmail: "events@rangjaas.com",
            eventTime: "4:00 PM - 8:00 PM",
            totalCapacity: 900,
        };
    }

    setupEventListeners() {
        // Login form
        document.getElementById('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Fix input field issues
        document.getElementById('username').addEventListener('focus', function() {
            this.select();
        });
        
        document.getElementById('password').addEventListener('focus', function() {
            this.select();
        });

        // Logout button
        document.getElementById('logout-btn').addEventListener('click', () => {
            this.handleLogout();
        });

        // Bottom navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const view = item.dataset.view;
                this.switchView(view);
            });
        });

        // FAB menu
        document.getElementById('fab-main').addEventListener('click', () => {
            this.toggleFabMenu();
        });

        document.querySelectorAll('.fab-item').forEach(item => {
            item.addEventListener('click', () => {
                const view = item.dataset.view;
                this.switchView(view);
                this.hideFabMenu();
            });
        });

        // CSV upload
        document.getElementById('csv-file').addEventListener('change', (e) => {
            this.handleCsvSelect(e.target.files[0]);
        });

        document.getElementById('process-csv').addEventListener('click', () => {
            this.processCsv();
        });

        document.getElementById('confirm-upload').addEventListener('click', () => {
            this.confirmCsvUpload();
        });

        document.getElementById('cancel-upload').addEventListener('click', () => {
            this.cancelCsvUpload();
        });

        // Email template
        document.getElementById('save-template').addEventListener('click', () => {
            this.saveEmailTemplate();
        });

        document.getElementById('preview-email').addEventListener('click', () => {
            this.previewEmail();
        });

        // Bulk email
        document.getElementById('send-all-emails').addEventListener('click', () => {
            this.sendBulkEmails();
        });

        document.getElementById('test-email').addEventListener('click', () => {
            this.sendTestEmail();
        });

        // QR Scanner
        document.getElementById('start-camera').addEventListener('click', () => {
            this.startCamera();
        });

        document.getElementById('stop-camera').addEventListener('click', () => {
            this.stopCamera();
        });

        document.getElementById('quick-scan').addEventListener('click', () => {
            this.switchView('qr-scanner-view');
        });

        // Ticket search and filter
        document.getElementById('ticket-search').addEventListener('input', (e) => {
            this.filterTickets();
        });

        document.getElementById('status-filter').addEventListener('change', () => {
            this.filterTickets();
        });

        // History filter
        document.getElementById('history-filter').addEventListener('change', () => {
            this.filterHistory();
        });

        // Settings
        document.getElementById('save-settings').addEventListener('click', () => {
            this.saveSettings();
        });

        document.getElementById('export-tickets').addEventListener('click', () => {
            this.exportTickets();
        });

        document.getElementById('export-history').addEventListener('click', () => {
            this.exportHistory();
        });

        document.getElementById('clear-data').addEventListener('click', () => {
            this.clearAllData();
        });

        // Modal handlers
        document.getElementById('close-modal').addEventListener('click', () => {
            this.hideModal('ticket-modal');
        });

        document.getElementById('close-status-modal').addEventListener('click', () => {
            this.hideModal('status-modal');
        });

        document.querySelectorAll('#status-options button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const status = e.target.dataset.status;
                this.changeTicketStatus(this.selectedTicketId, status);
            });
        });

        // Click outside modal to close
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.hideModal(e.target.id);
            }
        });
    }

    handleLogin() {
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();

        if (username === 'admin' && password === 'admin123') {
            this.currentUser = { username: 'admin', role: 'admin' };
            document.getElementById('login-view').classList.add('hidden');
            document.getElementById('app-container').classList.remove('hidden');
            this.switchView('dashboard-view');
            this.showToast('Login successful! Welcome to QR Ticket Manager', 'success');
        } else {
            this.showToast('Invalid credentials. Use admin/admin123', 'error');
        }
    }

    handleLogout() {
        this.currentUser = null;
        this.stopCamera();
        document.getElementById('app-container').classList.add('hidden');
        document.getElementById('login-view').classList.remove('hidden');
        
        // Reset form
        document.getElementById('username').value = 'admin';
        document.getElementById('password').value = 'admin123';
        
        this.showToast('Logged out successfully', 'success');
    }

    showView(viewId) {
        // Hide all views
        document.querySelectorAll('.view').forEach(view => {
            view.classList.add('hidden');
        });
        
        // Show target view
        const targetView = document.getElementById(viewId);
        if (targetView) {
            targetView.classList.remove('hidden');
            this.currentView = viewId;
            
            // Update page title
            this.updatePageTitle(viewId);
            
            // Load view-specific data
            this.loadViewData(viewId);
        }
    }

    switchView(viewId) {
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.view === viewId) {
                item.classList.add('active');
            }
        });
        
        this.showView(viewId);
    }

    updatePageTitle(viewId) {
        const titles = {
            'dashboard-view': 'Dashboard',
            'csv-upload-view': 'Upload CSV',
            'email-template-view': 'Email Template',
            'bulk-email-view': 'Bulk Email',
            'ticket-management-view': 'Manage Tickets',
            'qr-scanner-view': 'QR Scanner',
            'scan-history-view': 'Scan History',
            'settings-view': 'Settings'
        };
        
        const titleElement = document.getElementById('page-title');
        if (titleElement) {
            titleElement.textContent = titles[viewId] || 'Dashboard';
        }
    }

    loadViewData(viewId) {
        switch (viewId) {
            case 'dashboard-view':
                this.updateDashboard();
                break;
            case 'email-template-view':
                this.loadEmailTemplate();
                break;
            case 'bulk-email-view':
                this.updateBulkEmailStats();
                break;
            case 'ticket-management-view':
                this.renderTickets();
                break;
            case 'scan-history-view':
                this.renderScanHistory();
                break;
            case 'settings-view':
                this.loadSettings();
                break;
        }
    }

    updateDashboard() {
        const stats = this.getTicketStats();
        
        // Update stat numbers with proper error handling
        const totalElement = document.getElementById('total-tickets');
        const usedElement = document.getElementById('used-tickets');
        const unusedElement = document.getElementById('unused-tickets');
        const flaggedElement = document.getElementById('flagged-tickets');
        
        if (totalElement) totalElement.textContent = stats.total;
        if (usedElement) usedElement.textContent = stats.used;
        if (unusedElement) unusedElement.textContent = stats.unused;
        if (flaggedElement) flaggedElement.textContent = stats.flagged;

        // Update event details
        const eventNameElement = document.getElementById('event-name');
        const eventDateElement = document.getElementById('event-date');
        const eventTimeElement = document.getElementById('event-time');
        const eventLocationElement = document.getElementById('event-location');
        
        if (eventNameElement) eventNameElement.textContent = this.eventSettings.eventName;
        if (eventDateElement) eventDateElement.textContent = this.eventSettings.eventDate;
        if (eventTimeElement) eventTimeElement.textContent = this.eventSettings.eventTime;
        if (eventLocationElement) eventLocationElement.textContent = this.eventSettings.eventLocation;
    }

    getTicketStats() {
        return {
            total: this.attendees.length,
            used: this.attendees.filter(a => a.status === 'used').length,
            unused: this.attendees.filter(a => a.status === 'unused').length,
            flagged: this.attendees.filter(a => a.status === 'flagged').length
        };
    }

    handleCsvSelect(file) {
        if (file && file.type === 'text/csv') {
            document.getElementById('process-csv').disabled = false;
            this.selectedCsvFile = file;
            this.showToast('CSV file selected successfully', 'success');
        } else {
            this.showToast('Please select a valid CSV file', 'error');
        }
    }

    processCsv() {
        if (!this.selectedCsvFile) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const csv = e.target.result;
            const lines = csv.split('\n');
            const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
            
            if (!headers.includes('name') || !headers.includes('email') || !headers.includes('mobile')) {
                this.showToast('CSV must contain name, email, and mobile columns', 'error');
                return;
            }

            const data = [];
            for (let i = 1; i < lines.length; i++) {
                if (lines[i].trim()) {
                    const values = lines[i].split(',');
                    const row = {};
                    headers.forEach((header, index) => {
                        row[header] = values[index] ? values[index].trim() : '';
                    });
                    if (row.name && row.email && row.mobile) {
                        data.push(row);
                    }
                }
            }

            this.csvData = data;
            this.renderCsvPreview(data);
        };
        
        reader.readAsText(this.selectedCsvFile);
    }

    renderCsvPreview(data) {
        const previewDiv = document.getElementById('csv-preview');
        const tableDiv = document.getElementById('preview-table');
        
        let html = '<table style="width: 100%; border-collapse: collapse;">';
        html += '<thead><tr><th style="border: 1px solid var(--color-border); padding: 8px;">Name</th>';
        html += '<th style="border: 1px solid var(--color-border); padding: 8px;">Email</th>';
        html += '<th style="border: 1px solid var(--color-border); padding: 8px;">Mobile</th></tr></thead><tbody>';
        
        data.slice(0, 5).forEach(row => {
            html += `<tr>
                <td style="border: 1px solid var(--color-border); padding: 8px;">${row.name}</td>
                <td style="border: 1px solid var(--color-border); padding: 8px;">${row.email}</td>
                <td style="border: 1px solid var(--color-border); padding: 8px;">${row.mobile}</td>
            </tr>`;
        });
        
        html += '</tbody></table>';
        if (data.length > 5) {
            html += `<p style="margin-top: 16px; color: var(--color-text-secondary);">... and ${data.length - 5} more rows</p>`;
        }
        
        tableDiv.innerHTML = html;
        previewDiv.classList.remove('hidden');
    }

    confirmCsvUpload() {
        if (!this.csvData) return;

        this.csvData.forEach((row, index) => {
            const ticketId = `EVT2025-${String(this.attendees.length + index + 1).padStart(3, '0')}`;
            const attendee = {
                id: `TKT${String(this.attendees.length + index + 1).padStart(3, '0')}`,
                name: row.name,
                mobile: row.mobile,
                email: row.email,
                ticketId: ticketId,
                status: 'unused',
                createdAt: new Date().toISOString(),
                qrCode: `${ticketId}|${row.name}|${row.email}|${this.eventSettings.eventDate}`
            };
            this.attendees.push(attendee);
        });

        this.updateDashboard();
        this.cancelCsvUpload();
        this.showToast(`${this.csvData.length} tickets generated successfully!`, 'success');
        this.csvData = null;
    }

    cancelCsvUpload() {
        document.getElementById('csv-preview').classList.add('hidden');
        document.getElementById('csv-file').value = '';
        document.getElementById('process-csv').disabled = true;
        this.selectedCsvFile = null;
    }

    loadEmailTemplate() {
        document.getElementById('email-subject').value = this.emailTemplate.subject;
        document.getElementById('email-body').value = this.emailTemplate.body;
    }

    saveEmailTemplate() {
        this.emailTemplate.subject = document.getElementById('email-subject').value;
        this.emailTemplate.body = document.getElementById('email-body').value;
        this.showToast('Email template saved successfully!', 'success');
    }

    previewEmail() {
        const sampleAttendee = this.attendees[0] || { name: 'John Doe', email: 'john@example.com', ticketId: 'SAMPLE-001' };
        
        let subject = this.emailTemplate.subject;
        let body = this.emailTemplate.body;
        
        const replacements = {
            '{name}': sampleAttendee.name,
            '{email}': sampleAttendee.email,
            '{ticketId}': sampleAttendee.ticketId,
            '{eventName}': this.eventSettings.eventName,
            '{eventDate}': this.eventSettings.eventDate,
            '{eventLocation}': this.eventSettings.eventLocation
        };
        
        Object.entries(replacements).forEach(([placeholder, value]) => {
            subject = subject.replace(new RegExp(placeholder, 'g'), value);
            body = body.replace(new RegExp(placeholder, 'g'), value);
        });
        
        const previewHtml = `
            <div class="modal-content">
                <div class="modal-header">
                    <h4>Email Preview</h4>
                    <button onclick="this.closest('.modal').classList.add('hidden')" class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <p><strong>Subject:</strong> ${subject}</p>
                    <div style="white-space: pre-line; margin-top: 16px; padding: 16px; background: var(--color-bg-2); border-radius: 8px;">
                        ${body}
                    </div>
                </div>
            </div>
        `;
        
        this.showCustomModal(previewHtml);
    }

    updateBulkEmailStats() {
        const readyCount = this.attendees.filter(a => a.status === 'unused').length;
        document.getElementById('ready-count').textContent = readyCount;
        document.getElementById('current-template').textContent = this.emailTemplate.subject || 'Default';
    }

    sendBulkEmails() {
        const readyAttendees = this.attendees.filter(a => a.status === 'unused');
        if (readyAttendees.length === 0) {
            this.showToast('No tickets ready for email sending', 'warning');
            return;
        }

        document.getElementById('email-progress').classList.remove('hidden');
        let sent = 0;
        const total = readyAttendees.length;
        
        const sendNext = () => {
            if (sent < total) {
                sent++;
                const progress = (sent / total) * 100;
                document.getElementById('progress-fill').style.width = `${progress}%`;
                document.getElementById('progress-text').textContent = `${sent}/${total} emails sent`;
                
                setTimeout(sendNext, 200); // Simulate email sending delay
            } else {
                this.showToast(`All ${total} emails sent successfully!`, 'success');
                setTimeout(() => {
                    document.getElementById('email-progress').classList.add('hidden');
                }, 2000);
            }
        };
        
        sendNext();
    }

    sendTestEmail() {
        this.showToast('Test email sent to admin!', 'success');
    }

    renderTickets() {
        const container = document.getElementById('tickets-list');
        const searchTerm = document.getElementById('ticket-search').value.toLowerCase();
        const statusFilter = document.getElementById('status-filter').value;
        
        let filteredAttendees = this.attendees.filter(attendee => {
            const matchesSearch = !searchTerm || 
                attendee.name.toLowerCase().includes(searchTerm) ||
                attendee.email.toLowerCase().includes(searchTerm);
            const matchesStatus = !statusFilter || attendee.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
        
        if (filteredAttendees.length === 0) {
            container.innerHTML = '<div class="card"><p class="text-center">No tickets found</p></div>';
            return;
        }
        
        const html = filteredAttendees.map(attendee => `
            <div class="ticket-item status-${attendee.status}">
                <div class="ticket-header">
                    <h4 class="ticket-name">${attendee.name}</h4>
                    <span class="ticket-status">${attendee.status}</span>
                </div>
                <div class="ticket-details">
                    <div class="ticket-detail">📧 ${attendee.email}</div>
                    <div class="ticket-detail">📱 ${attendee.mobile}</div>
                    <div class="ticket-detail">🎫 ${attendee.ticketId}</div>
                    ${attendee.scannedAt ? `<div class="ticket-detail">⏰ Scanned: ${new Date(attendee.scannedAt).toLocaleString()}</div>` : ''}
                </div>
                <div class="ticket-actions">
                    <button class="btn btn--sm btn--outline" onclick="qrManager.showTicketDetails('${attendee.id}')">View</button>
                    <button class="btn btn--sm btn--primary" onclick="qrManager.showQRCode('${attendee.id}')">QR Code</button>
                    <button class="btn btn--sm btn--secondary" onclick="qrManager.changeStatus('${attendee.id}')">Change Status</button>
                </div>
            </div>
        `).join('');
        
        container.innerHTML = html;
    }

    filterTickets() {
        this.renderTickets();
    }

    showTicketDetails(ticketId) {
        const attendee = this.attendees.find(a => a.id === ticketId);
        if (!attendee) return;

        const modalBody = document.getElementById('modal-body');
        modalBody.innerHTML = `
            <div class="ticket-details-modal">
                <p><strong>Ticket ID:</strong> ${attendee.ticketId}</p>
                <p><strong>Name:</strong> ${attendee.name}</p>
                <p><strong>Email:</strong> ${attendee.email}</p>
                <p><strong>Mobile:</strong> ${attendee.mobile}</p>
                <p><strong>Status:</strong> <span class="status status--${attendee.status === 'used' ? 'success' : attendee.status === 'flagged' ? 'error' : 'warning'}">${attendee.status}</span></p>
                <p><strong>Created:</strong> ${new Date(attendee.createdAt).toLocaleString()}</p>
                ${attendee.scannedAt ? `<p><strong>Scanned:</strong> ${new Date(attendee.scannedAt).toLocaleString()}</p>` : ''}
            </div>
        `;
        
        this.showModal('ticket-modal');
    }

    showQRCode(ticketId) {
        const attendee = this.attendees.find(a => a.id === ticketId);
        if (!attendee) return;

        const canvas = document.createElement('canvas');
        QRCode.toCanvas(canvas, attendee.qrCode, { width: 200 }, (error) => {
            if (error) {
                this.showToast('Error generating QR code', 'error');
                return;
            }

            const modalBody = document.getElementById('modal-body');
            modalBody.innerHTML = `
                <div style="text-align: center;">
                    <h4>${attendee.name}</h4>
                    <p>${attendee.ticketId}</p>
                    <div style="margin: 20px 0;">
                        ${canvas.outerHTML}
                    </div>
                    <p style="font-size: 12px; color: var(--color-text-secondary);">${attendee.qrCode}</p>
                </div>
            `;
            
            this.showModal('ticket-modal');
        });
    }

    changeStatus(ticketId) {
        this.selectedTicketId = ticketId;
        this.showModal('status-modal');
    }

    changeTicketStatus(ticketId, newStatus) {
        const attendee = this.attendees.find(a => a.id === ticketId);
        if (!attendee) return;

        attendee.status = newStatus;
        if (newStatus === 'used' && !attendee.scannedAt) {
            attendee.scannedAt = new Date().toISOString();
        }

        this.hideModal('status-modal');
        this.renderTickets();
        this.updateDashboard();
        this.showToast(`Ticket status changed to ${newStatus}`, 'success');
    }

    startCamera() {
        if (this.scannerActive) return;

        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
            .then(stream => {
                const video = document.getElementById('scanner-video');
                video.srcObject = stream;
                video.play();
                this.scannerActive = true;
                
                document.getElementById('start-camera').style.display = 'none';
                document.getElementById('stop-camera').style.display = 'block';
                
                this.startQRScanning();
                this.showToast('Camera started successfully', 'success');
            })
            .catch(err => {
                console.error('Camera access denied:', err);
                this.showToast('Camera access denied. Please allow camera permissions.', 'error');
            });
    }

    stopCamera() {
        if (!this.scannerActive) return;

        const video = document.getElementById('scanner-video');
        const stream = video.srcObject;
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
        video.srcObject = null;
        
        if (this.scanInterval) {
            clearInterval(this.scanInterval);
        }
        
        this.scannerActive = false;
        document.getElementById('start-camera').style.display = 'block';
        document.getElementById('stop-camera').style.display = 'none';
        document.getElementById('scan-result').classList.add('hidden');
        
        this.showToast('Camera stopped', 'success');
    }

    startQRScanning() {
        const video = document.getElementById('scanner-video');
        const canvas = document.getElementById('scanner-canvas');
        const context = canvas.getContext('2d');
        
        this.scanInterval = setInterval(() => {
            if (video.readyState === video.HAVE_ENOUGH_DATA) {
                canvas.height = video.videoHeight;
                canvas.width = video.videoWidth;
                context.drawImage(video, 0, 0, canvas.width, canvas.height);
                
                const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
                if (typeof jsQR !== 'undefined') {
                    const code = jsQR(imageData.data, imageData.width, imageData.height);
                    
                    if (code) {
                        this.processScannedQR(code.data);
                    }
                }
            }
        }, 100);
    }

    processScannedQR(qrData) {
        clearInterval(this.scanInterval); // Stop scanning temporarily
        
        const attendee = this.attendees.find(a => a.qrCode === qrData);
        const resultDiv = document.getElementById('scan-result');
        
        if (!attendee) {
            resultDiv.className = 'scan-result card scan-error';
            resultDiv.innerHTML = `
                <h4 class="text-error">❌ Invalid Ticket</h4>
                <p>This QR code is not recognized in our system.</p>
                <button onclick="qrManager.resumeScanning()" class="btn btn--outline">Scan Another</button>
            `;
        } else if (attendee.status === 'used') {
            resultDiv.className = 'scan-result card scan-duplicate';
            resultDiv.innerHTML = `
                <h4 class="text-warning">⚠️ Already Scanned</h4>
                <p><strong>${attendee.name}</strong></p>
                <p>This ticket was already used at: ${new Date(attendee.scannedAt).toLocaleString()}</p>
                <div style="margin-top: 16px;">
                    <button onclick="qrManager.overrideTicket('${attendee.id}')" class="btn btn--primary">Allow Entry</button>
                    <button onclick="qrManager.resumeScanning()" class="btn btn--outline">Scan Another</button>
                </div>
            `;
        } else {
            // Valid scan
            attendee.status = 'used';
            attendee.scannedAt = new Date().toISOString();
            
            // Add to scan history
            this.scanHistory.push({
                id: `SCAN${String(this.scanHistory.length + 1).padStart(3, '0')}`,
                ticketId: attendee.ticketId,
                attendeeName: attendee.name,
                scannedAt: attendee.scannedAt,
                scannedBy: 'Admin',
                status: 'valid',
                location: 'Main Entry Gate',
                notes: 'Successful entry via QR scan'
            });
            
            resultDiv.className = 'scan-result card scan-success';
            resultDiv.innerHTML = `
                <h4 class="text-success">✅ Valid Ticket</h4>
                <p><strong>${attendee.name}</strong></p>
                <p>Ticket ID: ${attendee.ticketId}</p>
                <p>Welcome to ${this.eventSettings.eventName}!</p>
                <button onclick="qrManager.resumeScanning()" class="btn btn--primary">Scan Another</button>
            `;
            
            this.updateDashboard();
            this.showToast(`✅ ${attendee.name} - Entry granted`, 'success');
        }
        
        resultDiv.classList.remove('hidden');
    }

    overrideTicket(ticketId) {
        const attendee = this.attendees.find(a => a.id === ticketId);
        if (!attendee) return;

        // Log the override
        this.scanHistory.push({
            id: `SCAN${String(this.scanHistory.length + 1).padStart(3, '0')}`,
            ticketId: attendee.ticketId,
            attendeeName: attendee.name,
            scannedAt: new Date().toISOString(),
            scannedBy: 'Admin',
            status: 'override',
            location: 'Main Entry Gate',
            notes: 'Admin override - duplicate scan allowed'
        });

        const resultDiv = document.getElementById('scan-result');
        resultDiv.className = 'scan-result card scan-success';
        resultDiv.innerHTML = `
            <h4 class="text-success">✅ Entry Allowed (Override)</h4>
            <p><strong>${attendee.name}</strong></p>
            <p>Admin override applied</p>
            <button onclick="qrManager.resumeScanning()" class="btn btn--primary">Scan Another</button>
        `;

        this.showToast(`Override applied for ${attendee.name}`, 'warning');
    }

    resumeScanning() {
        document.getElementById('scan-result').classList.add('hidden');
        if (this.scannerActive) {
            this.startQRScanning();
        }
    }

    renderScanHistory() {
        const container = document.getElementById('history-list');
        const filter = document.getElementById('history-filter').value;
        
        let filteredHistory = this.scanHistory;
        if (filter) {
            filteredHistory = this.scanHistory.filter(scan => scan.status === filter);
        }
        
        if (filteredHistory.length === 0) {
            container.innerHTML = '<div class="card"><p class="text-center">No scan history found</p></div>';
            return;
        }
        
        const html = filteredHistory.map(scan => `
            <div class="history-item status-${scan.status}">
                <div class="history-header">
                    <h4 class="history-attendee">${scan.attendeeName}</h4>
                    <span class="history-time">${new Date(scan.scannedAt).toLocaleString()}</span>
                </div>
                <div class="history-details">
                    <div>🎫 ${scan.ticketId} | 📍 ${scan.location} | 👤 ${scan.scannedBy}</div>
                    ${scan.notes ? `<div style="margin-top: 4px; font-style: italic;">${scan.notes}</div>` : ''}
                </div>
            </div>
        `).join('');
        
        container.innerHTML = html;
    }

    filterHistory() {
        this.renderScanHistory();
    }

    loadSettings() {
        document.getElementById('settings-event-name').value = this.eventSettings.eventName;
        document.getElementById('settings-event-date').value = this.eventSettings.eventDate;
        document.getElementById('settings-event-time').value = this.eventSettings.eventTime;
        document.getElementById('settings-event-location').value = this.eventSettings.eventLocation;
    }

    saveSettings() {
        this.eventSettings.eventName = document.getElementById('settings-event-name').value;
        this.eventSettings.eventDate = document.getElementById('settings-event-date').value;
        this.eventSettings.eventTime = document.getElementById('settings-event-time').value;
        this.eventSettings.eventLocation = document.getElementById('settings-event-location').value;
        
        this.updateDashboard();
        this.showToast('Settings saved successfully!', 'success');
    }

    exportTickets() {
        const csv = 'Name,Email,Mobile,Ticket ID,Status,Created At,Scanned At\n' +
            this.attendees.map(a => 
                `"${a.name}","${a.email}","${a.mobile}","${a.ticketId}","${a.status}","${a.createdAt}","${a.scannedAt || ''}"`
            ).join('\n');
        
        this.downloadCSV(csv, 'tickets_export.csv');
        this.showToast('Tickets exported successfully!', 'success');
    }

    exportHistory() {
        const csv = 'Ticket ID,Attendee Name,Scanned At,Scanned By,Status,Location,Notes\n' +
            this.scanHistory.map(h => 
                `"${h.ticketId}","${h.attendeeName}","${h.scannedAt}","${h.scannedBy}","${h.status}","${h.location}","${h.notes}"`
            ).join('\n');
        
        this.downloadCSV(csv, 'scan_history_export.csv');
        this.showToast('Scan history exported successfully!', 'success');
    }

    downloadCSV(csv, filename) {
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        window.URL.revokeObjectURL(url);
    }

    clearAllData() {
        if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
            this.attendees = [];
            this.scanHistory = [];
            this.updateDashboard();
            this.renderTickets();
            this.renderScanHistory();
            this.showToast('All data cleared', 'warning');
        }
    }

    toggleFabMenu() {
        const menu = document.getElementById('fab-menu');
        menu.classList.toggle('hidden');
    }

    hideFabMenu() {
        document.getElementById('fab-menu').classList.add('hidden');
    }

    showModal(modalId) {
        document.getElementById(modalId).classList.remove('hidden');
    }

    hideModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    showCustomModal(content) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = content;
        document.body.appendChild(modal);
        
        setTimeout(() => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    document.body.removeChild(modal);
                }
            });
        }, 100);
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };
        
        toast.innerHTML = `
            <div class="toast-icon">${icons[type]}</div>
            <div class="toast-message">${message}</div>
        `;
        
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'toast-slide-in 300ms ease reverse';
            setTimeout(() => {
                if (container.contains(toast)) {
                    container.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.qrManager = new QRTicketManager();
});
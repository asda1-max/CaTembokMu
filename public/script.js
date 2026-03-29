const API_URL = '/api/notes';
let allNotes = [];
let currentColors = ['#ff6b6b', '#4ecdc4'];

document.addEventListener('DOMContentLoaded', () => {
    fetchNotes();
    setupEventListeners();
    initTheme();
    renderColorControls();
});

function setupEventListeners() {
    document.getElementById('searchInput').addEventListener('input', (e) => {
        const keyword = e.target.value.toLowerCase();
        const filtered = allNotes.filter(n => {
            const colorsStr = n.warna_1 ? n.warna_1.toLowerCase() : '';
            return (n.judul && n.judul.toLowerCase().includes(keyword)) || 
                   (n.isi && n.isi.toLowerCase().includes(keyword)) ||
                   colorsStr.includes(keyword);
        });
        renderNotes(filtered);
    });

    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
}

function renderColorControls() {
    const container = document.getElementById('colorControlPanel');
    if (!container) return;
    container.innerHTML = '';
    
    currentColors.forEach((color, index) => {
        const item = document.createElement('div');
        item.className = 'color-picker-item';
        
        let label = index === 0 ? 'Warna Thumbnail Utama' : `Warna Thumbnail ${index + 1}`;
        
        const deleteBtnHTML = currentColors.length > 1 
            ? `<button type="button" class="icon-btn del-btn" onclick="removeColorNode(${index})" style="color:var(--danger); background:none; border:none; cursor:pointer;" title="Hapus Warna"><i class="fas fa-trash"></i></button>` 
            : '';

        item.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
                <label style="margin-bottom:0;">${label}</label>
                ${deleteBtnHTML}
            </div>
            <div class="color-row">
                <input type="color" id="warna_${index}" value="${color}" oninput="updateColor(${index}, this.value)">
                <input type="text" id="hex_${index}_text" value="${color.toUpperCase()}" class="hex-input" maxlength="7" oninput="updateColorText(${index}, this.value)">
            </div>
        `;
        container.appendChild(item);
    });
    updatePreview();
}

function updateColor(index, val) {
    currentColors[index] = val;
    const hexInput = document.getElementById(`hex_${index}_text`);
    if(hexInput) hexInput.value = val.toUpperCase();
    updatePreview();
}

function updateColorText(index, val) {
    let formattedVal = val;
    if(!formattedVal.startsWith('#')) formattedVal = '#' + formattedVal;
    if(formattedVal.length === 7) { 
        currentColors[index] = formattedVal; 
        const colorInput = document.getElementById(`warna_${index}`);
        if(colorInput) colorInput.value = formattedVal;
        updatePreview(); 
    }
}

function addColorNode() {
    if (currentColors.length >= 6) {
        showToast('Maksimal 6 warna', 'error');
        return;
    }
    currentColors.push(currentColors[currentColors.length - 1]);
    renderColorControls();
}

function removeColorNode(index) {
    if (currentColors.length <= 1) return;
    currentColors.splice(index, 1);
    renderColorControls();
}

function updatePreview() {
    const preview = document.getElementById('color-preview');
    if (!preview) return;
    if (currentColors.length === 1) {
        preview.style.background = currentColors[0];
    } else {
        preview.style.background = `linear-gradient(135deg, ${currentColors.join(', ')})`;
    }
}

function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function toggleTheme() {
    const current = document.body.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.body.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    updateThemeIcon(next);
}

function updateThemeIcon(theme) {
    const icon = document.querySelector('#themeToggle i');
    if(icon) icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

async function fetchNotes() {
    try {
        const response = await fetch(API_URL);
        if(!response.ok) throw new Error('Network response was not ok');
        allNotes = await response.json();
        renderNotes(allNotes);
    } catch (error) {
        showToast('Gagal memuat catatan dari server. Pastikan server nyala.', 'error');
        console.error('Error fetching notes:', error);
    }
}

function renderNotes(notes) {
    const notesList = document.getElementById('notesList');
    const emptyState = document.getElementById('emptyState');
    const noteCount = document.getElementById('noteCount');
    
    if(noteCount) noteCount.innerText = `${notes.length} Catatan`;
    if(!notesList) return;
    
    notesList.innerHTML = '';

    if (notes.length === 0) {
        if(emptyState) emptyState.style.display = 'block';
        return;
    }
    if(emptyState) emptyState.style.display = 'none';

    notes.forEach(note => {
        let colors = [];
        try {
            if(note.warna_1) colors = JSON.parse(note.warna_1);
        } catch {
        }
        
        if (!Array.isArray(colors) || colors.length === 0) {
            colors = [note.warna_1 || '#ffffff', note.warna_2 || '#000000'];
            colors = colors.filter(c => c && c.length >= 4);
        }

        const bgStyle = colors.length === 1 ? colors[0] : `linear-gradient(135deg, ${colors.join(', ')})`;
        
        const card = document.createElement('div');
        card.className = 'note-item';
        
        const dateOptions = { year: 'numeric', month: 'long', day: 'numeric' };
        
        const bubblesHtml = colors.map(c => `<div class="bubble" style="background: ${c}" title="${c}"></div>`).join('');
        
        const safeJudul = note.judul ? escapeHTML(note.judul) : '';
        const safeIsi = note.isi ? escapeHTML(note.isi) : '';
        
        const tgl = note.tanggal_dibuat ? new Date(note.tanggal_dibuat) : new Date();
        const safeTgl = isNaN(tgl.getTime()) ? '' : tgl.toLocaleDateString('id-ID', dateOptions);

        card.innerHTML = `
            <div class="note-content">
                <div class="note-head">
                    <div class="palette-thumbnail" style="background: ${bgStyle}" title="Thumbnail Palet"></div>
                    <div class="note-head-text">
                        <h3 class="note-title">${safeJudul}</h3>
                        <div class="note-date"><i class="far fa-calendar-alt"></i> ${safeTgl}</div>
                    </div>
                </div>

                <div class="note-desc">${safeIsi}</div>

                <div class="palette-meta">
                    <small><i class="fas fa-palette"></i> Thumbnail Palet</small>
                    <button class="action-icon" onclick="copyColors('${colors.join("', '")}')" title="Salin Kode Warna">
                        <i class="fas fa-copy"></i>
                    </button>
                </div>
                <div class="color-bubbles" style="flex-wrap: wrap;">
                    ${bubblesHtml}
                </div>
                
                <div class="note-foot">
                    <button class="action-icon edit-mode" onclick="editNote(${note.id})" title="Edit">
                        <i class="fas fa-pen"></i>
                    </button>
                    <button class="action-icon delete-mode" onclick="deleteNote(${note.id})" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
        notesList.appendChild(card);
    });
}

async function saveNote() {
    const id = document.getElementById('noteId').value;
    const judul = document.getElementById('judul').value.trim();
    const isi = document.getElementById('isi').value.trim();

    if (!judul || !isi) {
        showToast('Judul dan Deskripsi harus diisi!', 'error');
        return;
    }
    
    const warna_1_json = JSON.stringify(currentColors);
    const warna_2 = currentColors.length > 1 ? currentColors[1] : '';

    const noteData = { judul, isi, warna_1: warna_1_json, warna_2 };
    const isEdit = !!id;

    try {
        const titleBtn = document.getElementById('saveBtn');
        const ogText = titleBtn.innerHTML;
        titleBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Menyimpan...';
        
        const res = await fetch(isEdit ? `${API_URL}/${id}` : API_URL, {
            method: isEdit ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(noteData)
        });

        if(!res.ok) throw new Error('Gagal menyimpan');
        
        showToast(isEdit ? 'Catatan berhasil diperbarui!' : 'Catatan baru berhasil disimpan!', 'success');
        resetForm();
        fetchNotes();
        titleBtn.innerHTML = ogText;
    } catch (error) {
        showToast('Terjadi kesalahan saat menyimpan.', 'error');
    }
}

function editNote(id) {
    const note = allNotes.find(n => n.id === id);
    if(!note) return;

    let colors = [];
    try { 
        if(note.warna_1) colors = JSON.parse(note.warna_1); 
    } catch { 
    }

    if (!Array.isArray(colors) || colors.length === 0) {
        colors = [note.warna_1 || '#ffffff', note.warna_2 || '#000000'];
        colors = colors.filter(c => c && c.length >= 4);
    }

    document.getElementById('noteId').value = note.id;
    document.getElementById('judul').value = note.judul;
    document.getElementById('isi').value = note.isi;
    
    currentColors = colors;
    renderColorControls();
    
    document.getElementById('formTitle').innerHTML = '<i class="fas fa-pen"></i> Edit Catatan';
    document.getElementById('saveBtn').innerHTML = '<i class="fas fa-check"></i> Update Catatan';
    document.getElementById('cancelBtn').style.display = 'inline-flex';
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function deleteNote(id) {
    if (!confirm('Hapus catatan ini?')) return;

    try {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        showToast('Catatan berhasil dihapus', 'success');
        fetchNotes();
        if(document.getElementById('noteId').value == id) resetForm();
    } catch (error) {
        showToast('Gagal menghapus palet', 'error');
    }
}

function resetForm() {
    document.getElementById('noteId').value = '';
    document.getElementById('judul').value = '';
    document.getElementById('isi').value = '';
    
    currentColors = ['#ff6b6b', '#4ecdc4'];
    renderColorControls();
    
    document.getElementById('formTitle').innerHTML = '<i class="fas fa-note-sticky"></i> Tulis Catatan';
    document.getElementById('saveBtn').innerHTML = '<i class="fas fa-save"></i> Simpan';
    document.getElementById('cancelBtn').style.display = 'none';
}

function copyColors(...colors) {
    navigator.clipboard.writeText(colors.join(', ')).then(() => {
        showToast('Kode warna berhasil disalin!', 'success');
    });
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if(!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
    const color = type === 'success' ? '#05cd99' : '#ee5d50';
    
    toast.innerHTML = `<i class="fas ${icon}" style="color: ${color}; font-size: 1.2rem;"></i> <span>${message}</span>`;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function escapeHTML(str) { return str ? str.replace(/[&<>'"]/g, tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag])) : ''; }
function escapeString(str) { return str ? str.replace(/'/g, "\\'").replace(/"/g, '\\"').replace(/\n/g, '\\n') : ''; }

// Inicializar datos si no existen
if (!localStorage.getItem('minecraftCoords')) {
    const initialData = {
        folders: {
            'default': {
                name: 'Partida Principal',
                coords: []
            }
        },
        currentFolder: 'default'
    };
    localStorage.setItem('minecraftCoords', JSON.stringify(initialData));
}

// Cargar datos
let data = JSON.parse(localStorage.getItem('minecraftCoords'));

// Elementos del DOM
const foldersContainer = document.querySelector('.folders-container');
const coordsList = document.getElementById('coords-list');
const coordsForm = document.getElementById('coords-form');
const addFolderBtn = document.getElementById('add-folder');
const newFolderInput = document.getElementById('new-folder-name');

// Modales
const editFolderModal = document.getElementById('edit-folder-modal');
const editFolderForm = document.getElementById('edit-folder-form');
const editFolderNameInput = document.getElementById('edit-folder-name');
const cancelEditFolderBtn = document.getElementById('cancel-edit-folder');

const editCoordModal = document.getElementById('edit-coord-modal');
const editCoordForm = document.getElementById('edit-coord-form');
const editCoordNameInput = document.getElementById('edit-coord-name');
const editCoordXInput = document.getElementById('edit-coord-x');
const editCoordYInput = document.getElementById('edit-coord-y');
const editCoordZInput = document.getElementById('edit-coord-z');
const cancelEditCoordBtn = document.getElementById('cancel-edit-coord');

// Variables para seguimiento de edición
let currentEditingFolderId = null;
let currentEditingCoordIndex = null;

// Renderizar carpetas
function renderFolders() {
    foldersContainer.innerHTML = '';
    
    Object.keys(data.folders).forEach(folderId => {
        const folder = data.folders[folderId];
        const folderElement = document.createElement('div');
        folderElement.className = `folder ${data.currentFolder === folderId ? 'active' : ''}`;
        folderElement.setAttribute('data-folder', folderId);
        
        // No permitir eliminar la carpeta por defecto si es la única
        const showDeleteBtn = Object.keys(data.folders).length > 1 || folderId !== 'default';
        
        folderElement.innerHTML = `
            <span>${folder.name}</span>
            <div class="folder-actions">
                <button class="edit-folder-btn" title="Editar carpeta">✏️</button>
                ${showDeleteBtn ? '<button class="delete-folder-btn" title="Eliminar carpeta">×</button>' : ''}
            </div>
        `;
        
        folderElement.addEventListener('click', (e) => {
            // Evitar que el clic en los botones active la carpeta
            if (!e.target.classList.contains('edit-folder-btn') && !e.target.classList.contains('delete-folder-btn')) {
                data.currentFolder = folderId;
                localStorage.setItem('minecraftCoords', JSON.stringify(data));
                renderFolders();
                renderCoords();
                updateFormState();
            }
        });
        
        // Agregar event listener para el botón de editar carpeta
        const editBtn = folderElement.querySelector('.edit-folder-btn');
        editBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openEditFolderModal(folderId);
        });
        
        // Agregar event listener para el botón de eliminar carpeta
        if (showDeleteBtn) {
            const deleteBtn = folderElement.querySelector('.delete-folder-btn');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                deleteFolder(folderId);
            });
        }
        
        foldersContainer.appendChild(folderElement);
    });
    
    updateFormState();
}

// Abrir modal para editar carpeta
function openEditFolderModal(folderId) {
    currentEditingFolderId = folderId;
    editFolderNameInput.value = data.folders[folderId].name;
    editFolderModal.style.display = 'flex';
}

// Cerrar modal de edición de carpeta
function closeEditFolderModal() {
    editFolderModal.style.display = 'none';
    currentEditingFolderId = null;
}

// Guardar cambios en carpeta
editFolderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    if (currentEditingFolderId) {
        const newName = editFolderNameInput.value.trim();
        
        if (newName === '') {
            alert('El nombre de la carpeta no puede estar vacío');
            return;
        }
        
        data.folders[currentEditingFolderId].name = newName;
        localStorage.setItem('minecraftCoords', JSON.stringify(data));
        
        closeEditFolderModal();
        renderFolders();
    }
});

// Eliminar carpeta
function deleteFolder(folderId) {
    if (Object.keys(data.folders).length <= 1) {
        alert('No puedes eliminar la única carpeta existente');
        return;
    }
    
    if (confirm(`¿Estás seguro de que quieres eliminar la carpeta "${data.folders[folderId].name}"?`)) {
        delete data.folders[folderId];
        
        // Si eliminamos la carpeta activa, cambiar a otra
        if (data.currentFolder === folderId) {
            const remainingFolders = Object.keys(data.folders);
            data.currentFolder = remainingFolders[0];
        }
        
        localStorage.setItem('minecraftCoords', JSON.stringify(data));
        renderFolders();
        renderCoords();
    }
}

// Abrir modal para editar coordenada
function openEditCoordModal(coordIndex) {
    currentEditingCoordIndex = coordIndex;
    const coord = data.folders[data.currentFolder].coords[coordIndex];
    
    editCoordNameInput.value = coord.name;
    editCoordXInput.value = coord.x;
    editCoordYInput.value = coord.y !== null ? coord.y : '';
    editCoordZInput.value = coord.z;
    
    editCoordModal.style.display = 'flex';
}

// Cerrar modal de edición de coordenada
function closeEditCoordModal() {
    editCoordModal.style.display = 'none';
    currentEditingCoordIndex = null;
}

// Guardar cambios en coordenada
editCoordForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    if (currentEditingCoordIndex !== null) {
        const name = editCoordNameInput.value;
        const x = parseInt(editCoordXInput.value);
        const y = editCoordYInput.value ? parseInt(editCoordYInput.value) : null;
        const z = parseInt(editCoordZInput.value);
        
        data.folders[data.currentFolder].coords[currentEditingCoordIndex] = {
            name,
            x,
            y,
            z
        };
        
        localStorage.setItem('minecraftCoords', JSON.stringify(data));
        
        closeEditCoordModal();
        renderCoords();
    }
});

// Actualizar estado del formulario
function updateFormState() {
    const submitButton = coordsForm.querySelector('button[type="submit"]');
    
    if (Object.keys(data.folders).length === 0) {
        submitButton.disabled = true;
        submitButton.textContent = 'Crea una carpeta primero';
    } else {
        submitButton.disabled = false;
        submitButton.textContent = 'Guardar Coordenada';
    }
}

// Renderizar coordenadas
function renderCoords() {
    coordsList.innerHTML = '';
    
    // Mostrar mensaje si no hay carpetas
    if (Object.keys(data.folders).length === 0) {
        coordsList.innerHTML = `
            <div class="no-folders-message">
                <p>No hay carpetas creadas. Crea una carpeta para poder guardar coordenadas.</p>
            </div>
        `;
        return;
    }
    
    const currentFolder = data.folders[data.currentFolder];
    
    if (currentFolder.coords.length === 0) {
        coordsList.innerHTML = '<div class="empty-message">No hay coordenadas guardadas en esta carpeta</div>';
        return;
    }
    
    currentFolder.coords.forEach((coord, index) => {
        const coordCard = document.createElement('div');
        coordCard.className = 'coord-card';
        
        coordCard.innerHTML = `
            <div class="coord-name">${coord.name}</div>
            <div class="coord-values">
                <div>X: ${coord.x}</div>
                <div>${coord.y !== null ? `Y: ${coord.y}` : 'Y: N/A'}</div>
                <div>Z: ${coord.z}</div>
            </div>
            <div class="coord-actions">
                <button class="edit-coord-btn" data-index="${index}" title="Editar coordenada">✏️</button>
                <button class="delete-btn" data-index="${index}" title="Eliminar coordenada">×</button>
            </div>
        `;
        
        coordsList.appendChild(coordCard);
    });
    
    // Agregar event listeners a los botones de editar
    document.querySelectorAll('.edit-coord-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.target.getAttribute('data-index'));
            openEditCoordModal(index);
        });
    });
    
    // Agregar event listeners a los botones de eliminar
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.target.getAttribute('data-index'));
            deleteCoord(index);
        });
    });
}

// Agregar nueva coordenada
coordsForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Verificar que exista al menos una carpeta
    if (Object.keys(data.folders).length === 0) {
        alert('Debes crear una carpeta primero para guardar coordenadas');
        return;
    }
    
    const name = document.getElementById('coord-name').value;
    const x = parseInt(document.getElementById('coord-x').value);
    const y = document.getElementById('coord-y').value ? parseInt(document.getElementById('coord-y').value) : null;
    const z = parseInt(document.getElementById('coord-z').value);
    
    const newCoord = {
        name,
        x,
        y,
        z
    };
    
    data.folders[data.currentFolder].coords.push(newCoord);
    localStorage.setItem('minecraftCoords', JSON.stringify(data));
    
    // Limpiar formulario
    coordsForm.reset();
    
    // Actualizar lista
    renderCoords();
});

// Eliminar coordenada
function deleteCoord(index) {
    if (confirm('¿Estás seguro de que quieres eliminar esta coordenada?')) {
        data.folders[data.currentFolder].coords.splice(index, 1);
        localStorage.setItem('minecraftCoords', JSON.stringify(data));
        renderCoords();
    }
}

// Agregar nueva carpeta
addFolderBtn.addEventListener('click', () => {
    const folderName = newFolderInput.value.trim();
    
    if (folderName === '') {
        alert('Por favor, ingresa un nombre para la carpeta');
        return;
    }
    
    // Generar ID único para la carpeta
    const folderId = 'folder_' + Date.now();
    
    data.folders[folderId] = {
        name: folderName,
        coords: []
    };
    
    // Si es la primera carpeta, establecerla como activa
    if (Object.keys(data.folders).length === 1) {
        data.currentFolder = folderId;
    }
    
    localStorage.setItem('minecraftCoords', JSON.stringify(data));
    
    // Limpiar input
    newFolderInput.value = '';
    
    // Actualizar interfaz
    renderFolders();
    renderCoords();
});

// Event listeners para cerrar modales
cancelEditFolderBtn.addEventListener('click', closeEditFolderModal);
cancelEditCoordBtn.addEventListener('click', closeEditCoordModal);

// Cerrar modales al hacer clic fuera del contenido
window.addEventListener('click', (e) => {
    if (e.target === editFolderModal) {
        closeEditFolderModal();
    }
    if (e.target === editCoordModal) {
        closeEditCoordModal();
    }
});

// Inicializar la aplicación
renderFolders();
renderCoords();
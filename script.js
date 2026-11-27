// ============================================================================
// CursoFlow Kanban — JavaScript (ES Modules) + Firebase SDK v10+ vía CDN
// Sin frameworks (HTML5 + CSS3 + Vanilla JS)
// ============================================================================

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  writeBatch,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

// ============================================================================
// 1. CONFIGURACIÓN DE FIREBASE (PEGA AQUÍ TUS CREDENCIALES)
// ============================================================================
// INSTRUCCIONES PARA USAR TU PROPIO PROYECTO DE FIREBASE:
// 1. Ve a https://console.firebase.google.com/ y abre tu proyecto.
// 2. Entra en Configuración del proyecto (ícono de engranaje) > Tus apps > Web.
// 3. Copia el objeto `firebaseConfig` y reemplaza los valores aquí abajo.
// 4. Si usas la base de datos por defecto "(default)" de tu proyecto personal,
//    puedes eliminar `firestoreDatabaseId` o dejarlo como "(default)".
const firebaseConfig = {
  apiKey: 'AIzaSyB8x62RGoFH6q-Q-YhxJmQz6iF9CUbA2dg',
  authDomain: 'mi-presupuesto-mensual.firebaseapp.com',
  projectId: 'mi-presupuesto-mensual',
  storageBucket: 'mi-presupuesto-mensual.firebasestorage.app',
  messagingSenderId: '21077892796',
  appId: '1:21077892796:web:06b158b8be48bc00703ab9',
  firestoreDatabaseId: 'ai-studio-c37a43ae-e686-4758-a916-123d176955cc',
};

// Inicialización de Firebase App, Auth y Firestore
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Si existe un firestoreDatabaseId específico, se pasa como segundo argumento.
// En proyectos nuevos estándar de Firebase con base "(default)", funciona igual pasando '(default)'.
const db = firebaseConfig.firestoreDatabaseId
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

// ============================================================================
// 2. MANEJO ESTRUCTURADO DE ERRORES Y VALIDACIÓN DE CONEXIÓN A FIRESTORE
// ============================================================================
const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

/**
 * Registra y lanza un error estructurado con contexto de autenticación y ruta
 * cuando una operación en Firestore falla (útil para diagnosticar reglas o cuotas).
 * @param {unknown} error
 * @param {string} operationType
 * @param {string | null} path
 */
function handleFirestoreError(error, operationType, path) {
  const user = auth.currentUser;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: user?.uid ?? null,
      email: user?.email ?? null,
      emailVerified: user?.emailVerified ?? null,
      isAnonymous: user?.isAnonymous ?? null,
      tenantId: user?.tenantId ?? null,
      providerInfo:
        user?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) ?? [],
    },
  };

  console.error('Firestore Error:', JSON.stringify(errInfo));
  showAlertForFirestoreError(errInfo.error);
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Comprueba la conectividad inicial con el servidor de Firestore al arrancar.
 */
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Verifica tu configuración de Firebase: el cliente está sin conexión.');
      showAlertBanner(
        'No se pudo conectar con Firestore. Verifica tu conexión o las credenciales en script.js.'
      );
    }
  }
}

testConnection();

// ============================================================================
// 3. TEMARIO BASE PREDEFINIDO (25 LECCIONES DE WORDPRESS)
// ============================================================================
const BASE_CURRICULUM = [
  {
    title: 'Por qué WordPress puede superar al código a medida',
    description: 'Módulo: Preparación del entorno y objetivos del proyecto',
  },
  {
    title: 'Cómo saber si un sitio usa WordPress',
    description: 'Módulo: Preparación del entorno y objetivos del proyecto',
  },
  {
    title: 'Diferencias entre WordPress.org y WordPress.com',
    description: 'Módulo: Preparación del entorno y objetivos del proyecto',
  },
  {
    title: 'Cómo instalar WordPress local con Local WP',
    description: 'Módulo: Preparación del entorno y objetivos del proyecto',
  },
  {
    title: 'Panel de administración de WordPress: funciones básicas',
    description: 'Módulo: Preparación del entorno y objetivos del proyecto',
  },
  {
    title: 'Roles y permisos de usuarios en WordPress',
    description: 'Módulo: Preparación del entorno y objetivos del proyecto',
  },
  {
    title: 'Páginas vs entradas en WordPress',
    description: 'Módulo: Estructura y navegación del sitio',
  },
  {
    title: 'Bloques de Gutenberg para tu página de inicio',
    description: 'Módulo: Estructura y navegación del sitio',
  },
  {
    title: 'Categorías y etiquetas en WordPress para SEO',
    description: 'Módulo: Estructura y navegación del sitio',
  },
  {
    title: 'Creación y edición de menús de navegación en WordPress',
    description: 'Módulo: Estructura y navegación del sitio',
  },
  {
    title: 'Instalar temas y Elementor en WordPress',
    description: 'Módulo: Diseño visual del sitio',
  },
  {
    title: 'Identidad visual global en Elementor',
    description: 'Módulo: Diseño visual del sitio',
  },
  {
    title: 'Diseño de portada profesional en Elementor',
    description: 'Módulo: Diseño visual del sitio',
  },
  {
    title: 'Configuración de menús y paleta de colores en WordPress',
    description: 'Módulo: Diseño visual del sitio',
  },
  {
    title: 'Creación de página Blog en WordPress con elementos gratuitos',
    description: 'Módulo: Diseño visual del sitio',
  },
  {
    title: 'Cómo instalar WooCommerce sin romper tu sitio',
    description: 'Módulo: Implementación del catálogo o tienda',
  },
  {
    title: 'Carga y configuración de productos en WooCommerce',
    description: 'Módulo: Implementación del catálogo o tienda',
  },
  {
    title: 'Envíos y pagos en WooCommerce listos',
    description: 'Módulo: Implementación del catálogo o tienda',
  },
  {
    title: 'Formularios de contacto y WhatsApp en WordPress',
    description: 'Módulo: Funcionalidades complementarias',
  },
  {
    title: 'Copias de seguridad automáticas con UpdraftPlus',
    description: 'Módulo: Rendimiento y seguridad del sitio',
  },
  {
    title: 'Instalación y configuración de Yoast SEO en WordPress',
    description: 'Módulo: Rendimiento y seguridad del sitio',
  },
  {
    title: 'Optimización de velocidad web con CDN y compresión de archivos',
    description: 'Módulo: Rendimiento y seguridad del sitio',
  },
  {
    title: 'Métricas de rendimiento web con PageSpeed Insights y caché',
    description: 'Módulo: Rendimiento y seguridad del sitio',
  },
  {
    title: 'Cómo proteger WordPress contra ataques comunes',
    description: 'Módulo: Rendimiento y seguridad del sitio',
  },
  {
    title: 'Rutina de mantenimiento segura en WordPress',
    description: 'Módulo: Rendimiento y seguridad del sitio',
  },
];

// ============================================================================
// 4. ESTADO DE LA APLICACIÓN Y REFERENCIAS AL DOM
// ============================================================================
const STATUSES = ['pendiente', 'en_progreso', 'hecho'];

const state = {
  user: null,
  tasks: [],
  isLoadingTasks: false,
  searchQuery: '',
  unsubscribeTasks: null,
  editingTaskId: null,
  draggedTaskId: null,
  confirmCallback: null,
};

const dom = {
  authLoading: document.getElementById('auth-loading'),
  authScreen: document.getElementById('auth-screen'),
  appShell: document.getElementById('app-shell'),
  btnGoogleLogin: document.getElementById('btn-google-login'),
  authError: document.getElementById('auth-error'),

  userAvatar: document.getElementById('user-avatar'),
  userInitials: document.getElementById('user-initials'),
  userName: document.getElementById('user-name'),
  btnLogout: document.getElementById('btn-logout'),

  progressSummary: document.getElementById('progress-summary'),
  progressBarTrack: document.getElementById('progress-bar-track'),
  progressBarFill: document.getElementById('progress-bar-fill'),
  searchInput: document.getElementById('search-input'),

  btnNewTask: document.getElementById('btn-new-task'),
  btnLoadCurriculum: document.getElementById('btn-load-curriculum'),
  btnClearBoard: document.getElementById('btn-clear-board'),

  appAlert: document.getElementById('app-alert'),
  appAlertMessage: document.getElementById('app-alert-message'),
  btnDismissAlert: document.getElementById('btn-dismiss-alert'),

  columns: {
    pendiente: document.getElementById('col-pendiente'),
    en_progreso: document.getElementById('col-en_progreso'),
    hecho: document.getElementById('col-hecho'),
  },
  counts: {
    pendiente: document.getElementById('count-pendiente'),
    en_progreso: document.getElementById('count-en_progreso'),
    hecho: document.getElementById('count-hecho'),
  },

  // Modal de Crear / Editar tarea
  taskModal: document.getElementById('task-modal'),
  taskModalTitle: document.getElementById('task-modal-title'),
  taskForm: document.getElementById('task-form'),
  taskTitleInput: document.getElementById('task-title-input'),
  taskDescInput: document.getElementById('task-desc-input'),
  taskStatusSelect: document.getElementById('task-status-select'),
  btnCloseTaskModal: document.getElementById('btn-close-task-modal'),
  btnCancelTask: document.getElementById('btn-cancel-task'),
  btnSaveTask: document.getElementById('btn-save-task'),
  btnDeleteTask: document.getElementById('btn-delete-task'),
  deleteConfirmBox: document.getElementById('delete-confirm-box'),
  btnCancelDelete: document.getElementById('btn-cancel-delete'),
  btnConfirmDelete: document.getElementById('btn-confirm-delete'),

  // Modal de Confirmación general
  confirmModal: document.getElementById('confirm-modal'),
  confirmModalTitle: document.getElementById('confirm-modal-title'),
  confirmModalMessage: document.getElementById('confirm-modal-message'),
  btnCloseConfirmModal: document.getElementById('btn-close-confirm-modal'),
  btnCancelConfirm: document.getElementById('btn-cancel-confirm'),
  btnAcceptConfirm: document.getElementById('btn-accept-confirm'),

  toastContainer: document.getElementById('toast-container'),
};

// ============================================================================
// 5. UTILIDADES DE INTERFAZ (TOASTS, ALERTAS, SANITIZACIÓN)
// ============================================================================
function showToast(message, variant = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${variant}`;
  toast.textContent = message;
  dom.toastContainer.appendChild(toast);

  window.setTimeout(() => {
    toast.remove();
  }, 3200);
}

function showAlertBanner(message) {
  dom.appAlertMessage.textContent = message;
  dom.appAlert.classList.remove('hidden');
}

function hideAlertBanner() {
  dom.appAlert.classList.add('hidden');
  dom.appAlertMessage.textContent = '';
}

function showAlertForFirestoreError(rawErrorMessage) {
  if (rawErrorMessage.includes('Quota exceeded')) {
    showAlertBanner(
      'Se alcanzó el límite diario gratuito de Firestore. La cuota se restablecerá mañana.'
    );
  } else if (rawErrorMessage.includes('Missing or insufficient permissions')) {
    showAlertBanner(
      'Permisos insuficientes en Firestore. Verifica que tu sesión esté activa y las reglas desplegadas.'
    );
  } else {
    showAlertBanner('Ocurrió un error al sincronizar con la nube. Intenta nuevamente.');
  }
}

/**
 * Extrae el nombre del módulo si la descripción sigue el formato "Módulo: ..."
 * para mostrarlo como texto de contexto limpio en la tarjeta.
 * @param {string} description
 * @returns {string}
 */
function extractModuleName(description) {
  const match = description.match(/^Módulo:\s*(.+)$/i);
  return match ? match[1].trim().slice(0, 200) : '';
}

function getInitials(name) {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// ============================================================================
// 6. AUTENTICACIÓN CON GOOGLE (FIREBASE AUTH)
// ============================================================================
async function handleGoogleSignIn() {
  dom.authError.classList.add('hidden');
  dom.authError.textContent = '';
  dom.btnGoogleLogin.disabled = true;

  try {
    await signInWithPopup(auth, googleProvider);
  } catch (error) {
    const code = error?.code || '';
    if (code === 'auth/popup-closed-by-user') {
      dom.authError.textContent = 'Inicio de sesión cancelado. Vuelve a intentarlo cuando quieras.';
    } else if (code === 'auth/popup-blocked') {
      dom.authError.textContent =
        'El navegador bloqueó la ventana emergente de Google. Permite ventanas emergentes e inténtalo otra vez.';
    } else {
      dom.authError.textContent =
        'No se pudo iniciar sesión con Google. Verifica tu configuración de Firebase Auth.';
    }
    dom.authError.classList.remove('hidden');
  } finally {
    dom.btnGoogleLogin.disabled = false;
  }
}

async function handleSignOut() {
  try {
    if (state.unsubscribeTasks) {
      state.unsubscribeTasks();
      state.unsubscribeTasks = null;
    }
    await signOut(auth);
  } catch (error) {
    console.error('Error al cerrar sesión:', error);
    showToast('No se pudo cerrar sesión.', 'error');
  }
}

/**
 * Crea o actualiza el documento raíz `/users/{uid}` del usuario autenticado
 * para mantener su espacio privado en Firestore.
 * @param {import('firebase/auth').User} user
 */
async function ensureUserProfile(user) {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const safeName = (user.displayName || user.email || 'Estudiante').slice(0, 120);
  const safePhoto = user.photoURL ? user.photoURL.slice(0, 500) : null;

  try {
    const snapshot = await getDoc(userRef);
    if (!snapshot.exists()) {
      const payload = {
        uid: user.uid,
        displayName: safeName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (safePhoto) {
        payload.photoURL = safePhoto;
      }
      await setDoc(userRef, payload);
    } else {
      const updatePayload = {
        displayName: safeName,
        updatedAt: serverTimestamp(),
      };
      if (safePhoto) {
        updatePayload.photoURL = safePhoto;
      }
      await updateDoc(userRef, updatePayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

function renderUserProfileHeader(user) {
  const displayName = user.displayName || user.email || 'Usuario';
  dom.userName.textContent = displayName;
  dom.userInitials.textContent = getInitials(displayName);

  if (user.photoURL) {
    dom.userAvatar.src = user.photoURL;
    dom.userAvatar.alt = `Avatar de ${displayName}`;
    dom.userAvatar.classList.remove('hidden');
    dom.userInitials.classList.add('hidden');
    dom.userAvatar.onerror = () => {
      dom.userAvatar.classList.add('hidden');
      dom.userInitials.classList.remove('hidden');
    };
  } else {
    dom.userAvatar.classList.add('hidden');
    dom.userInitials.classList.remove('hidden');
  }
}

// Observador global del estado de autenticación
onAuthStateChanged(auth, async (user) => {
  dom.authLoading.classList.add('hidden');

  if (state.unsubscribeTasks) {
    state.unsubscribeTasks();
    state.unsubscribeTasks = null;
  }

  if (!user) {
    state.user = null;
    state.tasks = [];
    dom.appShell.classList.add('hidden');
    dom.authScreen.classList.remove('hidden');
    return;
  }

  state.user = user;
  renderUserProfileHeader(user);
  dom.authScreen.classList.add('hidden');
  dom.appShell.classList.remove('hidden');
  hideAlertBanner();

  state.isLoadingTasks = true;
  renderBoard();

  try {
    await ensureUserProfile(user);
    subscribeToUserTasks(user.uid);
  } catch (error) {
    state.isLoadingTasks = false;
    renderBoard();
    console.error(error);
  }
});

// ============================================================================
// 7. SINCRONIZACIÓN EN TIEMPO REAL Y CRUD EN FIRESTORE
// ============================================================================
function subscribeToUserTasks(uid) {
  const tasksPath = `users/${uid}/tasks`;
  const tasksQuery = query(collection(db, 'users', uid, 'tasks'), where('uid', '==', uid));

  state.unsubscribeTasks = onSnapshot(
    tasksQuery,
    (snapshot) => {
      state.isLoadingTasks = false;
      const loaded = [];
      snapshot.forEach((docSnap) => {
        loaded.push({ id: docSnap.id, ...docSnap.data() });
      });

      // Orden ascendente por campo numérico `order`
      loaded.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      state.tasks = loaded;
      renderBoard();
    },
    (error) => {
      state.isLoadingTasks = false;
      renderBoard();
      handleFirestoreError(error, OperationType.LIST, tasksPath);
    }
  );
}

function getNextOrderForColumn(status) {
  const colTasks = state.tasks.filter((t) => t.status === status);
  if (colTasks.length === 0) return 1000;
  const maxOrder = Math.max(...colTasks.map((t) => Number(t.order) || 0));
  return maxOrder + 1000;
}

async function createTask({ title, description, status }) {
  if (!state.user) return;
  const uid = state.user.uid;
  const tasksPath = `users/${uid}/tasks`;
  const cleanTitle = title.trim().slice(0, 200);
  const cleanDesc = description.trim().slice(0, 1000);
  const validStatus = STATUSES.includes(status) ? status : 'pendiente';
  const moduleName = extractModuleName(cleanDesc);

  if (!cleanTitle) return;

  try {
    await addDoc(collection(db, 'users', uid, 'tasks'), {
      uid,
      title: cleanTitle,
      description: cleanDesc,
      status: validStatus,
      module: moduleName,
      order: getNextOrderForColumn(validStatus),
      isPreset: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    showToast('Tarea creada en la nube.');
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, tasksPath);
  }
}

async function updateTask(taskId, { title, description, status }) {
  if (!state.user) return;
  const uid = state.user.uid;
  const taskPath = `users/${uid}/tasks/${taskId}`;
  const cleanTitle = title.trim().slice(0, 200);
  const cleanDesc = description.trim().slice(0, 1000);
  const validStatus = STATUSES.includes(status) ? status : 'pendiente';
  const moduleName = extractModuleName(cleanDesc);

  if (!cleanTitle) return;

  const currentTask = state.tasks.find((t) => t.id === taskId);
  const nextOrder =
    currentTask && currentTask.status !== validStatus
      ? getNextOrderForColumn(validStatus)
      : currentTask?.order ?? getNextOrderForColumn(validStatus);

  try {
    await updateDoc(doc(db, 'users', uid, 'tasks', taskId), {
      title: cleanTitle,
      description: cleanDesc,
      status: validStatus,
      module: moduleName,
      order: nextOrder,
      updatedAt: serverTimestamp(),
    });
    showToast('Cambios guardados.');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, taskPath);
  }
}

async function deleteTask(taskId) {
  if (!state.user) return;
  const uid = state.user.uid;
  const taskPath = `users/${uid}/tasks/${taskId}`;

  try {
    await deleteDoc(doc(db, 'users', uid, 'tasks', taskId));
    showToast('Tarea eliminada.');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, taskPath);
  }
}

async function moveTaskToColumn(taskId, targetStatus, newOrder) {
  if (!state.user) return;
  const uid = state.user.uid;
  const taskPath = `users/${uid}/tasks/${taskId}`;

  // Actualización optimista local para respuesta visual instantánea
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task) return;
  task.status = targetStatus;
  task.order = newOrder;
  state.tasks.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  renderBoard();

  try {
    await updateDoc(doc(db, 'users', uid, 'tasks', taskId), {
      status: targetStatus,
      order: newOrder,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, taskPath);
  }
}

async function loadBaseCurriculum() {
  if (!state.user) return;
  const uid = state.user.uid;
  const tasksPath = `users/${uid}/tasks`;
  dom.btnLoadCurriculum.disabled = true;

  try {
    const batch = writeBatch(db);
    const startOrder = getNextOrderForColumn('pendiente');

    BASE_CURRICULUM.forEach((lesson, index) => {
      const newDocRef = doc(collection(db, 'users', uid, 'tasks'));
      batch.set(newDocRef, {
        uid,
        title: lesson.title.slice(0, 200),
        description: lesson.description.slice(0, 1000),
        status: 'pendiente',
        module: extractModuleName(lesson.description),
        order: startOrder + index * 1000,
        isPreset: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();
    showToast('25 clases del temario base cargadas en Pendiente.');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, tasksPath);
  } finally {
    dom.btnLoadCurriculum.disabled = false;
  }
}

async function clearBoardTasks() {
  if (!state.user) return;
  if (state.tasks.length === 0) {
    showToast('El tablero ya está vacío.');
    return;
  }

  const uid = state.user.uid;
  const tasksPath = `users/${uid}/tasks`;
  dom.btnClearBoard.disabled = true;

  try {
    // Firestore admite hasta 500 operaciones por batch
    const chunkSize = 450;
    for (let i = 0; i < state.tasks.length; i += chunkSize) {
      const chunk = state.tasks.slice(i, i + chunkSize);
      const batch = writeBatch(db);
      chunk.forEach((task) => {
        batch.delete(doc(db, 'users', uid, 'tasks', task.id));
      });
      await batch.commit();
    }
    showToast('Tablero limpiado correctamente.');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, tasksPath);
  } finally {
    dom.btnClearBoard.disabled = false;
  }
}

// ============================================================================
// 8. DRAG & DROP FLUIDO ENTRE COLUMNAS
// ============================================================================
let activeDropIndicator = null;

function clearDropIndicators() {
  if (activeDropIndicator && activeDropIndicator.parentNode) {
    activeDropIndicator.remove();
  }
  activeDropIndicator = null;
  document.querySelectorAll('.kanban-column.is-drag-over').forEach((col) => {
    col.classList.remove('is-drag-over');
  });
}

function getDragAfterElement(container, clientY) {
  const draggableCards = [...container.querySelectorAll('.task-card:not(.is-dragging)')];

  return draggableCards.reduce(
    (closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = clientY - box.top - box.height / 2;
      if (offset < 0 && offset > closest.offset) {
        return { offset, element: child };
      }
      return closest;
    },
    { offset: Number.NEGATIVE_INFINITY, element: null }
  ).element;
}

function calculateOrderAtPosition(targetStatus, afterTaskId) {
  const columnTasks = state.tasks.filter(
    (t) => t.status === targetStatus && t.id !== state.draggedTaskId
  );

  if (columnTasks.length === 0) {
    return 1000;
  }

  if (!afterTaskId) {
    const last = columnTasks[columnTasks.length - 1];
    return (Number(last.order) || 0) + 1000;
  }

  const afterIndex = columnTasks.findIndex((t) => t.id === afterTaskId);
  if (afterIndex === -1) {
    const last = columnTasks[columnTasks.length - 1];
    return (Number(last.order) || 0) + 1000;
  }

  if (afterIndex === 0) {
    return Math.max(1, (Number(columnTasks[0].order) || 1000) / 2);
  }

  const prevOrder = Number(columnTasks[afterIndex - 1].order) || 0;
  const nextOrder = Number(columnTasks[afterIndex].order) || prevOrder + 1000;
  return (prevOrder + nextOrder) / 2;
}

function setupColumnDragAndDrop() {
  STATUSES.forEach((status) => {
    const listEl = dom.columns[status];
    const columnEl = listEl.closest('.kanban-column');

    columnEl.addEventListener('dragover', (event) => {
      event.preventDefault();
      if (!state.draggedTaskId) return;
      event.dataTransfer.dropEffect = 'move';
      columnEl.classList.add('is-drag-over');

      const afterElement = getDragAfterElement(listEl, event.clientY);
      if (!activeDropIndicator) {
        activeDropIndicator = document.createElement('div');
        activeDropIndicator.className = 'drop-indicator';
      }

      if (afterElement == null) {
        listEl.appendChild(activeDropIndicator);
      } else {
        listEl.insertBefore(activeDropIndicator, afterElement);
      }
    });

    columnEl.addEventListener('dragleave', (event) => {
      if (!columnEl.contains(event.relatedTarget)) {
        columnEl.classList.remove('is-drag-over');
      }
    });

    columnEl.addEventListener('drop', (event) => {
      event.preventDefault();
      const taskId = state.draggedTaskId || event.dataTransfer.getData('text/plain');
      if (!taskId) {
        clearDropIndicators();
        return;
      }

      const afterElement = getDragAfterElement(listEl, event.clientY);
      const afterTaskId = afterElement ? afterElement.dataset.taskId : null;
      const newOrder = calculateOrderAtPosition(status, afterTaskId);

      clearDropIndicators();
      state.draggedTaskId = null;
      moveTaskToColumn(taskId, status, newOrder);
    });
  });
}

// ============================================================================
// 9. MODALES (CREAR, EDITAR/ELIMINAR Y CONFIRMACIÓN)
// ============================================================================
function openTaskModal({ mode, task = null, defaultStatus = 'pendiente' }) {
  dom.deleteConfirmBox.classList.add('hidden');

  if (mode === 'edit' && task) {
    state.editingTaskId = task.id;
    dom.taskModalTitle.textContent = 'Editar tarea';
    dom.taskTitleInput.value = task.title || '';
    dom.taskDescInput.value = task.description || '';
    dom.taskStatusSelect.value = STATUSES.includes(task.status) ? task.status : 'pendiente';
    dom.btnSaveTask.textContent = 'Guardar cambios';
    dom.btnDeleteTask.classList.remove('hidden');
  } else {
    state.editingTaskId = null;
    dom.taskModalTitle.textContent = 'Nueva tarea';
    dom.taskTitleInput.value = '';
    dom.taskDescInput.value = '';
    dom.taskStatusSelect.value = STATUSES.includes(defaultStatus) ? defaultStatus : 'pendiente';
    dom.btnSaveTask.textContent = 'Crear tarea';
    dom.btnDeleteTask.classList.add('hidden');
  }

  dom.taskModal.classList.remove('hidden');
  window.requestAnimationFrame(() => {
    dom.taskTitleInput.focus();
  });
}

function closeTaskModal() {
  dom.taskModal.classList.add('hidden');
  dom.deleteConfirmBox.classList.add('hidden');
  state.editingTaskId = null;
  dom.taskForm.reset();
}

function openConfirmModal({ title, message, confirmLabel, variant = 'primary', onConfirm }) {
  dom.confirmModalTitle.textContent = title;
  dom.confirmModalMessage.textContent = message;
  dom.btnAcceptConfirm.textContent = confirmLabel;
  dom.btnAcceptConfirm.className = `btn btn-${variant}`;
  state.confirmCallback = onConfirm;
  dom.confirmModal.classList.remove('hidden');
}

function closeConfirmModal() {
  dom.confirmModal.classList.add('hidden');
  state.confirmCallback = null;
}

// ============================================================================
// 10. RENDERIZADO DEL TABLERO KANBAN Y PROGRESO
// ============================================================================
function createTaskCardElement(task) {
  const card = document.createElement('article');
  card.className = 'task-card';
  card.draggable = true;
  card.dataset.taskId = task.id;
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `Editar tarea: ${task.title}`);

  // Línea sutil de contexto (sin píldoras ni badges)
  const metaText = task.module
    ? `Módulo · ${task.module}`
    : task.isPreset
      ? 'Clase del temario base'
      : 'Tarea personalizada';

  const metaEl = document.createElement('span');
  metaEl.className = 'task-card-meta';
  metaEl.textContent = metaText;
  card.appendChild(metaEl);

  const titleEl = document.createElement('h3');
  titleEl.className = 'task-card-title';
  titleEl.textContent = task.title;
  card.appendChild(titleEl);

  // Si la descripción no repite exactamente el prefijo de módulo ya mostrado, mostrarla
  const isPureModuleDesc =
    task.module && task.description.trim() === `Módulo: ${task.module}`;
  if (task.description && !isPureModuleDesc) {
    const descEl = document.createElement('p');
    descEl.className = 'task-card-desc';
    descEl.textContent = task.description;
    card.appendChild(descEl);
  }

  // Click para abrir popup de edición
  card.addEventListener('click', () => {
    openTaskModal({ mode: 'edit', task });
  });

  // Soporte de teclado (Enter o Espacio)
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openTaskModal({ mode: 'edit', task });
    }
  });

  // Eventos de arrastre (Drag & Drop)
  card.addEventListener('dragstart', (event) => {
    state.draggedTaskId = task.id;
    card.classList.add('is-dragging');
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', task.id);
  });

  card.addEventListener('dragend', () => {
    card.classList.remove('is-dragging');
    state.draggedTaskId = null;
    clearDropIndicators();
  });

  return card;
}

function updateProgressSummary() {
  const total = state.tasks.length;
  const done = state.tasks.filter((t) => t.status === 'hecho').length;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;

  dom.progressSummary.textContent = `${done} / ${total} completadas · ${percent}%`;
  dom.progressBarFill.style.width = `${percent}%`;
  dom.progressBarTrack.setAttribute('aria-valuenow', String(percent));
}

function renderBoard() {
  updateProgressSummary();

  const filterText = state.searchQuery.trim().toLowerCase();

  STATUSES.forEach((status) => {
    const container = dom.columns[status];
    container.innerHTML = '';

    if (state.isLoadingTasks) {
      dom.counts[status].textContent = '0';
      for (let i = 0; i < 2; i += 1) {
        const skel = document.createElement('div');
        skel.className = 'skeleton-card';
        container.appendChild(skel);
      }
      return;
    }

    const columnTasks = state.tasks.filter((task) => task.status === status);
    const visibleTasks = filterText
      ? columnTasks.filter(
          (task) =>
            task.title.toLowerCase().includes(filterText) ||
            (task.description && task.description.toLowerCase().includes(filterText)) ||
            (task.module && task.module.toLowerCase().includes(filterText))
        )
      : columnTasks;

    dom.counts[status].textContent = String(visibleTasks.length);

    if (visibleTasks.length === 0) {
      const emptyEl = document.createElement('div');
      emptyEl.className = 'column-empty';
      if (filterText) {
        emptyEl.textContent = 'Sin coincidencias en esta columna.';
      } else if (status === 'pendiente' && state.tasks.length === 0) {
        emptyEl.textContent =
          'No hay tareas aún. Carga las 25 clases base o crea una tarea nueva.';
      } else {
        emptyEl.textContent = 'Arrastra tarjetas aquí o agrega una nueva.';
      }
      container.appendChild(emptyEl);
      return;
    }

    const fragment = document.createDocumentFragment();
    visibleTasks.forEach((task) => {
      fragment.appendChild(createTaskCardElement(task));
    });
    container.appendChild(fragment);
  });
}

// ============================================================================
// 11. EVENTOS GLOBALES DE LA INTERFAZ
// ============================================================================
function bindEvents() {
  dom.btnGoogleLogin.addEventListener('click', handleGoogleSignIn);
  dom.btnLogout.addEventListener('click', handleSignOut);
  dom.btnDismissAlert.addEventListener('click', hideAlertBanner);

  dom.searchInput.addEventListener('input', (event) => {
    state.searchQuery = event.target.value;
    renderBoard();
  });

  // Botón "Nueva tarea" en la barra de acciones
  dom.btnNewTask.addEventListener('click', () => {
    openTaskModal({ mode: 'create', defaultStatus: 'pendiente' });
  });

  // Botones "+" rápidos en el encabezado de cada columna
  document.querySelectorAll('[data-quick-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetStatus = btn.getAttribute('data-quick-add') || 'pendiente';
      openTaskModal({ mode: 'create', defaultStatus: targetStatus });
    });
  });

  // Botón "Cargar temario base (25 clases)" con confirmación previa
  dom.btnLoadCurriculum.addEventListener('click', () => {
    const hasExistingTasks = state.tasks.length > 0;
    const message = hasExistingTasks
      ? `Ya tienes ${state.tasks.length} tarea(s) en el tablero. ¿Deseas agregar las 25 clases base del curso de WordPress a la columna "Pendiente"?`
      : 'Se añadirán automáticamente las 25 lecciones del temario base de WordPress en la columna "Pendiente". ¿Deseas continuar?';

    openConfirmModal({
      title: 'Cargar temario base (25 clases)',
      message,
      confirmLabel: 'Cargar 25 clases',
      variant: 'primary',
      onConfirm: async () => {
        closeConfirmModal();
        await loadBaseCurriculum();
      },
    });
  });

  // Botón "Limpiar tablero" con confirmación previa
  dom.btnClearBoard.addEventListener('click', () => {
    if (state.tasks.length === 0) {
      showToast('El tablero no tiene tareas para eliminar.');
      return;
    }

    openConfirmModal({
      title: 'Limpiar tablero',
      message: `Se eliminarán de forma permanente las ${state.tasks.length} tareas guardadas en tu cuenta. Esta acción no se puede deshacer.`,
      confirmLabel: 'Eliminar todo',
      variant: 'danger',
      onConfirm: async () => {
        closeConfirmModal();
        await clearBoardTasks();
      },
    });
  });

  // Envío del formulario Crear / Editar tarea
  dom.taskForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const title = dom.taskTitleInput.value;
    const description = dom.taskDescInput.value;
    const status = dom.taskStatusSelect.value;

    if (!title.trim()) {
      dom.taskTitleInput.focus();
      return;
    }

    dom.btnSaveTask.disabled = true;
    try {
      if (state.editingTaskId) {
        await updateTask(state.editingTaskId, { title, description, status });
      } else {
        await createTask({ title, description, status });
      }
      closeTaskModal();
    } finally {
      dom.btnSaveTask.disabled = false;
    }
  });

  // Botones de cierre y eliminación dentro del modal de tarea
  dom.btnCloseTaskModal.addEventListener('click', closeTaskModal);
  dom.btnCancelTask.addEventListener('click', closeTaskModal);

  dom.btnDeleteTask.addEventListener('click', () => {
    dom.deleteConfirmBox.classList.remove('hidden');
  });

  dom.btnCancelDelete.addEventListener('click', () => {
    dom.deleteConfirmBox.classList.add('hidden');
  });

  dom.btnConfirmDelete.addEventListener('click', async () => {
    if (!state.editingTaskId) return;
    dom.btnConfirmDelete.disabled = true;
    try {
      await deleteTask(state.editingTaskId);
      closeTaskModal();
    } finally {
      dom.btnConfirmDelete.disabled = false;
    }
  });

  // Modal de confirmación general
  dom.btnCloseConfirmModal.addEventListener('click', closeConfirmModal);
  dom.btnCancelConfirm.addEventListener('click', closeConfirmModal);
  dom.btnAcceptConfirm.addEventListener('click', () => {
    if (typeof state.confirmCallback === 'function') {
      state.confirmCallback();
    }
  });

  // Cerrar modales al hacer clic fuera o presionar Escape
  dom.taskModal.addEventListener('click', (event) => {
    if (event.target === dom.taskModal) closeTaskModal();
  });

  dom.confirmModal.addEventListener('click', (event) => {
    if (event.target === dom.confirmModal) closeConfirmModal();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (!dom.taskModal.classList.contains('hidden')) closeTaskModal();
      if (!dom.confirmModal.classList.contains('hidden')) closeConfirmModal();
    }
  });

  setupColumnDragAndDrop();
}

bindEvents();

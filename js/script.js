document.addEventListener('DOMContentLoaded', () => {
    const apiUrl = 'https://backend-nodes-js-gestion-de-tache.onrender.com/api/tasks';

    const taskList = document.getElementById('task-list');
    const taskForm = document.getElementById('task-form');
    const taskInput = document.getElementById('task-input');
    const loader = document.getElementById('loader');
    const navLinks = document.querySelectorAll('.nav-link');

    let allTasks = [];
    let currentFilter = 'all';

    const renderTasks = () => {
        let filteredTasks = [];
        if (currentFilter === 'completed') {
            filteredTasks = allTasks.filter(task => task.completed);
        } else if (currentFilter === 'todo') {
            filteredTasks = allTasks.filter(task => !task.completed);
        } else {
            filteredTasks = allTasks;
        }

        taskList.innerHTML = '';
        if (filteredTasks.length === 0) {
            taskList.innerHTML = `<p class="text-gray-500 text-center py-4">Aucune tâche à afficher ici.</p>`;
            return;
        }

        filteredTasks.slice().reverse().forEach((task, index) => {
            const taskElement = document.createElement('div');
            taskElement.dataset.id = task.id;
            taskElement.className = `task-item flex items-center justify-between p-4 rounded-lg border transition-all duration-300 ease-in-out cursor-pointer hover:shadow-md hover:border-indigo-300 ${task.completed ? 'bg-gray-100' : 'bg-white'}`;
            
            taskElement.innerHTML = `
                <div class="flex items-center gap-4">
                    <input type="checkbox" class="task-checkbox h-5 w-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer" ${task.completed ? 'checked' : ''}>
                    <p class="text-gray-800 ${task.completed ? 'line-through text-gray-500' : ''}">${task.title}</p>
                </div>
                <button class="delete-btn text-gray-400 hover:text-red-600 transition-transform transform hover:scale-110">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-trash-2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                </button>
            `;
            taskList.appendChild(taskElement);
            setTimeout(() => taskElement.classList.add('visible'), index * 50);
        });
    };

    const updateNavFocus = () => {
        navLinks.forEach(link => link.classList.remove('active'));
        document.getElementById(`nav-${currentFilter}`).classList.add('active');
    };

    const fetchTasks = async () => {
        loader.classList.remove('hidden');
        taskList.innerHTML = '';
        try {
            const response = await fetch(apiUrl);
            if (!response.ok) throw new Error('Network response was not ok');
            allTasks = await response.json();
            renderTasks();
        } catch (error) {
            console.error("Erreur de récupération:", error);
            taskList.innerHTML = `<p class="text-red-500 text-center">Impossible de charger les tâches. Veuillez réessayer.</p>`;
        } finally {
            loader.classList.add('hidden');
        }
    };

    const performApiAction = async (action) => {
        loader.classList.remove('hidden');
        try {
            await action();
            await fetchTasks();
        } catch (error) {
            console.error("Erreur API:", error);
        } finally {
            loader.classList.add('hidden');
        }
    };

    const addTask = (title) => performApiAction(() => fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
    }));

    const updateTaskStatus = (id, completed) => performApiAction(() => fetch(`${apiUrl}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed }),
    }));

    const deleteTask = (id) => performApiAction(() => fetch(`${apiUrl}/${id}`, { method: 'DELETE' }));

    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = taskInput.value.trim();
        if (title) {
            addTask(title);
            taskInput.value = '';
        }
    });

    taskList.addEventListener('click', (e) => {
        const target = e.target;
        const taskElement = target.closest('div[data-id]');
        if (!taskElement) return;

        const id = taskElement.dataset.id;
        
        if (target.closest('.delete-btn')) {
            deleteTask(id);
        } else if (target.classList.contains('task-checkbox')) {
            const isCompleted = target.checked;
            updateTaskStatus(id, isCompleted);
        }
    });

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            currentFilter = link.id.replace('nav-', '');
            updateNavFocus();
            renderTasks();
        });
    });

    updateNavFocus();
    fetchTasks();
});
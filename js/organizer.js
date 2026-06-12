// Загрузка мероприятий для организатора
function loadOrganizerEvents() {
    let events = JSON.parse(localStorage.getItem('events') || '[]');
    const container = document.getElementById('organizer-events');
    
    if (!container) return;

    if (events.length === 0) {
        container.innerHTML = '<p class="no-events">У вас пока нет созданных мероприятий</p>';
        return;
    }
    
    events.sort(function(a, b) {
        const dateA = new Date(a.startDate + ' ' + (a.startTime || '00:00'));
        const dateB = new Date(b.startDate + ' ' + (b.startTime || '00:00'));
        return dateA - dateB;
    });

    let html = '<div class="events-grid">';
    
    for (let i = 0; i < events.length; i++) {
        const event = events[i];
        
        let imageUrl = event.image;
        if (!imageUrl || imageUrl === '') {
            imageUrl = 'https://via.placeholder.com/300x200/667eea/ffffff?text=' + encodeURIComponent(event.title.substring(0, 20));
        }
        
        let participantsCount = 0;
        if (event.participants && Array.isArray(event.participants)) {
            participantsCount = event.participants.length;
        }
        
        let maxParticipantsText = event.maxParticipants ? event.maxParticipants : 'Не ограничено';
        
        let dateTimeString = '📅 ' + event.startDate;
        if (event.startTime) {
            dateTimeString = dateTimeString + ' ' + event.startTime;
        }
        if (event.endDate && event.endDate !== event.startDate) {
            dateTimeString = dateTimeString + ' - ' + event.endDate;
        }
        if (event.endTime) {
            dateTimeString = dateTimeString + ' ' + event.endTime;
        }
        
        let soonBadge = '';
        const today = new Date();
        const eventDate = new Date(event.startDate);
        const daysDiff = Math.ceil((eventDate - today) / (1000 * 60 * 60 * 24));
        if (daysDiff >= 0 && daysDiff <= 5) {
            soonBadge = '<span class="soon-badge">🔥 Скоро</span>';
        }
        
        html = html + `
            <div class="event-card">
                <div class="event-image">
                    <img src="${imageUrl}" 
                         alt="${event.title}"
                         onerror="this.onerror=null; this.src='https://via.placeholder.com/300x200/667eea/ffffff?text=' + encodeURIComponent('${event.title.substring(0, 20)}')">
                </div>
                <div class="event-info">
                    <h3>${event.title} ${soonBadge}</h3>
                    <p class="event-date">${dateTimeString}</p>
                    <p class="event-location">📍 ${event.location}</p>
                    <p class="event-description">${event.description.substring(0, 100)}${event.description.length > 100 ? '...' : ''}</p>
                    <div class="event-participants-count">
                        👥 Записано: <strong>${participantsCount}</strong> / ${maxParticipantsText}
                    </div>
                    <div class="event-actions">
                        <button class="btn-view" onclick="viewEventDetails('${event.id}')">👥 Смотреть кто записался</button>
                        <button class="btn-edit" onclick="editEvent('${event.id}')">✏️ Редактировать</button>
                        <button class="btn-delete" onclick="deleteEvent('${event.id}')">🗑️ Удалить</button>
                    </div>
                </div>
            </div>
        `;
    }
    
    html = html + '</div>';
    container.innerHTML = html;
}

// Загрузка профиля организатора
function loadOrganizerProfile() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (!currentUser) {
        alert('Ошибка: пользователь не найден');
        window.location.href = '../login.html';
        return;
    }

    const profileInfo = document.getElementById('organizer-profile-info');
    if (profileInfo) {
        profileInfo.innerHTML = `
            <div class="profile-field"><strong>👤 ФИО:</strong> ${currentUser.name || 'Не указано'}</div>
            <div class="profile-field"><strong>📧 Email:</strong> ${currentUser.email}</div>
            <div class="profile-field"><strong>🎭 Роль:</strong> Организатор мероприятий</div>
        `;
    }
}

// Создание нового мероприятия
function createNewEvent(event) {
    event.preventDefault();
    
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        alert('Ошибка: пользователь не найден');
        window.location.href = '../login.html';
        return;
    }

    const title = document.getElementById('event-title').value;
    const startDate = document.getElementById('event-start-date').value;
    const endDate = document.getElementById('event-end-date').value;
    const startTime = document.getElementById('event-start-time').value;
    const endTime = document.getElementById('event-end-time').value;
    const location = document.getElementById('event-location').value;
    const description = document.getElementById('event-description').value;
    const requirements = document.getElementById('event-requirements').value;
    
    const unlimitedPlaces = document.getElementById('unlimited-places').checked;
    let maxParticipants = null;
    if (!unlimitedPlaces) {
        maxParticipants = document.getElementById('event-max-participants').value;
    }
    
    const imageFile = document.getElementById('event-image-file').files[0];
    
    if (!imageFile) {
        alert('Пожалуйста, выберите изображение для мероприятия');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const imageUrl = e.target.result;
        
        const newEvent = {
            id: Date.now().toString(),
            title: title,
            startDate: startDate,
            endDate: endDate,
            startTime: startTime,
            endTime: endTime,
            location: location,
            description: description,
            requirements: requirements,
            image: imageUrl,
            maxParticipants: maxParticipants,
            createdBy: currentUser.email,
            createdAt: new Date().toISOString(),
            participants: []
        };

        const events = JSON.parse(localStorage.getItem('events') || '[]');
        events.push(newEvent);
        localStorage.setItem('events', JSON.stringify(events));

        alert('✅ Мероприятие успешно создано!');
        window.location.href = 'dashboard.html';
    };
    
    reader.readAsDataURL(imageFile);
}

// Удаление мероприятия
function deleteEvent(eventId) {
    if (confirm('Вы уверены, что хотите удалить это мероприятие?')) {
        let events = JSON.parse(localStorage.getItem('events') || '[]');
        const newEvents = [];
        for (let i = 0; i < events.length; i++) {
            if (events[i].id !== eventId) {
                newEvents.push(events[i]);
            }
        }
        localStorage.setItem('events', JSON.stringify(newEvents));
        
        let users = JSON.parse(localStorage.getItem('users') || '[]');
        for (let i = 0; i < users.length; i++) {
            if (users[i].registeredEvents) {
                const newRegistered = [];
                for (let j = 0; j < users[i].registeredEvents.length; j++) {
                    if (users[i].registeredEvents[j] !== eventId) {
                        newRegistered.push(users[i].registeredEvents[j]);
                    }
                }
                users[i].registeredEvents = newRegistered;
            }
        }
        localStorage.setItem('users', JSON.stringify(users));
        
        loadOrganizerEvents();
        alert('✅ Мероприятие удалено');
    }
}

// Редактирование мероприятия
function editEvent(eventId) {
    window.location.href = 'edit-event.html?id=' + eventId;
}

// Загрузка страницы редактирования
function loadEditEvent() {
    const urlParams = new URLSearchParams(window.location.search);
    const eventId = urlParams.get('id');
    
    if (!eventId) {
        alert('Ошибка: мероприятие не найдено');
        window.location.href = 'dashboard.html';
        return;
    }
    
    const events = JSON.parse(localStorage.getItem('events') || '[]');
    let event = null;
    for (let i = 0; i < events.length; i++) {
        if (events[i].id === eventId) {
            event = events[i];
            break;
        }
    }
    
    if (!event) {
        alert('Ошибка: мероприятие не найдено');
        window.location.href = 'dashboard.html';
        return;
    }
    
    document.getElementById('event-title').value = event.title;
    document.getElementById('event-start-date').value = event.startDate;
    document.getElementById('event-end-date').value = event.endDate;
    document.getElementById('event-start-time').value = event.startTime || '10:00';
    document.getElementById('event-end-time').value = event.endTime || '18:00';
    document.getElementById('event-location').value = event.location;
    document.getElementById('event-description').value = event.description;
    document.getElementById('event-requirements').value = event.requirements || '';
    
    if (event.image && event.image !== '') {
        const preview = document.getElementById('image-preview');
        const previewImg = document.getElementById('preview-img');
        if (previewImg) {
            previewImg.src = event.image;
            if (preview) {
                preview.style.display = 'block';
            }
        }
    }
    
    if (event.maxParticipants === null) {
        document.getElementById('unlimited-places').checked = true;
        document.getElementById('event-max-participants').disabled = true;
        document.getElementById('event-max-participants').value = '';
    } else {
        document.getElementById('unlimited-places').checked = false;
        document.getElementById('event-max-participants').disabled = false;
        document.getElementById('event-max-participants').value = event.maxParticipants;
    }
    
    window.currentEventId = eventId;
    window.currentEventImage = event.image;
}

// Обновление мероприятия
function updateEvent(event) {
    event.preventDefault();
    
    const eventId = window.currentEventId;
    if (!eventId) {
        alert('Ошибка: мероприятие не найдено');
        window.location.href = 'dashboard.html';
        return;
    }
    
    let events = JSON.parse(localStorage.getItem('events') || '[]');
    let eventIndex = -1;
    for (let i = 0; i < events.length; i++) {
        if (events[i].id === eventId) {
            eventIndex = i;
            break;
        }
    }
    
    if (eventIndex === -1) {
        alert('Ошибка: мероприятие не найдено');
        window.location.href = 'dashboard.html';
        return;
    }
    
    const title = document.getElementById('event-title').value;
    const unlimitedPlaces = document.getElementById('unlimited-places').checked;
    let maxParticipants = null;
    if (!unlimitedPlaces) {
        maxParticipants = document.getElementById('event-max-participants').value;
    }
    
    const imageFile = document.getElementById('event-image-file').files[0];
    
    const saveEvent = function(imageUrl) {
        events[eventIndex] = {
            ...events[eventIndex],
            title: title,
            startDate: document.getElementById('event-start-date').value,
            endDate: document.getElementById('event-end-date').value,
            startTime: document.getElementById('event-start-time').value,
            endTime: document.getElementById('event-end-time').value,
            location: document.getElementById('event-location').value,
            description: document.getElementById('event-description').value,
            requirements: document.getElementById('event-requirements').value,
            image: imageUrl,
            maxParticipants: maxParticipants
        };
        
        localStorage.setItem('events', JSON.stringify(events));
        alert('✅ Мероприятие успешно обновлено!');
        window.location.href = 'dashboard.html';
    };
    
    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            saveEvent(e.target.result);
        };
        reader.readAsDataURL(imageFile);
    } else {
        saveEvent(window.currentEventImage || '');
    }
}

// Просмотр деталей мероприятия
function viewEventDetails(eventId) {
    if (!eventId) {
        alert('Ошибка: ID мероприятия не найден');
        return;
    }
    window.location.href = 'event-details.html?id=' + eventId;
}

// Загрузка деталей мероприятия
function loadEventDetails() {
    const urlParams = new URLSearchParams(window.location.search);
    const eventId = urlParams.get('id');
    
    if (!eventId) {
        alert('Ошибка: мероприятие не найдено');
        window.location.href = 'dashboard.html';
        return;
    }
    
    const events = JSON.parse(localStorage.getItem('events') || '[]');
    let event = null;
    for (let i = 0; i < events.length; i++) {
        if (events[i].id === eventId) {
            event = events[i];
            break;
        }
    }
    
    if (!event) {
        alert('Ошибка: мероприятие не найдено');
        window.location.href = 'dashboard.html';
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    const participants = [];
    if (event.participants && Array.isArray(event.participants) && event.participants.length > 0) {
        for (let i = 0; i < event.participants.length; i++) {
            const participantEmail = event.participants[i];
            for (let j = 0; j < users.length; j++) {
                if (users[j].email === participantEmail && users[j].role === 'student') {
                    participants.push(users[j]);
                    break;
                }
            }
        }
    }
    
    const detailsContainer = document.getElementById('event-details');
    if (detailsContainer) {
        let startDateFormatted = event.startDate;
        let endDateFormatted = event.endDate;
        let startTimeFormatted = event.startTime || '—';
        let endTimeFormatted = event.endTime || '—';
        
        let dateHtml = '';
        if (event.startDate === event.endDate) {
            dateHtml = `
                <div class="datetime-item">
                    <span class="label">📅 ДАТА</span>
                    <span class="value">${startDateFormatted}</span>
                </div>
            `;
        } else {
            dateHtml = `
                <div class="datetime-item">
                    <span class="label">📅 ДАТА НАЧАЛА</span>
                    <span class="value">${startDateFormatted}</span>
                </div>
                <div class="datetime-item">
                    <span class="label">📅 ДАТА ОКОНЧАНИЯ</span>
                    <span class="value">${endDateFormatted}</span>
                </div>
            `;
        }
        
        let maxParticipantsText = event.maxParticipants ? event.maxParticipants : 'Не ограничено';
        
        detailsContainer.innerHTML = `
            <div class="event-details-card">
                <button class="btn-back" onclick="window.location.href='dashboard.html'">← Назад к мероприятиям</button>
                <h1>${event.title}</h1>
                <div class="event-details-grid">
                    <div class="detail-item">
                        <strong>📅 ДАТА И ВРЕМЯ</strong>
                        <div class="datetime-block">
                            ${dateHtml}
                            <div class="datetime-item">
                                <span class="label">⏰ ВРЕМЯ НАЧАЛА</span>
                                <span class="value">${startTimeFormatted}</span>
                            </div>
                            <div class="datetime-item">
                                <span class="label">⏰ ВРЕМЯ ОКОНЧАНИЯ</span>
                                <span class="value">${endTimeFormatted}</span>
                            </div>
                        </div>
                    </div>
                    <div class="detail-item">
                        <strong>📍 МЕСТО ПРОВЕДЕНИЯ</strong>
                        <span>${event.location}</span>
                    </div>
                    <div class="detail-item">
                        <strong>👥 КОЛИЧЕСТВО МЕСТ</strong>
                        <span>${maxParticipantsText}</span>
                    </div>
                    <div class="detail-item">
                        <strong>📝 ОПИСАНИЕ</strong>
                        <p>${event.description}</p>
                    </div>
                    <div class="detail-item">
                        <strong>📋 ТРЕБОВАНИЯ</strong>
                        <p>${event.requirements || 'Специальных требований нет'}</p>
                    </div>
                </div>
            </div>
        `;
    }
    
    const participantsList = document.getElementById('participants-list');
    if (participantsList) {
        if (participants.length > 0) {
            let statsHtml = `
                <div class="participants-stats">
                    <div class="stat-box">
                        <span class="stat-number">${participants.length}</span>
                        <span class="stat-label">Записавшихся</span>
                    </div>
                    <div class="stat-box">
                        <span class="stat-number">${event.maxParticipants ? event.maxParticipants - participants.length : '∞'}</span>
                        <span class="stat-label">Свободных мест</span>
                    </div>
                </div>
            `;
            
            let participantsHtml = '<div class="participants-grid">';
            for (let i = 0; i < participants.length; i++) {
                const participant = participants[i];
                participantsHtml = participantsHtml + `
                    <div class="participant-card">
                        <div class="participant-number">#${i + 1}</div>
                        <div class="participant-info">
                            <p><strong>👤 ФИО:</strong> ${participant.name}</p>
                            <p><strong>🎓 Группа:</strong> ${participant.group || 'Не указана'}</p>
                        </div>
                    </div>
                `;
            }
            participantsHtml = participantsHtml + '</div>';
            
            participantsList.innerHTML = statsHtml + participantsHtml;
        } else {
            participantsList.innerHTML = '<p class="no-participants">Пока никто не записался на это мероприятие</p>';
        }
    }
}

// Предпросмотр картинки
const imageFileInput = document.getElementById('event-image-file');
if (imageFileInput) {
    imageFileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                const preview = document.getElementById('image-preview');
                const previewImg = document.getElementById('preview-img');
                if (previewImg) {
                    previewImg.src = event.target.result;
                }
                if (preview) {
                    preview.style.display = 'block';
                }
            };
            reader.readAsDataURL(file);
        }
    });
}

// Функция выхода
function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = '../../index.html';
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const pathname = window.location.pathname;
    
    const eventForm = document.getElementById('event-form');
    if (eventForm) {
        if (pathname.indexOf('edit-event.html') !== -1) {
            eventForm.addEventListener('submit', updateEvent);
            loadEditEvent();
        } else {
            eventForm.addEventListener('submit', createNewEvent);
        }
        
        const unlimitedCheckbox = document.getElementById('unlimited-places');
        const maxParticipantsInput = document.getElementById('event-max-participants');
        
        if (unlimitedCheckbox && maxParticipantsInput) {
            unlimitedCheckbox.addEventListener('change', function() {
                if (this.checked) {
                    maxParticipantsInput.disabled = true;
                    maxParticipantsInput.value = '';
                } else {
                    maxParticipantsInput.disabled = false;
                    maxParticipantsInput.value = '30';
                }
            });
        }
    }

    if (pathname.indexOf('dashboard.html') !== -1) {
        if (!currentUser) {
            window.location.href = '../login.html';
            return;
        }
        loadOrganizerEvents();
    }

    if (pathname.indexOf('profile.html') !== -1) {
        if (!currentUser) {
            window.location.href = '../login.html';
            return;
        }
        loadOrganizerProfile();
    }
    
    if (pathname.indexOf('event-details.html') !== -1) {
        if (!currentUser) {
            window.location.href = '../login.html';
            return;
        }
        loadEventDetails();
    }
});

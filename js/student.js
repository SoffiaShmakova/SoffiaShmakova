// Загрузка мероприятий для студента
function loadStudentEvents() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    let events = JSON.parse(localStorage.getItem('events') || '[]');
    const container = document.getElementById('events-container');
    
    if (!container) return;
    
    if (events.length === 0) {
        container.innerHTML = '<p class="no-events">Пока нет доступных мероприятий</p>';
        return;
    }
    
    events.sort(function(a, b) {
        const dateA = new Date(a.startDate + ' ' + (a.startTime || '00:00'));
        const dateB = new Date(b.startDate + ' ' + (b.startTime || '00:00'));
        return dateA - dateB;
    });
    
    let eventsHtml = '';
    
    for (let i = 0; i < events.length; i++) {
        const event = events[i];
        
        let isRegistered = false;
        if (currentUser && currentUser.registeredEvents) {
            for (let j = 0; j < currentUser.registeredEvents.length; j++) {
                if (currentUser.registeredEvents[j] === event.id) {
                    isRegistered = true;
                    break;
                }
            }
        }
        
        let imageUrl = event.image;
        if (!imageUrl || imageUrl === '') {
            imageUrl = 'https://via.placeholder.com/300x200/667eea/ffffff?text=' + encodeURIComponent(event.title.substring(0, 20));
        }
        
        let dateStr = event.startDate;
        if (event.startTime) {
            dateStr = dateStr + ' ' + event.startTime;
        }
        
        let soonBadge = '';
        const today = new Date();
        const eventDate = new Date(event.startDate);
        const daysDiff = Math.ceil((eventDate - today) / (1000 * 60 * 60 * 24));
        if (daysDiff >= 0 && daysDiff <= 5) {
            soonBadge = '<span class="soon-badge">🔥 Скоро</span>';
        }
        
        let buttonHtml = '';
        if (isRegistered) {
            buttonHtml = '<button class="btn-register registered" disabled>✓ Вы записаны</button>';
        } else {
            buttonHtml = '<button class="btn-register" onclick="registerForEvent(\'' + event.id + '\', this)">Записаться</button>';
        }
        
        eventsHtml = eventsHtml + `
            <div class="event-card">
                <div class="event-image">
                    <img src="${imageUrl}" alt="${event.title}">
                </div>
                <div class="event-info">
                    <h3 onclick="viewEventDetail('${event.id}')" style="cursor: pointer;">${event.title} ${soonBadge}</h3>
                    <p class="event-date">📅 ${dateStr}</p>
                    <p class="event-location">📍 ${event.location}</p>
                    <p class="event-description">${event.description.substring(0, 100)}${event.description.length > 100 ? '...' : ''}</p>
                    ${buttonHtml}
                </div>
            </div>
        `;
    }
    
    container.innerHTML = eventsHtml;
}

// Запись на мероприятие
function registerForEvent(eventId, buttonElement) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (!currentUser) {
        alert('Пожалуйста, войдите в систему');
        window.location.href = '../login.html';
        return;
    }
    
    let events = JSON.parse(localStorage.getItem('events') || '[]');
    let event = null;
    let eventIndex = -1;
    
    for (let i = 0; i < events.length; i++) {
        if (events[i].id === eventId) {
            event = events[i];
            eventIndex = i;
            break;
        }
    }
    
    if (!event) {
        alert('Ошибка: мероприятие не найдено');
        return;
    }
    
    if (event.maxParticipants) {
        let participantsCount = event.participants ? event.participants.length : 0;
        if (participantsCount >= parseInt(event.maxParticipants)) {
            alert('❌ Извините, все места заняты!');
            return;
        }
    }
    
    if (currentUser.registeredEvents) {
        for (let i = 0; i < currentUser.registeredEvents.length; i++) {
            if (currentUser.registeredEvents[i] === eventId) {
                alert('❌ Вы уже записаны на это мероприятие');
                return;
            }
        }
    } else {
        currentUser.registeredEvents = [];
    }
    
    currentUser.registeredEvents.push(eventId);
    
    if (!event.participants) {
        event.participants = [];
    }
    event.participants.push(currentUser.email);
    
    events[eventIndex] = event;
    localStorage.setItem('events', JSON.stringify(events));
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    let users = JSON.parse(localStorage.getItem('users') || '[]');
    for (let i = 0; i < users.length; i++) {
        if (users[i].email === currentUser.email) {
            users[i] = currentUser;
            break;
        }
    }
    localStorage.setItem('users', JSON.stringify(users));
    
    alert('✅ Вы записались на мероприятие: ' + event.title);
    
    if (buttonElement) {
        buttonElement.textContent = '✓ Вы записаны';
        buttonElement.disabled = true;
        buttonElement.classList.add('registered');
    }
}

// Отказ от участия
function cancelRegistration(eventId) {
    if (!confirm('Вы уверены, что хотите отказаться?')) {
        return;
    }
    
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) return;
    
    let events = JSON.parse(localStorage.getItem('events') || '[]');
    let event = null;
    let eventIndex = -1;
    
    for (let i = 0; i < events.length; i++) {
        if (events[i].id === eventId) {
            event = events[i];
            eventIndex = i;
            break;
        }
    }
    
    if (!event) return;
    
    const newRegistered = [];
    for (let i = 0; i < currentUser.registeredEvents.length; i++) {
        if (currentUser.registeredEvents[i] !== eventId) {
            newRegistered.push(currentUser.registeredEvents[i]);
        }
    }
    currentUser.registeredEvents = newRegistered;
    
    const newParticipants = [];
    if (event.participants) {
        for (let i = 0; i < event.participants.length; i++) {
            if (event.participants[i] !== currentUser.email) {
                newParticipants.push(event.participants[i]);
            }
        }
        event.participants = newParticipants;
        events[eventIndex] = event;
    }
    
    localStorage.setItem('events', JSON.stringify(events));
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    let users = JSON.parse(localStorage.getItem('users') || '[]');
    for (let i = 0; i < users.length; i++) {
        if (users[i].email === currentUser.email) {
            users[i] = currentUser;
            break;
        }
    }
    localStorage.setItem('users', JSON.stringify(users));
    
    alert('❌ Вы отказались от участия');
    
    const pathname = window.location.pathname;
    if (pathname.indexOf('profile.html') !== -1) {
        loadStudentProfile();
    }
    if (pathname.indexOf('dashboard.html') !== -1) {
        loadStudentEvents();
    }
    if (pathname.indexOf('event-detail.html') !== -1) {
        window.location.href = 'dashboard.html';
    }
}

// Просмотр деталей мероприятия
function viewEventDetail(eventId) {
    window.location.href = 'event-detail.html?id=' + eventId;
}

// Загрузка деталей мероприятия
function loadEventDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const eventId = urlParams.get('id');
    
    if (!eventId) {
        window.location.href = 'dashboard.html';
        return;
    }
    
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const events = JSON.parse(localStorage.getItem('events') || '[]');
    let event = null;
    
    for (let i = 0; i < events.length; i++) {
        if (events[i].id === eventId) {
            event = events[i];
            break;
        }
    }
    
    if (!event) {
        alert('Мероприятие не найдено');
        window.location.href = 'dashboard.html';
        return;
    }
    
    let isRegistered = false;
    if (currentUser && currentUser.registeredEvents) {
        for (let i = 0; i < currentUser.registeredEvents.length; i++) {
            if (currentUser.registeredEvents[i] === eventId) {
                isRegistered = true;
                break;
            }
        }
    }
    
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
    
    const container = document.getElementById('event-detail-container');
    if (container) {
        let buttonsHtml = '';
        if (isRegistered) {
            buttonsHtml = '<button class="btn-cancel-event" onclick="cancelRegistration(\'' + eventId + '\')">❌ Отказаться от участия</button>';
        } else {
            buttonsHtml = '<button class="btn-register-large" onclick="registerForEvent(\'' + eventId + '\', this); setTimeout(() => window.location.reload(), 500)">✅ Записаться</button>';
        }
        
        container.innerHTML = `
            <div class="event-detail-card">
                <button class="btn-back" onclick="window.location.href='dashboard.html'">← Назад</button>
                <h1>${event.title}</h1>
                <div class="event-detail-info">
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
                        <strong>📝 ОПИСАНИЕ</strong>
                        <p>${event.description}</p>
                    </div>
                    <div class="detail-item">
                        <strong>📋 ТРЕБОВАНИЯ</strong>
                        <p>${event.requirements || 'Специальных требований нет'}</p>
                    </div>
                </div>
                <div class="event-detail-actions">${buttonsHtml}</div>
            </div>
        `;
    }
}

// Загрузка профиля студента
function loadStudentProfile() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (!currentUser) {
        window.location.href = '../login.html';
        return;
    }
    
    const profileInfo = document.getElementById('profile-info');
    if (profileInfo) {
        profileInfo.innerHTML = `
            <div class="profile-field"><strong>👤 ФИО:</strong> ${currentUser.name || 'Не указано'}</div>
            <div class="profile-field"><strong>🎓 Группа:</strong> ${currentUser.group || 'Не указано'}</div>
            <div class="profile-field"><strong>📧 Email:</strong> ${currentUser.email}</div>
        `;
    }
    
    const myEventsList = document.getElementById('my-events-list');
    if (myEventsList) {
        const events = JSON.parse(localStorage.getItem('events') || '[]');
        
        if (currentUser.registeredEvents && currentUser.registeredEvents.length > 0) {
            let html = '<div class="events-list">';
            for (let i = 0; i < currentUser.registeredEvents.length; i++) {
                const eventId = currentUser.registeredEvents[i];
                let event = null;
                for (let j = 0; j < events.length; j++) {
                    if (events[j].id === eventId) {
                        event = events[j];
                        break;
                    }
                }
                const title = event ? event.title : 'Мероприятие удалено';
                html = html + `
                    <div class="event-item">
                        <span class="event-name" onclick="viewEventDetail('${eventId}')">📅 ${title}</span>
                        <button class="btn-cancel-small" onclick="cancelRegistration('${eventId}'); event.stopPropagation();">Отказаться</button>
                    </div>
                `;
            }
            html = html + '</div>';
            myEventsList.innerHTML = html;
        } else {
            myEventsList.innerHTML = '<p class="no-events">Вы пока не записаны ни на одно мероприятие</p>';
        }
    }
}

// Выход
function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = '../../index.html';
}

// Инициализация
document.addEventListener('DOMContentLoaded', function() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const pathname = window.location.pathname;
    
    if (pathname.indexOf('dashboard.html') !== -1) {
        if (!currentUser) {
            window.location.href = '../login.html';
            return;
        }
        loadStudentEvents();
    }
    
    if (pathname.indexOf('profile.html') !== -1) {
        if (!currentUser) {
            window.location.href = '../login.html';
            return;
        }
        loadStudentProfile();
    }
    
    if (pathname.indexOf('event-detail.html') !== -1) {
        if (!currentUser) {
            window.location.href = '../login.html';
            return;
        }
        loadEventDetail();
    }
});

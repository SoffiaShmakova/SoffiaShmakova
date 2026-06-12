function showLogin() {
    document.querySelector('.tab-btn.active').classList.remove('active');
    document.querySelectorAll('.tab-btn')[0].classList.add('active');
    document.querySelector('.auth-form.active').classList.remove('active');
    document.getElementById('login-form').classList.add('active');
}

function showRegister() {
    document.querySelector('.tab-btn.active').classList.remove('active');
    document.querySelectorAll('.tab-btn')[1].classList.add('active');
    document.querySelector('.auth-form.active').classList.remove('active');
    document.getElementById('register-form').classList.add('active');
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = '../../index.html';
}

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const user = users.find(u => u.email === email && u.password === password);
            
            if (user) {
                localStorage.setItem('currentUser', JSON.stringify(user));
                if (user.role === 'student') {
                    window.location.href = 'student/dashboard.html';
                } else {
                    window.location.href = 'organizer/dashboard.html';
                }
            } else {
                alert('Неверный email или пароль');
            }
        });
    }

    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const user = {
                name: document.getElementById('reg-name').value,
                email: document.getElementById('reg-email').value,
                group: document.getElementById('reg-group').value,
                role: document.getElementById('reg-role').value,
                password: document.getElementById('reg-password').value,
                registeredEvents: []
            };
            
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            users.push(user);
            localStorage.setItem('users', JSON.stringify(users));
            
            alert('Регистрация успешна! Теперь вы можете войти.');
            showLogin();
        });
    }
});

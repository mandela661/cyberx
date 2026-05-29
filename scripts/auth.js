document.addEventListener('DOMContentLoaded', () => {
    console.log('CYBERX Auth System v.4.0 запущен...');
    
    // ОТЛАДКА: выводим текущих пользователей
    const existingUsers = JSON.parse(localStorage.getItem('cyberx_users') || '[]');
    console.log('Существующие пользователи:', existingUsers);
    
    initCustomCursor();
    init3DEffect();
    initPasswordToggle();
    initInputFocusEffect();
    initStars();
    
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const authTabs = document.querySelectorAll('.auth-tab');
    const statusPanel = document.getElementById('status-panel');
    const statusMessage = document.getElementById('status-message');
    const userLink = document.getElementById('user-link');
    const adminLink = document.getElementById('admin-link');
    const quickAuthBtns = document.querySelectorAll('.quick-auth-btn');
    
    // ПОЛНАЯ ИНИЦИАЛИЗАЦИЯ ТЕСТОВЫХ ПОЛЬЗОВАТЕЛЕЙ
    let users = JSON.parse(localStorage.getItem('cyberx_users') || '[]');
    
    // Убеждаемся, что user_001 существует
    const user001Exists = users.some(u => u.username === 'user_001');
    if (!user001Exists) {
        console.log('Создаём тестового пользователя user_001');
        users.push({
            username: 'user_001',
            password: 'password123',
            email: 'user@example.com',
            phone: '+7 (999) 123-45-67',
            role: 'user',
            registered: new Date().toISOString()
        });
    }
    
    // Убеждаемся, что admin существует
    const adminExists = users.some(u => u.username === 'admin');
    if (!adminExists) {
        console.log('Создаём тестового админа');
        users.push({
            username: 'admin',
            password: 'admin123',
            email: 'admin@cyberx.ru',
            phone: '+7 (999) 000-00-00',
            role: 'admin',
            registered: new Date().toISOString()
        });
    }
    
    // Сохраняем обновлённый список
    localStorage.setItem('cyberx_users', JSON.stringify(users));
    console.log('Пользователи после инициализации:', JSON.parse(localStorage.getItem('cyberx_users')));
    
    // Переключение между формами
    authTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const formId = tab.dataset.form;
            
            authTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            loginForm.classList.remove('active');
            registerForm.classList.remove('active');
            const targetForm = document.getElementById(`${formId}-form`);
            if (targetForm) targetForm.classList.add('active');
            
            statusPanel.classList.remove('active');
        });
    });
    
    // === ЛОГИН ===
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log('Форма входа отправлена');
            
            const username = document.getElementById('login-username').value.trim();
            const password = document.getElementById('login-password').value;
            
            console.log(`Попытка входа: username=${username}, password=${password}`);
            
            if (!username || !password) {
                showStatus('Заполните все поля', 'error');
                shakeForm();
                return;
            }
            
            const loginBtn = document.getElementById('login-btn');
            const originalText = loginBtn.innerHTML;
            loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ВХОД...';
            loginBtn.disabled = true;
            
            // Небольшая задержка для имитации проверки
            setTimeout(() => {
                const users = JSON.parse(localStorage.getItem('cyberx_users') || '[]');
                console.log('Проверка пользователей:', users);
                
                let userRole = 'user';
                let validUser = false;
                let foundUser = null;
                
                for (const user of users) {
                    if (user.username === username && user.password === password) {
                        userRole = user.role || 'user';
                        validUser = true;
                        foundUser = user;
                        console.log('Пользователь найден:', foundUser);
                        break;
                    }
                }
                
                if (!validUser) {
                    console.log('Неверный логин или пароль');
                    showStatus('Неверный логин или пароль', 'error');
                    shakeForm();
                    loginBtn.innerHTML = originalText;
                    loginBtn.disabled = false;
                    return;
                }
                
                const userData = { 
                    username: foundUser.username, 
                    role: userRole, 
                    loggedIn: true, 
                    email: foundUser.email,
                    phone: foundUser.phone,
                    registered: foundUser.registered,
                    timestamp: new Date().toISOString() 
                };
                localStorage.setItem('cyberx_user', JSON.stringify(userData));
                console.log('Сохранены данные пользователя:', userData);
                
                showStatus(`Добро пожаловать, ${username}!`, 'success');
                
                loginBtn.innerHTML = originalText;
                loginBtn.disabled = false;
                
                setTimeout(() => {
                    if (userRole === 'admin') {
                        console.log('Перенаправление в админ-панель');
                        window.location.href = 'admin.html';
                    } else {
                        console.log('Перенаправление в личный кабинет');
                        window.location.href = 'user.html';
                    }
                }, 1500);
            }, 800);
        });
    }
    
    // === РЕГИСТРАЦИЯ ===
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log('Форма регистрации отправлена');
            
            const username = document.getElementById('register-username').value.trim();
            const email = document.getElementById('register-email').value.trim();
            const password = document.getElementById('register-password').value;
            const confirmPassword = document.getElementById('register-confirm').value;
            const phone = document.getElementById('register-phone').value.trim();
            
            if (!username || !email || !password || !confirmPassword) {
                showStatus('Заполните все поля', 'error');
                shakeForm();
                return;
            }
            
            if (password.length < 6) {
                showStatus('Пароль должен содержать минимум 6 символов', 'error');
                return;
            }
            
            if (password !== confirmPassword) {
                showStatus('Пароли не совпадают', 'error');
                return;
            }
            
            const registerBtn = document.getElementById('register-btn');
            const originalText = registerBtn.innerHTML;
            registerBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> РЕГИСТРАЦИЯ...';
            registerBtn.disabled = true;
            
            setTimeout(() => {
                const users = JSON.parse(localStorage.getItem('cyberx_users') || '[]');
                
                if (users.some(u => u.username === username)) {
                    showStatus('Пользователь с таким именем уже существует', 'error');
                    registerBtn.innerHTML = originalText;
                    registerBtn.disabled = false;
                    return;
                }
                
                const newUser = {
                    username: username,
                    email: email,
                    phone: phone || '',
                    role: 'user',
                    password: password,
                    registered: new Date().toISOString()
                };
                
                users.push(newUser);
                localStorage.setItem('cyberx_users', JSON.stringify(users));
                console.log('Новый пользователь создан:', newUser);
                
                showStatus(`Учетная запись ${username} создана!`, 'success');
                
                registerBtn.innerHTML = originalText;
                registerBtn.disabled = false;
                
                setTimeout(() => {
                    const loginTab = document.querySelector('.auth-tab[data-form="login"]');
                    if (loginTab) loginTab.click();
                    
                    const loginUsername = document.getElementById('login-username');
                    const loginPassword = document.getElementById('login-password');
                    if (loginUsername) loginUsername.value = username;
                    if (loginPassword) loginPassword.value = password;
                    
                    showStatus('Теперь войдите в систему', 'success');
                }, 2000);
            }, 1000);
        });
    }
    
    quickAuthBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const role = this.dataset.role;
            console.log('Быстрая авторизация:', role);
            
            if (role === 'user') {
                document.getElementById('login-username').value = 'user_001';
                document.getElementById('login-password').value = 'password123';
            } else if (role === 'admin') {
                document.getElementById('login-username').value = 'admin';
                document.getElementById('login-password').value = 'admin123';
            }
            setTimeout(() => {
                const submitEvent = new Event('submit', { cancelable: true });
                loginForm.dispatchEvent(submitEvent);
            }, 100);
        });
    });
    
    function showStatus(message, type = 'success') {
        statusMessage.textContent = message;
        statusMessage.className = `status-message ${type}`;
        statusPanel.classList.add('active');
        setTimeout(() => statusPanel.classList.remove('active'), 5000);
    }
    
    function shakeForm() {
        const authBox = document.getElementById('authBox');
        if (!authBox) return;
        
        authBox.style.animation = 'shake 0.3s ease';
        setTimeout(() => {
            authBox.style.animation = '';
        }, 300);
    }
    
    const userData = JSON.parse(localStorage.getItem('cyberx_user') || '{}');
    if (userData.loggedIn) {
        console.log('Пользователь уже залогинен:', userData.username);
        showStatus(`С возвращением, ${userData.username}!`, 'success');
        if (userData.role === 'admin') {
            if (userLink) userLink.style.display = 'none';
            if (adminLink) adminLink.style.display = 'flex';
        } else {
            if (userLink) userLink.style.display = 'flex';
            if (adminLink) adminLink.style.display = 'none';
        }
    }
    
    console.log('Auth система готова к работе');
});

function initCustomCursor() {
    const cursor = document.createElement('div');
    const cursorDot = document.createElement('div');
    cursor.className = 'cursor';
    cursorDot.className = 'cursor-dot';
    document.body.appendChild(cursor);
    document.body.appendChild(cursorDot);
    
    document.addEventListener('mousemove', (e) => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
        cursorDot.style.left = e.clientX + 'px';
        cursorDot.style.top = e.clientY + 'px';
    });
    
    const interactiveElements = document.querySelectorAll('a, button, .auth-tab, .quick-auth-btn, .password-toggle');
    
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.classList.add('cursor-grow');
            cursorDot.style.width = '2px';
            cursorDot.style.height = '2px';
        });
        
        el.addEventListener('mouseleave', () => {
            cursor.classList.remove('cursor-grow');
            cursorDot.style.width = '5px';
            cursorDot.style.height = '5px';
        });
    });
    
    document.addEventListener('mouseleave', () => {
        cursor.style.opacity = '0';
        cursorDot.style.opacity = '0';
    });
    
    document.addEventListener('mouseenter', () => {
        cursor.style.opacity = '1';
        cursorDot.style.opacity = '1';
    });
}

function initStars() {
    const starsContainer = document.querySelector('.login-bg');
    if (!starsContainer) return;
    
    for (let i = 0; i < 150; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.width = `${Math.random() * 2 + 1}px`;
        star.style.height = star.style.width;
        star.style.left = `${Math.random() * 100}%`;
        star.style.top = `${Math.random() * 100}%`;
        star.style.animationDelay = `${Math.random() * 5}s`;
        star.style.animationDuration = `${2 + Math.random() * 4}s`;
        starsContainer.appendChild(star);
    }
}

function init3DEffect() {
    const authBox = document.getElementById('authBox');
    if (!authBox) return;
    
    authBox.addEventListener('mousemove', (e) => {
        const rect = authBox.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = (y - centerY) / 20;
        const rotateY = (centerX - x) / 20;
        
        authBox.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
    });
    
    authBox.addEventListener('mouseleave', () => {
        authBox.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
}

function initPasswordToggle() {
    const toggleBtns = document.querySelectorAll('.password-toggle');
    
    toggleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.dataset.target;
            const input = document.getElementById(targetId);
            
            if (input.type === 'password') {
                input.type = 'text';
                btn.innerHTML = '<i class="fas fa-eye-slash"></i>';
            } else {
                input.type = 'password';
                btn.innerHTML = '<i class="fas fa-eye"></i>';
            }
        });
    });
}

function initInputFocusEffect() {
    const inputs = document.querySelectorAll('.input-field');
    
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            const group = input.closest('.input-group');
            if (group) group.classList.add('focused');
        });
        
        input.addEventListener('blur', () => {
            const group = input.closest('.input-group');
            if (group) group.classList.remove('focused');
        });
        
        input.addEventListener('input', () => {
            if (input.value.length > 0) {
                input.classList.add('valid');
                input.classList.remove('invalid');
            } else {
                input.classList.remove('valid');
            }
        });
    });
}
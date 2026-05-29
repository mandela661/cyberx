// admin.js - Админ-панель без проверки сессии
(function() {
    console.log('CYBERX Admin Panel - ДЕМО РЕЖИМ (без авторизации)');
    
    // ========== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ==========
    function showAlert(message) {
        const modal = document.getElementById('alertModal');
        const msg = document.getElementById('alertMessage');
        if (!modal) return;
        msg.textContent = message;
        modal.classList.add('active');
        setTimeout(() => modal.classList.remove('active'), 2000);
    }
    
    function escapeHtml(str) {
        if (!str) return '';
        return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    
    function generateStarsDisplay(rating) {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= rating) {
                stars += '<i class="fas fa-star" style="color: #ff0033;"></i> ';
            } else {
                stars += '<i class="far fa-star" style="color: #444;"></i> ';
            }
        }
        return stars;
    }
    
    // ========== ИНИЦИАЛИЗАЦИЯ ДАННЫХ ==========
    function initDefaultData() {
        let configs = JSON.parse(localStorage.getItem('cyberx_configs') || '[]');
        if (configs.length === 0) {
            configs = [
                { id: 1, name: 'STANDART', price: 250, image: './images/3.png', cpu: 'Intel Core i5-13400F', gpu: 'NVIDIA RTX 4060 Ti', ram: '16GB DDR5', ssd: '512GB NVMe' },
                { id: 2, name: 'PRO', price: 400, image: './images/2.png', cpu: 'Intel Core i7-14700K', gpu: 'NVIDIA RTX 4080 Super', ram: '32GB DDR5', ssd: '1TB NVMe Gen4' },
                { id: 3, name: 'STREAM', price: 600, image: './images/1.png', cpu: 'Intel Core i9-14900K', gpu: 'NVIDIA RTX 4090', ram: '64GB DDR5', ssd: '2TB NVMe Gen5' }
            ];
            localStorage.setItem('cyberx_configs', JSON.stringify(configs));
        }
        
        let peripherals = JSON.parse(localStorage.getItem('cyberx_peripherals') || '[]');
        if (peripherals.length === 0) {
            peripherals = [
                { id: 1, name: 'RAZER BLACKWIDOW V4 PRO', image: './images/q.png', desc: 'Механическая клавиатура с оптическими переключателями', badge: 'ТОП', tags: ['Оптические свитчи', 'Полная раскладка', 'RGB Chroma'] },
                { id: 2, name: 'LOGITECH G PRO X SUPERLIGHT 2', image: './images/w.png', desc: 'Беспроводная мышь 63г для киберспорта', badge: 'ХИТ', tags: ['63г супер-легкая', '2 кГц опрос', '95ч работы'] },
                { id: 3, name: 'STEELSERIES ARCTIS NOVA PRO', image: './images/e.png', desc: 'Беспроводная гарнитура с шумоподавлением', badge: 'ПРЕМИУМ', tags: ['Активное шумоподавление', 'ClearCast микрофон'] },
                { id: 4, name: 'ASUS ROG SWIFT PG27AQN', image: './images/r.png', desc: 'Монитор 27" 1440p с частотой 360Hz', badge: 'ЭКСКЛЮЗИВ', tags: ['360 Гц', '1440p IPS', 'G-SYNC'] },
                { id: 5, name: 'HYPERX QUADCAST S', image: './images/microphone.png', desc: 'Студийный микрофон с RGB подсветкой', badge: 'НОВИНКА', tags: ['4 полярные диаграммы', 'RGB подсветка'] },
                { id: 6, name: 'SECRETLAB TITAN EVO', image: './images/chair.png', desc: 'Эргономичное кресло для киберспорта', badge: 'VIP', tags: ['4D подлокотники', 'Регулировка поясницы'] },
                { id: 7, name: 'CORSAIR K100 RGB', image: './images/keyboard2.png', desc: 'Mechanical клавиатура с OPX свитчами', badge: 'НОВИНКА', tags: ['4000 Гц опрос', 'PBT колпачки'] },
                { id: 8, name: 'RAZER VIPER V3 PRO', image: './images/mouse2.png', desc: 'Проводная мышь 54g с оптическими переключателями', badge: 'ТОП', tags: ['54г', 'HyperPolling 4k'] }
            ];
            localStorage.setItem('cyberx_peripherals', JSON.stringify(peripherals));
        }
        
        let games = JSON.parse(localStorage.getItem('cyberx_games') || '[]');
        if (games.length === 0) {
            games = [
                { id: 1, name: 'CYBERPUNK 2077', image: './images/v.jpg', fps: 'ДО 144 FPS В 4K', online: '12 500+ игроков', tags: ['RPG', 'КИБЕРПАНК'] },
                { id: 2, name: 'COUNTER-STRIKE 2', image: './images/x.jpg', fps: 'ДО 360 FPS', online: '25 000+ игроков', tags: ['ШУТЕР', 'СОРЕВНОВАТЕЛЬНЫЙ'] },
                { id: 3, name: 'DOTA 2', image: './images/n.jpg', fps: 'ДО 240 FPS', online: '18 500+ игроков', tags: ['MOBA', 'СТРАТЕГИЯ'] },
                { id: 4, name: 'VALORANT', image: './images/b.png', fps: 'ДО 300 FPS', online: '15 000+ игроков', tags: ['ТАКТИЧЕСКИЙ', 'ШУТЕР'] },
                { id: 5, name: 'APEX LEGENDS', image: './images/z.jpeg', fps: 'ДО 240 FPS', online: '20 000+ игроков', tags: ['BATTLE ROYALE', 'ЭКШН'] },
                { id: 6, name: 'OVERWATCH 2', image: './images/c.jpg', fps: 'ДО 360 FPS', online: '10 000+ игроков', tags: ['ГЕРОЙСКИЙ', 'ШУТЕР'] }
            ];
            localStorage.setItem('cyberx_games', JSON.stringify(games));
        }
        
        let promotions = JSON.parse(localStorage.getItem('cyberx_promotions') || '[]');
        if (promotions.length === 0) {
            promotions = [
                { id: 1, title: 'VIP ЗОНА', desc: 'Скидка 20% на первые 5 часов в VIP зоне для новых посетителей', condition: 'До 31.12.2026' },
                { id: 2, title: 'БОНУС ЗА ПОПОЛНЕНИЕ', desc: 'При пополнении баланса от 1000 рублей — 2 часа в подарок', condition: 'Постоянная акция' },
                { id: 3, title: 'СЧАСТЛИВЫЕ ЧАСЫ', desc: 'С 14:00 до 18:00 скидка 15% на все игровые зоны', condition: 'Ежедневно' },
                { id: 4, title: 'КОМАНДНАЯ ИГРА', desc: 'Скидка 30% для компаний от 4 человек в будние дни', condition: 'Пн-Чт с 10:00 до 16:00' },
                { id: 5, title: 'ДЕНЬ РОЖДЕНИЯ', desc: 'Скидка 50% имениннику + бесплатный напиток в подарок', condition: 'По предъявлению паспорта' },
                { id: 6, title: 'ПЕРВОЕ ПОСЕЩЕНИЕ', desc: 'Первый час бесплатно для новых клиентов', condition: 'Акция для новых посетителей' }
            ];
            localStorage.setItem('cyberx_promotions', JSON.stringify(promotions));
        }
        
        if (!localStorage.getItem('cyberx_bookings')) {
            localStorage.setItem('cyberx_bookings', JSON.stringify([]));
        }
        
        if (!localStorage.getItem('cyberx_reviews')) {
            localStorage.setItem('cyberx_reviews', JSON.stringify([]));
        }
        
        if (!localStorage.getItem('cyberx_users')) {
            localStorage.setItem('cyberx_users', JSON.stringify([
                { username: 'admin', password: 'admin123', email: 'admin@cyberx.ru', phone: '+7 (999) 000-00-00', role: 'admin', registered: new Date().toISOString() },
                { username: 'user_001', password: 'password123', email: 'user@example.com', phone: '+7 (999) 123-45-67', role: 'user', registered: new Date().toISOString() }
            ]));
        }
        
        const existingBookings = JSON.parse(localStorage.getItem('cyberx_bookings') || '[]');
        const existingReviews = JSON.parse(localStorage.getItem('cyberx_reviews') || '[]');
        const reviewedIds = new Set(existingReviews.map(r => r.bookingId).filter(id => id !== null));
        const updatedBookings = existingBookings.map(b => ({ ...b, reviewed: reviewedIds.has(b.id) }));
        localStorage.setItem('cyberx_bookings', JSON.stringify(updatedBookings));
    }
    
    // ========== НАВИГАЦИЯ ==========
    function initNavigation() {
        const sidebarItems = document.querySelectorAll('.sidebar-item');
        const sections = document.querySelectorAll('.admin-section');
        
        sidebarItems.forEach(item => {
            item.addEventListener('click', () => {
                const sectionId = item.dataset.section;
                sidebarItems.forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                sections.forEach(section => {
                    section.classList.remove('active');
                    if (section.id === `section-${sectionId}`) {
                        section.classList.add('active');
                    }
                });
            });
        });
    }
    
    // ========== БРОНИРОВАНИЯ ==========
    function initBookings() {
        const bookings = JSON.parse(localStorage.getItem('cyberx_bookings') || '[]');
        const reviews = JSON.parse(localStorage.getItem('cyberx_reviews') || '[]');
        const tbody = document.getElementById('bookingsTable');
        
        if (bookings.length === 0) {
            tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 40px;">Нет бронирований</td></tr>';
            return;
        }
        
        tbody.innerHTML = bookings.slice().reverse().map((booking) => {
            const isActive = new Date(booking.dateTime) > new Date();
            const review = reviews.find(r => r.bookingId === booking.id);
            const hasReview = !!review;
            
            return `
                <tr class="booking-main-row" data-booking-id="${booking.id}">
                    <td>${booking.id}</td>
                    <td>${escapeHtml(booking.user || '-')}</td>
                    <td>${escapeHtml(booking.station || '-')}</td>
                    <td>${new Date(booking.dateTime).toLocaleString()}</td>
                    <td>${booking.duration || 1} ч</td>
                    <td>${(booking.price || 0).toLocaleString()} ₽</td>
                    <td><span style="color: ${isActive ? '#00ff66' : '#888'}">${isActive ? 'Активно' : 'Завершено'}</span></td>
                    <td>
                        ${hasReview ? 
                            `<span class="review-badge review-yes" data-booking-id="${booking.id}" data-review-id="${review.id}">Есть отзыв</span>` : 
                            `<span class="review-badge review-no">Нет отзыва</span>`
                        }
                    </td>
                    <td><div class="table-actions"><button class="action-delete booking-delete" data-id="${booking.id}">Удалить</button></div></td>
                </tr>
                <tr class="review-detail-row" data-booking-id="${booking.id}">
                    <td colspan="9" class="review-content-cell"><div class="review-content"></div></td>
                </tr>
            `;
        }).join('');
        
        document.querySelectorAll('.review-yes').forEach(el => {
            el.removeEventListener('click', handleReviewClick);
            el.addEventListener('click', handleReviewClick);
        });
        
        document.querySelectorAll('.booking-delete').forEach(btn => {
            btn.removeEventListener('click', handleBookingDelete);
            btn.addEventListener('click', handleBookingDelete);
        });
    }
    
    function handleReviewClick(e) {
        e.stopPropagation();
        const bookingId = parseInt(e.currentTarget.dataset.bookingId);
        const reviewId = parseInt(e.currentTarget.dataset.reviewId);
        toggleReviewDetail(bookingId, reviewId);
    }
    
    function handleBookingDelete(e) {
        e.stopPropagation();
        const id = parseInt(e.currentTarget.dataset.id);
        deleteBooking(id);
    }
    
    function toggleReviewDetail(bookingId, reviewId) {
        const row = document.querySelector(`.review-detail-row[data-booking-id="${bookingId}"]`);
        const contentDiv = row.querySelector('.review-content');
        
        if (row.classList.contains('open')) {
            row.classList.remove('open');
        } else {
            const reviews = JSON.parse(localStorage.getItem('cyberx_reviews') || '[]');
            const review = reviews.find(r => r.id === reviewId);
            if (review) {
                const stars = generateStarsDisplay(review.rating);
                const date = new Date(review.date).toLocaleDateString('ru-RU');
                contentDiv.innerHTML = `
                    <div style="padding: 15px;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                            <div><strong>Пользователь:</strong> ${escapeHtml(review.userName)}</div>
                            <div><strong>Станция:</strong> ${review.station ? escapeHtml(review.station) : 'Общий отзыв'}</div>
                            <div><strong>Дата:</strong> ${date}</div>
                        </div>
                        <div class="review-stars-display">${stars}</div>
                        <div class="review-text-display">${escapeHtml(review.text)}</div>
                        <div class="table-actions" style="margin-top: 15px; justify-content: flex-end;">
                            <button class="action-delete review-delete" data-review-id="${review.id}" data-booking-id="${bookingId}">Удалить отзыв</button>
                        </div>
                    </div>
                `;
                contentDiv.querySelector('.review-delete').addEventListener('click', (e) => {
                    const revId = parseInt(e.currentTarget.dataset.reviewId);
                    const bookId = parseInt(e.currentTarget.dataset.bookingId);
                    deleteReview(revId, bookId);
                });
            }
            row.classList.add('open');
        }
    }
    
    function deleteBooking(id) {
        if (confirm('Удалить бронирование?')) {
            let bookings = JSON.parse(localStorage.getItem('cyberx_bookings') || '[]');
            bookings = bookings.filter(b => b.id !== id);
            localStorage.setItem('cyberx_bookings', JSON.stringify(bookings));
            initBookings();
            showAlert('Бронирование удалено!');
        }
    }
    
    function deleteReview(reviewId, bookingId) {
        if (confirm('Удалить отзыв?')) {
            let reviews = JSON.parse(localStorage.getItem('cyberx_reviews') || '[]');
            reviews = reviews.filter(r => r.id !== reviewId);
            localStorage.setItem('cyberx_reviews', JSON.stringify(reviews));
            
            let bookings = JSON.parse(localStorage.getItem('cyberx_bookings') || '[]');
            const bookingIndex = bookings.findIndex(b => b.id === bookingId);
            if (bookingIndex !== -1) {
                bookings[bookingIndex].reviewed = false;
                localStorage.setItem('cyberx_bookings', JSON.stringify(bookings));
            }
            
            initBookings();
            showAlert('Отзыв удалён!');
        }
    }
    
    // ========== ПОЛЬЗОВАТЕЛИ ==========
    function initUsers() {
        const users = JSON.parse(localStorage.getItem('cyberx_users') || '[]');
        const tbody = document.getElementById('usersTable');
        
        if (users.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 40px;">Нет пользователей</td></tr>';
            return;
        }
        
        tbody.innerHTML = users.map((user, i) => `
            <tr class="user-main-row" data-username="${user.username}">
                <td>${i + 1}</td>
                <td class="user-name-click" data-username="${escapeHtml(user.username)}" style="cursor: pointer; color: #00ccff;">${escapeHtml(user.username || '-')}</td>
                <td>${escapeHtml(user.email || '-')}</td>
                <td>${escapeHtml(user.phone || '-')}</td>
                <td><span style="color: ${user.role === 'admin' ? '#ff0033' : '#00ccff'}">${user.role === 'admin' ? 'Админ' : 'Пользователь'}</span></td>
                <td><div class="table-actions"><button class="action-delete user-delete" data-username="${user.username}">Удалить</button></div></td>
            </tr>
            <tr class="user-bookings-row" data-username="${user.username}">
                <td colspan="6" class="user-bookings-cell"><div class="user-bookings-content"></div></td>
            </tr>
        `).join('');
        
        document.querySelectorAll('.user-name-click').forEach(el => {
            el.removeEventListener('click', handleUserNameClick);
            el.addEventListener('click', handleUserNameClick);
        });
        
        document.querySelectorAll('.user-delete').forEach(btn => {
            btn.removeEventListener('click', handleUserDelete);
            btn.addEventListener('click', handleUserDelete);
        });
    }
    
    function handleUserNameClick(e) {
        e.stopPropagation();
        const username = e.currentTarget.dataset.username;
        toggleUserBookings(username);
    }
    
    function handleUserDelete(e) {
        e.stopPropagation();
        const username = e.currentTarget.dataset.username;
        deleteUser(username);
    }
    
    function toggleUserBookings(username) {
        const row = document.querySelector(`.user-bookings-row[data-username="${username}"]`);
        const contentDiv = row.querySelector('.user-bookings-content');
        
        if (row.classList.contains('open')) {
            row.classList.remove('open');
        } else {
            const bookings = JSON.parse(localStorage.getItem('cyberx_bookings') || '[]');
            const userBookings = bookings.filter(b => b.user === username);
            
            if (userBookings.length === 0) {
                contentDiv.innerHTML = '<div style="text-align: center; padding: 20px;">Нет бронирований</div>';
            } else {
                contentDiv.innerHTML = userBookings.map(booking => {
                    const isActive = new Date(booking.dateTime) > new Date();
                    return `
                        <div class="user-booking-item">
                            <div class="user-booking-header">
                                <strong>Станция: ${escapeHtml(booking.station)}</strong>
                                <span style="color: ${isActive ? '#00ff66' : '#888'}">${isActive ? 'Активно' : 'Завершено'}</span>
                            </div>
                            <div><strong>Дата и время:</strong> ${new Date(booking.dateTime).toLocaleString()}</div>
                            <div><strong>Длительность:</strong> ${booking.duration} ч</div>
                            <div><strong>Сумма:</strong> ${booking.price} ₽</div>
                            <div><strong>Дата создания:</strong> ${new Date(booking.created).toLocaleString()}</div>
                        </div>
                    `;
                }).join('');
            }
            row.classList.add('open');
        }
    }
    
    function deleteUser(username) {
        if (username === 'admin') {
            showAlert('Нельзя удалить главного администратора!');
            return;
        }
        if (confirm(`Удалить пользователя ${username}?`)) {
            let users = JSON.parse(localStorage.getItem('cyberx_users') || '[]');
            users = users.filter(u => u.username !== username);
            localStorage.setItem('cyberx_users', JSON.stringify(users));
            initUsers();
            showAlert('Пользователь удалён!');
        }
    }
    
    // ========== КОНФИГУРАЦИИ ==========
    let currentEditConfig = null;
    
    function initConfigs() {
        const configs = JSON.parse(localStorage.getItem('cyberx_configs') || '[]');
        const grid = document.getElementById('configsGrid');
        
        if (configs.length === 0) {
            grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px;">Нет конфигураций</div>';
            return;
        }
        
        grid.innerHTML = configs.map(config => `
            <div class="config-card">
                <div class="config-image">
                    <img src="${config.image}" alt="${config.name}" onerror="this.src='./images/placeholder.png'">
                </div>
                <div class="config-content">
                    <div class="config-title">${escapeHtml(config.name)}</div>
                    <div class="price-badge">${config.price || 0} ₽/час</div>
                    <ul class="specs-list">
                        <li><i class="fas fa-microchip"></i> ${escapeHtml(config.cpu)}</li>
                        <li><i class="fas fa-gem"></i> ${escapeHtml(config.gpu)}</li>
                        <li><i class="fas fa-memory"></i> ${escapeHtml(config.ram)}</li>
                        <li><i class="fas fa-hdd"></i> ${escapeHtml(config.ssd)}</li>
                    </ul>
                    <div class="card-actions">
                        <button class="action-edit edit-config" data-id="${config.id}">Изменить</button>
                        <button class="action-delete delete-config" data-id="${config.id}">Удалить</button>
                    </div>
                </div>
            </div>
        `).join('');
        
        document.querySelectorAll('.edit-config').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                openConfigModal(id);
            });
        });
        
        document.querySelectorAll('.delete-config').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                if (confirm('Удалить конфигурацию?')) {
                    let configs = JSON.parse(localStorage.getItem('cyberx_configs') || '[]');
                    configs = configs.filter(c => c.id !== id);
                    localStorage.setItem('cyberx_configs', JSON.stringify(configs));
                    initConfigs();
                    showAlert('Конфигурация удалена!');
                }
            });
        });
    }
    
    function openConfigModal(id = null) {
        const modal = document.getElementById('configModal');
        const title = document.getElementById('configModalTitle');
        
        if (id) {
            const configs = JSON.parse(localStorage.getItem('cyberx_configs') || '[]');
            currentEditConfig = configs.find(c => c.id === id);
            if (currentEditConfig) {
                title.textContent = 'РЕДАКТИРОВАТЬ КОНФИГУРАЦИЮ';
                document.getElementById('configName').value = currentEditConfig.name;
                document.getElementById('configPrice').value = currentEditConfig.price;
                document.getElementById('configImage').value = currentEditConfig.image || '';
                document.getElementById('configCpu').value = currentEditConfig.cpu || '';
                document.getElementById('configGpu').value = currentEditConfig.gpu || '';
                document.getElementById('configRam').value = currentEditConfig.ram || '';
                document.getElementById('configSsd').value = currentEditConfig.ssd || '';
            }
        } else {
            title.textContent = 'ДОБАВИТЬ КОНФИГУРАЦИЮ';
            document.getElementById('configName').value = '';
            document.getElementById('configPrice').value = '';
            document.getElementById('configImage').value = '';
            document.getElementById('configCpu').value = '';
            document.getElementById('configGpu').value = '';
            document.getElementById('configRam').value = '';
            document.getElementById('configSsd').value = '';
            currentEditConfig = null;
        }
        modal.classList.add('active');
    }
    
    function saveConfig() {
        const name = document.getElementById('configName').value.trim();
        const price = parseInt(document.getElementById('configPrice').value) || 0;
        const image = document.getElementById('configImage').value.trim();
        const cpu = document.getElementById('configCpu').value.trim();
        const gpu = document.getElementById('configGpu').value.trim();
        const ram = document.getElementById('configRam').value.trim();
        const ssd = document.getElementById('configSsd').value.trim();
        
        if (!name || !cpu || !gpu || !ram || !ssd) {
            showAlert('Заполните все поля!');
            return;
        }
        
        let configs = JSON.parse(localStorage.getItem('cyberx_configs') || '[]');
        if (currentEditConfig) {
            const index = configs.findIndex(c => c.id === currentEditConfig.id);
            if (index !== -1) {
                configs[index] = { ...configs[index], name, price, image, cpu, gpu, ram, ssd };
            }
        } else {
            configs.push({ id: Date.now(), name, price, image, cpu, gpu, ram, ssd });
        }
        localStorage.setItem('cyberx_configs', JSON.stringify(configs));
        document.getElementById('configModal').classList.remove('active');
        initConfigs();
        showAlert('Конфигурация сохранена!');
    }
    
    // ========== ПЕРИФЕРИЯ ==========
    let currentPeripheralTags = [];
    let currentEditPeripheral = null;
    
    function initPeripherals() {
        const peripherals = JSON.parse(localStorage.getItem('cyberx_peripherals') || '[]');
        const grid = document.getElementById('peripheralsGrid');
        
        if (peripherals.length === 0) {
            grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px;">Нет периферии</div>';
            return;
        }
        
        grid.innerHTML = peripherals.map(peripheral => `
            <div class="peripheral-card">
                <div class="peripheral-image">
                    <img src="${peripheral.image}" alt="${peripheral.name}" onerror="this.src='./images/placeholder.png'">
                    <div class="peripheral-badge">${escapeHtml(peripheral.badge || 'ПРЕМИУМ')}</div>
                </div>
                <div class="peripheral-info">
                    <h3>${escapeHtml(peripheral.name)}</h3>
                    <p class="peripheral-desc">${escapeHtml(peripheral.desc)}</p>
                    <div class="peripheral-specs">
                        ${(peripheral.tags || []).map(tag => `<span>${escapeHtml(tag)}</span>`).join('')}
                    </div>
                    <div class="card-actions">
                        <button class="action-edit edit-peripheral" data-id="${peripheral.id}">Изменить</button>
                        <button class="action-delete delete-peripheral" data-id="${peripheral.id}">Удалить</button>
                    </div>
                </div>
            </div>
        `).join('');
        
        document.querySelectorAll('.edit-peripheral').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                openPeripheralModal(id);
            });
        });
        
        document.querySelectorAll('.delete-peripheral').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                if (confirm('Удалить периферию?')) {
                    let peripherals = JSON.parse(localStorage.getItem('cyberx_peripherals') || '[]');
                    peripherals = peripherals.filter(p => p.id !== id);
                    localStorage.setItem('cyberx_peripherals', JSON.stringify(peripherals));
                    initPeripherals();
                    showAlert('Периферия удалена!');
                }
            });
        });
    }
    
    function openPeripheralModal(id = null) {
        const modal = document.getElementById('peripheralModal');
        const title = document.getElementById('peripheralModalTitle');
        
        if (id) {
            const peripherals = JSON.parse(localStorage.getItem('cyberx_peripherals') || '[]');
            currentEditPeripheral = peripherals.find(p => p.id === id);
            if (currentEditPeripheral) {
                title.textContent = 'РЕДАКТИРОВАТЬ ПЕРИФЕРИЮ';
                document.getElementById('peripheralName').value = currentEditPeripheral.name;
                document.getElementById('peripheralImage').value = currentEditPeripheral.image || '';
                document.getElementById('peripheralDesc').value = currentEditPeripheral.desc || '';
                document.getElementById('peripheralBadge').value = currentEditPeripheral.badge || '';
                currentPeripheralTags = [...(currentEditPeripheral.tags || [])];
            }
        } else {
            title.textContent = 'ДОБАВИТЬ ПЕРИФЕРИЮ';
            document.getElementById('peripheralName').value = '';
            document.getElementById('peripheralImage').value = '';
            document.getElementById('peripheralDesc').value = '';
            document.getElementById('peripheralBadge').value = '';
            currentPeripheralTags = [];
            currentEditPeripheral = null;
        }
        updatePeripheralTagsDisplay();
        modal.classList.add('active');
    }
    
    function updatePeripheralTagsDisplay() {
        const container = document.getElementById('peripheralTagsContainer');
        container.innerHTML = currentPeripheralTags.map((tag, i) => `
            <div class="tag-item">
                ${escapeHtml(tag)}
                <button type="button" class="remove-peripheral-tag" data-index="${i}"><i class="fas fa-times"></i></button>
            </div>
        `).join('');
        
        document.querySelectorAll('.remove-peripheral-tag').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                currentPeripheralTags.splice(index, 1);
                updatePeripheralTagsDisplay();
            });
        });
    }
    
    function addPeripheralTag() {
        const input = document.getElementById('peripheralTagInput');
        const tag = input.value.trim();
        if (tag && !currentPeripheralTags.includes(tag)) {
            currentPeripheralTags.push(tag);
            updatePeripheralTagsDisplay();
            input.value = '';
        }
    }
    
    function savePeripheral() {
        const name = document.getElementById('peripheralName').value.trim();
        const image = document.getElementById('peripheralImage').value.trim();
        const desc = document.getElementById('peripheralDesc').value.trim();
        const badge = document.getElementById('peripheralBadge').value.trim();
        
        if (!name || !desc) {
            showAlert('Введите название и описание!');
            return;
        }
        
        let peripherals = JSON.parse(localStorage.getItem('cyberx_peripherals') || '[]');
        if (currentEditPeripheral) {
            const index = peripherals.findIndex(p => p.id === currentEditPeripheral.id);
            if (index !== -1) {
                peripherals[index] = { ...peripherals[index], name, image, desc, badge, tags: currentPeripheralTags };
            }
        } else {
            peripherals.push({ id: Date.now(), name, image, desc, badge, tags: currentPeripheralTags });
        }
        localStorage.setItem('cyberx_peripherals', JSON.stringify(peripherals));
        document.getElementById('peripheralModal').classList.remove('active');
        initPeripherals();
        showAlert('Периферия сохранена!');
    }
    
    // ========== ИГРЫ ==========
    let currentGameTags = [];
    let currentEditGame = null;
    
    function initGames() {
        const games = JSON.parse(localStorage.getItem('cyberx_games') || '[]');
        const grid = document.getElementById('gamesGrid');
        
        if (games.length === 0) {
            grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px;">Нет игр</div>';
            return;
        }
        
        grid.innerHTML = games.map(game => `
            <div class="game-card">
                <div class="game-image">
                    <img src="${game.image}" alt="${game.name}" onerror="this.src='./images/placeholder.png'">
                </div>
                <div class="game-content">
                    <div class="game-title">${escapeHtml(game.name)}</div>
                    <div class="game-stats">
                        <i class="fas fa-tachometer-alt"></i> ${escapeHtml(game.fps)}<br>
                        <i class="fas fa-users"></i> ${escapeHtml(game.online)}
                    </div>
                    <div class="game-tags">
                        ${(game.tags || []).map(tag => `<span class="game-tag">#${escapeHtml(tag)}</span>`).join('')}
                    </div>
                    <div class="card-actions">
                        <button class="action-edit edit-game" data-id="${game.id}">Изменить</button>
                        <button class="action-delete delete-game" data-id="${game.id}">Удалить</button>
                    </div>
                </div>
            </div>
        `).join('');
        
        document.querySelectorAll('.edit-game').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                openGameModal(id);
            });
        });
        
        document.querySelectorAll('.delete-game').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                if (confirm('Удалить игру?')) {
                    let games = JSON.parse(localStorage.getItem('cyberx_games') || '[]');
                    games = games.filter(g => g.id !== id);
                    localStorage.setItem('cyberx_games', JSON.stringify(games));
                    initGames();
                    showAlert('Игра удалена!');
                }
            });
        });
    }
    
    function openGameModal(id = null) {
        const modal = document.getElementById('gameModal');
        const title = document.getElementById('gameModalTitle');
        
        if (id) {
            const games = JSON.parse(localStorage.getItem('cyberx_games') || '[]');
            currentEditGame = games.find(g => g.id === id);
            if (currentEditGame) {
                title.textContent = 'РЕДАКТИРОВАТЬ ИГРУ';
                document.getElementById('gameName').value = currentEditGame.name;
                document.getElementById('gameImage').value = currentEditGame.image || '';
                document.getElementById('gameFps').value = currentEditGame.fps || '';
                document.getElementById('gameOnline').value = currentEditGame.online || '';
                currentGameTags = [...(currentEditGame.tags || [])];
            }
        } else {
            title.textContent = 'ДОБАВИТЬ ИГРУ';
            document.getElementById('gameName').value = '';
            document.getElementById('gameImage').value = '';
            document.getElementById('gameFps').value = '';
            document.getElementById('gameOnline').value = '';
            currentGameTags = [];
            currentEditGame = null;
        }
        updateGameTagsDisplay();
        modal.classList.add('active');
    }
    
    function updateGameTagsDisplay() {
        const container = document.getElementById('gameTagsContainer');
        container.innerHTML = currentGameTags.map((tag, i) => `
            <div class="tag-item">
                ${escapeHtml(tag)}
                <button type="button" class="remove-game-tag" data-index="${i}"><i class="fas fa-times"></i></button>
            </div>
        `).join('');
        
        document.querySelectorAll('.remove-game-tag').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                currentGameTags.splice(index, 1);
                updateGameTagsDisplay();
            });
        });
    }
    
    function addGameTag() {
        const input = document.getElementById('gameTagInput');
        const tag = input.value.trim();
        if (tag && !currentGameTags.includes(tag)) {
            currentGameTags.push(tag);
            updateGameTagsDisplay();
            input.value = '';
        }
    }
    
    function saveGame() {
        const name = document.getElementById('gameName').value.trim();
        const image = document.getElementById('gameImage').value.trim();
        const fps = document.getElementById('gameFps').value.trim();
        const online = document.getElementById('gameOnline').value.trim();
        
        if (!name) {
            showAlert('Введите название игры!');
            return;
        }
        
        let games = JSON.parse(localStorage.getItem('cyberx_games') || '[]');
        if (currentEditGame) {
            const index = games.findIndex(g => g.id === currentEditGame.id);
            if (index !== -1) {
                games[index] = { ...games[index], name, image, fps, online, tags: currentGameTags };
            }
        } else {
            games.push({ id: Date.now(), name, image, fps, online, tags: currentGameTags });
        }
        localStorage.setItem('cyberx_games', JSON.stringify(games));
        document.getElementById('gameModal').classList.remove('active');
        initGames();
        showAlert('Игра сохранена!');
    }
    
    // ========== АКЦИИ ==========
    let currentEditPromotion = null;
    
    function initPromotions() {
        const promotions = JSON.parse(localStorage.getItem('cyberx_promotions') || '[]');
        const grid = document.getElementById('promotionsGrid');
        
        if (promotions.length === 0) {
            grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px;">Нет акций</div>';
            return;
        }
        
        grid.innerHTML = promotions.map(promo => `
            <div class="promotion-card">
                <h3>${escapeHtml(promo.title)}</h3>
                <p>${escapeHtml(promo.desc)}</p>
                <div class="promotion-condition">${escapeHtml(promo.condition)}</div>
                <div class="promotion-glow"></div>
                <div class="card-actions" style="margin-top: 15px; justify-content: center;">
                    <button class="action-edit edit-promotion" data-id="${promo.id}">Изменить</button>
                    <button class="action-delete delete-promotion" data-id="${promo.id}">Удалить</button>
                </div>
            </div>
        `).join('');
        
        document.querySelectorAll('.edit-promotion').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                openPromotionModal(id);
            });
        });
        
        document.querySelectorAll('.delete-promotion').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                if (confirm('Удалить акцию?')) {
                    let promotions = JSON.parse(localStorage.getItem('cyberx_promotions') || '[]');
                    promotions = promotions.filter(p => p.id !== id);
                    localStorage.setItem('cyberx_promotions', JSON.stringify(promotions));
                    initPromotions();
                    showAlert('Акция удалена!');
                }
            });
        });
    }
    
    function openPromotionModal(id = null) {
        const modal = document.getElementById('promotionModal');
        const title = document.getElementById('promotionModalTitle');
        
        if (id) {
            const promotions = JSON.parse(localStorage.getItem('cyberx_promotions') || '[]');
            currentEditPromotion = promotions.find(p => p.id === id);
            if (currentEditPromotion) {
                title.textContent = 'РЕДАКТИРОВАТЬ АКЦИЮ';
                document.getElementById('promotionTitle').value = currentEditPromotion.title;
                document.getElementById('promotionDesc').value = currentEditPromotion.desc;
                document.getElementById('promotionCondition').value = currentEditPromotion.condition || '';
            }
        } else {
            title.textContent = 'ДОБАВИТЬ АКЦИЮ';
            document.getElementById('promotionTitle').value = '';
            document.getElementById('promotionDesc').value = '';
            document.getElementById('promotionCondition').value = '';
            currentEditPromotion = null;
        }
        modal.classList.add('active');
    }
    
    function savePromotion() {
        const title = document.getElementById('promotionTitle').value.trim();
        const desc = document.getElementById('promotionDesc').value.trim();
        const condition = document.getElementById('promotionCondition').value.trim();
        
        if (!title || !desc) {
            showAlert('Заполните заголовок и описание!');
            return;
        }
        
        let promotions = JSON.parse(localStorage.getItem('cyberx_promotions') || '[]');
        if (currentEditPromotion) {
            const index = promotions.findIndex(p => p.id === currentEditPromotion.id);
            if (index !== -1) {
                promotions[index] = { ...promotions[index], title, desc, condition };
            }
        } else {
            promotions.push({ id: Date.now(), title, desc, condition });
        }
        localStorage.setItem('cyberx_promotions', JSON.stringify(promotions));
        document.getElementById('promotionModal').classList.remove('active');
        initPromotions();
        showAlert('Акция сохранена!');
    }
    
    // ========== МОДАЛЬНЫЕ ОКНА И СОБЫТИЯ ==========
    function initModalEventListeners() {
        const addConfigBtn = document.getElementById('addConfigBtn');
        if (addConfigBtn) addConfigBtn.addEventListener('click', () => openConfigModal());
        
        const saveConfigBtn = document.getElementById('saveConfigBtn');
        if (saveConfigBtn) saveConfigBtn.addEventListener('click', saveConfig);
        
        const closeConfigModalBtn = document.getElementById('closeConfigModalBtn');
        if (closeConfigModalBtn) closeConfigModalBtn.addEventListener('click', () => {
            document.getElementById('configModal').classList.remove('active');
        });
        
        const addPeripheralBtn = document.getElementById('addPeripheralBtn');
        if (addPeripheralBtn) addPeripheralBtn.addEventListener('click', () => openPeripheralModal());
        
        const addPeripheralTagBtn = document.getElementById('addPeripheralTagBtn');
        if (addPeripheralTagBtn) addPeripheralTagBtn.addEventListener('click', addPeripheralTag);
        
        const savePeripheralBtn = document.getElementById('savePeripheralBtn');
        if (savePeripheralBtn) savePeripheralBtn.addEventListener('click', savePeripheral);
        
        const closePeripheralModalBtn = document.getElementById('closePeripheralModalBtn');
        if (closePeripheralModalBtn) closePeripheralModalBtn.addEventListener('click', () => {
            document.getElementById('peripheralModal').classList.remove('active');
        });
        
        const addGameBtn = document.getElementById('addGameBtn');
        if (addGameBtn) addGameBtn.addEventListener('click', () => openGameModal());
        
        const addGameTagBtn = document.getElementById('addGameTagBtn');
        if (addGameTagBtn) addGameTagBtn.addEventListener('click', addGameTag);
        
        const saveGameBtn = document.getElementById('saveGameBtn');
        if (saveGameBtn) saveGameBtn.addEventListener('click', saveGame);
        
        const closeGameModalBtn = document.getElementById('closeGameModalBtn');
        if (closeGameModalBtn) closeGameModalBtn.addEventListener('click', () => {
            document.getElementById('gameModal').classList.remove('active');
        });
        
        const addPromotionBtn = document.getElementById('addPromotionBtn');
        if (addPromotionBtn) addPromotionBtn.addEventListener('click', () => openPromotionModal());
        
        const savePromotionBtn = document.getElementById('savePromotionBtn');
        if (savePromotionBtn) savePromotionBtn.addEventListener('click', savePromotion);
        
        const closePromotionModalBtn = document.getElementById('closePromotionModalBtn');
        if (closePromotionModalBtn) closePromotionModalBtn.addEventListener('click', () => {
            document.getElementById('promotionModal').classList.remove('active');
        });
    }
    
    function initEventListeners() {
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                window.location.href = 'index.html';
            });
        }
        
        const confirmYesBtn = document.getElementById('confirmYesBtn');
        if (confirmYesBtn) {
            confirmYesBtn.addEventListener('click', () => {
                document.getElementById('confirmModal').classList.remove('active');
            });
        }
        
        const confirmNoBtn = document.getElementById('confirmNoBtn');
        if (confirmNoBtn) {
            confirmNoBtn.addEventListener('click', () => {
                document.getElementById('confirmModal').classList.remove('active');
            });
        }
        
        const alertOkBtn = document.getElementById('alertOkBtn');
        if (alertOkBtn) {
            alertOkBtn.addEventListener('click', () => {
                document.getElementById('alertModal').classList.remove('active');
            });
        }
    }
    
    // ========== ЗАПУСК ==========
    document.addEventListener('DOMContentLoaded', () => {
        initDefaultData();
        initNavigation();
        initBookings();
        initUsers();
        initConfigs();
        initPeripherals();
        initGames();
        initPromotions();
        initModalEventListeners();
        initEventListeners();
        
        document.getElementById('adminName').textContent = 'ДЕМО-АДМИН';
    });
})();
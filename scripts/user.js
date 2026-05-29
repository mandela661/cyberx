document.addEventListener('DOMContentLoaded', () => {
    console.log('CYBERX User Dashboard v.18.0 запущен');
    
    const userData = JSON.parse(localStorage.getItem('cyberx_user') || '{}');
    if (!userData.loggedIn) {
        showAlert('Ошибка авторизации', 'Требуется авторизация!');
        setTimeout(() => window.location.href = 'login.html', 2000);
        return;
    }
    
    initDashboard();
    initPromotionsSlider();
    initInteractiveBooking();
    initLevelSystem();
    initActivityChart();
    initBookings();
    initUserReviews();
    initProfile();
    initEventListeners();
    
    console.log('Дашборд загружен');
});

let currentUser = {};
let bookingsData = [];
let promotionsData = [];
let reviewsData = [];
let selectedStation = null;
let selectedStationPrice = 0;
let userDiscount = 1;
let pendingCallback = null;
let currentExtendBooking = null;
let currentReviewBooking = null;
let selectedRating = 0;
let promotionsSliderInterval = null;

function showAlert(title, message) {
    document.getElementById('alertTitle').textContent = title;
    document.getElementById('alertMessage').textContent = message;
    document.getElementById('alertModal').classList.add('active');
}

function closeAlert() {
    document.getElementById('alertModal').classList.remove('active');
}

function showConfirm(title, message, callback) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalMessage').textContent = message;
    document.getElementById('confirmModal').classList.add('active');
    pendingCallback = callback;
}

function closeConfirm() {
    document.getElementById('confirmModal').classList.remove('active');
    pendingCallback = null;
}

function initDashboard() {
    currentUser = JSON.parse(localStorage.getItem('cyberx_user') || '{}');
    bookingsData = JSON.parse(localStorage.getItem('cyberx_bookings') || '[]');
    reviewsData = JSON.parse(localStorage.getItem('cyberx_reviews') || '[]');
    const userBookings = bookingsData.filter(b => b.user === currentUser.username);
    
    document.getElementById('userName').textContent = currentUser.username || 'Пользователь';
    document.getElementById('welcomeTitle').textContent = `ПРИВЕТ, ${(currentUser.username || 'ГОСТЬ').toUpperCase()}!`;
    
    const totalBookings = userBookings.length;
    const totalHours = userBookings.reduce((sum, b) => sum + (b.duration || 0), 0);
    
    document.getElementById('totalBookings').textContent = totalBookings;
    document.getElementById('totalHours').textContent = totalHours;
    
    localStorage.setItem('cyberx_user_stats', JSON.stringify({
        totalHours, totalBookings
    }));
}

function initPromotionsSlider() {
    const storedPromotions = localStorage.getItem('cyberx_promotions');
    if (storedPromotions && JSON.parse(storedPromotions).length > 0) {
        promotionsData = JSON.parse(storedPromotions);
    } else {
        promotionsData = [
            { id: 1, title: 'VIP ЗОНА', desc: 'Скидка 20% на первые 5 часов в VIP зоне для новых посетителей', date: 'До 31.12.2026' },
            { id: 2, title: 'БОНУС ЗА ПОПОЛНЕНИЕ', desc: 'При пополнении баланса от 1000 рублей — 2 часа в подарок', date: 'Постоянная акция' },
            { id: 3, title: 'СЧАСТЛИВЫЕ ЧАСЫ', desc: 'С 14:00 до 18:00 скидка 15% на все игровые зоны', date: 'Ежедневно' },
            { id: 4, title: 'КОМАНДНАЯ ИГРА', desc: 'Скидка 30% для компаний от 4 человек в будние дни', date: 'Пн-Чт с 10:00 до 16:00' },
            { id: 5, title: 'ДЕНЬ РОЖДЕНИЯ', desc: 'Скидка 50% имениннику + бесплатный напиток в подарок', date: 'По предъявлению паспорта' },
            { id: 6, title: 'ПЕРВОЕ ПОСЕЩЕНИЕ', desc: 'Первый час бесплатно для новых клиентов', date: 'Акция для новых посетителей' }
        ];
        localStorage.setItem('cyberx_promotions', JSON.stringify(promotionsData));
    }
    
    renderPromotionsSlider();
}

function renderPromotionsSlider() {
    const track = document.getElementById('promotions-track');
    const dotsContainer = document.getElementById('promotions-dots');
    const prevBtn = document.getElementById('promotions-prev');
    const nextBtn = document.getElementById('promotions-next');
    
    if (!track) return;
    
    track.innerHTML = '';
    
    for (let copy = 0; copy < 6; copy++) {
        promotionsData.forEach(promo => {
            const slide = document.createElement('div');
            slide.className = 'promotions-slide';
            slide.innerHTML = `
                <div class="promotion-card">
                    <div class="promotion-title">${escapeHtml(promo.title)}</div>
                    <div class="promotion-desc">${escapeHtml(promo.desc)}</div>
                    <div class="promotion-date">${escapeHtml(promo.date)}</div>
                    <div class="promotion-glow"></div>
                </div>
            `;
            track.appendChild(slide);
        });
    }
    
    const slides = track.querySelectorAll('.promotions-slide');
    const slideCount = promotionsData.length;
    const centerIndex = Math.floor(slides.length / 2) - Math.floor(slideCount / 2);
    let currentIndex = centerIndex;
    let isScrolling = false;
    let autoTimer = null;
    
    function getSlideWidth() {
        const slide = slides[0];
        return slide ? slide.offsetWidth + 25 : 375;
    }
    
    function updateDots() {
        if (!dotsContainer) return;
        const relativeIndex = ((currentIndex - centerIndex) % slideCount + slideCount) % slideCount;
        const dots = dotsContainer.querySelectorAll('.promotions-dot');
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === relativeIndex);
        });
    }
    
    function scrollToIndex(index, smooth = true) {
        if (isScrolling) return;
        isScrolling = true;
        
        const slideWidth = getSlideWidth();
        const maxIndex = slides.length - 1;
        const targetIndex = Math.max(0, Math.min(index, maxIndex));
        
        track.scrollTo({
            left: targetIndex * slideWidth,
            behavior: smooth ? 'smooth' : 'auto'
        });
        
        currentIndex = targetIndex;
        
        setTimeout(() => {
            isScrolling = false;
        }, 500);
        
        updateDots();
    }
    
    function nextSlide() {
        const maxIndex = slides.length - 1;
        if (currentIndex + 1 > maxIndex) {
            scrollToIndex(centerIndex);
        } else {
            scrollToIndex(currentIndex + 1);
        }
    }
    
    function prevSlide() {
        if (currentIndex - 1 < 0) {
            scrollToIndex(centerIndex);
        } else {
            scrollToIndex(currentIndex - 1);
        }
    }
    
    function startAuto() {
        if (autoTimer) clearInterval(autoTimer);
        autoTimer = setInterval(nextSlide, 5000);
    }
    
    function stopAuto() {
        if (autoTimer) {
            clearInterval(autoTimer);
            autoTimer = null;
        }
    }
    
    if (dotsContainer) {
        dotsContainer.innerHTML = '';
        for (let i = 0; i < slideCount; i++) {
            const dot = document.createElement('div');
            dot.className = `promotions-dot ${i === 0 ? 'active' : ''}`;
            dot.addEventListener('click', () => {
                stopAuto();
                scrollToIndex(centerIndex + i);
                startAuto();
            });
            dotsContainer.appendChild(dot);
        }
    }
    
    if (prevBtn) {
        prevBtn.onclick = () => {
            stopAuto();
            prevSlide();
            startAuto();
        };
    }
    
    if (nextBtn) {
        nextBtn.onclick = () => {
            stopAuto();
            nextSlide();
            startAuto();
        };
    }
    
    const container = document.querySelector('.promotions-slider-container');
    if (container) {
        container.onmouseenter = stopAuto;
        container.onmouseleave = startAuto;
    }
    
    setTimeout(() => {
        const slideWidth = getSlideWidth();
        track.scrollLeft = centerIndex * slideWidth;
        currentIndex = centerIndex;
        updateDots();
        startAuto();
    }, 100);
}

function initLevelSystem() {
    const stats = JSON.parse(localStorage.getItem('cyberx_user_stats') || '{}');
    const totalHours = stats.totalHours || 0;
    const level = Math.floor(totalHours / 50) + 1;
    const currentExp = totalHours % 50;
    const progressPercent = (currentExp / 50) * 100;
    const levelNames = ['НОВИЧОК', 'ИГРОК', 'ВЕТЕРАН', 'ЭЛИТА', 'ЛЕГЕНДА', 'БОГ'];
    const levelName = levelNames[Math.min(level - 1, levelNames.length - 1)] || 'ЛЕГЕНДА';
    userDiscount = Math.min(level, 5);
    
    document.getElementById('levelNumber').textContent = level;
    document.getElementById('levelBadge').innerHTML = levelName;
    document.getElementById('progressFill').style.width = `${progressPercent}%`;
    document.getElementById('currentExp').textContent = `${Math.floor(currentExp)} / 50 XP`;
    document.getElementById('nextExp').textContent = `ДО ${level + 1} УРОВНЯ: ${50 - Math.floor(currentExp)} XP`;
    document.getElementById('discountValue').textContent = `${userDiscount}%`;
    
    localStorage.setItem('cyberx_user_discount', userDiscount);
}

function initInteractiveBooking() {
    selectedStation = null;
    let currentStep = 1;
    const stationCards = document.querySelectorAll('.station-card');
    const panels = { 
        1: document.getElementById('panelStation'), 
        2: document.getElementById('panelDetails'), 
        3: document.getElementById('panelConfirm') 
    };
    const steps = document.querySelectorAll('.step');
    
    const nextToDetails = document.getElementById('nextToDetails');
    const backToStation = document.getElementById('backToStation');
    const nextToConfirm = document.getElementById('nextToConfirm');
    const backToDetails = document.getElementById('backToDetails');
    const confirmBooking = document.getElementById('confirmBookingBtn');
    const bookingDateTime = document.getElementById('bookingDateTime');
    const bookingDurationSlider = document.getElementById('bookingDuration');
    const durationValue = document.getElementById('durationValue');
    const bookingTotalPrice = document.getElementById('bookingTotalPrice');
    
    if (bookingDurationSlider) {
        bookingDurationSlider.addEventListener('input', () => { 
            durationValue.textContent = `${bookingDurationSlider.value} ч`; 
            updateTotalPrice(); 
        });
    }
    
    function updateStepUI(step) {
        steps.forEach((s, idx) => { 
            const stepNum = idx + 1; 
            if (stepNum < step) { 
                s.classList.add('completed'); 
                s.classList.remove('active'); 
            } else if (stepNum === step) { 
                s.classList.add('active'); 
                s.classList.remove('completed'); 
            } else { 
                s.classList.remove('active', 'completed'); 
            } 
        });
        Object.keys(panels).forEach(key => panels[key].classList.remove('active'));
        panels[step].classList.add('active');
        currentStep = step;
    }
    
    stationCards.forEach(card => {
        card.addEventListener('click', () => {
            stationCards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            selectedStation = card.dataset.station;
            selectedStationPrice = parseInt(card.dataset.price);
            updateTotalPrice();
        });
    });
    
    function updateTotalPrice() {
        const duration = parseInt(bookingDurationSlider?.value || 2);
        if (selectedStationPrice && duration) {
            let total = selectedStationPrice * duration;
            const discountedTotal = total - (total * userDiscount / 100);
            bookingTotalPrice.textContent = `${Math.floor(discountedTotal)} ₽`;
        } else {
            bookingTotalPrice.textContent = '0 ₽';
        }
    }
    
    const today = new Date().toISOString().slice(0, 16);
    if (bookingDateTime) bookingDateTime.min = today;
    
    if (nextToDetails) {
        nextToDetails.addEventListener('click', () => { 
            if (!selectedStation) { 
                showAlert('Ошибка', 'Выберите ПК!'); 
                return; 
            } 
            updateStepUI(2); 
        });
    }
    
    if (backToStation) {
        backToStation.addEventListener('click', () => updateStepUI(1));
    }
    
    if (nextToConfirm) {
        nextToConfirm.addEventListener('click', () => {
            if (!bookingDateTime.value) { 
                showAlert('Ошибка', 'Выберите дату!'); 
                return; 
            }
            const duration = parseInt(bookingDurationSlider?.value || 2);
            if (duration < 1) { 
                showAlert('Ошибка', 'Минимум 1 час!'); 
                return; 
            }
            let total = selectedStationPrice * duration;
            const discountedTotal = total - (total * userDiscount / 100);
            document.getElementById('confirmStation').textContent = selectedStation;
            document.getElementById('confirmDateTime').textContent = new Date(bookingDateTime.value).toLocaleString();
            document.getElementById('confirmDuration').textContent = `${duration} часа(ов)`;
            document.getElementById('confirmPrice').textContent = `${Math.floor(discountedTotal)} ₽`;
            updateStepUI(3);
        });
    }
    
    if (backToDetails) {
        backToDetails.addEventListener('click', () => updateStepUI(2));
    }
    
    if (confirmBooking) {
        confirmBooking.addEventListener('click', () => {
            if (!selectedStation || !bookingDateTime.value) return;
            const duration = parseInt(bookingDurationSlider?.value || 2);
            let total = selectedStationPrice * duration;
            const discountedTotal = total - (total * userDiscount / 100);
            const bookings = JSON.parse(localStorage.getItem('cyberx_bookings') || '[]');
            bookings.push({ 
                id: Date.now(), 
                user: currentUser.username, 
                station: selectedStation, 
                dateTime: bookingDateTime.value, 
                duration: duration, 
                price: Math.floor(discountedTotal), 
                originalPrice: total, 
                discount: userDiscount, 
                created: new Date().toISOString(),
                reviewed: false
            });
            localStorage.setItem('cyberx_bookings', JSON.stringify(bookings));
            showAlert('Успешно!', `Бронирование создано!\nПК: ${selectedStation}\nСтоимость: ${Math.floor(discountedTotal)} ₽\nСкидка: ${userDiscount}%`);
            stationCards.forEach(c => c.classList.remove('selected'));
            if (bookingDateTime) bookingDateTime.value = '';
            if (bookingDurationSlider) bookingDurationSlider.value = '2';
            if (durationValue) durationValue.textContent = '2 ч';
            selectedStation = null;
            initDashboard(); 
            initBookings(); 
            initLevelSystem(); 
            initActivityChart();
            updateStepUI(1);
        });
    }
}

function initActivityChart() {
    const chartContainer = document.getElementById('activityChart');
    const days = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];
    const userBookings = bookingsData.filter(b => b.user === currentUser.username);
    const activityByDay = {ПН:0, ВТ:0, СР:0, ЧТ:0, ПТ:0, СБ:0, ВС:0};
    
    userBookings.forEach(booking => {
        if (booking.dateTime) {
            const date = new Date(booking.dateTime);
            const dayMap = {1:'ПН', 2:'ВТ', 3:'СР', 4:'ЧТ', 5:'ПТ', 6:'СБ', 0:'ВС'};
            const dayName = dayMap[date.getDay()];
            if (activityByDay[dayName] !== undefined) {
                activityByDay[dayName] += Math.ceil(booking.duration || 1);
            }
        }
    });
    
    const maxActivity = Math.max(...Object.values(activityByDay), 1);
    
    chartContainer.innerHTML = days.map(day => 
        `<div class="chart-bar"><div class="bar" style="height: ${(activityByDay[day] / maxActivity) * 130}px"></div><div class="bar-label">${day}</div></div>`
    ).join('');
}

function initBookings() {
    const userBookings = bookingsData.filter(b => b.user === currentUser.username).sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime));
    const bookingsList = document.getElementById('bookingsList');
    
    if (userBookings.length === 0) {
        bookingsList.innerHTML = `<div class="booking-item"><div class="booking-info"><h4>Нет бронирований</h4><p>Создайте бронирование выше!</p></div></div>`;
        return;
    }
    
    bookingsList.innerHTML = userBookings.map(booking => { 
        const isActive = new Date(booking.dateTime) > new Date(); 
        const canReview = !isActive && !booking.reviewed;
        const dateTime = new Date(booking.dateTime);
        const formattedDate = dateTime.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
        const formattedTime = dateTime.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
        const stationEmoji = booking.station === 'STANDART' ? '🟢' : (booking.station === 'PRO' ? '🔵' : '🔴');
        
        return `<div class="booking-item">
            <div class="booking-info">
                <h4>${stationEmoji} ${escapeHtml(booking.station)}</h4>
                <p><i class="fas fa-calendar-alt"></i> ${formattedDate} | ${formattedTime}</p>
                <p><i class="fas fa-clock"></i> ${booking.duration} ч</p>
                <p><i class="fas fa-tag"></i> ${booking.price} ₽ ${booking.discount ? `<span style="color:#00ff66;">(-${booking.discount}%)</span>` : ''}</p>
                <div class="booking-status ${isActive ? 'status-active' : 'status-completed'}">${isActive ? 'АКТИВНО' : 'ЗАВЕРШЕНО'}${booking.reviewed ? ' ★' : ''}</div>
            </div>
            <div class="booking-actions">
                ${isActive ? `<button class="btn-extend" data-id="${booking.id}" data-station="${escapeHtml(booking.station)}" data-price="${booking.price}" data-duration="${booking.duration}"><i class="fas fa-clock"></i> Продлить</button>` : ''}
                ${canReview ? `<button class="btn-review" data-id="${booking.id}" data-station="${escapeHtml(booking.station)}"><i class="fas fa-star"></i> Оставить отзыв</button>` : ''}
                <button class="btn-delete" data-id="${booking.id}" data-station="${escapeHtml(booking.station)}" data-datetime="${booking.dateTime}"><i class="fas fa-trash"></i> Удалить</button>
            </div>
        </div>`; 
    }).join('');
    
    document.querySelectorAll('.btn-extend').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.dataset.id);
            const station = btn.dataset.station;
            const currentPrice = parseInt(btn.dataset.price);
            const currentDuration = parseInt(btn.dataset.duration);
            openExtendModal(id, station, currentPrice, currentDuration);
        });
    });
    
    document.querySelectorAll('.btn-review').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.dataset.id);
            const station = btn.dataset.station;
            openReviewModal(id, station);
        });
    });
    
    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', (e) => { 
            e.stopPropagation(); 
            const id = parseInt(btn.dataset.id); 
            const station = btn.dataset.station; 
            const datetime = btn.dataset.datetime; 
            showConfirm('Подтверждение', `Удалить бронирование?\nПК: ${station}\nДата: ${new Date(datetime).toLocaleString()}`, () => { 
                let bookings = JSON.parse(localStorage.getItem('cyberx_bookings') || '[]'); 
                localStorage.setItem('cyberx_bookings', JSON.stringify(bookings.filter(b => b.id !== id))); 
                bookingsData = JSON.parse(localStorage.getItem('cyberx_bookings') || '[]');
                initDashboard(); 
                initBookings(); 
                initActivityChart(); 
                initLevelSystem(); 
                showAlert('Успешно!', 'Бронирование удалено!'); 
            }); 
        });
    });
}

function openExtendModal(id, station, currentPrice, currentDuration) {
    currentExtendBooking = { id, station, currentPrice, currentDuration };
    const extendSlider = document.getElementById('extendDuration');
    const extendValue = document.getElementById('extendDurationValue');
    const extendPriceSpan = document.getElementById('extendPrice');
    
    const pricePerHour = currentPrice / currentDuration;
    
    function updateExtendPrice() {
        const hours = parseInt(extendSlider.value);
        extendValue.textContent = `${hours} ч`;
        const additionalCost = pricePerHour * hours;
        extendPriceSpan.textContent = `${Math.floor(additionalCost)} ₽`;
    }
    
    extendSlider.oninput = updateExtendPrice;
    updateExtendPrice();
    
    document.getElementById('extendModal').classList.add('active');
}

function openReviewModal(id, station) {
    currentReviewBooking = { id, station };
    selectedRating = 0;
    document.getElementById('reviewText').value = '';
    
    document.querySelectorAll('.rating-star').forEach(star => {
        star.classList.remove('active');
        star.style.color = '#444';
    });
    
    document.getElementById('reviewModal').classList.add('active');
}

function openGeneralReviewModal() {
    currentReviewBooking = null;
    selectedRating = 0;
    document.getElementById('reviewText').value = '';
    
    document.querySelectorAll('.rating-star').forEach(star => {
        star.classList.remove('active');
        star.style.color = '#444';
    });
    
    document.getElementById('reviewModal').classList.add('active');
}

function submitReview() {
    if (selectedRating === 0) {
        showAlert('Ошибка', 'Поставьте оценку!');
        return;
    }
    
    const reviewText = document.getElementById('reviewText').value.trim();
    if (!reviewText) {
        showAlert('Ошибка', 'Напишите отзыв!');
        return;
    }
    
    let reviews = JSON.parse(localStorage.getItem('cyberx_reviews') || '[]');
    
    // Создаём отзыв
    const newReview = {
        id: Date.now(),
        bookingId: currentReviewBooking ? currentReviewBooking.id : null,
        userName: currentUser.username,
        station: currentReviewBooking ? currentReviewBooking.station : '',
        rating: selectedRating,
        text: reviewText,
        date: new Date().toISOString()
    };
    reviews.push(newReview);
    
    // Если отзыв привязан к бронированию, отмечаем его как reviewed
    if (currentReviewBooking) {
        let bookings = JSON.parse(localStorage.getItem('cyberx_bookings') || '[]');
        const bookingIndex = bookings.findIndex(b => b.id === currentReviewBooking.id);
        if (bookingIndex !== -1) {
            bookings[bookingIndex].reviewed = true;
            localStorage.setItem('cyberx_bookings', JSON.stringify(bookings));
            bookingsData = bookings;
        }
    }
    
    localStorage.setItem('cyberx_reviews', JSON.stringify(reviews));
    reviewsData = reviews;
    
    showAlert('Спасибо!', 'Ваш отзыв успешно отправлен!');
    document.getElementById('reviewModal').classList.remove('active');
    initBookings();
    initUserReviews();
}

function initUserReviews() {
    const reviewsContainer = document.getElementById('userReviewsList');
    if (!reviewsContainer) return;
    
    const allReviews = JSON.parse(localStorage.getItem('cyberx_reviews') || '[]');
    const userReviews = allReviews.filter(r => r.userName === currentUser.username);
    
    if (userReviews.length === 0) {
        reviewsContainer.innerHTML = `<div class="review-item"><div class="review-info"><p style="color: #888;">Вы ещё не оставили ни одного отзыва</p></div></div>`;
        return;
    }
    
    reviewsContainer.innerHTML = userReviews.slice().reverse().map(review => {
        const stars = generateStarsDisplay(review.rating);
        const date = new Date(review.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
        const avatarLetter = review.userName.charAt(0).toUpperCase();
        const stationHtml = review.station ? `<div class="review-station">${escapeHtml(review.station)}</div>` : '';
        
        return `
            <div class="review-item">
                <div class="review-header">
                    <div class="review-author">
                        <div class="review-avatar">${escapeHtml(avatarLetter)}</div>
                        <div class="review-info">
                            <div class="review-name">${escapeHtml(review.userName)}</div>
                            <div class="review-date">${date}</div>
                        </div>
                    </div>
                    <div class="review-stars">${stars}</div>
                </div>
                <div class="review-text">${escapeHtml(review.text)}</div>
                ${stationHtml}
                <button class="review-delete-btn" data-id="${review.id}"><i class="fas fa-trash"></i> Удалить отзыв</button>
            </div>
        `;
    }).join('');
    
    document.querySelectorAll('.review-delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.dataset.id);
            showConfirm('Подтверждение', 'Удалить этот отзыв?', () => {
                let reviews = JSON.parse(localStorage.getItem('cyberx_reviews') || '[]');
                const deletedReview = reviews.find(r => r.id === id);
                const updatedReviews = reviews.filter(r => r.id !== id);
                localStorage.setItem('cyberx_reviews', JSON.stringify(updatedReviews));
                reviewsData = updatedReviews;
                
                if (deletedReview && deletedReview.bookingId) {
                    let bookings = JSON.parse(localStorage.getItem('cyberx_bookings') || '[]');
                    const bookingIndex = bookings.findIndex(b => b.id === deletedReview.bookingId);
                    if (bookingIndex !== -1) {
                        bookings[bookingIndex].reviewed = false;
                        localStorage.setItem('cyberx_bookings', JSON.stringify(bookings));
                        bookingsData = bookings;
                    }
                }
                
                initUserReviews();
                initBookings();
                showAlert('Успешно!', 'Отзыв удалён!');
            });
        });
    });
}

function generateStarsDisplay(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) {
            stars += '<i class="fas fa-star"></i>';
        } else {
            stars += '<i class="far fa-star"></i>';
        }
    }
    return stars;
}

function extendBooking() {
    const hours = parseInt(document.getElementById('extendDuration').value);
    const bookings = JSON.parse(localStorage.getItem('cyberx_bookings') || '[]');
    const bookingIndex = bookings.findIndex(b => b.id === currentExtendBooking.id);
    
    if (bookingIndex !== -1) {
        const oldDuration = bookings[bookingIndex].duration;
        const oldPrice = bookings[bookingIndex].price;
        const pricePerHour = oldPrice / oldDuration;
        const additionalCost = pricePerHour * hours;
        
        bookings[bookingIndex].duration = oldDuration + hours;
        bookings[bookingIndex].price = oldPrice + additionalCost;
        bookings[bookingIndex].extendedAt = new Date().toISOString();
        
        localStorage.setItem('cyberx_bookings', JSON.stringify(bookings));
        bookingsData = bookings;
        
        showAlert('Успешно!', `Бронирование продлено на ${hours} час(а)!\nДоплата: ${Math.floor(additionalCost)} ₽`);
        document.getElementById('extendModal').classList.remove('active');
        
        initDashboard();
        initBookings();
        initLevelSystem();
        initActivityChart();
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function initProfile() {
    const users = JSON.parse(localStorage.getItem('cyberx_users') || '[]');
    const fullUser = users.find(u => u.username === currentUser.username) || currentUser;
    document.getElementById('profileName').textContent = currentUser.username || 'Пользователь';
    document.getElementById('profileEmail').value = fullUser.email || '';
    document.getElementById('profilePhone').value = fullUser.phone || '';
    document.getElementById('regDate').textContent = currentUser.registered ? new Date(currentUser.registered).toLocaleDateString('ru-RU') : '2024-01-01';
}

function initEventListeners() {
    document.getElementById('logoutBtn').addEventListener('click', () => {
        showConfirm('Выход', 'Вы уверены?', () => { 
            const u = JSON.parse(localStorage.getItem('cyberx_user') || '{}'); 
            u.loggedIn = false; 
            localStorage.setItem('cyberx_user', JSON.stringify(u)); 
            window.location.href = 'login.html'; 
        });
    });
    
    document.getElementById('saveProfileBtn').addEventListener('click', () => { 
        const email = document.getElementById('profileEmail').value; 
        const phone = document.getElementById('profilePhone').value; 
        const newPass = document.getElementById('newPassword').value; 
        const confirmPass = document.getElementById('confirmPassword').value; 
        
        if (!email) { 
            showAlert('Ошибка', 'Введите email!'); 
            return; 
        } 
        if (newPass && newPass !== confirmPass) { 
            showAlert('Ошибка', 'Пароли не совпадают!'); 
            return; 
        } 
        if (newPass && newPass.length < 6) { 
            showAlert('Ошибка', 'Пароль минимум 6 символов!'); 
            return; 
        } 
        
        const users = JSON.parse(localStorage.getItem('cyberx_users') || '[]'); 
        const idx = users.findIndex(u => u.username === currentUser.username); 
        if (idx !== -1) { 
            users[idx].email = email; 
            users[idx].phone = phone; 
            if (newPass) users[idx].password = newPass; 
            localStorage.setItem('cyberx_users', JSON.stringify(users)); 
        } 
        
        const cur = JSON.parse(localStorage.getItem('cyberx_user') || '{}'); 
        cur.email = email; 
        cur.phone = phone; 
        if (newPass) cur.password = newPass; 
        localStorage.setItem('cyberx_user', JSON.stringify(cur)); 
        
        document.getElementById('newPassword').value = ''; 
        document.getElementById('confirmPassword').value = ''; 
        showAlert('Успешно!', 'Профиль обновлён!'); 
    });
    
    document.getElementById('avatarBtn')?.addEventListener('click', () => document.querySelector('.profile-section').scrollIntoView({ behavior: 'smooth' }));
    document.getElementById('levelCard')?.addEventListener('click', () => showAlert('Ваша скидка', `Персональная скидка: ${userDiscount}%\n1% за уровень. Максимум 5%.`));
    document.getElementById('writeReviewBtn')?.addEventListener('click', openGeneralReviewModal);
    
    document.getElementById('modalConfirmBtn')?.addEventListener('click', () => { 
        if (pendingCallback) pendingCallback(); 
        closeConfirm(); 
    });
    document.getElementById('modalCancelBtn')?.addEventListener('click', closeConfirm);
    document.getElementById('alertOkBtn')?.addEventListener('click', closeAlert);
    
    document.getElementById('extendConfirmBtn')?.addEventListener('click', extendBooking);
    document.getElementById('extendCancelBtn')?.addEventListener('click', () => {
        document.getElementById('extendModal').classList.remove('active');
        currentExtendBooking = null;
    });
    
    document.getElementById('reviewSubmitBtn')?.addEventListener('click', submitReview);
    document.getElementById('reviewCancelBtn')?.addEventListener('click', () => {
        document.getElementById('reviewModal').classList.remove('active');
        currentReviewBooking = null;
    });
    
    document.querySelectorAll('.rating-star').forEach(star => {
        star.addEventListener('click', () => {
            selectedRating = parseInt(star.dataset.rating);
            document.querySelectorAll('.rating-star').forEach((s, i) => {
                if (i < selectedRating) {
                    s.classList.add('active');
                    s.style.color = '#ff0033';
                } else {
                    s.classList.remove('active');
                    s.style.color = '#444';
                }
            });
        });
    });
}
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const habitsList = document.getElementById('habitsList');
    const addHabitBtn = document.getElementById('addHabitBtn');
    const habitForm = document.getElementById('habitForm');
    const habitInput = document.getElementById('habitInput');
    const saveHabitBtn = document.getElementById('saveHabit');
    const cancelHabitBtn = document.getElementById('cancelHabit');
    const calendarGrid = document.getElementById('calendarGrid');
    const currentMonthElement = document.getElementById('currentMonth');
    const prevMonthBtn = document.getElementById('prevMonth');
    const nextMonthBtn = document.getElementById('nextMonth');
    
    // State
    let habits = JSON.parse(localStorage.getItem('habits')) || [];
    let currentDate = new Date();
    let currentMonth = currentDate.getMonth();
    let currentYear = currentDate.getFullYear();
    
    // Initialize the app
    function init() {
        renderHabits();
        renderCalendar();
        setupEventListeners();
    }
    
    // Set up event listeners
    function setupEventListeners() {
        addHabitBtn.addEventListener('click', showHabitForm);
        saveHabitBtn.addEventListener('click', saveHabit);
        cancelHabitBtn.addEventListener('click', hideHabitForm);
        prevMonthBtn.addEventListener('click', goToPreviousMonth);
        nextMonthBtn.addEventListener('click', goToNextMonth);
    }
    
    // Habit-related functions
    function showHabitForm() {
        habitForm.style.display = 'block';
        habitInput.focus();
    }
    
    function hideHabitForm() {
        habitForm.style.display = 'none';
        habitInput.value = '';
    }
    
    function saveHabit() {
        const habitName = habitInput.value.trim();
        if (habitName) {
            const newHabit = {
                id: Date.now().toString(),
                name: habitName,
                completedDates: []
            };
            
            habits.push(newHabit);
            saveHabits();
            renderHabits();
            hideHabitForm();
        }
    }
    
    function toggleHabitCompletion(habitId, date) {
        const habit = habits.find(h => h.id === habitId);
        if (!habit) return;
        
        const dateStr = formatDate(date);
        const dateIndex = habit.completedDates.indexOf(dateStr);
        
        if (dateIndex === -1) {
            habit.completedDates.push(dateStr);
        } else {
            habit.completedDates.splice(dateIndex, 1);
        }
        
        saveHabits();
        renderCalendar();
    }
    
    function renderHabits() {
        habitsList.innerHTML = '';
        
        habits.forEach(habit => {
            const habitElement = document.createElement('div');
            habitElement.className = 'habit-item';
            habitElement.innerHTML = `
                <i class="fas fa-heart"></i>
                <span>${habit.name}</span>
            `;
            
            // Check if habit is completed today
            const today = new Date();
            const todayStr = formatDate(today);
            if (habit.completedDates.includes(todayStr)) {
                habitElement.classList.add('completed');
            }
            
            habitElement.addEventListener('click', () => {
                toggleHabitCompletion(habit.id, today);
                habitElement.classList.toggle('completed');
            });
            
            habitsList.appendChild(habitElement);
        });
    }
    
    // Calendar-related functions
    function renderCalendar() {
        // Update month and year display
        const monthNames = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
        currentMonthElement.textContent = `${currentYear}년 ${monthNames[currentMonth]}`;
        
        // Clear previous calendar
        calendarGrid.innerHTML = '';
        
        // Add day headers
        const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
        dayNames.forEach(day => {
            const dayElement = document.createElement('div');
            dayElement.className = 'day-header';
            dayElement.textContent = day;
            calendarGrid.appendChild(dayElement);
        });
        
        // Get first day of month and total days
        const firstDay = new Date(currentYear, currentMonth, 1).getDay();
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();
        
        // Previous month days
        for (let i = firstDay - 1; i >= 0; i--) {
            const dayElement = createDayElement(daysInPrevMonth - i, true);
            calendarGrid.appendChild(dayElement);
        }
        
        // Current month days
        const today = new Date();
        for (let day = 1; day <= daysInMonth; day++) {
            const dayElement = createDayElement(day, false, 
                today.getDate() === day && 
                today.getMonth() === currentMonth && 
                today.getFullYear() === currentYear);
            calendarGrid.appendChild(dayElement);
        }
        
        // Next month days
        const remainingCells = 42 - (firstDay + daysInMonth); // 6 rows x 7 days
        for (let i = 1; i <= remainingCells; i++) {
            const dayElement = createDayElement(i, true);
            calendarGrid.appendChild(dayElement);
        }
    }
    
    function createDayElement(day, isOtherMonth, isToday = false) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day' + 
                              (isOtherMonth ? ' other-month' : '') + 
                              (isToday ? ' today' : '');
        
        dayElement.innerHTML = `<span>${day}</span>`;
        
        if (!isOtherMonth) {
            const date = new Date(currentYear, currentMonth, day);
            const dateStr = formatDate(date);
            
            // Count completed habits for this day
            const completedHabits = habits.filter(habit => 
                habit.completedDates.includes(dateStr)
            ).length;
            
            if (completedHabits > 0) {
                const statusElement = document.createElement('div');
                statusElement.className = 'habit-status';
                statusElement.innerHTML = `<i class="fas fa-heart"></i> ${completedHabits}`;
                dayElement.appendChild(statusElement);
            }
            
            dayElement.addEventListener('click', () => {
                const date = new Date(currentYear, currentMonth, day);
                showDayHabits(date);
            });
        }
        
        return dayElement;
    }
    
    function showDayHabits(date) {
        const dateStr = formatDate(date);
        const dayHabits = habits.filter(habit => 
            habit.completedDates.includes(dateStr)
        );
        
        let message = `${date.getMonth() + 1}월 ${date.getDate()}일 완료한 습관:\n\n`;
        
        if (dayHabits.length === 0) {
            message += '완료한 습관이 없습니다.';
        } else {
            dayHabits.forEach(habit => {
                message += `✓ ${habit.name}\n`;
            });
        }
        
        alert(message);
    }
    
    function goToPreviousMonth() {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
        renderCalendar();
    }
    
    function goToNextMonth() {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
        renderCalendar();
    }
    
    // Helper functions
    function formatDate(date) {
        return date.toISOString().split('T')[0]; // YYYY-MM-DD
    }
    
    function saveHabits() {
        localStorage.setItem('habits', JSON.stringify(habits));
    }
    
    // Initialize the app
    init();
});

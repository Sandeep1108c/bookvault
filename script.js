// ========== LIBRARY MANAGEMENT SYSTEM ==========
// OOP-based architecture with quick-commerce inspired UX

// ===== OOP CLASSES =====
class Book {
    #title; #author; #genre; #isbn; #available; #id; #coverColor; #emoji;
    static #idCounter = 1;
    static EMOJIS = ['📕','📗','📘','📙','📓','📒','📔','📖','🔖','📑'];
    static COLORS = [
        'linear-gradient(135deg,#6c3ce9,#4c1d95)',
        'linear-gradient(135deg,#f43f5e,#9f1239)',
        'linear-gradient(135deg,#3b82f6,#1e3a8a)',
        'linear-gradient(135deg,#22c55e,#15803d)',
        'linear-gradient(135deg,#f97316,#c2410c)',
        'linear-gradient(135deg,#06b6d4,#0e7490)',
        'linear-gradient(135deg,#eab308,#a16207)',
        'linear-gradient(135deg,#8b5cf6,#6d28d9)',
        'linear-gradient(135deg,#ec4899,#be185d)',
        'linear-gradient(135deg,#14b8a6,#0f766e)',
    ];

    constructor(title, author, genre, isbn) {
        this.#id = Book.#idCounter++;
        this.#title = title;
        this.#author = author;
        this.#genre = genre;
        this.#isbn = isbn;
        this.#available = true;
        this.#emoji = Book.EMOJIS[this.#id % Book.EMOJIS.length];
        this.#coverColor = Book.COLORS[this.#id % Book.COLORS.length];
    }

    get id() { return this.#id; }
    get title() { return this.#title; }
    get author() { return this.#author; }
    get genre() { return this.#genre; }
    get isbn() { return this.#isbn; }
    get available() { return this.#available; }
    get emoji() { return this.#emoji; }
    get coverColor() { return this.#coverColor; }

    issueBook() { if (this.#available) { this.#available = false; return true; } return false; }
    returnBook() { this.#available = true; }
    toString() { return `${this.#title} by ${this.#author}`; }
}

class Member {
    #name; #email; #id; #borrowedBooks; #joinDate; #active; #avatarColor;
    static #idCounter = 1;
    static COLORS = ['#6c3ce9','#f43f5e','#3b82f6','#22c55e','#f97316','#06b6d4','#eab308','#ec4899'];

    constructor(name, email) {
        this.#id = Member.#idCounter++;
        this.#name = name;
        this.#email = email;
        this.#borrowedBooks = [];
        this.#joinDate = new Date();
        this.#active = true;
        this.#avatarColor = Member.COLORS[this.#id % Member.COLORS.length];
    }

    get id() { return this.#id; }
    get name() { return this.#name; }
    get email() { return this.#email; }
    get borrowedBooks() { return [...this.#borrowedBooks]; }
    get borrowCount() { return this.#borrowedBooks.length; }
    get joinDate() { return this.#joinDate; }
    get active() { return this.#active; }
    get avatarColor() { return this.#avatarColor; }
    get initials() { return this.#name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2); }

    borrowBook(book) {
        if (book.issueBook()) { this.#borrowedBooks.push(book); return true; }
        return false;
    }
    returnBook(bookId) {
        const idx = this.#borrowedBooks.findIndex(b => b.id === bookId);
        if (idx !== -1) { this.#borrowedBooks[idx].returnBook(); this.#borrowedBooks.splice(idx, 1); return true; }
        return false;
    }
}

class Transaction {
    #id; #type; #book; #member; #date; #dueDate;
    static #idCounter = 1;

    constructor(type, book, member) {
        this.#id = Transaction.#idCounter++;
        this.#type = type;
        this.#book = book;
        this.#member = member;
        this.#date = new Date();
        this.#dueDate = type === 'borrow' ? new Date(Date.now() + 14 * 86400000) : null;
    }

    get id() { return this.#id; }
    get type() { return this.#type; }
    get book() { return this.#book; }
    get member() { return this.#member; }
    get date() { return this.#date; }
    get dueDate() { return this.#dueDate; }
}

class Library {
    #books; #members; #transactions; #cart;

    constructor() {
        this.#books = [];
        this.#members = [];
        this.#transactions = [];
        this.#cart = [];
    }

    get books() { return [...this.#books]; }
    get members() { return [...this.#members]; }
    get transactions() { return [...this.#transactions]; }
    get cart() { return [...this.#cart]; }
    get availableBooks() { return this.#books.filter(b => b.available); }
    get borrowedBooks() { return this.#books.filter(b => !b.available); }

    addBook(title, author, genre, isbn) {
        const book = new Book(title, author, genre, isbn);
        this.#books.push(book);
        return book;
    }
    addMember(name, email) {
        const member = new Member(name, email);
        this.#members.push(member);
        return member;
    }
    addToCart(bookId) {
        const book = this.#books.find(b => b.id === bookId);
        if (book && book.available && !this.#cart.find(b => b.id === bookId)) {
            this.#cart.push(book);
            return true;
        }
        return false;
    }
    removeFromCart(bookId) {
        this.#cart = this.#cart.filter(b => b.id !== bookId);
    }
    checkout(memberId) {
        const member = this.#members.find(m => m.id === memberId);
        if (!member || this.#cart.length === 0) return false;
        const txns = [];
        for (const book of this.#cart) {
            if (member.borrowBook(book)) {
                const txn = new Transaction('borrow', book, member);
                this.#transactions.unshift(txn);
                txns.push(txn);
            }
        }
        this.#cart = [];
        return txns;
    }
    returnBook(memberId, bookId) {
        const member = this.#members.find(m => m.id === memberId);
        if (member && member.returnBook(bookId)) {
            const book = this.#books.find(b => b.id === bookId);
            const txn = new Transaction('return', book, member);
            this.#transactions.unshift(txn);
            return txn;
        }
        return null;
    }
    searchBooks(q) {
        const lower = q.toLowerCase();
        return this.#books.filter(b =>
            b.title.toLowerCase().includes(lower) ||
            b.author.toLowerCase().includes(lower) ||
            b.genre.toLowerCase().includes(lower)
        );
    }
    filterByGenre(genre) {
        if (genre === 'all') return this.#books;
        return this.#books.filter(b => b.genre === genre);
    }
}

// ===== INITIALIZE =====
const lib = new Library();

// Seed data
const seedBooks = [
    ['The Great Gatsby', 'F. Scott Fitzgerald', 'Fiction', '978-0-7432-7356-5'],
    ['A Brief History of Time', 'Stephen Hawking', 'Science', '978-0-553-10953-5'],
    ['Clean Code', 'Robert C. Martin', 'Technology', '978-0-13-235088-4'],
    ['Meditations', 'Marcus Aurelius', 'Philosophy', '978-0-14-044933-4'],
    ['Sapiens', 'Yuval Noah Harari', 'History', '978-0-06-231609-7'],
    ['1984', 'George Orwell', 'Fiction', '978-0-452-28423-4'],
    ['The Selfish Gene', 'Richard Dawkins', 'Science', '978-0-19-857519-1'],
    ['Design Patterns', 'Gang of Four', 'Technology', '978-0-201-63361-0'],
    ['Beyond Good and Evil', 'Friedrich Nietzsche', 'Philosophy', '978-0-14-044923-5'],
    ['Guns, Germs, and Steel', 'Jared Diamond', 'History', '978-0-393-31755-8'],
    ['To Kill a Mockingbird', 'Harper Lee', 'Fiction', '978-0-06-112008-4'],
    ['Cosmos', 'Carl Sagan', 'Science', '978-0-345-53943-4'],
    ['The Pragmatic Programmer', 'Hunt & Thomas', 'Technology', '978-0-201-61622-4'],
    ['The Republic', 'Plato', 'Philosophy', '978-0-14-044914-3'],
    ['The Art of War', 'Sun Tzu', 'History', '978-1-59030-225-9'],
    ['Brave New World', 'Aldous Huxley', 'Fiction', '978-0-06-085052-4'],
    ['The Structure of Scientific Revolutions', 'Thomas Kuhn', 'Science', '978-0-226-45812-0'],
    ['Refactoring', 'Martin Fowler', 'Technology', '978-0-201-48567-7'],
    ['Thus Spoke Zarathustra', 'Friedrich Nietzsche', 'Philosophy', '978-0-14-044118-5'],
    ['SPQR', 'Mary Beard', 'History', '978-0-87140-423-7'],
    ['Dune', 'Frank Herbert', 'Fiction', '978-0-441-17271-9'],
    ['The Elegant Universe', 'Brian Greene', 'Science', '978-0-393-33810-2'],
    ['Introduction to Algorithms', 'Cormen et al.', 'Technology', '978-0-262-03384-8'],
    ['Tao Te Ching', 'Lao Tzu', 'Philosophy', '978-0-06-114246-7'],
];
seedBooks.forEach(b => lib.addBook(...b));

const seedMembers = [
    ['Aarav Sharma', 'aarav@university.edu'],
    ['Priya Patel', 'priya@university.edu'],
    ['Rohan Kumar', 'rohan@university.edu'],
    ['Sneha Gupta', 'sneha@university.edu'],
    ['Vikram Singh', 'vikram@university.edu'],
    ['Ananya Reddy', 'ananya@university.edu'],
];
seedMembers.forEach(m => lib.addMember(...m));

// Pre-borrow some books
lib.addToCart(2); lib.addToCart(5);
lib.checkout(1);
lib.addToCart(8); lib.addToCart(11);
lib.checkout(2);
lib.addToCart(14);
lib.checkout(3);

// ===== UI CONTROLLER =====
function $(id) { return document.getElementById(id); }

// Navigation
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        item.classList.add('active');
        const page = item.dataset.page;
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        $(`page-${page}`).classList.add('active');
        renderPage(page);
    });
});

function renderPage(page) {
    switch(page) {
        case 'dashboard': renderDashboard(); break;
        case 'catalog': renderCatalog(); break;
        case 'members': renderMembers(); break;
        case 'transactions': renderTransactions(); break;
        case 'borrowing': renderBorrowing(); break;
    }
}

// ===== RENDER FUNCTIONS =====
function renderBookCard(book, showCartBtn = false) {
    const badge = book.available
        ? '<span class="book-badge badge-available">Available</span>'
        : '<span class="book-badge badge-borrowed">Borrowed</span>';
    const action = book.available
        ? (showCartBtn
            ? `<button class="book-action" onclick="addToCart(${book.id})">+ Cart</button>`
            : `<button class="book-action" onclick="quickBorrow(${book.id})">Borrow</button>`)
        : `<button class="book-action return-btn" onclick="quickReturn(${book.id})">Return</button>`;

    return `<div class="book-card">
        <div class="book-cover"><div class="cover-art" style="background:${book.coverColor}">${book.emoji}</div>${badge}</div>
        <div class="book-info">
            <h3>${book.title}</h3>
            <p class="book-author">${book.author}</p>
            <div class="book-meta">
                <span class="book-genre">${book.genre}</span>
                ${action}
            </div>
        </div>
    </div>`;
}

function renderDashboard() {
    $('statBooks').textContent = lib.books.length;
    $('statAvailable').textContent = lib.availableBooks.length;
    $('statBorrowed').textContent = lib.borrowedBooks.length;
    $('statMembers').textContent = lib.members.length;
    $('catalogCount').textContent = lib.books.length;

    // Recent 4 books
    $('recentBooks').innerHTML = lib.books.slice(-4).reverse().map(b => renderBookCard(b)).join('');

    // Recent transactions
    const txns = lib.transactions.slice(0, 5);
    if (txns.length === 0) {
        $('recentTransactions').innerHTML = '<div style="padding:24px;text-align:center;color:var(--muted)">No transactions yet.</div>';
    } else {
        $('recentTransactions').innerHTML = txns.map(t => renderTimelineItem(t)).join('');
    }
}

function renderCatalog(genre = 'all', searchQ = '') {
    let books = genre === 'all' ? lib.books : lib.filterByGenre(genre);
    if (searchQ) books = books.filter(b =>
        b.title.toLowerCase().includes(searchQ) ||
        b.author.toLowerCase().includes(searchQ)
    );
    $('catalogGrid').innerHTML = books.length > 0
        ? books.map(b => renderBookCard(b)).join('')
        : '<div style="padding:40px;text-align:center;color:var(--muted);grid-column:1/-1">No books found.</div>';
}

function renderMembers() {
    $('membersTableBody').innerHTML = lib.members.map(m => `
        <tr>
            <td><div class="member-cell">
                <div class="member-avatar" style="background:${m.avatarColor}">${m.initials}</div>
                <div><strong>${m.name}</strong><br><span style="font-size:.75rem;color:var(--dim)">ID: M-${String(m.id).padStart(4,'0')}</span></div>
            </div></td>
            <td>${m.email}</td>
            <td><strong>${m.borrowCount}</strong></td>
            <td><span class="status-dot ${m.active ? 'active-status' : 'inactive-status'}">${m.active ? 'Active' : 'Inactive'}</span></td>
            <td>${m.joinDate.toLocaleDateString()}</td>
        </tr>
    `).join('');
}

function renderTransactions() {
    const txns = lib.transactions;
    $('transactionTimeline').innerHTML = txns.length > 0
        ? txns.map(t => renderTimelineItem(t)).join('')
        : '<div style="padding:40px;text-align:center;color:var(--muted)">No transactions yet.</div>';
}

function renderTimelineItem(t) {
    const isBorrow = t.type === 'borrow';
    return `<div class="timeline-item">
        <div class="timeline-icon ${isBorrow ? 'icon-orange' : 'icon-green'}">${isBorrow ? '📤' : '📥'}</div>
        <div class="timeline-content">
            <h4>${isBorrow ? 'Borrowed' : 'Returned'}: ${t.book.title}</h4>
            <p>by ${t.member.name}${t.dueDate ? ' · Due: ' + t.dueDate.toLocaleDateString() : ''}</p>
        </div>
        <span class="timeline-time">${t.date.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
    </div>`;
}

function renderBorrowing() {
    // Available books grid
    $('availableBooks').innerHTML = lib.availableBooks.map(b => renderBookCard(b, true)).join('');

    // Cart
    const cart = lib.cart;
    const cartCountEl = $('cartCount');
    if (cart.length > 0) {
        cartCountEl.style.display = '';
        cartCountEl.textContent = cart.length;
        $('cartItems').innerHTML = cart.map(b => `
            <div class="cart-item">
                <div class="cart-item-cover" style="background:${b.coverColor};border-radius:6px">${b.emoji}</div>
                <div class="cart-item-info"><h4>${b.title}</h4><p>${b.author}</p></div>
                <button class="cart-remove" onclick="removeFromCart(${b.id})">✕</button>
            </div>
        `).join('');
    } else {
        cartCountEl.style.display = 'none';
        $('cartItems').innerHTML = '<div class="cart-empty">Your cart is empty. Add books to borrow!</div>';
    }

    // Member select
    const sel = $('cartMember');
    const currentVal = sel.value;
    sel.innerHTML = '<option value="">Choose a member...</option>' +
        lib.members.map(m => `<option value="${m.id}">${m.name}</option>`).join('');
    sel.value = currentVal;

    $('checkoutBtn').disabled = cart.length === 0;
}

// ===== ACTIONS =====
window.addToCart = function(bookId) {
    if (lib.addToCart(bookId)) {
        showToast('Book added to cart!', 'success');
        renderBorrowing();
    } else {
        showToast('Book already in cart or unavailable.', 'error');
    }
};
window.removeFromCart = function(bookId) {
    lib.removeFromCart(bookId);
    renderBorrowing();
};
window.quickBorrow = function(bookId) {
    lib.addToCart(bookId);
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.querySelector('[data-page="borrowing"]').classList.add('active');
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    $('page-borrowing').classList.add('active');
    renderBorrowing();
    showToast('Book added to cart. Select a member to checkout!', 'info');
};
window.quickReturn = function(bookId) {
    // Find who has this book
    const member = lib.members.find(m => m.borrowedBooks.some(b => b.id === bookId));
    if (member) {
        lib.returnBook(member.id, bookId);
        showToast(`"${lib.books.find(b=>b.id===bookId).title}" returned by ${member.name}!`, 'success');
        renderDashboard();
        renderCatalog();
    }
};

// Checkout
$('checkoutBtn').addEventListener('click', () => {
    const memberId = parseInt($('cartMember').value);
    if (!memberId) { showToast('Please select a member first!', 'error'); return; }
    const txns = lib.checkout(memberId);
    if (txns && txns.length > 0) {
        showToast(`${txns.length} book(s) issued successfully! 🎉`, 'success');
        renderBorrowing();
        renderDashboard();
    }
});

// Search
$('globalSearch').addEventListener('input', e => {
    const q = e.target.value.toLowerCase();
    // If on catalog page, filter there
    const activePage = document.querySelector('.page.active')?.id;
    if (activePage === 'page-catalog') {
        const activeGenre = document.querySelector('.filter-pill.active')?.dataset.genre || 'all';
        renderCatalog(activeGenre, q);
    }
});

// Genre filter
$('genreFilters').addEventListener('click', e => {
    const pill = e.target.closest('.filter-pill');
    if (!pill) return;
    document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    renderCatalog(pill.dataset.genre, $('globalSearch').value.toLowerCase());
});

// Modals
$('addBookBtn').addEventListener('click', () => $('bookModal').classList.add('show'));
$('closeBookModal').addEventListener('click', () => $('bookModal').classList.remove('show'));
$('addMemberBtn').addEventListener('click', () => $('memberModal').classList.add('show'));
$('closeMemberModal').addEventListener('click', () => $('memberModal').classList.remove('show'));

$('saveBook').addEventListener('click', () => {
    const t = $('bookTitle').value.trim();
    const a = $('bookAuthor').value.trim();
    const g = $('bookGenre').value;
    const i = $('bookISBN').value.trim();
    if (!t || !a) { showToast('Title and Author are required!', 'error'); return; }
    lib.addBook(t, a, g, i || 'N/A');
    $('bookModal').classList.remove('show');
    $('bookTitle').value = ''; $('bookAuthor').value = ''; $('bookISBN').value = '';
    showToast(`"${t}" added to catalog!`, 'success');
    renderCatalog();
    renderDashboard();
});

$('saveMember').addEventListener('click', () => {
    const n = $('memberName').value.trim();
    const e = $('memberEmail').value.trim();
    if (!n || !e) { showToast('Name and Email are required!', 'error'); return; }
    lib.addMember(n, e);
    $('memberModal').classList.remove('show');
    $('memberName').value = ''; $('memberEmail').value = '';
    showToast(`${n} added as member!`, 'success');
    renderMembers();
    renderDashboard();
});

// Close modals on overlay click
document.querySelectorAll('.modal-overlay').forEach(o => {
    o.addEventListener('click', e => { if (e.target === o) o.classList.remove('show'); });
});

// Toast
function showToast(msg, type = 'info') {
    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${icons[type]}</span> ${msg}`;
    $('toastContainer').appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(40px)'; toast.style.transition = '.3s ease'; }, 2800);
    setTimeout(() => toast.remove(), 3200);
}

// Animated stat counters
function animateCounters() {
    document.querySelectorAll('.stat-value').forEach(el => {
        const target = parseInt(el.textContent);
        let current = 0;
        const step = Math.ceil(target / 30);
        const timer = setInterval(() => {
            current += step;
            if (current >= target) { current = target; clearInterval(timer); }
            el.textContent = current;
        }, 30);
    });
}

// Initial render
renderDashboard();
setTimeout(animateCounters, 100);

console.log('📚 BookVault — Library Management System loaded!');

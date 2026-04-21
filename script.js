const firebaseConfig = {
  apiKey: "AIzaSyCpVY9WzMrLcCJ4QGphUhTZ2V4I4ihsxRg",
  authDomain: "affiliate-marketing-cb3e2.firebaseapp.com",
  projectId: "affiliate-marketing-cb3e2",
  storageBucket: "affiliate-marketing-cb3e2.firebasestorage.app",
  messagingSenderId: "663769632021",
  appId: "1:663769632021:web:d480176f11d81df5cdad1c"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

window.onload = () => {
    setTimeout(() => {
        const ldr = document.getElementById('loader');
        if(ldr) { ldr.style.opacity = '0'; setTimeout(() => ldr.style.display = 'none', 1000); }
    }, 2500);
    render(); 
};

// Vault Triggers
const logo = document.getElementById('logo');
logo.addEventListener('dblclick', (e) => { if (e.shiftKey) { e.preventDefault(); document.getElementById('admin-modal').style.display = 'block'; } });
let timer;
logo.addEventListener('touchstart', () => { timer = setTimeout(() => { document.getElementById('admin-modal').style.display = 'block'; if (navigator.vibrate) navigator.vibrate([50, 30, 50]); }, 3000); }, { passive: true });
logo.addEventListener('touchend', () => clearTimeout(timer));

function verifyPassword() {
    if (document.getElementById('admin-pass').value === '000000') {
        document.getElementById('password-section').style.display = 'none';
        document.getElementById('admin-controls').style.display = 'block';
        renderManageList();
    } else { alert("ACCESS DENIED"); }
}

async function addProduct() {
    const t = document.getElementById('p-title').value, d = document.getElementById('p-desc').value;
    const l = document.getElementById('p-link').value, f = document.getElementById('p-image'), eid = document.getElementById('edit-id').value;
    if(!t) return;
    const publish = async (img) => {
        const data = { title: t, desc: d, link: l || "", timestamp: Date.now() };
        if (img) data.img = img;
        if (eid) { await db.collection('products').doc(eid).update(data); }
        else { data.img = img || 'https://via.placeholder.com/300'; await db.collection('products').add(data); }
        location.reload();
    };
    if (f.files[0]) { const reader = new FileReader(); reader.onloadend = () => publish(reader.result); reader.readAsDataURL(f.files[0]); }
    else { publish(null); }
}

async function editItem(id) {
    const doc = await db.collection('products').doc(id).get();
    const p = doc.data();
    document.getElementById('p-title').value = p.title;
    document.getElementById('p-desc').value = p.desc;
    document.getElementById('p-link').value = p.link;
    document.getElementById('edit-id').value = id;
    document.getElementById('submit-btn').innerText = "UPDATE CLOUD DATA";
    document.getElementById('submit-btn').style.background = "var(--blue)";
    document.querySelector('.modal-content').scrollTop = 0;
}

async function render() {
    const grid = document.getElementById('product-grid');
    if(!grid) return;
    const snap = await db.collection('products').orderBy('timestamp', 'desc').get();
    grid.innerHTML = snap.docs.map(doc => {
        const p = doc.data();
        return `<div class="product-card" onclick="setTimeout(()=>window.location.href='./product.html?id=${doc.id}',300)">
            <div class="card-inner">
                <img src="${p.img}">
                <h3 class="syncopate" style="font-size:10px;">${p.title}</h3>
                <p style="font-size:8px; color:var(--blue); margin-top:10px; text-transform:uppercase;">View Details →</p>
            </div>
        </div>`;
    }).join('');
}

function filterProducts() {
    const q = document.getElementById('product-search').value.toLowerCase();
    const input = document.getElementById('product-search');
    const cards = document.querySelectorAll('.product-card');
    
    if (q === "") {
        input.classList.remove('match-found', 'no-match');
        cards.forEach(c => c.style.display = "block");
        return;
    }

    let found = 0;
    cards.forEach(c => {
        const text = c.innerText.toLowerCase();
        if (text.includes(q)) { c.style.display = "block"; found++; }
        else { c.style.display = "none"; }
    });

    if (found > 0) { input.classList.add('match-found'); input.classList.remove('no-match'); }
    else { input.classList.add('no-match'); input.classList.remove('match-found'); }
}

async function renderManageList() {
    const list = document.getElementById('manage-list'), snap = await db.collection('products').orderBy('timestamp', 'desc').get();
    list.innerHTML = snap.docs.map(doc => `
        <div style="display:flex; justify-content:space-between; background:#111; padding:12px; margin-bottom:8px; font-size:10px; border-left: 2px solid var(--blue); align-items:center;">
            <span>${doc.data().title}</span>
            <div>
                <button onclick="editItem('${doc.id}')" style="color:var(--blue); background:none; border:none; cursor:pointer; margin-right:15px; font-family:'Syncopate';">EDIT</button>
                <button onclick="deleteItem('${doc.id}')" style="color:red; background:none; border:none; cursor:pointer; font-family:'Syncopate';">REMOVE</button>
            </div>
        </div>`).join('');
}

async function deleteItem(id) { if(confirm("Erase?")) { await db.collection('products').doc(id).delete(); location.reload(); } }
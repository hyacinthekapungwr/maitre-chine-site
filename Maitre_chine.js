const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));

// ================= SITE =================
const SITE = {
    name: "Maître Chine SaaS",
    slogan: "Apprendre • Créer • Monétiser",
    whatsapp: "https://wa.me/243971287783",
    email: "hyacinthekapungwe529@gmail.com",
    year: new Date().getFullYear()
};

// ================= BASE PRODUITS =================
const products = [
    {
        id: 1,
        title: "Cybersécurité & Termux",
        price: 20,
        desc: "Hacking éthique + Linux Android + outils pro",
        code: "CYBER-SAA",
    },
    {
        id: 2,
        title: "Design Graphique Pro",
        price: 10,
        desc: "PixelLab + branding + design marketing",
        code: "DESIGN-SAA",
    },
    {
        id: 3,
        title: "E-book Business Digital",
        price: 7,
        desc: "Gagner de l’argent en ligne étape par étape",
        code: "BUSINESS-PDF",
    }
];

// ================= SAAS DATA =================
let users = []; // {id, name, password, cart:[], orders:[]}
let currentUser = null;

// ================= TEMPLATE =================
const layout = (title, content) => `
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title} | ${SITE.name}</title>

<style>
body{
    margin:0;
    font-family:Arial;
    background:#0b1220;
    color:white;
}

nav{
    display:flex;
    justify-content:space-between;
    padding:15px;
    background:#111827;
    position:sticky;
    top:0;
}

nav a{
    color:white;
    margin-left:10px;
    text-decoration:none;
}

.container{
    width:90%;
    max-width:1100px;
    margin:auto;
    padding:20px;
}

.hero{
    text-align:center;
    padding:80px;
    background:linear-gradient(135deg,#1e3a8a,#2563eb);
}

.card{
    background:#111827;
    padding:15px;
    border-radius:12px;
    margin-top:15px;
}

.grid{
    display:grid;
    grid-template-columns:repeat(auto-fit,minmax(250px,1fr));
    gap:15px;
}

.btn{
    display:inline-block;
    padding:10px 15px;
    background:#2563eb;
    color:white;
    border-radius:8px;
    text-decoration:none;
    margin-top:10px;
}

.btn-green{background:#22c55e}
.btn-red{background:#ef4444}

input{
    width:100%;
    padding:10px;
    margin:5px 0;
}
</style>

</head>
<body>

<nav>
<div><b>${SITE.name}</b></div>
<div>
<a href="/">Accueil</a>
<a href="/shop">Shop</a>
<a href="/cart">Panier</a>
<a href="/orders">Commandes</a>
<a href="/login">Login</a>
</div>
</nav>

${content}

</body>
</html>
`;

// ================= HOME =================
app.get('/', (req, res) => {

res.send(layout("Accueil", `
<div class="hero">
<h1>${SITE.slogan}</h1>
<p>Plateforme SaaS e-learning rentable</p>
<a class="btn" href="/shop">Commencer</a>
</div>

<div class="container">
<h2>🔥 Fonctionnalités</h2>
<p>✔ Formations digitales</p>
<p>✔ Comptes utilisateurs</p>
<p>✔ Panier + commandes</p>
<p>✔ Accès après achat</p>
</div>
`));

});

// ================= REGISTER =================
app.get('/register', (req, res) => {

res.send(layout("Inscription", `
<div class="container">
<h2>Créer un compte</h2>

<form method="POST" action="/register">
<input name="name" placeholder="Nom">
<input name="password" placeholder="Mot de passe">
<button class="btn">Créer compte</button>
</form>

</div>
`));

});

app.post('/register', (req, res) => {

let user = {
    id: Date.now(),
    name: req.body.name,
    password: req.body.password,
    cart: [],
    orders: []
};

users.push(user);
currentUser = user;

res.redirect('/shop');

});

// ================= LOGIN =================
app.get('/login', (req, res) => {

res.send(layout("Login", `
<div class="container">
<h2>Connexion</h2>

<form method="POST" action="/login">
<input name="name" placeholder="Nom">
<input name="password" placeholder="Mot de passe">
<button class="btn">Connexion</button>
</form>

</div>
`));

});

app.post('/login', (req, res) => {

let user = users.find(u =>
    u.name === req.body.name &&
    u.password === req.body.password
);

if(user){
    currentUser = user;
    res.redirect('/shop');
} else {
    res.send("Erreur login");
}

});

// ================= SHOP =================
app.get('/shop', (req, res) => {

res.send(layout("Shop", `
<div class="container">
<h2>Produits</h2>

<div class="grid">
${products.map(p => `
<div class="card">
<h3>${p.title}</h3>
<p>${p.desc}</p>
<strong>${p.price}$</strong>

<a class="btn" href="/add/${p.id}">Ajouter panier</a>
</div>
`).join('')}
</div>

</div>
`));

});

// ================= CART =================
app.get('/cart', (req, res) => {

if(!currentUser) return res.redirect('/login');

let cart = currentUser.cart || [];

let total = cart.reduce((s,p)=>s+p.price,0);

res.send(layout("Panier", `
<div class="container">

<h2>Ton panier</h2>

${cart.map(p=>`
<div class="card">
<h3>${p.title}</h3>
<p>${p.price}$</p>
</div>
`).join('')}

<h3>Total : ${total}$</h3>

<a class="btn btn-green" href="/checkout">Valider commande</a>

</div>
`));

});

// ================= ADD TO CART =================
app.get('/add/:id', (req, res) => {

if(!currentUser) return res.redirect('/login');

let p = products.find(x => x.id == req.params.id);

currentUser.cart.push(p);

res.redirect('/shop');

});

// ================= CHECKOUT =================
app.get('/checkout', (req, res) => {

if(!currentUser) return res.redirect('/login');

let orderId = "ORDER-" + Date.now();

currentUser.orders.push({
    id: orderId,
    items: currentUser.cart,
    status: "pending"
});

currentUser.cart = [];

res.send(layout("Commande", `
<div class="container">

<h2>Commande créée</h2>

<p><b>ID :</b> ${orderId}</p>

<p>Paiement Mobile Money :</p>
<p>Airtel : +243 971 287 783</p>

<a class="btn" href="${SITE.whatsapp}">
Envoyer preuve
</a>

</div>
`));

});

// ================= ORDERS =================
app.get('/orders', (req, res) => {

if(!currentUser) return res.redirect('/login');

res.send(layout("Commandes", `
<div class="container">

<h2>Mes commandes</h2>

${currentUser.orders.map(o=>`
<div class="card">
<h3>${o.id}</h3>
<p>Status : ${o.status}</p>
</div>
`).join('')}

</div>
`));

});

// ================= SERVER =================
app.listen(PORT, () => {
console.log("🚀 SaaS Maître Chine lancé : http://localhost:" + PORT);
});

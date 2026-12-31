const liste = document.querySelector('#liste')
const modele = document.querySelector('#modele-carte')
const modale = new bootstrap.Modal('#modale')

const recherche = document.querySelector('#recherche')
const categorie = document.querySelector('#categorie')
const tri = document.querySelector('#tri')
const ordre = document.querySelector('#ordre')
const compteur = document.querySelector('#compteur')

let products = []

// Demande les produits à l'API
async function chargerProduits() {
  const response = await fetch('/products')
  products = await response.json()
  remplirCategories()
  actualiser()
}

// Construit la carte d'un produit
function creerCarte(product) {
  const carte = modele.content.cloneNode(true)

  if (product.thumbnail) {
    carte.querySelector('img').src = product.thumbnail
  } else {
    carte.querySelector('img').remove()
  }
  carte.querySelector('.card-title').textContent = product.title
  carte.querySelector('.prix').textContent = `${product.price} $`
  carte.querySelector('.btn-detail').addEventListener('click', () => voirDetail(product.id))
  carte.querySelector('.btn-supprimer').addEventListener('click', () => supprimer(product.id))

  return carte
}

// Affiche un tableau de produits
function afficher(produits) {
  liste.replaceChildren(...produits.map(creerCarte))
}

async function voirDetail(id) {
  const response = await fetch(`/products/${id}`)
  if (!response.ok) {
    alert('Produit introuvable')
    return
  }
  const product = await response.json()

  document.querySelector('#detail-titre').textContent = product.title
  document.querySelector('#detail-description').textContent = product.description ?? ''
  document.querySelector('#detail-categorie').textContent = product.category ?? ''
  document.querySelector('#detail-prix').textContent = product.price
  document.querySelector('#detail-note').textContent = product.rating ?? '-'
  document.querySelector('#detail-stock').textContent = product.stock ?? '-'

  modale.show()
}

async function supprimer(id) {
  if (!confirm('Supprimer ce produit ?')) return

  const response = await fetch(`/products/${id}`, { method: 'DELETE' })
  if (!response.ok) {
    alert('Erreur lors de la suppression du produit')
    return
  }

  products = products.filter(p => p.id !== id)
  actualiser()
}

function remplirCategories() {
  const categories = [...new Set(products.map(p => p.category).filter(Boolean))].sort()
  for (const nom of categories) {
    categorie.add(new Option(nom, nom))
  }
}

function filtrer(produits) {
  const texte = recherche.value.trim().toLowerCase()
  const cat = categorie.value

  return produits.filter(p => {
    const matchTitre = p.title.toLowerCase().includes(texte)
    const matchCat = cat === '' || p.category === cat
    return matchTitre && matchCat
  })
}

function trier(produits) {
  const champ = tri.value
  if (champ === '') return produits

  const sens = ordre.value === 'asc' ? 1 : -1
  return [...produits].sort((a, b) => {
    if (champ === 'title') {
      return a.title.localeCompare(b.title) * sens
    }
    return ((a[champ] ?? 0) - (b[champ] ?? 0)) * sens
  })
}

function actualiser() {
  const resultat = trier(filtrer(products))
  afficher(resultat)
  compteur.textContent = resultat.length === 0 ? 'Aucun résultat' : `${resultat.length} produit(s)`
}

recherche.addEventListener('input', actualiser)
categorie.addEventListener('change', actualiser)
tri.addEventListener('change', actualiser)
ordre.addEventListener('change', actualiser)

chargerProduits()

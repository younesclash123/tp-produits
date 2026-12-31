import fs from 'node:fs/promises'

const URL_API = 'https://dummyjson.com/products?limit=0'
const FICHIER = './data/products.json'

const response = await fetch(URL_API)
if (!response.ok) {
  throw new Error(`Erreur HTTP ${response.status}`)
}

const data = await response.json()
const products = data.products
await fs.writeFile(FICHIER, JSON.stringify(products, null, 2), 'utf-8')
console.log(`${products.length} produits enregistrés dans ${FICHIER}`)

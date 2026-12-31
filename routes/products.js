import express from 'express'
import fs from 'node:fs/promises'

const router = express.Router()
const FICHIER = './data/products.json'

async function readProducts() {
  const texte = await fs.readFile(FICHIER, 'utf-8')
  return JSON.parse(texte)
}

async function writeProducts(products) {
  await fs.writeFile(FICHIER, JSON.stringify(products, null, 2), 'utf-8')
}

router.get('/', async (req, res) => {
  const products = await readProducts()
  res.json(products)
})

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const products = await readProducts()
  const product = products.find(p => p.id === id)
  if (!product) {
    return res.status(404).json({ message: 'Produit introuvable' })
  }
  res.json(product)
})

router.post('/', async (req, res) => {
  const body = req.body ?? {}

  if (!body.title || body.price === undefined || body.price === null || body.price === '') {
    return res.status(400).json({ message: 'Les champs title et price sont obligatoires' })
  }

  const products = await readProducts()
  const maxId = Math.max(0, ...products.map(p => p.id))

  const newProduct = {
    ...body,
    id: maxId + 1
  }
  products.push(newProduct)
  await writeProducts(products)
  res.status(201).json(newProduct)
})

router.patch('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const products = await readProducts()

  const index = products.findIndex(p => p.id === id)
  if (index === -1) {
    return res.status(404).json({ message: 'Produit introuvable' })
  }

  const updated = {
    ...products[index],
    ...(req.body ?? {}),
    id
  }
  products[index] = updated
  await writeProducts(products)
  res.json(updated)
})

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const products = await readProducts()

  const filtered = products.filter(p => p.id !== id)
  if (filtered.length === products.length) {
    return res.status(404).json({ message: 'Produit introuvable' })
  }

  await writeProducts(filtered)
  res.status(204).end()
})

export default router

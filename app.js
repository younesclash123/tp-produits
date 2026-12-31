import express from 'express'
import productsRouter from './routes/products.js'

const app = express()
const PORT = 3000

app.use(express.json())
app.use(express.static('public'))
app.use('/products', productsRouter)

app.listen(PORT, () => {
  console.log(`Serveur démarré : http://localhost:${PORT}`)
})

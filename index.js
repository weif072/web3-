import express from 'express'
import cors from 'cors'
import bodyParser from 'body-parser'
import { initDatabase } from './config/database.js'
import productRoutes from './routes/products.js'
import pageRoutes from './routes/pages.js'
import videoRoutes from './routes/videos.js'
import homeConfigRoutes from './routes/homeConfig.js'
import settingsRoutes from './routes/settings.js'

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(cors())
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))

// Initialize Database
initDatabase()

// Routes
app.use('/api/products', productRoutes)
app.use('/api/pages', pageRoutes)
app.use('/api/videos', videoRoutes)
app.use('/api/home-config', homeConfigRoutes)
app.use('/api/settings', settingsRoutes)

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' })
})

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ code: 404, message: 'Not Found' })
})

// Error Handler
app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ code: 500, message: 'Internal Server Error', error: err.message })
})

app.listen(PORT, () => {
  console.log(`✅ Server is running on http://localhost:${PORT}`)
  console.log(`📝 API Documentation:`)
  console.log(`   Products: GET /api/products`)
  console.log(`   Pages: GET /api/pages`)
  console.log(`   Videos: GET /api/videos`)
  console.log(`   HomeConfig: GET /api/home-config`)
  console.log(`   Settings: GET /api/settings`)
})

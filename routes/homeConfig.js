import express from 'express'
import { getDB } from '../config/database.js'
import { successResponse, errorResponse, dbAll, dbGet, dbRun } from '../utils/response.js'

const router = express.Router()
const db = getDB()

const BASIC_INFO_KEY = 'basic_info'

const defaultBasicInfo = {
  heroTitle: '一杯好茶',
  heroSubtitle: '用心做好每一杯茶',
  heroButtonText: '浏览产品',
  heroButtonLink: '/web/products',
  heroMediaType: 'banner',
  heroVideoUrl: '',
  heroVideoPoster: '',
  brandModules: [
    {
      title: '品牌主张',
      content: '让当代茶饮回归茶本身，以稳定品质传递温和、真实、可持续的生活方式。'
    },
    {
      title: '品牌价值观',
      content: '真材实料、长期主义、诚实沟通，用稳定品质建立长期信任。'
    },
    {
      title: '品牌愿景',
      content: '成为更具东方审美与国际表达力的新式茶饮品牌，让好茶走进更多人的日常。'
    },
    {
      title: '市场定位',
      content: '面向追求质感生活的城市消费者，提供兼具风味层次与空间体验的精品茶饮。'
    }
  ]
}

const normalizeBasicInfo = (raw) => {
  const brandModules = Array.isArray(raw?.brandModules) ? raw.brandModules.slice(0, 4) : []
  while (brandModules.length < 4) {
    brandModules.push({ title: '', content: '' })
  }

  return {
    ...defaultBasicInfo,
    ...(raw || {}),
    heroMediaType: raw?.heroMediaType === 'video' ? 'video' : 'banner',
    brandModules
  }
}

const readBasicInfo = async () => {
  const row = await dbGet(db, 'SELECT config_value FROM home_config WHERE config_key = ?', [BASIC_INFO_KEY])
  if (!row || !row.config_value) {
    return defaultBasicInfo
  }

  try {
    return normalizeBasicInfo(JSON.parse(row.config_value))
  } catch (error) {
    return defaultBasicInfo
  }
}

// 获取所有首页配置
router.get('/', async (req, res) => {
  try {
    const banners = await dbAll(
      db,
      'SELECT id, title, image_url AS imageUrl, link, `order`, created_at AS createdAt FROM banners ORDER BY `order`'
    )
    const hotProducts = await dbAll(
      db,
      'SELECT id, product_name AS productName, product_name AS name, description, image, price, `order`, created_at AS createdAt FROM hot_products ORDER BY `order`'
    )
    const newProducts = await dbAll(
      db,
      'SELECT id, product_name AS productName, product_name AS name, description, image, launch_date AS launchDate, created_at AS createdAt FROM new_products'
    )
    const activities = await dbAll(
      db,
      'SELECT id, title, description, start_date AS startDate, end_date AS endDate, created_at AS createdAt FROM activities'
    )
    const basicInfo = await readBasicInfo()
    
    const config = {
      banners: banners || [],
      hotProducts: hotProducts || [],
      newProducts: newProducts || [],
      activities: activities || [],
      basicInfo
    }
    
    res.json(successResponse(config))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

router.get('/basic-info', async (req, res) => {
  try {
    const basicInfo = await readBasicInfo()
    res.json(successResponse(basicInfo))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

router.put('/basic-info', async (req, res) => {
  try {
    const basicInfo = normalizeBasicInfo(req.body)
    const payload = JSON.stringify(basicInfo)
    const existing = await dbGet(db, 'SELECT id FROM home_config WHERE config_key = ?', [BASIC_INFO_KEY])

    if (existing) {
      await dbRun(
        db,
        'UPDATE home_config SET config_value = ?, updated_at = CURRENT_TIMESTAMP WHERE config_key = ?',
        [payload, BASIC_INFO_KEY]
      )
    } else {
      await dbRun(
        db,
        'INSERT INTO home_config (config_key, config_value) VALUES (?, ?)',
        [BASIC_INFO_KEY, payload]
      )
    }

    res.json(successResponse(null, '首页基础信息更新成功'))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

// Banner 相关
router.post('/banners', async (req, res) => {
  try {
    let { title, imageUrl, image_url, link, order } = req.body
    imageUrl = imageUrl || image_url
    // 清理imageUrl字段
    if (imageUrl && typeof imageUrl === 'string') {
      imageUrl = imageUrl.replace(/^\"+|\"+$/g, '').trim()
    }
    const result = await dbRun(
      db,
      'INSERT INTO banners (title, image_url, link, `order`) VALUES (?, ?, ?, ?)',
      [title, imageUrl, link || '', order || 1]
    )
    res.json(successResponse({ id: result.id }, 'Banner 创建成功'))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

router.put('/banners/:id', async (req, res) => {
  try {
    let { title, imageUrl, image_url, link, order } = req.body
    imageUrl = imageUrl || image_url
    // 清理imageUrl字段
    if (imageUrl && typeof imageUrl === 'string') {
      imageUrl = imageUrl.replace(/^\"+|\"+$/g, '').trim()
    }
    await dbRun(
      db,
      'UPDATE banners SET title = ?, image_url = ?, link = ?, `order` = ? WHERE id = ?',
      [title, imageUrl, link, order, req.params.id]
    )
    res.json(successResponse(null, 'Banner 更新成功'))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

router.delete('/banners/:id', async (req, res) => {
  try {
    await dbRun(db, 'DELETE FROM banners WHERE id = ?', [req.params.id])
    res.json(successResponse(null, 'Banner 删除成功'))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

// 热销产品相关
router.post('/hot-products', async (req, res) => {
  try {
    let { productName, product_name, description, image, price, order } = req.body
    productName = productName || product_name
    // 清理image字段
    if (image && typeof image === 'string') {
      image = image.replace(/^\"+|\"+$/g, '').trim()
    }
    const result = await dbRun(
      db,
      'INSERT INTO hot_products (product_name, description, image, price, `order`) VALUES (?, ?, ?, ?, ?)',
      [productName, description || '', image || '', price || 0, order || 1]
    )
    res.json(successResponse({ id: result.id }, '热销产品创建成功'))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

router.put('/hot-products/:id', async (req, res) => {
  try {
    let { productName, product_name, description, image, price, order } = req.body
    productName = productName || product_name
    // 清理image字段
    if (image && typeof image === 'string') {
      image = image.replace(/^\"+|\"+$/g, '').trim()
    }
    await dbRun(
      db,
      'UPDATE hot_products SET product_name = ?, description = ?, image = ?, price = ?, `order` = ? WHERE id = ?',
      [productName, description, image, price, order, req.params.id]
    )
    res.json(successResponse(null, '热销产品更新成功'))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

router.delete('/hot-products/:id', async (req, res) => {
  try {
    await dbRun(db, 'DELETE FROM hot_products WHERE id = ?', [req.params.id])
    res.json(successResponse(null, '热销产品删除成功'))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

// 新品相关
router.post('/new-products', async (req, res) => {
  try {
    let { productName, product_name, description, image, launchDate, launch_date } = req.body
    productName = productName || product_name
    launchDate = launchDate || launch_date
    // 清理image字段
    if (image && typeof image === 'string') {
      image = image.replace(/^\"+|\"+$/g, '').trim()
    }
    const result = await dbRun(
      db,
      'INSERT INTO new_products (product_name, description, image, launch_date) VALUES (?, ?, ?, ?)',
      [productName, description || '', image || '', launchDate || new Date().toISOString().split('T')[0]]
    )
    res.json(successResponse({ id: result.id }, '新品创建成功'))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

router.put('/new-products/:id', async (req, res) => {
  try {
    let { productName, product_name, description, image, launchDate, launch_date } = req.body
    productName = productName || product_name
    launchDate = launchDate || launch_date
    // 清理image字段
    if (image && typeof image === 'string') {
      image = image.replace(/^\"+|\"+$/g, '').trim()
    }
    await dbRun(
      db,
      'UPDATE new_products SET product_name = ?, description = ?, image = ?, launch_date = ? WHERE id = ?',
      [productName, description, image, launchDate, req.params.id]
    )
    res.json(successResponse(null, '新品更新成功'))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

router.delete('/new-products/:id', async (req, res) => {
  try {
    await dbRun(db, 'DELETE FROM new_products WHERE id = ?', [req.params.id])
    res.json(successResponse(null, '新品删除成功'))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

// 活动相关
router.post('/activities', async (req, res) => {
  try {
    const { title, description, startDate, endDate, start_date, end_date } = req.body
    const result = await dbRun(
      db,
      'INSERT INTO activities (title, description, start_date, end_date) VALUES (?, ?, ?, ?)',
      [title, description || '', startDate || start_date || '', endDate || end_date || '']
    )
    res.json(successResponse({ id: result.id }, '活动创建成功'))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

router.put('/activities/:id', async (req, res) => {
  try {
    const { title, description, startDate, endDate, start_date, end_date } = req.body
    await dbRun(
      db,
      'UPDATE activities SET title = ?, description = ?, start_date = ?, end_date = ? WHERE id = ?',
      [title, description, startDate || start_date, endDate || end_date, req.params.id]
    )
    res.json(successResponse(null, '活动更新成功'))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

router.delete('/activities/:id', async (req, res) => {
  try {
    await dbRun(db, 'DELETE FROM activities WHERE id = ?', [req.params.id])
    res.json(successResponse(null, '活动删除成功'))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

export default router

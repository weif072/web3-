import express from 'express'
import { getDB } from '../config/database.js'
import { successResponse, errorResponse, dbAll, dbGet, dbRun } from '../utils/response.js'

const router = express.Router()
const db = getDB()

// 获取所有产品
router.get('/', async (req, res) => {
  try {
    const products = await dbAll(db, 'SELECT * FROM products ORDER BY id DESC')
    res.json(successResponse(products))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

// 获取单个产品
router.get('/:id', async (req, res) => {
  try {
    const product = await dbGet(db, 'SELECT * FROM products WHERE id = ?', [req.params.id])
    if (!product) {
      return res.status(404).json(errorResponse('产品不存在', 404))
    }
    res.json(successResponse(product))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

// 新增产品
router.post('/', async (req, res) => {
  try {
    let { name, price, status, description, image, category } = req.body
    if (!name || !price) {
      return res.status(400).json(errorResponse('缺少必要参数', 400))
    }
    
    // 清理image字段，去除多余的转义引号
    if (image && typeof image === 'string') {
      image = image.replace(/^\"+|\"+$/g, '').trim()
    }
    
    const result = await dbRun(
      db,
      'INSERT INTO products (name, price, status, description, image, category) VALUES (?, ?, ?, ?, ?, ?)',
      [name, price, status || '上架', description || '', image || '', category || '其他']
    )
    
    res.json(successResponse({ id: result.id, name, price, status, description, image, category }, '产品创建成功', 200))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

// 编辑产品
router.put('/:id', async (req, res) => {
  try {
    let { name, price, status, description, image, category } = req.body
    
    // 清理image字段，去除多余的转义引号
    if (image && typeof image === 'string') {
      image = image.replace(/^\"+|\"+$/g, '').trim()
    }
    
    const result = await dbRun(
      db,
      'UPDATE products SET name = ?, price = ?, status = ?, description = ?, image = ?, category = ? WHERE id = ?',
      [name, price, status, description, image, category, req.params.id]
    )
    
    if (result.changes === 0) {
      return res.status(404).json(errorResponse('产品不存在', 404))
    }
    
    res.json(successResponse(null, '产品更新成功', 200))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

// 删除产品
router.delete('/:id', async (req, res) => {
  try {
    const result = await dbRun(db, 'DELETE FROM products WHERE id = ?', [req.params.id])
    
    if (result.changes === 0) {
      return res.status(404).json(errorResponse('产品不存在', 404))
    }
    
    res.json(successResponse(null, '产品删除成功', 200))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

export default router

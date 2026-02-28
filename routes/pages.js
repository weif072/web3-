import express from 'express'
import { getDB } from '../config/database.js'
import { successResponse, errorResponse, dbAll, dbGet, dbRun } from '../utils/response.js'

const router = express.Router()
const db = getDB()

// 获取所有页面
router.get('/', async (req, res) => {
  try {
    const pages = await dbAll(db, 'SELECT * FROM pages ORDER BY id DESC')
    res.json(successResponse(pages))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

// 获取单个页面
router.get('/:id', async (req, res) => {
  try {
    const page = await dbGet(db, 'SELECT * FROM pages WHERE id = ?', [req.params.id])
    if (!page) {
      return res.status(404).json(errorResponse('页面不存在', 404))
    }
    res.json(successResponse(page))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

// 新增页面
router.post('/', async (req, res) => {
  try {
    const { title, slug, content, status } = req.body
    if (!title || !slug) {
      return res.status(400).json(errorResponse('缺少必要参数', 400))
    }
    
    const result = await dbRun(
      db,
      'INSERT INTO pages (title, slug, content, status) VALUES (?, ?, ?, ?)',
      [title, slug, content || '', status || 'draft']
    )
    
    res.json(successResponse({ id: result.id, title, slug, content, status }, '页面创建成功', 200))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

// 编辑页面
router.put('/:id', async (req, res) => {
  try {
    const { title, slug, content, status } = req.body
    
    const result = await dbRun(
      db,
      'UPDATE pages SET title = ?, slug = ?, content = ?, status = ? WHERE id = ?',
      [title, slug, content, status, req.params.id]
    )
    
    if (result.changes === 0) {
      return res.status(404).json(errorResponse('页面不存在', 404))
    }
    
    res.json(successResponse(null, '页面更新成功', 200))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

// 删除页面
router.delete('/:id', async (req, res) => {
  try {
    const result = await dbRun(db, 'DELETE FROM pages WHERE id = ?', [req.params.id])
    
    if (result.changes === 0) {
      return res.status(404).json(errorResponse('页面不存在', 404))
    }
    
    res.json(successResponse(null, '页面删除成功', 200))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

export default router

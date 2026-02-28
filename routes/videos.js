import express from 'express'
import { getDB } from '../config/database.js'
import { successResponse, errorResponse, dbAll, dbGet, dbRun } from '../utils/response.js'

const router = express.Router()
const db = getDB()

// 获取所有视频
router.get('/', async (req, res) => {
  try {
    const videos = await dbAll(db, 'SELECT * FROM videos ORDER BY id DESC')
    res.json(successResponse(videos))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

// 获取单个视频
router.get('/:id', async (req, res) => {
  try {
    const video = await dbGet(db, 'SELECT * FROM videos WHERE id = ?', [req.params.id])
    if (!video) {
      return res.status(404).json(errorResponse('视频不存在', 404))
    }
    res.json(successResponse(video))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

// 新增视频
router.post('/', async (req, res) => {
  try {
    const { title, url, thumbnail, description, duration, status } = req.body
    if (!title || !url) {
      return res.status(400).json(errorResponse('缺少必要参数', 400))
    }
    
    const result = await dbRun(
      db,
      'INSERT INTO videos (title, url, thumbnail, description, duration, status) VALUES (?, ?, ?, ?, ?, ?)',
      [title, url, thumbnail || '', description || '', duration || 0, status || 'draft']
    )
    
    res.json(successResponse({ id: result.id, title, url }, '视频创建成功', 200))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

// 编辑视频
router.put('/:id', async (req, res) => {
  try {
    const { title, url, thumbnail, description, duration, status } = req.body
    
    const result = await dbRun(
      db,
      'UPDATE videos SET title = ?, url = ?, thumbnail = ?, description = ?, duration = ?, status = ? WHERE id = ?',
      [title, url, thumbnail, description, duration, status, req.params.id]
    )
    
    if (result.changes === 0) {
      return res.status(404).json(errorResponse('视频不存在', 404))
    }
    
    res.json(successResponse(null, '视频更新成功', 200))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

// 删除视频
router.delete('/:id', async (req, res) => {
  try {
    const result = await dbRun(db, 'DELETE FROM videos WHERE id = ?', [req.params.id])
    
    if (result.changes === 0) {
      return res.status(404).json(errorResponse('视频不存在', 404))
    }
    
    res.json(successResponse(null, '视频删除成功', 200))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

export default router

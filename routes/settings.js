import express from 'express'
import { getDB } from '../config/database.js'
import { successResponse, errorResponse, dbGet, dbRun } from '../utils/response.js'

const router = express.Router()
const db = getDB()

// 获取设置
router.get('/', async (req, res) => {
  try {
    const settings = await dbGet(db, 'SELECT * FROM settings LIMIT 1')
    if (!settings) {
      // 如果没有设置记录，创建默认记录
      await dbRun(
        db,
        'INSERT INTO settings (site_name, site_description, contact_email, contact_phone, site_url) VALUES (?, ?, ?, ?, ?)',
        ['CMS System', 'Content Management System', 'admin@example.com', '400-123-4567', 'https://example.com']
      )
      return res.json(successResponse({
        siteName: 'CMS System',
        siteDescription: 'Content Management System',
        contactEmail: 'admin@example.com',
        contactPhone: '400-123-4567',
        siteUrl: 'https://example.com',
        icpNumber: ''
      }))
    }
    
    res.json(successResponse({
      siteName: settings.site_name,
      siteDescription: settings.site_description,
      contactEmail: settings.contact_email,
      contactPhone: settings.contact_phone,
      siteUrl: settings.site_url,
      icpNumber: settings.icp_number
    }))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

// 更新设置
router.put('/', async (req, res) => {
  try {
    const { siteName, siteDescription, contactEmail, contactPhone, siteUrl, icpNumber } = req.body
    
    const existing = await dbGet(db, 'SELECT id FROM settings LIMIT 1')
    
    if (existing) {
      await dbRun(
        db,
        'UPDATE settings SET site_name = ?, site_description = ?, contact_email = ?, contact_phone = ?, site_url = ?, icp_number = ? WHERE id = ?',
        [siteName, siteDescription, contactEmail, contactPhone, siteUrl, icpNumber, existing.id]
      )
    } else {
      await dbRun(
        db,
        'INSERT INTO settings (site_name, site_description, contact_email, contact_phone, site_url, icp_number) VALUES (?, ?, ?, ?, ?, ?)',
        [siteName, siteDescription, contactEmail, contactPhone, siteUrl, icpNumber]
      )
    }
    
    res.json(successResponse(null, '设置更新成功'))
  } catch (error) {
    res.status(500).json(errorResponse(error.message, 500))
  }
})

export default router

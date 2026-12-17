require('dotenv').config()
const express = require('express')
const cors = require('cors')
const crypto = require('crypto')

const app = express()
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

const PORT = process.env.PORT || 5000
const FRONTEND_URL = (process.env.FRONTEND_URL || 'http://localhost:8443').replace(/\/$/, '')
const BILLDESK_UAT_URL = 'https://uat1.billdesk.com/u2/payments/ve1_2/orders/create'
const BACKEND_VERSION = 'vaalzo-billdesk-real-uat-v1'

function envValue(...names) {
  for (const name of names) {
    const value = process.env[name]?.trim()
    if (value) return value
  }
  return ''
}

const MERCHANT_ID = envValue('BILLDESK_MERCHANT_ID', 'BILLDESK_MERCID', 'MERCID')
const CLIENT_ID = envValue('BILLDESK_CLIENT_ID', 'BILLDESK_CLIENTID', 'CLIENT_ID')
const ENCRYPTION_CLIENT_ID = envValue('BILLDESK_ENCRYPTION_CLIENT_ID') || CLIENT_ID
const SIGNING_CLIENT_ID = envValue('BILLDESK_SIGNING_CLIENT_ID') || CLIENT_ID

// BillDesk labels: "Encryption Password" -> ENCRYPTION_KEY,
// "Signing Password" -> SECRET_KEY. Indha rendu values-um swap aaga koodadhu.
const SECRET_KEY = envValue(
  'BILLDESK_SECRET_KEY',
  'BILLDESK_SIGNING_KEY',
  'BILLDESK_SIGNING_PASSWORD',
)
const ENCRYPTION_KEY = envValue(
  'BILLDESK_ENCRYPTION_KEY',
  'BILLDESK_ENCRYPTION_PASSWORD',
)

const KEY_ID = envValue('BILLDESK_KEY_ID', 'BILLDESK_KID', 'KEY_ID')
const ENCRYPTION_KEY_ID = envValue('BILLDESK_ENCRYPTION_KEY_ID') || KEY_ID
const SIGNING_KEY_ID = envValue('BILLDESK_SIGNING_KEY_ID') || KEY_ID
const ITEM_CODE = envValue('BILLDESK_ITEM_CODE') || 'DIRECT'

function configStatus() {
  const missing = []
  if (!MERCHANT_ID) missing.push('BILLDESK_MERCHANT_ID')
  if (!ENCRYPTION_CLIENT_ID) missing.push('BILLDESK_CLIENT_ID')
  if (!SIGNING_CLIENT_ID) missing.push('BILLDESK_CLIENT_ID')
  if (!ENCRYPTION_KEY) missing.push('BILLDESK_ENCRYPTION_KEY')
  if (!SECRET_KEY) missing.push('BILLDESK_SECRET_KEY')
  if (!ENCRYPTION_KEY_ID) missing.push('BILLDESK_KEY_ID')
  if (!SIGNING_KEY_ID) missing.push('BILLDESK_KEY_ID')

  return {
    version: BACKEND_VERSION,
    environment: 'UAT_SANDBOX',
    configured: missing.length === 0,
    missing: [...new Set(missing)],
    merchantIdLength: MERCHANT_ID.length,
    clientIdLength: CLIENT_ID.length,
    encryptionClientIdLength: ENCRYPTION_CLIENT_ID.length,
    signingClientIdLength: SIGNING_CLIENT_ID.length,
    keyIdLength: KEY_ID.length,
    encryptionKeyIdLength: ENCRYPTION_KEY_ID.length,
    signingKeyIdLength: SIGNING_KEY_ID.length,
    encryptionKeyLength: Buffer.byteLength(ENCRYPTION_KEY, 'utf8'),
    signingKeyLength: Buffer.byteLength(SECRET_KEY, 'utf8'),
    itemCode: ITEM_CODE,
  }
}

function base64Url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
}

function signJWS(payload, clientId, keyId, secretKey) {
  const header = { alg: 'HS256', clientid: clientId, kid: keyId }
  const encodedHeader = base64Url(JSON.stringify(header))
  const encodedPayload = base64Url(payload)
  const signature = crypto
    .createHmac('sha256', secretKey)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
  return `${encodedHeader}.${encodedPayload}.${signature}`
}

function encryptionSettings(encryptionKey, enc) {
  const key = Buffer.from(encryptionKey, 'utf8')

  if (enc === 'A128GCM' || (!enc && key.length === 16)) {
    return { enc: 'A128GCM', algorithm: 'aes-128-gcm', key: key.subarray(0, 16) }
  }
  if (enc === 'A256GCM' || (!enc && key.length === 32)) {
    return { enc: 'A256GCM', algorithm: 'aes-256-gcm', key: key.subarray(0, 32) }
  }

  throw new Error(`BillDesk encryption key must be 16 or 32 bytes; current length is ${key.length}.`)
}

function encryptJWE(plainText, clientId, keyId, encryptionKey) {
  const settings = encryptionSettings(encryptionKey)
  const header = { alg: 'dir', enc: settings.enc, clientid: clientId, kid: keyId }
  const encodedHeader = base64Url(JSON.stringify(header))
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv(settings.algorithm, settings.key, iv)
  cipher.setAAD(Buffer.from(encodedHeader, 'ascii'))
  const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return `${encodedHeader}..${base64Url(iv)}.${base64Url(encrypted)}.${base64Url(tag)}`
}

function decryptJWE(jweToken, encryptionKey) {
  const [encodedHeader, , encodedIv, encodedCiphertext, encodedTag] = jweToken.split('.')
  const header = JSON.parse(Buffer.from(encodedHeader, 'base64url').toString('utf8'))
  const settings = encryptionSettings(encryptionKey, header.enc)
  const iv = Buffer.from(encodedIv, 'base64url')
  const ciphertext = Buffer.from(encodedCiphertext, 'base64url')
  const tag = Buffer.from(encodedTag, 'base64url')
  const decipher = crypto.createDecipheriv(settings.algorithm, settings.key, iv)
  decipher.setAAD(Buffer.from(encodedHeader, 'ascii'))
  decipher.setAuthTag(tag)
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8')
}

function decodeBillDeskResponse(rawText, encryptionKey) {
  try {
    let text = rawText.trim()
    let parts = text.split('.')
    if (parts.length === 3) {
      text = Buffer.from(parts[1], 'base64url').toString('utf8')
      parts = text.split('.')
    }
    if (parts.length === 5 && encryptionKey) {
      text = decryptJWE(text, encryptionKey)
      parts = text.split('.')
      if (parts.length === 3) {
        text = Buffer.from(parts[1], 'base64url').toString('utf8')
      }
    }
    return JSON.parse(text)
  } catch {
    return null
  }
}

app.get('/api/health', (_req, res) => {
  const status = configStatus()

  // Local UAT diagnosis-ku lengths/missing names mattum. Secret values illa.
  // Production-la detailed config expose panna maatom.
  if (process.env.NODE_ENV === 'production') {
    return res.json({ ok: true, version: status.version, configured: status.configured })
  }
  return res.json({ ok: true, ...status })
})

app.post('/api/billdesk/create-order', async (req, res) => {
  const { amount, customerName, phone, customerEmail } = req.body || {}

  if (!amount || Number(amount) <= 0) {
    return res.status(400).json({ message: 'Invalid order amount.' })
  }

  const status = configStatus()
  if (!status.configured) {
    console.error('BillDesk config missing:', status.missing.join(', '))
    return res.status(500).json({
      message: `BillDesk config missing: ${status.missing.join(', ')}. Check server .env variable names.`,
      missing: status.missing,
    })
  }

  const orderId = `VAAL${Date.now()}`
  const traceId = `VAALTRACE${Date.now()}`
  const now = new Date(Date.now() + 5.5 * 60 * 60 * 1000)
    .toISOString()
    .replace(/\.\d{3}Z$/, '+05:30')
  const customerIp = (req.ip || '127.0.0.1')
    .replace(/^::ffff:/, '')
    .replace(/^::1$/, '127.0.0.1')

  const payload = {
    mercid: MERCHANT_ID,
    orderid: orderId,
    amount: Number(amount).toFixed(2),
    order_date: now,
    currency: '356',
    ru: `${req.protocol}://${req.get('host')}/api/billdesk/callback`,
    additional_info: {
      additional_info1: customerName || 'VAALZO Customer',
      additional_info2: phone || '0000000000',
      additional_info3: customerEmail || '',
    },
    itemcode: ITEM_CODE,
    device: {
      init_channel: 'internet',
      ip: customerIp,
      user_agent: req.get('user-agent') || 'Mozilla/5.0',
      accept_header: req.get('accept') || 'text/html',
    },
  }

  try {
    // BillDesk order: first ENCRYPT JSON, then SIGN encrypted request.
    const encrypted = encryptJWE(
      JSON.stringify(payload),
      ENCRYPTION_CLIENT_ID,
      ENCRYPTION_KEY_ID,
      ENCRYPTION_KEY,
    )
    const requestBody = signJWS(
      encrypted,
      SIGNING_CLIENT_ID,
      SIGNING_KEY_ID,
      SECRET_KEY,
    )

    const bdRes = await fetch(BILLDESK_UAT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/jose',
        Accept: 'application/jose',
        'BD-Traceid': traceId,
        'BD-Timestamp': `${Math.floor(Date.now() / 1000)}`,
      },
      body: requestBody,
    })

    const rawText = await bdRes.text()
    const decoded = decodeBillDeskResponse(rawText, ENCRYPTION_KEY)
    if (!bdRes.ok) {
      console.error(
        'BillDesk UAT Create Order failed:',
        bdRes.status,
        decoded?.error_code || '',
        decoded?.error_type || '',
        decoded?.message || '',
        `traceId=${traceId}`,
      )
      return res.status(bdRes.status).json({
        message: 'BillDesk UAT Create Order failed.',
        traceId,
        details: decoded || rawText,
      })
    }

    const authLink = decoded?.links?.find((l) => l.rel === 'redirect')
    const rdata = authLink?.parameters?.rdata || decoded?.rdata || ''
    const href = authLink?.href || 'https://uat1.billdesk.com/u2/web/v1_2/embeddedsdk'

    if (!decoded?.bdorderid || !rdata) {
      console.error('BillDesk UAT: missing bdorderid/rdata in response', `traceId=${traceId}`)
      return res.status(502).json({
        message: 'BillDesk order created but redirect data missing. Check backend terminal.',
        traceId,
      })
    }

    return res.json({
      merchantId: MERCHANT_ID,
      bdorderid: decoded.bdorderid,
      rdata,
      href,
      orderId,
    })
  } catch (err) {
    console.error('BillDesk UAT error:', err)
    return res.status(500).json({ message: err.message || 'Failed to connect to BillDesk UAT.' })
  }
})

function verifyJWS(jwsToken, secretKey) {
  const parts = jwsToken.split('.')
  if (parts.length !== 3 || !secretKey) return false
  const expected = crypto
    .createHmac('sha256', secretKey)
    .update(`${parts[0]}.${parts[1]}`)
    .digest()
  const actual = Buffer.from(parts[2], 'base64url')
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected)
}

// BillDesk transaction_response create-order response mariye
// signed + encrypted JOSE format-la varum. Pazhaya code split('.')[1]-a
// direct JSON-nu parse panna try pannuchu, adhu fail aagi success payment-um
// "failed" nu kaatum. Ipo decodeBillDeskResponse use panni correct-a open pandrom.
app.post('/api/billdesk/callback', (req, res) => {
  const { transaction_response } = req.body || {}
  try {
    if (transaction_response) {
      const signatureOk = verifyJWS(transaction_response, SECRET_KEY)
      const payload = decodeBillDeskResponse(transaction_response, ENCRYPTION_KEY)
      if (payload) {
        const isSuccess =
          payload?.transaction_error_type === 'success' || payload?.auth_status === '0300'
        const orderId = payload?.orderid || ''
        // Safe log mattum: order id + status. Secret/rdata log panna maatom.
        console.log(
          'BillDesk callback:',
          `orderId=${orderId}`,
          `auth_status=${payload?.auth_status || ''}`,
          `type=${payload?.transaction_error_type || ''}`,
          `signature=${signatureOk ? 'ok' : 'check'}`,
        )
        // Production-la signature ok illana order confirm panna koodadhu.
        // UAT learning-kaga ipo result-a kaatrom, terminal-la signature=check varum.
        return res.redirect(
          `${FRONTEND_URL}/?payment=${isSuccess ? 'success' : 'failed'}&orderId=${encodeURIComponent(orderId)}`,
        )
      }
      console.error('BillDesk callback: response decode aagala. Terminal-la vera error iruka-nu paaru.')
    }
  } catch (err) {
    console.error('Callback parse error:', err.message)
  }
  return res.redirect(`${FRONTEND_URL}/?payment=failed`)
})

app.listen(PORT, () => {
  console.log(`VAALZO BillDesk REAL UAT Server running on http://localhost:${PORT}`)
  console.log('BillDesk safe config check:', JSON.stringify(configStatus()))
})

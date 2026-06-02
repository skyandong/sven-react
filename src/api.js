const BASE = '/api/v1'

let authToken = null

export function setToken(token) {
  authToken = token
}

export function getToken() {
  return authToken
}

async function request(url, { method, body, ...rest } = {}) {
  const headers = {}
  const isFormData = body instanceof FormData

  if (!isFormData) {
    headers['Content-Type'] = 'application/json'
    if (typeof body === 'object' && body !== null) {
      body = JSON.stringify(body)
    }
  }
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`
  }

  const res = await fetch(`${BASE}${url}`, {
    method: method || 'GET',
    headers,
    body,
    ...rest,
  })

  const data = await res.json()

  if (data.code !== 0) {
    throw new Error(data.message || '请求失败')
  }

  return data.data
}

export function login({ loginType, regionCode, phone, password, verifyCode }) {
  return request('/account/login', {
    method: 'POST',
    body: {
      login_type: loginType,
      region_code: regionCode,
      phone,
      password,
      verify_code: verifyCode,
    },
  })
}

export function sendVerifyCode({ regionCode, phone, scene }) {
  return request('/sms/verify-code', {
    method: 'POST',
    body: {
      region_code: regionCode,
      phone,
      scene,
    },
  })
}

export function createRecruitFromVoice(audioBlob, format) {
  const formData = new FormData()
  formData.append('audio_data', audioBlob, `recording.${format}`)
  formData.append('audio_format', format)

  return request('/recruit/voice', {
    method: 'POST',
    body: formData,
  })
}

export function updateRecruitDraft(draftId, draft) {
  return request(`/recruit/draft/${draftId}`, {
    method: 'PUT',
    body: {
      topic: draft.topic,
      content: draft.content,
      tags: draft.tags,
      game: draft.game,
      slots: draft.slots,
      requirement: draft.requirement,
    },
  })
}

export function modifyDraftByVoice(draftId, audioBlob, format) {
  const formData = new FormData()
  formData.append('audio_data', audioBlob, `recording.${format}`)
  formData.append('audio_format', format)

  return request(`/recruit/draft/${draftId}/voice`, {
    method: 'POST',
    body: formData,
  })
}

export function confirmRecruit(draftId) {
  return request(`/recruit/draft/${draftId}/confirm`, {
    method: 'POST',
    body: { draft_id: draftId },
  })
}

export const COUNTRY_TO_REGION = {
  '+86': 'CN',
  '+852': 'HK',
  '+853': 'MO',
  '+886': 'TW',
  '+1': 'US',
  '+81': 'JP',
  '+82': 'KR',
  '+65': 'SG',
  '+60': 'MY',
  '+63': 'PH',
  '+66': 'TH',
  '+91': 'IN',
  '+44': 'GB',
  '+33': 'FR',
  '+49': 'DE',
}

export const LOGIN_TYPE_PASSWORD = 1
export const LOGIN_TYPE_SMS = 2
export const SCENE_LOGIN = 1

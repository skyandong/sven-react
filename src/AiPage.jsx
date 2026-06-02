import { useState, useRef, useCallback } from 'react'
import {
  createRecruitFromVoice,
  updateRecruitDraft,
  modifyDraftByVoice,
  confirmRecruit,
} from './api.js'
import './AiPage.css'

const GAMES = [
  'Dota2', 'CS2', 'LOL', '王者荣耀', '原神',
  '和平精英', 'Valorant', 'Apex', '守望先锋',
]

function AiPage() {
  const [draft, setDraft] = useState(null)
  const [draftId, setDraftId] = useState(null)
  const [recruitId, setRecruitId] = useState(null)
  const [transcribedText, setTranscribedText] = useState('')
  const [errors, setErrors] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const [recording, setRecording] = useState(false)
  const [audioBlob, setAudioBlob] = useState(null)
  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])

  const [editMode, setEditMode] = useState(false)
  const [editDraft, setEditDraft] = useState(null)
  const [editTag, setEditTag] = useState('')

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' })
      mediaRecorderRef.current = recorder
      chunksRef.current = []

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data)
        }
      }

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        setAudioBlob(blob)
        stream.getTracks().forEach((t) => t.stop())
      }

      recorder.start()
      setRecording(true)
      setMessage('正在录音...')
    } catch {
      setMessage('无法访问麦克风，请检查权限')
    }
  }, [])

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop()
      setRecording(false)
      setMessage('录音完成，正在 AI 分析...')
    }
  }, [recording])

  const submitVoice = useCallback(async () => {
    if (!audioBlob) return
    setLoading(true)
    setMessage('AI 正在分析...')
    setErrors([])

    try {
      const result = await createRecruitFromVoice(audioBlob, 'webm')

      setTranscribedText(result.transcribed_text || '')

      if (result.valid && result.draft) {
        setDraft(result.draft)
        setDraftId(result.draft_id)
        setEditDraft({ ...result.draft })
        setMessage('AI 解析成功！请确认或修改招募信息')
      } else {
        setErrors(result.errors || ['AI 无法理解您的输入'])
        setMessage('')
      }
    } catch (err) {
      setErrors([err.message])
      setMessage('')
    } finally {
      setLoading(false)
      setAudioBlob(null)
    }
  }, [audioBlob])

  const voiceModify = useCallback(async () => {
    if (!audioBlob || !draftId) return
    setLoading(true)
    setMessage('AI 正在根据语音修改...')
    setErrors([])

    try {
      const result = await modifyDraftByVoice(draftId, audioBlob, 'webm')

      setDraft(result.draft)
      setEditDraft({ ...result.draft })
      setTranscribedText(result.transcribed_text || '')
      setMessage(`修改完成：${result.diff_summary || '已更新'}`)
    } catch (err) {
      setErrors([err.message])
      setMessage('')
    } finally {
      setLoading(false)
      setAudioBlob(null)
    }
  }, [audioBlob, draftId])

  const handleSaveEdit = useCallback(async () => {
    if (!draftId || !editDraft) return
    setLoading(true)
    setMessage('保存中...')

    try {
      const result = await updateRecruitDraft(draftId, editDraft)
      setDraft(result.draft)
      setEditDraft({ ...result.draft })
      setEditMode(false)
      setMessage('保存成功')
    } catch (err) {
      setErrors([err.message])
    } finally {
      setLoading(false)
    }
  }, [draftId, editDraft])

  const handleConfirm = useCallback(async () => {
    if (!draftId) return
    setLoading(true)
    setMessage('发布中...')

    try {
      const result = await confirmRecruit(draftId)
      setRecruitId(result.recruit_id)
      setMessage(`招募发布成功！ID: ${result.recruit_id}`)
    } catch (err) {
      setErrors([err.message])
    } finally {
      setLoading(false)
    }
  }, [draftId])

  const addTag = () => {
    const tag = editTag.trim()
    if (tag && !editDraft.tags.includes(tag)) {
      setEditDraft((prev) => ({ ...prev, tags: [...prev.tags, tag] }))
    }
    setEditTag('')
  }

  const removeTag = (tag) => {
    setEditDraft((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tag),
    }))
  }

  const startOver = () => {
    setDraft(null)
    setDraftId(null)
    setRecruitId(null)
    setTranscribedText('')
    setErrors([])
    setEditMode(false)
    setEditDraft(null)
    setAudioBlob(null)
    setMessage('')
  }

  return (
    <div className="ai-page">
      <div className="ai-container">
        <h1>🎮 游戏招募</h1>
        <p className="subtitle">用语音说出你的组队需求，AI 帮你生成招募帖</p>

        {recruitId ? (
          <div className="success-card">
            <div className="success-icon">✅</div>
            <h2>发布成功！</h2>
            <p>招募ID：{recruitId}</p>
            <button className="btn btn-primary" onClick={startOver}>
              发布新招募
            </button>
          </div>
        ) : draft ? (
          <div className="draft-section">

            {editMode ? (
              <div className="edit-form">
                <div className="field">
                  <label>标题</label>
                  <input
                    value={editDraft?.topic || ''}
                    onChange={(e) => setEditDraft((prev) => ({ ...prev, topic: e.target.value }))}
                  />
                </div>

                <div className="field">
                  <label>游戏</label>
                  <select
                    value={editDraft?.game || ''}
                    onChange={(e) => setEditDraft((prev) => ({ ...prev, game: e.target.value }))}
                  >
                    {GAMES.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label>需要人数</label>
                  <input
                    type="number"
                    min={1}
                    value={editDraft?.slots || 1}
                    onChange={(e) => setEditDraft((prev) => ({ ...prev, slots: parseInt(e.target.value) || 1 }))}
                  />
                </div>

                <div className="field">
                  <label>内容</label>
                  <textarea
                    rows={4}
                    value={editDraft?.content || ''}
                    onChange={(e) => setEditDraft((prev) => ({ ...prev, content: e.target.value }))}
                  />
                </div>

                <div className="field">
                  <label>要求</label>
                  <textarea
                    rows={2}
                    value={editDraft?.requirement || ''}
                    onChange={(e) => setEditDraft((prev) => ({ ...prev, requirement: e.target.value }))}
                  />
                </div>

                <div className="field">
                  <label>标签</label>
                  <div className="tags-edit">
                    {editDraft?.tags.map((t) => (
                      <span key={t} className="tag">
                        {t}
                        <button type="button" className="tag-remove" onClick={() => removeTag(t)}>×</button>
                      </span>
                    ))}
                    <input
                      className="tag-input"
                      placeholder="添加标签"
                      value={editTag}
                      onChange={(e) => setEditTag(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
                    />
                    <button type="button" className="btn btn-sm" onClick={addTag}>添加</button>
                  </div>
                </div>

                <div className="edit-actions">
                  <button className="btn btn-secondary" onClick={() => { setEditMode(false); setEditDraft({ ...draft }) }}>
                    取消
                  </button>
                  <button className="btn btn-primary" onClick={handleSaveEdit} disabled={loading}>
                    保存
                  </button>
                </div>
              </div>
            ) : (
              <div className="draft-preview">
                <div className="draft-header">
                  <span className={`game-badge ${draft.game}`}>{draft.game}</span>
                  <span className="slots-badge">{draft.slots}人</span>
                </div>
                <h2>{draft.topic}</h2>
                <p className="draft-content">{draft.content}</p>
                {draft.requirement && (
                  <div className="requirement">
                    <strong>要求：</strong>{draft.requirement}
                  </div>
                )}
                <div className="tags">
                  {draft.tags.map((t) => (
                    <span key={t} className="tag">{t}</span>
                  ))}
                </div>
                {transcribedText && (
                  <details className="transcribed">
                    <summary>AI 听到的内容</summary>
                    <p>{transcribedText}</p>
                  </details>
                )}
              </div>
            )}

            {!editMode && (
              <div className="draft-actions">
                <button className="btn btn-secondary" onClick={startOver}>
                  重新来
                </button>
                <button className="btn btn-secondary" onClick={() => { setEditMode(true); setEditDraft({ ...draft }) }}>
                  手动修改
                </button>
                <button
                  className="btn btn-secondary"
                  onMouseDown={startRecording}
                  onMouseUp={stopRecording}
                  onMouseLeave={stopRecording}
                  disabled={recording || loading}
                >
                  {recording ? '🎙️ 录音中...' : '🎤 按住语音修改'}
                </button>
                <button className="btn btn-primary" onClick={handleConfirm} disabled={loading}>
                  确认发布
                </button>
              </div>
            )}

            {audioBlob && !recording && (
              <button className="btn btn-accent" onClick={draftId ? voiceModify : submitVoice} disabled={loading}>
                提交语音
              </button>
            )}
          </div>
        ) : (
          <div className="voice-section">
            <div className={`record-btn ${recording ? 'recording' : ''}`}
              onMouseDown={startRecording}
              onMouseUp={stopRecording}
              onMouseLeave={stopRecording}
            >
              <span className="mic-icon">{recording ? '🎙️' : '🎤'}</span>
              <span>{recording ? '松开停止录音' : '长按开始录音'}</span>
            </div>

            {audioBlob && !recording && (
              <div className="audio-preview">
                <audio src={URL.createObjectURL(audioBlob)} controls />
              </div>
            )}

            {errors.length > 0 && (
              <div className="errors">
                {errors.map((e, i) => (
                  <p key={i} className="error-item">{e}</p>
                ))}
              </div>
            )}

            {audioBlob && !recording && (
              <button className="btn btn-primary btn-large" onClick={submitVoice} disabled={loading}>
                {loading ? 'AI 分析中...' : '提交给 AI 分析'}
              </button>
            )}

            <div className="voice-hint">
              <p>试试说："我在找 Dota2 开黑队友，需要辅助，3000 分以上"</p>
              <p>支持的游戏：{GAMES.join('、')}</p>
            </div>
          </div>
        )}

        {message && !errors.length && (
          <div className="message">{message}</div>
        )}

        {loading && <div className="spinner" />}
      </div>
    </div>
  )
}

export default AiPage

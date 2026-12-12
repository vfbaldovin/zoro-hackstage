// Formele din docs/contract.md (v2.1), verificate pe server/main.py.

export type AgeBand = '18+' | '16-17' | '14-15'
export type Angle = 'center' | 'left' | 'right' | 'up' | 'down'

export interface JoinResponse {
  user_id: string
  token: string
  fan_number: number
  can_search: boolean
}

export interface FrameResponse {
  accepted: boolean
  angles_done: Angle[]
  complete: boolean
}

export type MediaState = 'queued' | 'indexed' | 'error'

export interface MediaResponse {
  media_id: string
  status: MediaState
}

export interface MediaStatus {
  status: MediaState
  faces: number
  taken_at?: string | null
  time_source?: 'phone' | 'file' | 'upload' | null
  error?: string | null
}

export interface Moment {
  media_id: string
  face_id: string
  taken_at: string | null
  time_source: string
  slot: string | null
  stage: string | null
  by_me: boolean
  source: 'fan' | 'photo_corner' | 'cheers_cam' | string
  angles?: string[]
  thumb_url: string
}

export type JobState = 'queued' | 'working' | 'done' | 'no_match' | 'error'

export interface EndCard {
  label: string
  fan_number: number
  stats: string[]
}

export interface Job {
  status: JobState
  progress: number
  pending_media: number
  song?: string | null
  from?: string | null
  to?: string | null
  video_url?: string | null
  poster_url?: string | null
  end_card?: EndCard | null
  moments: Moment[]
  error?: string | null
}

export interface ClipRequest {
  song: string
  vertical: boolean
  from?: string
  to?: string
  exclude_faces: string[]
}

export interface Stats {
  event: string
  users: number
  media: number
  clips_created: number
  clips_shared: number
}

export interface Live {
  energy: number
  phones: number
  push?: { text: string; t: string } | null
}

export interface UploadMeta {
  taken_at?: string
  source?: 'fan' | 'photo_corner' | 'cheers_cam'
}

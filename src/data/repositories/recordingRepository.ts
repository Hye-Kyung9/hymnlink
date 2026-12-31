import collected from '@/data/recordings/collected.json'
import { VIDEO_REVIEWS } from '@/data/recordings/reviews'
import type { CollectedVideo, RecordingVideo } from '@/types/recording.types'

/** 자동으로 모은 영상에 사람이 확인한 결과를 합친다. 잘못된 연결로 확인된 영상은 뺀다. */
const VIDEOS = (collected as CollectedVideo[]).flatMap(
  ({ songId, artistId, videoId, versionType, videoType, isMedley }): RecordingVideo[] => {
    const verificationStatus = VIDEO_REVIEWS[`${songId}/${videoId}`] ?? 'pending'
    if (verificationStatus === 'rejected') return []
    return [{ songId, artistId, videoId, versionType, videoType, isMedley, verificationStatus }]
  },
)

/** 아티스트마다 최근에 올라온 순서다. */
async function findVideos(): Promise<RecordingVideo[]> {
  return VIDEOS
}

export const recordingRepository = { findVideos }

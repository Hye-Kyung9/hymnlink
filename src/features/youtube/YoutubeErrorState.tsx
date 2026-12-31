import { useQueryClient } from '@tanstack/react-query'

import { ErrorState } from '@/components/common/ErrorState'
import { YoutubeError, type YoutubeErrorKind } from '@/utils/youtubeError'
import { YOUTUBE_QUERY_KEY } from '@/features/youtube/useYoutubeVideos'

const MESSAGES: Record<
  YoutubeErrorKind,
  { title: string; description: string; canRetry: boolean }
> = {
  missing_key: {
    title: 'YouTube 영상을 준비하고 있습니다',
    description: 'YouTube 연결을 마치면 워십팀의 새 영상을 볼 수 있습니다.',
    canRetry: false,
  },
  invalid_key: {
    title: 'YouTube에 연결할 수 없습니다',
    description: '서비스의 YouTube 연결 설정에 문제가 있습니다. 관리자가 확인해야 합니다.',
    canRetry: false,
  },
  quota: {
    title: '오늘 YouTube에서 불러올 수 있는 횟수를 모두 썼습니다',
    description:
      '한국 시간으로 매일 오후 4~5시에 다시 채워집니다. 등록된 찬양과 말씀 검색은 그대로 쓸 수 있습니다.',
    canRetry: false,
  },
  network: {
    title: 'YouTube에 연결하지 못했습니다',
    description: '인터넷 연결을 확인하고 다시 시도해 주세요.',
    canRetry: true,
  },
  unavailable: {
    title: '영상을 불러오지 못했습니다',
    description: 'YouTube에 일시적인 문제가 있을 수 있습니다. 잠시 후 다시 시도해 주세요.',
    canRetry: true,
  },
}

interface YoutubeErrorStateProps {
  error: Error
}

export function YoutubeErrorState({ error }: YoutubeErrorStateProps) {
  const queryClient = useQueryClient()
  const { title, description, canRetry } =
    MESSAGES[error instanceof YoutubeError ? error.kind : 'unavailable']

  return (
    <ErrorState
      title={title}
      description={description}
      onRetry={
        canRetry
          ? () => void queryClient.resetQueries({ queryKey: YOUTUBE_QUERY_KEY, type: 'active' })
          : undefined
      }
    />
  )
}

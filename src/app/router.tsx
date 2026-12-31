import { createBrowserRouter } from 'react-router'

import { NotFoundPage } from '@/components/common/NotFoundPage'
import { RouteErrorPage } from '@/components/common/RouteErrorPage'
import { RootLayout } from '@/components/layout/RootLayout'
import { ROUTES } from '@/constants/routes'
import { HomePage } from '@/features/home/HomePage'

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    hydrateFallbackElement: <></>,
    children: [
      { path: ROUTES.HOME, element: <HomePage /> },
      {
        path: ROUTES.BIBLE_SEARCH,
        lazy: async () => ({
          Component: (await import('@/features/bible-search/BibleSearchPage')).BibleSearchPage,
        }),
      },
      {
        path: ROUTES.BIBLE_BOOKS,
        lazy: async () => ({
          Component: (await import('@/features/bible-reader/BibleBooksPage')).BibleBooksPage,
        }),
      },
      {
        path: ROUTES.BIBLE_BOOK,
        lazy: async () => ({
          Component: (await import('@/features/bible-reader/BookChaptersPage')).BookChaptersPage,
        }),
      },
      {
        path: ROUTES.BIBLE_CHAPTER,
        lazy: async () => ({
          Component: (await import('@/features/bible-reader/ChapterPage')).ChapterPage,
        }),
      },
      {
        path: ROUTES.SONG_SEARCH,
        lazy: async () => ({
          Component: (await import('@/features/song-search/SongSearchPage')).SongSearchPage,
        }),
      },
      {
        path: ROUTES.SONG_DETAIL,
        lazy: async () => ({
          Component: (await import('@/features/song-search/SongDetailPage')).SongDetailPage,
        }),
      },
      {
        path: ROUTES.ARTIST,
        lazy: async () => ({
          Component: (await import('@/features/recordings/ArtistPage')).ArtistPage,
        }),
      },
      {
        path: ROUTES.CATEGORIES,
        lazy: async () => ({
          Component: (await import('@/features/categories/CategoriesPage')).CategoriesPage,
        }),
      },
      {
        path: ROUTES.CATEGORY_DETAIL,
        lazy: async () => ({
          Component: (await import('@/features/categories/CategoryDetailPage')).CategoryDetailPage,
        }),
      },
      {
        path: ROUTES.LATEST,
        lazy: async () => ({
          Component: (await import('@/features/youtube/LatestPage')).LatestPage,
        }),
      },
      {
        path: ROUTES.LATEST_VIDEO,
        lazy: async () => ({
          Component: (await import('@/features/youtube/VideoDetailPage')).VideoDetailPage,
        }),
      },
      {
        path: ROUTES.PRIVACY,
        lazy: async () => ({
          Component: (await import('@/features/privacy/PrivacyPage')).PrivacyPage,
        }),
      },
      {
        path: ROUTES.DEVOTIONS,
        lazy: async () => ({
          Component: (await import('@/features/devotion/DevotionRedirect')).DevotionRedirect,
        }),
      },
      {
        path: ROUTES.DEVOTION_DETAIL,
        lazy: async () => ({
          Component: (await import('@/features/devotion/DevotionRedirect')).DevotionRedirect,
        }),
      },
      {
        path: ROUTES.SETLISTS,
        lazy: async () => ({
          Component: (await import('@/features/setlists/SetlistsPage')).SetlistsPage,
        }),
      },
      {
        path: ROUTES.SETLIST_DETAIL,
        lazy: async () => ({
          Component: (await import('@/features/preparation/PreparationEditorPage'))
            .PreparationEditorPage,
        }),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

import type { Href } from 'expo-router';

export type RouteHeaderMeta = {
  title: string;
  showBackButton: boolean;
  fallbackRoute?: Href;
};

type GetRouteHeaderMetaInput = {
  pathname: string;
  noteId?: string;
  canGoBack: boolean;
};

export const NOTES_HOME_ROUTE = '/' satisfies Href;
export const SETTINGS_HOME_ROUTE = '/settings' satisfies Href;

export function getRouteHeaderMeta({
  pathname,
  noteId,
  canGoBack,
}: GetRouteHeaderMetaInput): RouteHeaderMeta {
  const normalizedPathname = pathname === '/' ? NOTES_HOME_ROUTE : pathname;

  if (normalizedPathname === NOTES_HOME_ROUTE) {
    return {
      title: '내 로컬 노트',
      showBackButton: false,
    };
  }

  if (normalizedPathname === '/history') {
    return {
      title: '정리 이력',
      showBackButton: false,
    };
  }

  if (normalizedPathname === SETTINGS_HOME_ROUTE) {
    return {
      title: '연결 설정',
      showBackButton: false,
    };
  }

  if (normalizedPathname === '/settings/theme') {
    return {
      title: '앱 테마',
      showBackButton: true,
      fallbackRoute: SETTINGS_HOME_ROUTE,
    };
  }

  if (normalizedPathname === '/settings/server') {
    return {
      title: '로컬 서버',
      showBackButton: true,
      fallbackRoute: SETTINGS_HOME_ROUTE,
    };
  }

  if (normalizedPathname === '/settings/model') {
    return {
      title: '기본 모델',
      showBackButton: true,
      fallbackRoute: SETTINGS_HOME_ROUTE,
    };
  }

  if (noteId != null && normalizedPathname === `/notes/${noteId}`) {
    return {
      title: noteId === 'new' ? '새 메모' : '메모 편집',
      showBackButton: true,
      fallbackRoute: NOTES_HOME_ROUTE,
    };
  }

  return {
    title: '로컬 노트',
    showBackButton: canGoBack,
  };
}

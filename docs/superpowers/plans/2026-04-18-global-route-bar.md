# Global Route Bar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Introduce a single global mobile route bar that appears across the app and updates from the current Expo Router location.

**Architecture:** Keep Expo Router headers disabled and render one global route bar from the root layout. Move route-title resolution into a small helper so the presentation component stays generic, then remove duplicated route-header usage from screens now covered by the global bar.

**Tech Stack:** Expo Router, React Native, TypeScript, existing `GlassPanel`, app theme tokens

---

### Task 1: Add route metadata resolver and global bar component

**Files:**
- Create: `apps/mobile/src/components/GlobalRouteBar.tsx`
- Create: `apps/mobile/src/lib/route-header.ts`

- [ ] **Step 1: Create a route metadata helper**

```ts
export type RouteHeaderMeta = {
  title: string;
  showBackButton: boolean;
};

export function getRouteHeaderMeta(input: {
  pathname: string;
  noteId?: string;
  canGoBack: boolean;
}): RouteHeaderMeta {
  if (input.pathname === '/' || input.pathname === '/index') {
    return { title: '내 로컬 노트', showBackButton: false };
  }

  if (input.pathname === '/history') {
    return { title: '정리 이력', showBackButton: false };
  }

  if (input.pathname === '/settings') {
    return { title: '연결 설정', showBackButton: false };
  }

  if (input.pathname === '/notes/[id]' || input.pathname.startsWith('/notes/')) {
    return {
      title: input.noteId === 'new' ? '새 메모' : '메모 편집',
      showBackButton: input.canGoBack,
    };
  }

  return {
    title: '로컬 노트',
    showBackButton: input.canGoBack,
  };
}
```

- [ ] **Step 2: Create the global presentation component**

```tsx
type GlobalRouteBarProps = {
  title: string;
  showBackButton: boolean;
  onBackPress: () => void;
};

export function GlobalRouteBar({
  title,
  showBackButton,
  onBackPress,
}: GlobalRouteBarProps) {
  return (
    <GlassPanel>
      <View>
        {showBackButton ? <Pressable onPress={onBackPress}>{/* back */}</Pressable> : null}
        <Text>{title}</Text>
      </View>
    </GlassPanel>
  );
}
```

- [ ] **Step 3: Keep the component compact and route-agnostic**

```tsx
<GlassPanel style={styles.panel}>
  <View style={styles.row}>
    {showBackButton ? (
      <Pressable onPress={onBackPress} style={styles.backButton}>
        <Feather name="arrow-left" size={16} />
        <Text style={styles.backLabel}>뒤로</Text>
      </Pressable>
    ) : (
      <View style={styles.backSpacer} />
    )}
    <Text numberOfLines={1} style={styles.title}>
      {title}
    </Text>
  </View>
</GlassPanel>
```

### Task 2: Mount the global route bar in the root layout

**Files:**
- Modify: `apps/mobile/src/app/_layout.tsx`

- [ ] **Step 1: Resolve route metadata in the root navigator**

```tsx
function AppShell() {
  const pathname = usePathname();
  const router = useRouter();
  const params = useGlobalSearchParams<{ id?: string }>();
  const meta = getRouteHeaderMeta({
    pathname,
    noteId: typeof params.id === 'string' ? params.id : undefined,
    canGoBack: router.canGoBack(),
  });
}
```

- [ ] **Step 2: Render the global bar once above the stack**

```tsx
return (
  <>
    <StatusBar style={resolvedTheme === 'dark' ? 'light' : 'dark'} />
    <SafeAreaView style={styles.shell} edges={['top']}>
      <View style={styles.chrome}>
        <GlobalRouteBar
          title={meta.title}
          showBackButton={meta.showBackButton}
          onBackPress={() => router.back()}
        />
      </View>
      <View style={styles.stackWrap}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="notes/[id]" options={{ animation: 'slide_from_right' }} />
        </Stack>
      </View>
    </SafeAreaView>
  </>
);
```

- [ ] **Step 3: Add shared spacing in the root layout instead of per-screen route headers**

```ts
shell: {
  flex: 1,
  backgroundColor: colors.background,
},
chrome: {
  paddingHorizontal: spacing.lg,
  paddingTop: spacing.sm,
  paddingBottom: spacing.sm,
},
stackWrap: {
  flex: 1,
},
```

### Task 3: Remove duplicated screen-level route headers

**Files:**
- Modify: `apps/mobile/src/app/(tabs)/history.tsx`
- Modify: `apps/mobile/src/app/(tabs)/settings.tsx`
- Modify: `apps/mobile/src/app/notes/[id].tsx`

- [ ] **Step 1: Remove route-header usage from history**

```tsx
<FlatList
  contentContainerStyle={styles.content}
  ListHeaderComponent={null}
/>
```

- [ ] **Step 2: Remove route-header usage from settings**

```tsx
<ScrollView contentContainerStyle={styles.content}>
  <View style={styles.panel}>{/* existing settings content */}</View>
</ScrollView>
```

- [ ] **Step 3: Remove route-header usage from note detail but keep note actions**

```tsx
<View style={styles.headerActions}>
  <ActionButton label={status === 'saving' ? '저장 중' : '저장'} variant="primary" />
  <ActionButton label={draft.id === 'new' ? '닫기' : '삭제'} variant="danger" />
</View>
```

- [ ] **Step 4: Convert duplicated top titles into local section headings only where still useful**

```tsx
<GlassPanel style={styles.editorPanel}>
  <Text style={styles.sectionEyebrow}>메모</Text>
  <Text style={styles.title}>편집 내용</Text>
</GlassPanel>
```

### Task 4: Verify the mobile app compiles cleanly

**Files:**
- Modify: `apps/mobile/src/app/_layout.tsx`
- Modify: `apps/mobile/src/components/GlobalRouteBar.tsx`
- Modify: `apps/mobile/src/lib/route-header.ts`
- Modify: `apps/mobile/src/app/(tabs)/history.tsx`
- Modify: `apps/mobile/src/app/(tabs)/settings.tsx`
- Modify: `apps/mobile/src/app/notes/[id].tsx`

- [ ] **Step 1: Run the mobile typecheck**

Run: `npm run typecheck:mobile`
Expected: PASS with no TypeScript errors

- [ ] **Step 2: Review the diff for duplicate route headers or accidental route-specific logic in the global bar**

Run: `git diff -- apps/mobile/src/app/_layout.tsx apps/mobile/src/components/GlobalRouteBar.tsx apps/mobile/src/lib/route-header.ts apps/mobile/src/app/(tabs)/history.tsx apps/mobile/src/app/(tabs)/settings.tsx apps/mobile/src/app/notes/[id].tsx`
Expected: only root-shell, route-bar, route-meta, and header-removal changes

- [ ] **Step 3: Summarize manual checks still needed in Expo**

```md
- confirm the global bar shows on tab routes and note detail routes
- confirm the title updates on navigation
- confirm the back button appears only on stack detail routes
- confirm no duplicated route header remains inside screens
```

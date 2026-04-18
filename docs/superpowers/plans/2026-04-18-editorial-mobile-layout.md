# Editorial Mobile Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rework the mobile app so common screens use an editorial scroll layout instead of repeated card sections, and split settings into history-aware subroutes.

**Architecture:** Keep the global route bar as the shared top chrome, flatten screen-level layout into document-like scroll flows, and reserve contained panels for truly bounded internal content only. Replace the monolithic settings screen with a settings index plus nested topic routes that reuse the existing settings repository logic.

**Tech Stack:** Expo Router, React Native, TypeScript, existing theme system, existing repository/settings APIs

---

### Task 1: Extend route metadata for settings subroutes

**Files:**
- Modify: `apps/mobile/src/lib/route-header.ts`

- [ ] **Step 1: Add titles for nested settings routes**

```ts
if (pathname === '/settings/theme') {
  return {
    title: '앱 테마',
    showBackButton: canGoBack,
  };
}

if (pathname === '/settings/server') {
  return {
    title: '로컬 서버',
    showBackButton: canGoBack,
  };
}

if (pathname === '/settings/model') {
  return {
    title: '기본 모델',
    showBackButton: canGoBack,
  };
}
```

- [ ] **Step 2: Keep existing top-level settings behavior**

```ts
if (pathname === '/settings') {
  return {
    title: '연결 설정',
    showBackButton: false,
  };
}
```

- [ ] **Step 3: Run typecheck after route metadata changes**

Run: `npm run typecheck:mobile`
Expected: PASS with no TypeScript errors from the new route branches

### Task 2: Convert notes index into an editorial list layout

**Files:**
- Modify: `apps/mobile/src/app/(tabs)/index.tsx`

- [ ] **Step 1: Remove summary cards and replace them with inline editorial meta**

```tsx
<View style={styles.metaRow}>
  <Text style={styles.metaText}>전체 메모 {notes.length}</Text>
  <Text style={styles.metaDivider}>·</Text>
  <Text style={styles.metaText}>요약 있음 {notes.filter((note) => note.hasSummary).length}</Text>
  <Text style={styles.metaDivider}>·</Text>
  <Text style={styles.metaText}>할 일 추출 {notes.filter((note) => note.hasTodos).length}</Text>
</View>
```

- [ ] **Step 2: Keep search in flow instead of as a pseudo-card**

```tsx
<View style={styles.searchBlock}>
  <Text style={styles.sectionLabel}>찾기</Text>
  <TextInput
    value={searchQuery}
    onChangeText={setSearchQuery}
    placeholder="제목이나 본문으로 검색"
    style={styles.input}
  />
</View>
```

- [ ] **Step 3: Tighten note rows into editorial entries**

```tsx
<Pressable onPress={() => openNote(item)} style={styles.noteRow}>
  <Text numberOfLines={1} style={styles.noteTitle}>{item.title}</Text>
  <Text numberOfLines={2} style={styles.noteSnippet}>{item.content}</Text>
  <View style={styles.noteFooter}>
    <Text style={styles.noteDate}>{formatRelativeDate(item.updatedAt)}</Text>
    <View style={styles.noteTags}>{/* pills */}</View>
  </View>
</Pressable>
```

- [ ] **Step 4: Use dividers and spacing instead of summary-card repetition**

Run: `npm run typecheck:mobile`
Expected: PASS and no removed-style references remain

### Task 3: Convert history into a cleaner archive list

**Files:**
- Modify: `apps/mobile/src/app/(tabs)/history.tsx`

- [ ] **Step 1: Keep the list flat and editorial**

```tsx
<Pressable style={styles.entry} onPress={...}>
  <Text style={styles.noteTitle}>{item.noteTitle}</Text>
  <View style={styles.entryMeta}>
    <Text style={styles.dateLabel}>{formatRelativeDate(item.createdAt)}</Text>
    <StatusPill label={item.actionType} tone="info" />
  </View>
</Pressable>
```

- [ ] **Step 2: Reduce visual boxing in the empty state**

```tsx
<View style={styles.emptyState}>
  <Text style={styles.emptyTitle}>아직 저장된 AI 결과가 없습니다.</Text>
  <Text style={styles.emptyDescription}>노트 화면에서 요약, 태그, 할 일 추출을 실행하면 이곳에 기록이 쌓입니다.</Text>
</View>
```

- [ ] **Step 3: Keep summary, tags, and todos stacked in reading order**

```tsx
{item.payload.summary ? <Text style={styles.bodyText}>{item.payload.summary}</Text> : null}
{item.payload.tags?.length ? <View style={styles.tagRow}>{/* pills */}</View> : null}
{item.payload.todos?.length ? <View style={styles.todoList}>{/* todo lines */}</View> : null}
```

- [ ] **Step 4: Verify no card-shell component is introduced**

Run: `npm run typecheck:mobile`
Expected: PASS

### Task 4: Split settings into home and subroutes

**Files:**
- Modify: `apps/mobile/src/app/(tabs)/_layout.tsx`
- Modify: `apps/mobile/src/app/(tabs)/settings.tsx`
- Create: `apps/mobile/src/app/settings/theme.tsx`
- Create: `apps/mobile/src/app/settings/server.tsx`
- Create: `apps/mobile/src/app/settings/model.tsx`

- [ ] **Step 1: Register the settings detail routes in the root stack if needed**

```tsx
<Stack.Screen name="settings/theme" options={{ animation: 'slide_from_right' }} />
<Stack.Screen name="settings/server" options={{ animation: 'slide_from_right' }} />
<Stack.Screen name="settings/model" options={{ animation: 'slide_from_right' }} />
```

- [ ] **Step 2: Turn `settings.tsx` into a settings index**

```tsx
<Pressable style={styles.settingRow} onPress={() => router.push('/settings/theme')}>
  <View style={styles.settingCopy}>
    <Text style={styles.settingTitle}>앱 테마</Text>
    <Text style={styles.settingDescription}>라이트, 다크, 시스템 중 앱의 기준을 정합니다.</Text>
  </View>
  <Feather name="chevron-right" size={18} color={colors.textMuted} />
</Pressable>
```

- [ ] **Step 3: Move theme controls into `settings/theme.tsx`**

```tsx
{themeOptions.map((option) => (
  <Pressable key={option.value} style={styles.optionRow} onPress={() => handleSelectTheme(option.value)}>
    <View style={styles.optionCopy}>
      <Text style={styles.optionTitle}>{option.label}</Text>
      <Text style={styles.optionDescription}>{option.description}</Text>
    </View>
    {settings.themeMode === option.value ? <StatusPill label="선택됨" tone="success" /> : null}
  </Pressable>
))}
```

- [ ] **Step 4: Move server controls into `settings/server.tsx`**

```tsx
<TextInput value={settings.llmBaseUrl} onChangeText={setBaseUrl} style={styles.input} />
<TextInput value={String(settings.requestTimeoutMs)} onChangeText={setTimeoutValue} style={styles.input} />
<View style={styles.actionGroup}>
  <ActionButton label="연결 테스트" variant="primary" onPress={() => void handleCheckConnection()} />
  <ActionButton label="설정 저장" variant="ghost" onPress={() => void handleSave()} />
</View>
```

- [ ] **Step 5: Move model selection into `settings/model.tsx`**

```tsx
{models.map((model) => (
  <Pressable key={model} style={styles.modelRow} onPress={() => handleSelectModel(model)}>
    <Text style={styles.modelName}>{model}</Text>
    {settings.llmModel === model ? <StatusPill label="기본값" tone="info" /> : null}
  </Pressable>
))}
```

- [ ] **Step 6: Keep settings persistence shared**

```ts
const nextSettings = await getSettings();
await saveSettings({ ...nextSettings, themeMode: value });
```

- [ ] **Step 7: Run typecheck after the route split**

Run: `npm run typecheck:mobile`
Expected: PASS and Expo Router paths remain valid

### Task 5: Rebalance note detail away from equal-weight cards

**Files:**
- Modify: `apps/mobile/src/app/notes/[id].tsx`

- [ ] **Step 1: Keep actions lightweight and above the editor flow**

```tsx
<View style={styles.headerActions}>
  <ActionButton label={status === 'saving' ? '저장 중' : '저장'} variant="primary" />
  <ActionButton label={draft.id === 'new' ? '닫기' : '삭제'} variant="danger" />
</View>
```

- [ ] **Step 2: Make the editor the strongest writing surface**

```tsx
<View style={styles.editorHeader}>
  <Text style={styles.sectionEyebrow}>메모</Text>
  <Text style={styles.title}>편집 내용</Text>
</View>
<TextInput style={styles.titleInput} ... />
<TextInput style={styles.contentInput} ... />
```

- [ ] **Step 3: Reduce AI section weight relative to the editor**

```tsx
<View style={styles.aiHeader}>
  <Text style={styles.sectionTitle}>AI 액션</Text>
  <StatusPill label={status === 'running' ? 'running' : 'ready'} tone={...} />
</View>
```

- [ ] **Step 4: Keep results readable but not framed like a dashboard widget**

```tsx
<View style={styles.resultSection}>
  <Text style={styles.sectionTitle}>최근 결과</Text>
  {/* grouped output */}
</View>
```

- [ ] **Step 5: Verify the existing AI overlay still works after layout changes**

Run: `npm run typecheck:mobile`
Expected: PASS and no missing overlay style references

### Task 6: Trim shared card styling so it is used selectively

**Files:**
- Modify: `apps/mobile/src/components/GlassPanel.tsx`
- Modify: `apps/mobile/src/components/GlobalRouteBar.tsx`
- Modify: `apps/mobile/src/constants/ui.ts`

- [ ] **Step 1: Reduce the sense of global card chrome**

```ts
panel: {
  borderRadius: 24,
  borderWidth: 1,
  borderColor: colors.border,
  backgroundColor: colors.panel,
  padding: 18,
  shadowOpacity: 0.04,
  shadowRadius: 12,
}
```

- [ ] **Step 2: Keep the global route bar compact and structural**

```tsx
<GlassPanel style={styles.panel}>
  <View style={styles.row}>
    {showBackButton ? <Pressable ... /> : <View style={styles.backSpacer} />}
    <Text style={styles.title}>{title}</Text>
  </View>
</GlassPanel>
```

- [ ] **Step 3: Add or refine any spacing tokens needed for the flatter editorial rhythm**

```ts
export const spacing = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
};
```

- [ ] **Step 4: Run typecheck after token or shared-component edits**

Run: `npm run typecheck:mobile`
Expected: PASS

### Task 7: Final verification and review

**Files:**
- Modify: `apps/mobile/src/lib/route-header.ts`
- Modify: `apps/mobile/src/app/(tabs)/index.tsx`
- Modify: `apps/mobile/src/app/(tabs)/history.tsx`
- Modify: `apps/mobile/src/app/(tabs)/settings.tsx`
- Modify: `apps/mobile/src/app/settings/theme.tsx`
- Modify: `apps/mobile/src/app/settings/server.tsx`
- Modify: `apps/mobile/src/app/settings/model.tsx`
- Modify: `apps/mobile/src/app/notes/[id].tsx`
- Modify: `apps/mobile/src/components/GlassPanel.tsx`
- Modify: `apps/mobile/src/components/GlobalRouteBar.tsx`
- Modify: `apps/mobile/src/constants/ui.ts`

- [ ] **Step 1: Run the full mobile typecheck**

Run: `npm run typecheck:mobile`
Expected: PASS with no TypeScript errors

- [ ] **Step 2: Review the final diff for accidental panel repetition**

Run: `git diff -- apps/mobile/src/app/_layout.tsx apps/mobile/src/lib/route-header.ts apps/mobile/src/app/(tabs)/index.tsx apps/mobile/src/app/(tabs)/history.tsx apps/mobile/src/app/(tabs)/settings.tsx apps/mobile/src/app/settings apps/mobile/src/app/notes/[id].tsx apps/mobile/src/components/GlassPanel.tsx apps/mobile/src/components/GlobalRouteBar.tsx apps/mobile/src/constants/ui.ts`
Expected: flattened editorial layout changes plus settings route additions only

- [ ] **Step 3: Record the required manual Expo checks**

```md
- note list feels like a document flow, not stacked cards
- history reads as an archive list
- settings home pushes into theme/server/model subroutes
- back navigation works correctly from settings detail routes
- global route bar titles update on settings subroutes
- note detail keeps internal containment only where it helps
```

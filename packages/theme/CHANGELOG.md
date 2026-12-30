# @robot-admin/theme

## 0.6.3

### Patch Changes

- 让三套主题的控件圆角跟随当前外观设置，保留容器自身的圆角层次。支持 Pinia 4。

## 0.6.2

### Patch Changes

- docs: 统一包品牌标识与使用指南结构，同步 npm 侧展示的 README

## 0.6.1

### Minor Changes

- Add a framework-neutral semantic Token system with validated project overrides, generated CSS Variables, reversible runtime application, Naive UI mapping, and complete customization guidance.

## 0.5.1

### Patch Changes

- Re-export Naive UI `GlobalTheme` and `GlobalThemeOverrides` types from `/naive` so consumers do not depend on framework-internal declaration paths.

## 0.5.0

### Minor Changes

- Add framework-free `/core`, UI-independent `/vue`, and Naive UI `/naive` entrypoints while keeping the root API compatible.
- Add `useNaiveTheme()` and `mergeNaiveThemeOverrides()` so applications can bind NConfigProvider without duplicating merge logic.
- Add a single `/naive/styles` entry while preserving every existing design-style CSS path and selector.
- Support injected storage, observable degradation and same-origin tab synchronization with complete lifecycle cleanup.
- Enforce design-style compatibility on every mode change, including persisted state and system-preference changes.
- Add public type, adapter, entrypoint identity and framework-boundary verification.

## 0.4.1

### Patch Changes

- Keep state, storage and DOM attributes consistent when View Transition is unavailable or fails, and make concurrent transition markers safe.
- Resolve system color preference before pre-init actions, clean invalid persisted values, and reject empty or conflicting Store options.
- Freeze published theme metadata, add reduced-motion CSS fallbacks, and preserve the existing visual selectors and public API.
- Add lifecycle, persistence, compatibility, transition and package-boundary verification.
- Correct README integration guidance and ship license, changelog and security policy in the npm artifact.

## 0.4.0

### Minor Changes

- Harden localStorage reads/writes for privacy mode and quota errors, and validate persisted theme/design-style values.
- Make `init()` idempotent, add `destroy()` for listener cleanup, and add configurable Store ids for multi-instance applications.
- Support async View Transition callbacks, SSR and reduced-motion fallback, while preserving real callback errors.
- Remove the ineffective `duration` option; configure transition duration through CSS.

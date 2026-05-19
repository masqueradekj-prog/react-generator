# TDD Rules

⚠️ **이 규칙은 Rigid — 상황에 맞게 변형하지 마라**

---

## 1. 적용 기준 구분

### TDD를 반드시 적용해야 하는 대상

- **비즈니스 로직**: `useComponentGenerator` 훅의 상태 관리 및 동작
- **API 엔드포인트**: `/api/generate` (Claude/Gemini 통합), `/api/validate` (API 키 검증)
- **유틸리티 함수**: `stripCodeFences`, `ensureRenderCall`, `resolveApiKey`, JSON 내보내기/가져오기 로직
- **버그 수정**: 재현 테스트 먼저 작성 후 수정 (regression 방지)
- **에러 핸들링**: API 실패, 타임아웃, 레이트 리밋, 유효성 검증 경로

### TDD가 불필요한 대상

- **타입 정의**: types/index.ts, TypeScript 인터페이스 (컴파일러가 검증)
- **설정 파일**: .env, vite.config.ts, eslint 규칙 (수동 검증만)
- **순수 UI 컴포넌트**: PromptInput, ComponentCard, CodeView 등 (수동 테스트, react-live 제약)
- **CSS/스타일**: 인라인 스타일, 다크 테마 색상값 (시각적 검증만)
- **SQL/DB**: 현재 프로젝트에서 미적용

---

## 2. RED-GREEN-REFACTOR 사이클

### RED: 실패하는 테스트 먼저 쓰기

```
1. 하나의 동작 = 하나의 테스트
   - 예: "유효한 API 키를 입력하면 검증 성공"
   - 예: "빈 프롬프트는 에러 메시지 반환"
   - 하나의 테스트는 한 가지 동작만 검증

2. 반드시 실행해서 실패 확인
   - `bun test` or 수동 테스트로 **실제 실패**를 봐야 함
   - 실패 이유가 "기능 미구현"이어야 함
   - 다른 이유로 실패하면 테스트를 먼저 고쳐라

3. 구체적인 어설션(assertion) 작성
   - 예: expect(result).toEqual({ valid: true })
   - 수동 테스트라면 실패 케이스를 콘솔에 출력해서 확인
```

### GREEN: 최소한의 코드만 작성

```
1. 테스트를 통과하는 가장 간단한 코드를 쓴다 (YAGNI 원칙)
   - 예: return true; (반복문 불필요)
   - 예: 4줄짜리 if-else (9줄짜리 switch는 나중에)

2. 신규 테스트 + 기존 테스트 모두 통과 확인
   - 새 기능으로 기존 동작이 깨졌는지 확인
   - 한 번에 여러 케이스 추가 금지

3. 첫 번째 솔루션이 정답
   - "더 예쁜 코드로 다시 쓰자" → 나중에 (REFACTOR 단계에서)
```

### REFACTOR: 중복 제거 & 이름 개선 (GREEN 유지)

```
1. 리팩터링 금지 항목
   - 새로운 동작 추가 금지
   - 테스트 통과 상태를 깨지 말 것

2. 허용 항목
   - 코드 중복 제거
   - 변수/함수 이름 개선
   - 헬퍼 함수 추출
   - 함수 크기 축소

3. 완료 후
   - 모든 테스트가 여전히 GREEN 상태 확인
   - REFACTOR 단계에서도 테스트 실행 필수
```

### 반복: 다음 동작으로 돌아가기

```
RED → GREEN → REFACTOR → RED (다음 동작) → ...
```

---

## 3. 삭제 강제 규칙

**테스트 전에 프로덕션 코드를 먼저 작성했다면 삭제하고 RED부터 재시작**

```
❌ 나쁜 예:
  // 미리 작성한 구현 (테스트 없음)
  function validateApiKey(key) {
    return key.startsWith('sk-');
  }
  
  // 나중에 테스트 추가
  test('API 키 검증', () => {
    expect(validateApiKey('sk-abc')).toBe(true);
  });

✅ 좋은 예:
  // 테스트 먼저
  test('API 키 검증', () => {
    expect(validateApiKey('sk-abc')).toBe(true);
  });
  
  // 그 다음 구현
  function validateApiKey(key) {
    return key.startsWith('sk-');
  }
```

**"참고용"으로 남기는 것도 금지**
- 불필요한 코드는 즉시 삭제
- git 히스토리에 남으니까 "참고"는 나중에 보면 됨

---

## 4. 변명 차단표

| 변명 | 반론 | 대응 |
|------|------|------|
| "너무 단순해서 테스트 불필요" | 단순할수록 테스트가 빠르다. 버그도 단순한 코드에서 발생한다. | RED부터 시작하라 (5분 안에 끝남) |
| "나중에 추가하겠다" | "나중"은 절대 온다. 지금 하면 빚을 지지 않는다. | 지금 RED를 쓰고 6시간 뒤에 구현하라 |
| "시간이 없다" | TDD가 시간을 절약한다 (디버깅 0, 리팩터 안전). 지금 30분 vs 나중에 2시간. | 우선순위를 올려서 지금 TDD로 하라 |
| "삭제하면 시간 낭비" | 잘못된 코드는 더 큰 낭비다. 지워라. | 버전 관리로 충분하다 |
| "프로토타입이니까 괜찮다" | 프로토타입도 테스트한다. 나중에 본제품으로 올릴 때는 더 힘들다. | 프로토타입부터 RED로 시작하라 |
| "React 컴포넌트는 테스트 불가능" | 로직은 테스트 가능 (훅, 유틸). UI는 수동 테스트. | 로직과 UI를 분리하고 로직을 TDD로 작성하라 |

---

## 5. 프로젝트별 규칙 우선 조항

**현재 프로젝트 (react-component-generator):**

- **테스트 프레임워크**: Vitest 또는 Jest (bun run test)로 설정 권장 (선택사항)
- **수동 테스트 우선**: 현재 unit test 미설정이므로 수동 테스트도 TDD 원칙 따름
  - RED: 실패 케이스를 콘솔/브라우저에서 직접 재현
  - GREEN: 최소 구현으로 해결
  - REFACTOR: 중복 제거 후 재확인
- **API 테스트**: `curl`, 브라우저 DevTools, Postman으로 엔드포인트 검증
- **컴포넌트 로직**: `useComponentGenerator` 훅의 상태 변화를 console.log 또는 React DevTools로 추적

**CLAUDE.md/AGENTS.md에 TDD 규칙이 명시되면 그것을 우선 적용**

이 파일(TDD-RULES.md)은 기본값(fallback)임을 명시하며, 프로젝트 고유 규칙이 우선입니다.

---

## 적용 체크리스트

- [ ] RED: 실패 테스트 작성 (또는 실패 케이스 재현)
- [ ] 실제로 실행해서 **실패 확인**
- [ ] GREEN: 최소 구현
- [ ] 신규 + 기존 테스트 모두 통과 확인
- [ ] REFACTOR: 중복 제거 & 이름 개선
- [ ] 테스트 여전히 GREEN
- [ ] 완료 ✅

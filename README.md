# React 컴포넌트 생성기

프롬프트를 입력하면 AI가 React 컴포넌트를 즉시 생성하고, 실시간 미리보기와 코드를 제공합니다.

## 기술 스택

- **Frontend**: React 19 + TypeScript + Vite
- **Backend**: Bun (AI API 프록시 서버)
- **AI Provider**: Anthropic Claude / Google Gemini (선택 가능)
- **미리보기**: react-live (런타임 렌더링)

## 실행 방법

```bash
# 의존성 설치
bun install

# (선택) .env에 API 키 설정
cp .env.example .env
# .env 파일에 ANTHROPIC_API_KEY 또는 GOOGLE_API_KEY 입력

# API 서버 + 프론트엔드 동시 실행
bun run dev
```

브라우저에서 `http://localhost:5173` 접속 후 사용할 수 있습니다.

- `.env`에 API 키를 설정하면 UI에서 별도 입력 없이 바로 사용 가능
- `.env` 없이도 UI에서 직접 API 키를 입력하여 사용 가능

## 기능

### 컴포넌트 생성
- AI 프롬프트를 입력하면 자동으로 React 컴포넌트 생성
- TypeScript 지원으로 타입 안전성 보장
- 실시간 프리뷰로 생성 결과 확인

### 컴포넌트 관리
- 생성된 컴포넌트 목록 표시
- 각 컴포넌트별 코드 보기 / 프리뷰 전환
- 컴포넌트 개별 제거 또는 전체 초기화
- JSON 형식으로 컴포넌트 내보내기
- JSON 파일에서 컴포넌트 가져오기

## 커밋 컨벤션

이 프로젝트는 Conventional Commits를 따릅니다:
- `feat`: 새로운 기능
- `fix`: 버그 수정
- `docs`: 문서 변경
- `style`: 코드 스타일 변경
- `refactor`: 코드 리팩토링
- `test`: 테스트 추가 또는 수정
- `chore`: 기타 변경사항 (의존성 업데이트 등)

### 예시
```
feat(auth): 로그인 기능 추가
fix(button): 버튼 클릭 이벤트 버그 수정
docs(readme): 설치 방법 문서 추가
```

## 주요 기능

- **멀티 프로바이더**: Anthropic Claude / Google Gemini 선택
- **실시간 미리보기**: 생성된 컴포넌트를 즉시 렌더링
- **새로고침**: 애니메이션 컴포넌트를 리마운트하여 다시 보기
- **재생성**: 같은 프롬프트로 AI에 다시 요청
- **예시 프롬프트**: 시각적 임팩트가 큰 예시 제공

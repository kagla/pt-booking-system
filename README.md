# PT Booking System

헬스클럽 개인 PT(Personal Training) 예약 관리 시스템입니다.
관리자가 수업 슬롯을 등록하고, 회원이 이용권 기간/횟수 내에서 예약하며, 출석 체크와 운동 기록을 관리합니다.

## 기술 스택

- **Backend**: Laravel 13.x (PHP 8.4)
- **Frontend**: React 19 + Inertia.js
- **Styling**: Tailwind CSS
- **Database**: SQLite
- **Auth**: Laravel Breeze

## 주요 기능

### 관리자
- PT 슬롯 등록/삭제/비활성화 (일괄 생성 지원)
- 회원 목록 및 상세 조회
- 이용권 발급/수정 (10회/1개월, 20회/2개월, 30회/3개월 프리셋)
- 예약 현황 대시보드 (일별/주별/월별 뷰)
- 출석 체크 / 노쇼 처리 / 되돌리기
- 운동 기록 리플(코멘트) 작성/수정/삭제
- 미처리 예약 자동 노쇼 처리 (Laravel Scheduler)

### 회원
- 이용권 기간/잔여 횟수 내에서 예약
- 예약 가능 슬롯 조회 및 예약
- 내 예약 목록 확인 및 취소
- 관리자가 작성한 운동 기록 확인

### 이용권 규칙
- 이용권 기간(starts_at ~ expires_at) 내의 슬롯만 예약 가능
- 기간이 만료되면 잔여 횟수가 남아있어도 예약 불가
- 횟수 차감은 **예약 시점이 아닌 출석/노쇼 처리 시점**에 이루어짐

## 설치 방법

### 사전 요구사항

- PHP 8.2 이상
- Composer
- Node.js 18 이상 & npm
- SQLite

### 1. 프로젝트 클론

```bash
git clone https://github.com/kagla/pt-booking-system.git
cd pt-booking-system
```

### 2. PHP 의존성 설치

```bash
composer install
```

### 3. 환경 설정

```bash
cp .env.example .env
php artisan key:generate
```

`.env` 파일에서 DB 설정 확인 (기본값이 SQLite):

```
DB_CONNECTION=sqlite
```

### 4. 데이터베이스 생성 및 마이그레이션

```bash
touch database/database.sqlite
php artisan migrate
```

테스트 데이터를 함께 넣으려면:

```bash
php artisan migrate:fresh --seed
```

### 5. 프론트엔드 빌드

```bash
npm install --legacy-peer-deps
npm run build
```

### 6. 서버 실행

```bash
php artisan serve
```

개발 모드 (HMR 지원):

```bash
# 터미널 1
php artisan serve

# 터미널 2
npm run dev
```

브라우저에서 `http://127.0.0.1:8000` 접속

## 테스트 계정 (시더 사용 시)

| 역할 | 이메일 | 비밀번호 | 비고 |
|------|--------|----------|------|
| 관리자 | admin@gym.com | password | 전체 관리 기능 |
| 회원 | chulsoo@test.com | password | 10회권, 잔여 8회 |
| 회원 | younghee@test.com | password | 20회권, 잔여 15회 |
| 회원 | jimin@test.com | password | 만료된 이용권 (테스트용) |

## 사용법

### 관리자 워크플로우

1. **슬롯 등록**: `/admin/slots` > `+ 슬롯 추가` > 날짜 범위, 시간 범위, 평일만 여부 선택 > 생성
2. **회원 이용권 발급**: `/admin/members` > `+ 이용권 발급` > 회원 선택, 프리셋(10회/1개월 등) 또는 직접 입력 > 발급
3. **예약 현황 확인**: `/admin/dashboard` > 일별/주별/월별 탭 전환, 날짜 이동
4. **출석 체크**: 대시보드 일별 뷰에서 각 예약 옆 `출석` 또는 `노쇼` 버튼 클릭 (잔여 횟수 자동 차감)
5. **운동 기록 작성**: 출석 완료된 예약 아래 운동 기록 입력란에 내용 작성 > 등록

### 회원 워크플로우

1. **예약하기**: `/bookings/available` > 날짜별 슬롯 중 녹색(예약 가능) 슬롯 클릭
2. **내 예약 확인**: `/bookings/my` > 예약 목록, 상태, 운동 기록 확인
3. **예약 취소**: 내 예약에서 수업 시작 전 예약의 `취소` 버튼 클릭

### 슬롯 관리 상세

| 버튼 | 조건 | 동작 |
|------|------|------|
| 비활성화 | 슬롯이 활성 상태 | 회원이 해당 슬롯에 새로 예약할 수 없게 됨 (기존 예약 유지) |
| 활성화 | 슬롯이 비활성 상태 | 다시 예약 가능하도록 전환 |
| 삭제 | 예약이 0건인 슬롯만 | 슬롯 완전 삭제 |

### 자동 노쇼 처리 (선택사항)

슬롯 종료 시간이 지났는데 출석 처리가 안 된 예약을 자동으로 노쇼 처리합니다.

수동 실행:

```bash
php artisan app:process-no-shows
```

크론탭에 등록하여 자동 실행:

```bash
* * * * * cd /path/to/pt-booking-system && php artisan schedule:run >> /dev/null 2>&1
```

## 프로젝트 구조

```
app/
├── Console/Commands/ProcessNoShows.php   # 자동 노쇼 처리 커맨드
├── Http/
│   ├── Controllers/
│   │   ├── Admin/
│   │   │   ├── AttendanceController.php  # 출석/노쇼/되돌리기
│   │   │   ├── CommentController.php     # 운동 기록 리플 CRUD
│   │   │   ├── DashboardController.php   # 관리자 대시보드
│   │   │   ├── MemberController.php      # 회원 조회
│   │   │   ├── MembershipController.php  # 이용권 발급/수정
│   │   │   └── SlotController.php        # 슬롯 CRUD
│   │   └── BookingController.php         # 회원 예약
│   └── Middleware/
│       └── AdminMiddleware.php           # 관리자 접근 제어
├── Models/
│   ├── Booking.php
│   ├── Comment.php
│   ├── Membership.php
│   ├── Slot.php
│   └── User.php
resources/js/Pages/
├── Admin/
│   ├── Dashboard.jsx          # 관리자 대시보드 (일/주/월 뷰 + 출석 + 리플)
│   ├── Members/
│   │   ├── Index.jsx          # 회원 목록 + 이용권 발급
│   │   └── Show.jsx           # 회원 상세 + 이용권 수정 + 예약 이력
│   └── Slots/
│       └── Index.jsx          # 슬롯 관리 (주간 뷰 + 일괄 생성)
└── Bookings/
    ├── Available.jsx          # 예약 가능 슬롯 목록
    └── My.jsx                 # 내 예약 목록
```

## 라이선스

MIT

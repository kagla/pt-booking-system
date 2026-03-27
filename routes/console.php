<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// 매시간 실행: 슬롯 종료 시간이 지난 미처리 예약을 자동 노쇼 처리
Schedule::command('app:process-no-shows')->hourly();

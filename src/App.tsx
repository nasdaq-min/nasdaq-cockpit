import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  Compass,
  Calendar as CalendarIcon,
  BarChart3,
  Upload,
  Download,
  FileText,
  Clock,
  AlertTriangle,
  Copy,
  Check,
  PlaneTakeoff,
  TrendingUp,
  ChevronRight,
  X,
  Database,
  FileSpreadsheet
} from 'lucide-react';

// ============================================================================
// 1. MASTER DATA: 2026년 11월 실전 복기·변동폭·수급 통합 데이터 (헌장 v3.0 기준)
// ============================================================================

const NOVEMBER_DAILY_RECORDS = [
  {
    date: '2026-11-01',
    day: '일',
    week: 'W1',
    isWeekend: true,
    isFridayRule: false,
    regime: '휴장',
    eventTags: ['시간전환'],
    eventText: '미 서머타임 해제 (정규장 22:30 → 23:30 KST, 지표 21:30 → 22:30 KST 전환)',
    rangePt: 0,
    highLow: '주말 휴장',
    pctChange: '0.00%',
    trades: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    grossPnl: 0,
    fee: 0,
    netPnl: 0,
    cumPnl: 0,
    tags: ['#시간축점검'],
    diagnosis: '시간대 전환 체크 완료. 익일(11/2) 00:00 ISM 제조업 지표 사전 인지 필요.',
    chartCheckpoint: '차트 시간축이 23:30 개장으로 이동했는지 기준선 재설정.'
  },
  {
    date: '2026-11-02',
    day: '월',
    week: 'W1',
    isWeekend: false,
    isFridayRule: false,
    regime: '추세·고변동 돌파장',
    eventTags: ['★★★'],
    eventText: '[★★★] 00:00 미국 10월 ISM 제조업 PMI 발표',
    rangePt: 785.95,
    highLow: '고 28,753.39 / 저 27,967.44',
    pctChange: '-1.39%',
    trades: 11,
    wins: 3,
    losses: 8,
    draws: 0,
    grossPnl: -8.60,
    fee: 22.00,
    netPnl: -30.60,
    cumPnl: -30.60,
    tags: ['#10건초과', '#0130초과', '#02시이후진입', '#추세홀딩'],
    diagnosis: '[위반] 일 10건 초과(11건), 00:00 지표 완충 미준수, 01:30 이후 잔류. [준수] 02:10 하락 구조 확인 후 +335pt(+$65) 대추세 홀딩.',
    chartCheckpoint: '23:45~00:15 (3·5분): ISM 직후 휩쏘 손절 자리 / 02:10 (5분): 하락 추세 이탈 후 눌림 없이 뻗은 정석 추세 구간.'
  },
  {
    date: '2026-11-03',
    day: '화',
    week: 'W1',
    isWeekend: false,
    isFridayRule: false,
    regime: '좁은파동·저유동성 연휴장',
    eventTags: ['이슈'],
    eventText: '[이슈] 미 중간선거 투표일 (23:30 개장~개표 경계 관망장)',
    rangePt: 222.40,
    highLow: '고 28,307.90 / 저 28,085.50',
    pctChange: '+0.68%',
    trades: 3,
    wins: 0,
    losses: 3,
    draws: 0,
    grossPnl: -14.50,
    fee: 5.00,
    netPnl: -19.50,
    cumPnl: -50.10,
    tags: ['#오버나잇방치', '#STOP미설정'],
    diagnosis: '[위반] 11월 최저 변동폭(222pt) 좁은 박스장에서 02:07 진입 매수(28,365.5)에 STOP/OCO 없이 오버나잇 방치 → 익일 -587pt(-$119.40) 대형 사고 유발.',
    chartCheckpoint: '01:00~02:15 (5분): 일중 폭 220pt대 날은 40~60pt 왕복 박스이므로 돌파 추격 대신 관망해야 할 좁은 밴드 차트.'
  },
  {
    date: '2026-11-04',
    day: '수',
    week: 'W1',
    isWeekend: false,
    isFridayRule: false,
    regime: 'OPEX·만기 왕복박스장',
    eventTags: ['이슈', '★★★'],
    eventText: '[이슈] 미 중간선거 결과 / [★★★] 00:00 ISM 서비스업 PMI',
    rangePt: 553.44,
    highLow: '고 28,829.66 / 저 28,276.22',
    pctChange: '+0.91%',
    trades: 7,
    wins: 4,
    losses: 3,
    draws: 0,
    grossPnl: -172.10,
    fee: 17.00,
    netPnl: -189.10,
    cumPnl: -239.20,
    tags: ['#물타기/동시청산', '#0130초과', '#타임스탑준수'],
    diagnosis: '[위반] 09:44 역추세 물타기(28,097)로 10:32 두 계약 동시 손절(-$119.40 + -$65.90), 00:00 지표 직전 진입. [준수] 00:47~01:29 매도 단타 3연승 15분 내 정리.',
    chartCheckpoint: '23:30~00:15 (5분): 개표와 00:00 ISM이 맞물리며 첫 5분봉 돌파(+70pt) 후 상단에서 79.5pt 되돌림 휩쏘 캔들 구조.'
  },
  {
    date: '2026-11-05',
    day: '목',
    week: 'W1',
    isWeekend: false,
    isFridayRule: false,
    regime: '추세·고변동 돌파장',
    eventTags: ['0DTE'],
    eventText: '[0DTE] 비농업 고용 전날 초단기 옵션 헤징 및 대투매 연쇄',
    rangePt: 1471.76,
    highLow: '고 28,078.19 / 저 26,606.43',
    pctChange: '-6.36%',
    trades: 5,
    wins: 1,
    losses: 4,
    draws: 0,
    grossPnl: -16.70,
    fee: 10.00,
    netPnl: -26.70,
    cumPnl: -265.90,
    tags: ['#추세홀딩', '#역추세매수반납'],
    diagnosis: '[준수] 총 5건 절제, 23:30 개장 첫 숏(+304pt) 완벽 포착. [위반] 대폭락장에서 "많이 빠졌다"는 예단으로 역추세 매수 3회(-67pt, -92pt, -194.5pt) 진입해 수익 전액 반납.',
    chartCheckpoint: '23:30~23:40 (1·5분): 시가 저항 확인 후 5분봉 하방 돌파(+304pt) 모범 타점 / 23:54~01:56 (3분): 역배열 하락 추세의 반등 꼬리 매수 함정.'
  },
  {
    date: '2026-11-06',
    day: '금',
    week: 'W1',
    isWeekend: false,
    isFridayRule: true,
    regime: '좁은파동·저유동성 연휴장',
    eventTags: ['금요휴장', '★★★'],
    eventText: '[금요휴장] 휴장 규율 해당일 / [★★★] 22:30 미 10월 비농업 고용(NFP)',
    rangePt: 428.40,
    highLow: '고 27,316.09 / 저 26,887.69',
    pctChange: '+1.35%',
    trades: 6,
    wins: 2,
    losses: 4,
    draws: 0,
    grossPnl: -19.20,
    fee: 11.00,
    netPnl: -30.20,
    cumPnl: -341.20,
    tags: ['#금요휴장위반', '#02시이후진입'],
    diagnosis: '[위반] 금요일 전면 휴장 원칙 위반, 23:51~01:59 반박자 4연패(-124.5pt 손절 포함), 02:55~03:02 새벽 2시 이후 진입. (11월 최저점 -$341.20 기록)',
    chartCheckpoint: '22:30~23:30 (5분): NFP 직후 양방향 스탑 헌팅 휩쏘와 428pt 좁은 혼조장에서 왜 금요일 휴장이 최선인지 확인.'
  },
  {
    date: '2026-11-07',
    day: '토',
    week: 'W1',
    isWeekend: true,
    isFridayRule: false,
    regime: '휴장',
    eventTags: ['주간복기'],
    eventText: '주말 휴장 (1주차 교관 디브리핑)',
    rangePt: 0,
    highLow: '주말 휴장',
    pctChange: '0.00%',
    trades: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    grossPnl: 0,
    fee: 0,
    netPnl: 0,
    cumPnl: -341.20,
    tags: ['#주간디브리핑'],
    diagnosis: '1주차 연속 손실 주원인(오버나잇 방치 물타기·폭락장 역추세 롱) 점검. 주간 손절 룰(-25~-40pt) 재확인.',
    chartCheckpoint: '주간 누적 -$341.20 최저점 기록 후 방어 모드 전환.'
  },
  {
    date: '2026-11-08',
    day: '일',
    week: 'W2',
    isWeekend: true,
    isFridayRule: false,
    regime: '휴장',
    eventTags: ['주간계획'],
    eventText: '주말 휴장 (CPI 주간 대비)',
    rangePt: 0,
    highLow: '주말 휴장',
    pctChange: '0.00%',
    trades: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    grossPnl: 0,
    fee: 0,
    netPnl: 0,
    cumPnl: -341.20,
    tags: ['#주간계획'],
    diagnosis: '화요일(11/10) 22:30 CPI 발표 일정 사전 체크 및 2주차 리스크 한도 재정비.',
    chartCheckpoint: '지지·저항 주요 라운드 피겨 표시.'
  },
  {
    date: '2026-11-09',
    day: '월',
    week: 'W2',
    isWeekend: false,
    isFridayRule: false,
    regime: '추세·고변동 돌파장',
    eventTags: ['수급반발'],
    eventText: 'CPI 발표 전일 관망·반발 매수세 유입 (전일 매도 이월분 청산일)',
    rangePt: 798.24,
    highLow: '고 28,025.77 / 저 27,227.53',
    pctChange: '+3.40%',
    trades: 4,
    wins: 4,
    losses: 0,
    draws: 0,
    grossPnl: 123.10,
    fee: 9.00,
    netPnl: 114.10,
    cumPnl: -227.10,
    tags: ['#추세홀딩', '#소수정예'],
    diagnosis: '[준수] 4전 전승(승률 100%), 숏 +314pt(+$60.80) 추세 홀딩 및 23:45 롱 +49pt 익절로 계좌 반등 신호탄. [위반] 새벽 2시 이후 심야 청산.',
    chartCheckpoint: '23:30~00:05 (5분): 개장 후 첫 5분봉 상단 안착 뒤 +49pt 1계약 분할 익절 자리가 깔끔하게 나온 날.'
  },
  {
    date: '2026-11-10',
    day: '화',
    week: 'W2',
    isWeekend: false,
    isFridayRule: false,
    regime: '추세·고변동 돌파장',
    eventTags: ['★★★'],
    eventText: '[★★★] 22:30 미국 10월 소비자물가(CPI) 발표',
    rangePt: 569.16,
    highLow: '고 27,990.34 / 저 27,421.18',
    pctChange: '-0.60%',
    trades: 13,
    wins: 10,
    losses: 3,
    draws: 0,
    grossPnl: 121.40,
    fee: 26.00,
    netPnl: 95.40,
    cumPnl: -131.70,
    tags: ['#물타기/동시청산', '#10건초과', '#02시이후진입', '#추세홀딩'],
    diagnosis: '[위반] 23:50 숏 3계약 물타기 동시 손절(-$103.5), 일 13건 초과. [준수] 00:03 반전 롱(+206pt, +184.5pt) 및 01:21 하락(+136pt) 대승으로 만회.',
    chartCheckpoint: '23:30~00:05 (3·5분): 23:50 숏 3계약 물타기가 터진 급등 스파이크와 00:03 직전 고점 돌파(+206pt) 전환 캔들 복기.'
  },
  {
    date: '2026-11-11',
    day: '수',
    week: 'W2',
    isWeekend: false,
    isFridayRule: false,
    regime: '좁은파동·저유동성 연휴장',
    eventTags: ['이슈'],
    eventText: '미국 재향군인의 날 (채권 휴장·주식/선물 정상 개장)',
    rangePt: 490.77,
    highLow: '고 28,593.52 / 저 28,102.75',
    pctChange: '+2.28%',
    trades: 15,
    wins: 11,
    losses: 4,
    draws: 0,
    grossPnl: 83.50,
    fee: 30.00,
    netPnl: 53.50,
    cumPnl: -78.20,
    tags: ['#10건초과', '#수수료잠식', '#추세홀딩'],
    diagnosis: '[준수] 01:30 이전(01:13) 완벽 종료, 00:44~01:01 상승 추세(+110pt) 포착. [위반] 일 15건 과매매로 수수료 $30 지출.',
    chartCheckpoint: '00:40~01:05 (5분): 490pt 좁은 상승장에서 00:44 5분봉 눌림 지지 후 +110pt 뻗은 핵심 파동만 남기고 잔파동 필터링 확인.'
  },
  {
    date: '2026-11-12',
    day: '목',
    week: 'W2',
    isWeekend: false,
    isFridayRule: false,
    regime: 'OPEX·만기 왕복박스장',
    eventTags: ['0DTE'],
    eventText: '[0DTE] 목요일 초단기 옵션 쏠림 박스권 휩쏘',
    rangePt: 607.97,
    highLow: '고 28,548.55 / 저 27,940.58',
    pctChange: '-0.30%',
    trades: 23,
    wins: 13,
    losses: 10,
    draws: 0,
    grossPnl: 42.40,
    fee: 46.00,
    netPnl: -3.60,
    cumPnl: -81.80,
    tags: ['#10건초과', '#수수료잠식', '#02시이후진입'],
    diagnosis: '[위반] 23건 과매매로 청산익(+$42.40)보다 수수료($46)가 커져 순손실 전환, 00:41 숏 3건 연속 손절(-$44.70). [준수] 00:57~01:13 반전 롱(+164pt) 포착.',
    chartCheckpoint: '00:35~01:15 (3·5분): 00:41 숏 3연패 후 직전 고점을 돌파한 00:57 장대양봉(+164pt) 전환 지점 복기.'
  },
  {
    date: '2026-11-13',
    day: '금',
    week: 'W2',
    isWeekend: false,
    isFridayRule: true,
    regime: '추세·고변동 돌파장',
    eventTags: ['금요휴장', '이슈'],
    eventText: '[금요휴장] 휴장 규율 해당일 / 연준 제퍼슨 부의장 연설·하락 마감',
    rangePt: 686.09,
    highLow: '고 28,295.80 / 저 27,609.71',
    pctChange: '-1.22%',
    trades: 12,
    wins: 8,
    losses: 4,
    draws: 0,
    grossPnl: 82.40,
    fee: 24.00,
    netPnl: 58.40,
    cumPnl: -23.40,
    tags: ['#금요휴장위반', '#10건초과', '#추세홀딩'],
    diagnosis: '[위반] 금요일 전면 휴장 원칙 위반, 일 12건 초과. [준수] 01:30 이전(01:10) 종료, 23:30 개장 즉시 하락 동승 6연승(+152pt)으로 누적 -$23.40까지 복구.',
    chartCheckpoint: '23:30~23:55 (5분): 개장 첫 5분봉 하방 이탈 후 +152pt까지 논스톱으로 빠진 5분 돌파 정석 패턴 복기.'
  },
  {
    date: '2026-11-14',
    day: '토',
    week: 'W2',
    isWeekend: true,
    isFridayRule: false,
    regime: '휴장',
    eventTags: ['주간복기'],
    eventText: '주말 휴장 (2주차 복기)',
    rangePt: 0,
    highLow: '주말 휴장',
    pctChange: '0.00%',
    trades: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    grossPnl: 0,
    fee: 0,
    netPnl: 0,
    cumPnl: -23.40,
    tags: ['#주간디브리핑'],
    diagnosis: '초기 연속 손실(-$341.20)을 지정가·추세 전환으로 거의 본전(-$23.40)까지 복구. 11/12 23건 과매매 재발 방지 다짐.',
    chartCheckpoint: '수수료 $46 지출 사례 재점검.'
  },
  {
    date: '2026-11-15',
    day: '일',
    week: 'W3',
    isWeekend: true,
    isFridayRule: false,
    regime: '휴장',
    eventTags: ['OPEX주간'],
    eventText: '[OPEX주간] 11월 월간 옵션 만기 주간 진입',
    rangePt: 0,
    highLow: '주말 휴장',
    pctChange: '0.00%',
    trades: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    grossPnl: 0,
    fee: 0,
    netPnl: 0,
    cumPnl: -23.40,
    tags: ['#주간계획'],
    diagnosis: '만기 주간 감마 피닝·왕복 박스 전략(1계약·+50pt 분할 익절·15분 타임 스탑) 세팅.',
    chartCheckpoint: '라운드 피겨(27,500 / 27,000) 지지·저항 표시.'
  },
  {
    date: '2026-11-16',
    day: '월',
    week: 'W3',
    isWeekend: false,
    isFridayRule: false,
    regime: 'OPEX·만기 왕복박스장',
    eventTags: ['OPEX'],
    eventText: '[OPEX] 11월 옵션 만기 주간 시작 (감마 피닝·왕복 박스)',
    rangePt: 472.49,
    highLow: '고 27,621.64 / 저 27,149.15',
    pctChange: '-2.67%',
    trades: 15,
    wins: 4,
    losses: 10,
    draws: 1,
    grossPnl: -97.40,
    fee: 33.00,
    netPnl: -130.40,
    cumPnl: -153.80,
    tags: ['#물타기/동시청산', '#10건초과', '#수수료잠식'],
    diagnosis: '[위반] 15건 과매매, 23:44 숏 3계약 물타기 동시 손절(-$106.50) 직후 10분 만에 23:54 롱 3계약 물타기 동시 손절(-$43.30) 양방향 붕괴. [준수] 01:07 청산 종료.',
    chartCheckpoint: '23:30~00:00 (3·5분): OPEX 주간 월요일 472pt 좁은 파동에서 27,500~27,712 왕복 휩쏘에 숏 3계약·롱 3계약이 왕복으로 털린 구간 복기.'
  },
  {
    date: '2026-11-17',
    day: '화',
    week: 'W3',
    isWeekend: false,
    isFridayRule: false,
    regime: '추세·고변동 돌파장',
    eventTags: ['이슈'],
    eventText: '[이슈] 장마감 후(새벽 06:00) 엔비디아 Q3 실적 발표 대기',
    rangePt: 677.98,
    highLow: '고 27,258.84 / 저 26,580.86',
    pctChange: '-0.72%',
    trades: 3,
    wins: 2,
    losses: 1,
    draws: 0,
    grossPnl: 249.60,
    fee: 9.00,
    netPnl: 240.60,
    cumPnl: 86.80,
    tags: ['#추세홀딩', '#최고모범사례', '#소수정예'],
    diagnosis: '[준수] 11월 최고 모범 사례 — 일 10건 이하(매입 3건+이월 3건), 01:30 이전(00:48) 종료, 첫 숏 손절(-12.4pt) 즉시 컷 후 숏 2건 +421pt, +275.5pt 추세 홀딩. 누적 흑자 전환!',
    chartCheckpoint: '23:55~00:50 (5분): 27,300 저항 확인 후 27,191~27,174에서 5분봉 하방 돌파 안착 뒤 26,770까지 밀린 교과서적 하락 추세.'
  },
  {
    date: '2026-11-18',
    day: '수',
    week: 'W3',
    isWeekend: false,
    isFridayRule: false,
    regime: 'OPEX·만기 왕복박스장',
    eventTags: ['VIX만기', '★★★'],
    eventText: '[VIX만기] 23:30 VIX 만기 정산 스파이크 / [★★★] 04:00 FOMC 의사록',
    rangePt: 387.20,
    highLow: '고 27,236.12 / 저 26,848.92',
    pctChange: '+0.42%',
    trades: 7,
    wins: 4,
    losses: 3,
    draws: 0,
    grossPnl: 37.50,
    fee: 14.00,
    netPnl: 23.50,
    cumPnl: 110.30,
    tags: ['#추세홀딩', '#소수정예'],
    diagnosis: '[준수] 일 7건 절제, 01:30 이전(01:01) 종료(04:00 FOMC 의사록 회피), 00:38~00:46 매도 추세(+116pt, +185.5pt) 익절. [보완] VIX 정산 직후 첫 숏(-70pt) 역행 손절.',
    chartCheckpoint: '23:30~23:45 (1·5분): VIX 정산 직후 15분간 스파이크 캔들과 00:38 상단 저항(27,249) 확인 후 +185.5pt 하락한 자리 대조.'
  },
  {
    date: '2026-11-19',
    day: '목',
    week: 'W3',
    isWeekend: false,
    isFridayRule: false,
    regime: 'OPEX·만기 왕복박스장',
    eventTags: ['OPEX전일', '0DTE'],
    eventText: '[OPEX전일·0DTE] 옵션 만기 전일 감마 헤징 역추세 왕복장',
    rangePt: 1267.53,
    highLow: '고 27,749.35 / 저 26,481.82',
    pctChange: '-2.21%',
    trades: 9,
    wins: 5,
    losses: 4,
    draws: 0,
    grossPnl: 64.70,
    fee: 18.00,
    netPnl: 46.70,
    cumPnl: 157.00,
    tags: ['#추세홀딩', '#소수정예'],
    diagnosis: '[준수] 일 9건(10건 이하), 01:30 이전(01:04) 종료, 초반 4연패(-$72.30) 컷 후 00:23~25 숏 3건(+88~+205pt) 및 01:03~04 반등 롱 2건(+71.5pt, +82pt) 역전승.',
    chartCheckpoint: '00:10~01:05 (3·5분): OPEX 전날 1,267pt 대형 진폭에서 하락 파동(+205pt)과 바닥 반등(+82pt) 양방향 5분 돌파가 모두 나온 구간 확인.'
  },
  {
    date: '2026-11-20',
    day: '금',
    week: 'W3',
    isWeekend: false,
    isFridayRule: true,
    regime: '추세·고변동 돌파장',
    eventTags: ['금요휴장', '월간OPEX'],
    eventText: '[금요휴장] 휴장 규율 해당일 / [월간OPEX] 11월 옵션 만기일·장중 대투매',
    rangePt: 1518.61,
    highLow: '고 26,429.09 / 저 24,910.48',
    pctChange: '-5.61%',
    trades: 14,
    wins: 6,
    losses: 8,
    draws: 0,
    grossPnl: 147.00,
    fee: 28.00,
    netPnl: 119.00,
    cumPnl: 299.40,
    tags: ['#금요휴장위반', '#10건초과', '#02시이후진입', '#추세홀딩'],
    diagnosis: '[위반] 금요일 전면 휴장 원칙 위반, 일 14건 초과, 05:14~05:40 심야 매매(05:40 롱 -149.5pt 손절로 -$31.90 반납). [준수] 05:14 대폭락 숏 2건(+601.5pt, +501pt) 포착.',
    chartCheckpoint: '00:00~01:00 vs 05:00 (5분): 금요일 휴장 원칙을 어긴 대가로 초반 11건 회전 손실 누적 후 새벽 5시까지 잠을 못 잔 매매 리듬 반성.'
  },
  {
    date: '2026-11-21',
    day: '토',
    week: 'W3',
    isWeekend: true,
    isFridayRule: false,
    regime: '휴장',
    eventTags: ['주간복기'],
    eventText: '주말 휴장 (3주차 복기)',
    rangePt: 0,
    highLow: '주말 휴장',
    pctChange: '0.00%',
    trades: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    grossPnl: 0,
    fee: 0,
    netPnl: 0,
    cumPnl: 299.40,
    tags: ['#주간디브리핑'],
    diagnosis: '3주차 +$322.80 주간 순익 달성했으나 금요휴장·심야 잔류 위험 경고. OPEX 종료 후 월요일(11/23) 언와인딩 대비.',
    chartCheckpoint: '심야 잔류 수익 반납(05:40 -$31.90) 점검.'
  },
  {
    date: '2026-11-22',
    day: '일',
    week: 'W4',
    isWeekend: true,
    isFridayRule: false,
    regime: '휴장',
    eventTags: ['언와인딩'],
    eventText: '[언와인딩] OPEX 종료 후 감마 헤징 해제·추세 분출 대비',
    rangePt: 0,
    highLow: '주말 휴장',
    pctChange: '0.00%',
    trades: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    grossPnl: 0,
    fee: 0,
    netPnl: 0,
    cumPnl: 299.40,
    tags: ['#주간계획'],
    diagnosis: '11/20 만기 종료로 시장을 누르던 핀닝이 풀리는 월요일 개장 준비.',
    chartCheckpoint: '26,700~27,000 돌파 시 추세 추종 시나리오 설정.'
  },
  {
    date: '2026-11-23',
    day: '월',
    week: 'W4',
    isWeekend: false,
    isFridayRule: false,
    regime: '추세·고변동 돌파장',
    eventTags: ['이슈', 'OPEX직후'],
    eventText: '[이슈] 23:00 젠슨 황 CEO·이사회 복귀 전격 발표 / [OPEX직후] 추세 분출',
    rangePt: 632.46,
    highLow: '고 27,018.88 / 저 26,386.42',
    pctChange: '+6.86%',
    trades: 11,
    wins: 6,
    losses: 5,
    draws: 0,
    grossPnl: 105.10,
    fee: 22.00,
    netPnl: 83.10,
    cumPnl: 382.50,
    tags: ['#10건초과', '#추세홀딩'],
    diagnosis: '[준수] 01:30 이전(00:50) 깔끔한 종료, 00:21~22 모멘텀 돌파 롱 3건(+110.5~+123.5pt) 및 00:47~50 고점 차익 숏 3건(+110~+120pt) 완승. [보완] 총 11건(1건 초과).',
    chartCheckpoint: '23:00~00:30 (5분): 23:00 속보 직후 프리장 급등과 23:30 정규장 첫 5분봉 돌파 후 00:21까지 뻗은 전형적 0~5분 강모멘텀 파동 복기.'
  },
  {
    date: '2026-11-24',
    day: '화',
    week: 'W4',
    isWeekend: false,
    isFridayRule: false,
    regime: '좁은파동·저유동성 연휴장',
    eventTags: ['연휴전축소'],
    eventText: '추수감사절 연휴 앞둔 주간 거래량 점진 축소',
    rangePt: 498.13,
    highLow: '고 26,433.60 / 저 25,935.47',
    pctChange: '-1.99%',
    trades: 30,
    wins: 17,
    losses: 13,
    draws: 0,
    grossPnl: 65.10,
    fee: 60.00,
    netPnl: 5.10,
    cumPnl: 387.60,
    tags: ['#10건초과', '#수수료잠식', '#물타기/동시청산', '#02시이후진입'],
    diagnosis: '[위반] 11월 최악의 과매매(30건) — 청산익의 92.2%($60)를 수수료로 헌납, 23:43~44 숏 3건 물타기(-$87.20), 02:07~46 새벽 2시 이후 9건 잔류.',
    chartCheckpoint: '23:40~02:46 (1·3분): 500pt 미만 변동일 1분봉 잔파동에 30번 진입한 흔적. 00:31 숏 4건(+215.5pt) 외 나머지 26건이 체력만 소모.'
  },
  {
    date: '2026-11-25',
    day: '수',
    week: 'W4',
    isWeekend: false,
    isFridayRule: false,
    regime: '추세·고변동 돌파장',
    eventTags: ['★★★'],
    eventText: '[★★★] 22:30 3분기 GDP(2차)·10월 근원 PCE 물가 동시 발표',
    rangePt: 1110.99,
    highLow: '고 26,081.65 / 저 24,970.66',
    pctChange: '-0.64%',
    trades: 7,
    wins: 7,
    losses: 0,
    draws: 0,
    grossPnl: 129.00,
    fee: 14.00,
    netPnl: 115.00,
    cumPnl: 502.60,
    tags: ['#추세홀딩', '#최고모범사례', '#소수정예'],
    diagnosis: '[준수] 11월 가장 완벽한 비행 — 22:30 GDP·PCE 후 1시간 완벽 관망, 23:35 수급 확인 후 매도 7건 전승(승률 100%), 일 7건 절제, 00:20 조기 종료로 누적 +$502.60 고점 달성!',
    chartCheckpoint: '22:30~23:46 (5분): 지표 직후 30분 휩쏘를 피하고, 23:30 정규장 첫 5분봉 하방 돌파(25,314→25,084, +230pt)를 1계약씩 공략한 최고 차트.'
  },
  {
    date: '2026-11-26',
    day: '목',
    week: 'W4',
    isWeekend: false,
    isFridayRule: false,
    regime: '휴장',
    eventTags: ['휴장'],
    eventText: '[휴장] 미국 추수감사절(Thanksgiving Day) 정규장 휴장',
    rangePt: 0,
    highLow: '정규장 휴장',
    pctChange: '0.00%',
    trades: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    grossPnl: 0,
    fee: 0,
    netPnl: 0,
    cumPnl: 502.60,
    tags: ['#휴장준수'],
    diagnosis: '[준수] 휴장일 완벽 휴식 및 수익 보존(+$502.60 유지). 연휴 다음 날(11/27) 블랙프라이데이 단축장 및 금요휴장 규율 재확인.',
    chartCheckpoint: '연휴 다음 날(11/27) 블랙프라이데이 단축장 및 금요휴장 규율 재확인.'
  },
  {
    date: '2026-11-27',
    day: '금',
    week: 'W4',
    isWeekend: false,
    isFridayRule: true,
    regime: '좁은파동·저유동성 연휴장',
    eventTags: ['금요휴장', '조기폐장'],
    eventText: '[금요휴장] 휴장 규율 해당일 / [조기폐장] 블랙프라이데이(03:00 폐장)·저유동성',
    rangePt: 590.33,
    highLow: '고 26,757.20 / 저 26,166.87',
    pctChange: '+2.61%',
    trades: 24,
    wins: 12,
    losses: 12,
    draws: 0,
    grossPnl: 8.50,
    fee: 48.00,
    netPnl: -39.50,
    cumPnl: 463.10,
    tags: ['#금요휴장위반', '#10건초과', '#수수료잠식', '#02시이후진입'],
    diagnosis: '[위반] 금요일 전면 휴장 원칙 위반, 저유동성 단축장에서 24건 과매매(수수료 $48), 특히 02:02~03:07 새벽 2시 이후 5건 전패(-$39.00)로 11월 유종의 미 훼손.',
    chartCheckpoint: '02:00~03:07 (1·5분): 조기 폐장 직전 유동성이 말라 캔들 꼬리만 길어지는 구간에서 억지 진입했다가 5연패(-$39.00)를 맞은 심야 구간 복기.'
  },
  {
    date: '2026-11-28',
    day: '토',
    week: 'W4',
    isWeekend: true,
    isFridayRule: false,
    regime: '휴장',
    eventTags: ['주간복기'],
    eventText: '주말 휴장 (4주차 디브리핑)',
    rangePt: 0,
    highLow: '주말 휴장',
    pctChange: '0.00%',
    trades: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    grossPnl: 0,
    fee: 0,
    netPnl: 0,
    cumPnl: 463.10,
    tags: ['#주간디브리핑'],
    diagnosis: '11/25 +$115.00 완벽 승리 vs 11/27 금요휴장 위반(-$39.50) 대조 점검. 최종 누적 +$463.10 마감.',
    chartCheckpoint: '11/25 차트 vs 11/27 차트 나란히 비교.'
  },
  {
    date: '2026-11-29',
    day: '일',
    week: 'W5',
    isWeekend: true,
    isFridayRule: false,
    regime: '휴장',
    eventTags: ['월간종합'],
    eventText: '[오늘] 11월 전체 복기 및 OPEC+ 장관급 회의 주시',
    rangePt: 0,
    highLow: '주말 휴장',
    pctChange: '0.00%',
    trades: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    grossPnl: 0,
    fee: 0,
    netPnl: 0,
    cumPnl: 463.10,
    tags: ['#12월세팅'],
    diagnosis: '11월 총 236건(19거래일 222건 + 10월말 14건) 완주. 12월 첫 주(12/1 ISM, 12/4 NFP 금요휴장) 시나리오 확정.',
    chartCheckpoint: '본 통합 캘린더를 영웅문 차트 옆에 고정 배치.'
  }
];

const REGIME_BACKTEST_DATA = [
  {
    regime: '① 추세·고변동 돌파장',
    subtitle: '630pt 이상 추세 분출 · 지표 소화 · OPEX 직후',
    days: 9,
    trades: 82,
    avgTrades: 9.1,
    winRate: 56.1,
    record: '46승 36패',
    grossPnl: 876.90,
    fee: 164.00,
    feeRatio: 18.7,
    netPnl: 712.90,
    perTrade: 8.69,
    sampleDates: '11/02, 05, 09, 10, 13, 17, 20, 23, 25',
    insight: '개장 후 5분 돌파·눌림 구조 확정 시 +100~+600pt대 추세 홀딩으로 전체 수익 창출',
    color: 'emerald'
  },
  {
    regime: '② OPEX·만기 왕복 박스장',
    subtitle: '만기 주간 감마 피닝 · VIX 만기 · 0DTE 휩쏘',
    days: 5,
    trades: 63,
    avgTrades: 12.6,
    winRate: 46.8,
    record: '29승 33패 1무',
    grossPnl: -139.90,
    fee: 125.00,
    feeRatio: 89.3,
    netPnl: -264.90,
    perTrade: -4.20,
    sampleDates: '11/04, 12, 16, 18, 19',
    insight: '40~60pt 왕복 휩쏘 속에서 물타기(11/04, 11/16)와 23건 과매매(11/12)가 겹치며 대형 손실',
    color: 'rose'
  },
  {
    regime: '③ 좁은파동·저유동성 연휴장',
    subtitle: '500pt 미만 박스 · 휴일 · 추수감사절 단축장',
    days: 5,
    trades: 77,
    avgTrades: 15.4,
    winRate: 54.5,
    record: '42승 35패',
    grossPnl: 134.20,
    fee: 155.00,
    feeRatio: 115.5,
    netPnl: -20.80,
    perTrade: -0.27,
    sampleDates: '11/03, 06, 11, 24, 27',
    insight: '승률은 54.5%이나 호가가 얇은 날 일평균 15.4건 과다 회전해 청산익보다 수수료를 더 지출',
    color: 'amber'
  }
];

const WEEKLY_AUDIT_DATA = [
  {
    week: 'W1 (11/02~11/06)',
    activeDays: 5,
    totalTrades: 32,
    avgTrades: 6.4,
    winRate: 31.3,
    grossPnl: -231.10,
    fee: 65.00,
    feeRatio: 28.1,
    netPnl: -296.10,
    cumNote: '누적 -$341.20 최저점 (10월말 이월분 포함)',
    topViolation: '#물타기/동시청산 · #금요휴장위반',
    nextAction: '진입 즉시 STOP/OCO 선세팅 및 오버나잇 방치 절대 금지'
  },
  {
    week: 'W2 (11/09~11/13)',
    activeDays: 5,
    totalTrades: 67,
    avgTrades: 13.4,
    winRate: 68.7,
    grossPnl: 452.80,
    fee: 135.00,
    feeRatio: 29.8,
    netPnl: 317.80,
    cumNote: '누적 -$23.40 (본전 턱밑까지 급반등)',
    topViolation: '#10건초과 · #수수료잠식 (11/12 23건)',
    nextAction: '일 최대 10건 상한제 준수로 수수료 헌납 차단'
  },
  {
    week: 'W3 (11/16~11/20)',
    activeDays: 5,
    totalTrades: 48,
    avgTrades: 9.6,
    winRate: 43.8,
    grossPnl: 401.40,
    fee: 102.00,
    feeRatio: 25.4,
    netPnl: 299.40,
    cumNote: '누적 +$299.40 (11/17 +$240.60 최고 모범일)',
    topViolation: '#금요휴장위반 · #02시이후진입 (11/20 05:40)',
    nextAction: 'KST 01:30 정각 강제 종료 및 금요일 HTS 로그인 금지'
  },
  {
    week: 'W4 (11/23~11/27)',
    activeDays: 4,
    totalTrades: 72,
    avgTrades: 18.0,
    winRate: 58.3,
    grossPnl: 307.70,
    fee: 144.00,
    feeRatio: 46.8,
    netPnl: 163.70,
    cumNote: '11/25 고점 +$502.60 → 11/27 위반 후 +$463.10 마감',
    topViolation: '#10건초과 (11/24 30건) · #금요휴장위반 (11/27 24건)',
    nextAction: '저유동성 연휴·단축장 5건 제한 및 금요일 전면 휴장 100% 이행'
  }
];

const GROWTH_ROADMAP = [
  {
    stage: '1단계 (현재)',
    product: '나노 (NNQ) 1~4계약',
    seedRange: '250만 ~ 400만 원',
    currentSeed: '현재 약 270만 원',
    loss150pt: '약 16만 원 (4계약 기준)',
    tickInfo: '$0.20 / pt (계약당 150pt = $30)',
    goal: '방향 불분명 시 1계약 출발, 수수료 방어를 위해 잦은 진입 자제',
    criteria: ['시드 400만 원 이상 달성', '금요일 전면 휴장 4주 연속 100% 준수', '물타기/동시청산 0건 유지'],
    active: true
  },
  {
    stage: '2단계-A',
    product: '마이크로 (MNQ) 1계약',
    seedRange: '700만 ~ 900만 원',
    currentSeed: '목표 체급 1차',
    loss150pt: '약 40만 원 ($2/pt × 150pt)',
    tickInfo: '$2.00 / pt (10배 체급 확장)',
    goal: '2계약 이상 진입 금지, 1계약으로 10배 체급 파동 심리 적응',
    criteria: ['시드 700만 원 도달 + 2주 안정화 검증', 'KST 01:30 종료 준수율 95% 이상', '추세 돌파장 건당 평균 손익 플러스 유지'],
    active: false
  },
  {
    stage: '2단계-B',
    product: '마이크로 (MNQ) 2계약',
    seedRange: '1,400만 ~ 1,600만 원',
    currentSeed: '목표 체급 2차',
    loss150pt: '약 80만 원 ($4/pt × 150pt)',
    tickInfo: '$4.00 / pt (2계약 합산)',
    goal: '1계약 확인 후 구조 확정 시에만 추가 1계약 분할 익절 허용',
    criteria: ['시드 1,400만 원 이상 확보', '+50pt 1계약 분할 청산 루틴 체화', '서킷 브레이커 하강선 미접촉'],
    active: false
  },
  {
    stage: '3단계 (장기)',
    product: '마이크로 (MNQ) 4계약+',
    seedRange: '3,200만 ~ 3,500만 원+',
    currentSeed: '미니(NQ) 0.4~1계약급',
    loss150pt: '약 160만 원 ($8/pt × 150pt)',
    tickInfo: '$8.00 / pt (4계약 합산)',
    goal: '위탁증거금(약 2,400만 원) + 150pt 버퍼 + 여유 자금 확보 후 잉여 수익 인출',
    criteria: ['시드 3,200만 원 이상 안정 유지', '월간 수수료 비중 20% 이하 관리', '목표 달성 후 2주간 재현성 검증 뒤 인출'],
    active: false
  }
];

const PREFLIGHT_ITEMS = [
  {
    id: 'pf1',
    title: '오늘 금요일 휴장일(금요휴장 규율) 해당 여부 확인 완료',
    desc: '금요 기도회(23시 종료·자정 귀가) 후 피로 및 주간 수익 반납 원천 차단 (금요일 HTS 로그인 금지)'
  },
  {
    id: 'pf2',
    title: '일반 주문창 & 주문 확인 팝업 활성화 (원클릭 호가창 폐기)',
    desc: '충동적 추격·물타기 방지를 위해 원클릭 호가창을 닫고 일반 주문창만 사용'
  },
  {
    id: 'pf3',
    title: '진입 즉시 -25~-40pt STOP/OCO 역행 방어선 세팅 준비',
    desc: '현재가 위 매수/아래 매도 예약은 반드시 STOP(역지정가) 선택, 진입과 동시에 손절선 입력'
  },
  {
    id: 'pf4',
    title: '지표 발표(★★★) 15분 전~30분 후 완충 대기 확인',
    desc: '22:30 / 00:00 / 04:00 핵심 지표 직후 양방향 스탑 헌팅 휩쏘 구간 관망 후 구조 확정 시 진입'
  },
  {
    id: 'pf5',
    title: '마이너스 물타기 절대 금지 & 연속 2손절 시 1시간 강제 휴식 서약',
    desc: '불리한 포지션 추가 계약 적재 금지, 10~15분 타임 스탑(Time Stop) 기계적 집행'
  },
  {
    id: 'pf6',
    title: 'KST 01:30 정각 모든 포지션 청산 및 차트 종료 알람 세팅',
    desc: '새벽 02:00 이후 미련 진입 원천 봉쇄 및 일 최대 10건(저유동성·연휴장 5건) 한도 준수'
  }
];

// ============================================================================
// 2. 영웅문 3종 양식 샘플 및 기본 다운로드 템플릿
// ============================================================================

const CSV_SAMPLE_LIQUIDATION = `Version=1.0
종목,통화,수량,구분,매입가격,청산가격,청산손익,수수료,순손익,매입일,청산일,청산체결시간
NNQZ26,USD,1,매수,27317.5,27305.1,-2.48,2.00,-4.48,2026/11/17,2026/11/17,23:32:16
NNQZ26,USD,1,매도,27191.5,26770.5,84.20,2.00,82.20,2026/11/18,2026/11/18,00:48:53
NNQZ26,USD,1,매도,27174.5,26899.0,55.10,2.00,53.10,2026/11/18,2026/11/18,00:42:25
NNQZ26,USD,1,매도,27239.5,26960.0,55.90,2.00,53.90,2026/11/17,2026/11/18,00:35:10
NNQZ26,USD,1,매도,27180.0,26900.5,55.90,2.00,53.90,2026/11/18,2026/11/18,00:47:12`;

const CSV_SAMPLE_ORDERS = `Version=1.0
주문번호,체결번호,종목코드,종목명,구분,주문가격,주문수량,LIMIT,STOP,체결가,체결수량,미체결,원주문,종류,유효일,주문시간,체결시간,통화,거래소
1117006268,30064967,NNQZ26,나노 나스닥 100(26.12),매수,0,1,,,27317.5,1,,,시장가,,26/11/17 23:31:41,26/11/17 23:31:41,USD,CME
1117006831,30072387,NNQZ26,나노 나스닥 100(26.12),매도,27239.5,1,,,27239.5,1,,,지정가,,26/11/17 23:52:35,26/11/17 23:53:08,USD,CME
1117007221,30077807,NNQZ26,나노 나스닥 100(26.12),매도,27191.5,1,,,27191.5,1,,,지정가,,26/11/18 00:09:33,26/11/18 00:11:40,USD,CME
1117007891,30086494,NNQZ26,나노 나스닥 100(26.12),매수,0,1,,,26899,1,,,시장가,,26/11/18 00:42:25,26/11/18 00:42:25,USD,CME
1117008106,30089201,NNQZ26,나노 나스닥 100(26.12),매수,0,1,,,26770.5,1,,,시장가,,26/11/18 00:48:52,26/11/18 00:48:53,USD,CME`;

const TEMPLATE_LIQUIDATION_CSV = `Version=1.0
종목,통화,수량,구분,매입가격,청산가격,청산손익,수수료,순손익,매입일,청산일,청산체결시간
NNQZ26,USD,1,매수,27000.0,27050.0,10.00,2.00,8.00,2026/12/01,2026/12/01,23:45:10
`;

const TEMPLATE_ORDERS_CSV = `Version=1.0
주문번호,체결번호,종목코드,종목명,구분,주문가격,주문수량,LIMIT,STOP,체결가,체결수량,미체결,원주문,종류,유효일,주문시간,체결시간,통화,거래소
1201000001,70000001,NNQZ26,나노 나스닥 100(26.12),매수,27000,1,,,27000,1,,,지정가,,26/12/01 23:35:00,26/12/01 23:35:02,USD,CME
`;

function triggerDownload(filename: string, content: string, mimeType = 'text/csv;charset=utf-8;') {
  const bom = '\uFEFF';
  const blob = new Blob([bom + content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ============================================================================
// 3. MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  const [activeTab, setActiveTab] = useState<'cockpit' | 'analytics' | 'audit' | 'planner'>('cockpit');
  const [nowKst, setNowKst] = useState(new Date());

  // Tab 1: 150pt Buffer Calculator State
  const [calcProduct, setCalcProduct] = useState<'NNQ' | 'MNQ'>('NNQ');
  const [calcContracts, setCalcContracts] = useState(2);
  const [currentSeedKrw, setCurrentSeedKrw] = useState(2700000);
  const [usdKrwRate, setUsdKrwRate] = useState(1380);

  // Tab 1: Pre-Flight Checklist State
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('naicemin_preflight_v3');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Tab 2: Master Analytics Sub-view & Filter State
  const [analyticsView, setAnalyticsView] = useState<'regime' | 'calendar' | 'table'>('regime');
  const [dayFilter, setDayFilter] = useState<'ALL' | 'WIN' | 'LOSS' | 'FRIDAY' | 'OVERTRADE' | 'MODEL'>('ALL');
  const [selectedDay, setSelectedDay] = useState<(typeof NOVEMBER_DAILY_RECORDS)[number] | null>(null);

  // Tab 3: Multi-format Upload & Parser State
  const [csvInput, setCsvInput] = useState(CSV_SAMPLE_LIQUIDATION);
  const [orderCsvInput, setOrderCsvInput] = useState(CSV_SAMPLE_ORDERS);
  const [csvSessionDate, setCsvSessionDate] = useState('2026-12-01');
  const [uploadedFileSummary, setUploadedFileSummary] = useState<string[]>([
    '샘플 1: 청산내역/기간별손익현황 양식 로드됨'
  ]);

  // Tab 4: Planner Editable State & Copy Feedback
  const [planRows, setPlanRows] = useState([
    {
      category: '일정/수급',
      item: '★★★ 지표·OPEX/VIX/0DTE·휴장일(KST)',
      targetValue: '12/01(화) 00:00 ISM 제조업 PMI [★★★] · 12/04(금) 22:30 비농업 고용(NFP) [★★★ / 금요휴장]',
      prevStatus: '11월 ★★★ 지표일 15분전~30분후 완충 시 최고 승률(11/25 +$115)',
      passed: true
    },
    {
      category: '체급/시드',
      item: '종목·최대계약·손절기준(pt)',
      targetValue: '나노 나스닥(NNQ) 1~2계약 출발 (최대 4계약) · -25~-40pt STOP/OCO 필수',
      prevStatus: '현재 시드 약 270만 원 · 11월 누적 순손익 +$463.10',
      passed: true
    },
    {
      category: '시간/횟수',
      item: '금요휴장·01:30종료·일최대건수',
      targetValue: '12/04(금) 전면 휴장(HTS 로그인 금지) · 평일 01:30 종료 · 일 최대 10건(500pt 미만 5건)',
      prevStatus: '11월 금요일 4일 위반(56건) 및 20건+ 과매매 수수료 잠식 발생',
      passed: false
    },
    {
      category: '주문/멘탈',
      item: 'STOP/OCO·물타기금지·연속손절휴식',
      targetValue: '일반 주문창 전용 · 마이너스 물타기 0건 · 연속 2손절 시 1시간 강제 휴식',
      prevStatus: '11/04(-$189), 11/10(-$103.5), 11/16(-$149.8) 물타기 동시청산 대형 손실',
      passed: false
    }
  ]);
  const [copiedKey, setCopiedKey] = useState('');

  useEffect(() => {
    const timer = setInterval(() => setNowKst(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('naicemin_preflight_v3', JSON.stringify(checkedItems));
    } catch {
      // Ignore storage errors
    }
  }, [checkedItems]);

  const kstInfo = useMemo(() => {
    const formatter = new Intl.DateTimeFormat('ko-KR', {
      timeZone: 'Asia/Seoul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
    const parts = formatter.formatToParts(nowKst);
    const getPart = (type: string) => parts.find((p) => p.type === type)?.value || '';
    const dateStr = `${getPart('year')}-${getPart('month')}-${getPart('day')} (${getPart('weekday')})`;
    const timeStr = `${getPart('hour')}:${getPart('minute')}:${getPart('second')} KST`;
    const hour = parseInt(getPart('hour') || '0', 10);
    const minute = parseInt(getPart('minute') || '0', 10);
    const weekday = getPart('weekday');

    const totalMins = hour * 60 + minute;
    const isFridayNight = weekday === '금' && hour >= 18;
    const isSaturdayEarly = weekday === '토' && hour < 7;

    let sessionLabel = '장외 정비·수면 리셋 구간';
    let sessionColor = 'bg-slate-800 text-slate-300 border-slate-700';

    if (isFridayNight || isSaturdayEarly) {
      sessionLabel = '🚫 금요휴장 규율 발동 (HTS 로그인 금지)';
      sessionColor = 'bg-rose-950/80 text-rose-300 border-rose-500/60';
    } else if (totalMins >= 23 * 60 && totalMins < 23 * 60 + 30) {
      sessionLabel = '🛫 프리플라이트 브리핑 & 10초 게이트 점검 (23:00~23:30)';
      sessionColor = 'bg-amber-950/80 text-amber-300 border-amber-500/60';
    }

    if (!isFridayNight && !isSaturdayEarly) {
      if ((hour === 23 && minute >= 30) || hour === 0 || (hour === 1 && minute < 30)) {
        sessionLabel = '🟢 정규장 집중 비행 구간 (23:30~01:30 KST)';
        sessionColor = 'bg-emerald-950/80 text-emerald-300 border-emerald-500/60';
      } else if (hour === 1 && minute >= 30) {
        sessionLabel = '⚠️ 01:30 종료 알람! 포지션 정리 및 차트 마감';
        sessionColor = 'bg-amber-950/80 text-amber-300 border-amber-500/60';
      } else if (hour >= 2 && hour < 6) {
        sessionLabel = '🛑 심야 진입 금지 구간 (02:00 이후 뇌동·수수료 잠식 경계)';
        sessionColor = 'bg-rose-950/80 text-rose-300 border-rose-500/60';
      }
    }

    return { dateStr, timeStr, sessionLabel, sessionColor };
  }, [nowKst]);

  const bufferStats = useMemo(() => {
    const pointValueUsd = calcProduct === 'NNQ' ? 0.2 : 2.0;
    const lossUsd = pointValueUsd * 150 * calcContracts;
    const lossKrw = Math.round(lossUsd * usdKrwRate);
    const seedRiskPct = currentSeedKrw > 0 ? (lossKrw / currentSeedKrw) * 100 : 100;

    const isSafeTier =
      (calcProduct === 'NNQ' && currentSeedKrw >= 2500000 && seedRiskPct <= 8.5) ||
      (calcProduct === 'MNQ' && calcContracts === 1 && currentSeedKrw >= 7000000) ||
      (calcProduct === 'MNQ' && calcContracts === 2 && currentSeedKrw >= 14000000) ||
      (calcProduct === 'MNQ' && calcContracts >= 3 && currentSeedKrw >= 32000000);

    return { pointValueUsd, lossUsd, lossKrw, seedRiskPct, isSafeTier };
  }, [calcProduct, calcContracts, currentSeedKrw, usdKrwRate]);

  const completedCount = PREFLIGHT_ITEMS.filter((item) => checkedItems[item.id]).length;
  const isReadyForTakeoff = completedCount === PREFLIGHT_ITEMS.length;

  const togglePreflight = (id: string) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetPreflight = () => setCheckedItems({});

  const filteredNovemberDays = useMemo(() => {
    return NOVEMBER_DAILY_RECORDS.filter((row) => {
      if (dayFilter === 'ALL') return true;
      if (dayFilter === 'WIN') return !row.isWeekend && row.netPnl > 0;
      if (dayFilter === 'LOSS') return !row.isWeekend && row.netPnl < 0;
      if (dayFilter === 'FRIDAY') return row.isFridayRule;
      if (dayFilter === 'OVERTRADE') return row.trades > 10;
      if (dayFilter === 'MODEL') return row.tags.includes('#최고모범사례') || row.tags.includes('#소수정예');
      return true;
    });
  }, [dayFilter]);

  // 양식 1 파서: 청산내역 / 기간별손익현황 (Version=1.0 반복 블록 지원)
  const parsedCsvResult = useMemo(() => {
    const rawLines = csvInput
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    let currentHeaders: string[] = [];
    const parsedRows: Array<{
      id: number;
      symbol: string;
      qty: number;
      side: string;
      entryPrice: string;
      exitPrice: string;
      grossPnl: number;
      fee: number;
      netPnl: number;
      exitDate: string;
      exitTime: string;
      rowTags: string[];
    }> = [];

    for (const line of rawLines) {
      if (line.startsWith('Version=')) continue;
      const cols = line.split(',').map((c) => c.trim());
      if (cols.includes('청산손익') || cols.includes('매입가격') || cols.includes('청산가격')) {
        currentHeaders = cols;
        continue;
      }
      if (currentHeaders.length === 0 && cols.length >= 9) {
        currentHeaders = [
          '종목',
          '통화',
          '수량',
          '구분',
          '매입가격',
          '청산가격',
          '청산손익',
          '수수료',
          '순손익',
          '매입일',
          '청산일',
          '청산체결시간'
        ];
      }
      if (cols.length < 7) continue;

      const getVal = (name: string, fallbackIdx: number) => {
        const foundIdx = currentHeaders.findIndex((h) => h.includes(name));
        return foundIdx !== -1 ? cols[foundIdx] : cols[fallbackIdx] || '';
      };

      const symbol = getVal('종목', 0) || 'NNQZ26';
      const qty = parseFloat(getVal('수량', 2) || '1') || 1;
      const side = getVal('구분', 3) || '-';
      const entryPrice = getVal('매입가격', 4) || '-';
      const exitPrice = getVal('청산가격', 5) || '-';
      const grossPnl = parseFloat((getVal('청산손익', 6) || '0').replace(/[^0-9.-]/g, '')) || 0;
      const fee = Math.abs(parseFloat((getVal('수수료', 7) || '0').replace(/[^0-9.-]/g, ''))) || 0;
      const netPnlRaw = getVal('순손익', 8);
      const netPnl =
        netPnlRaw !== '' ? parseFloat(netPnlRaw.replace(/[^0-9.-]/g, '')) || 0 : grossPnl - fee;
      const exitDate = getVal('청산일', 10) || csvSessionDate;
      const exitTimeRaw = getVal('청산체결시간', 11) || '00:00:00';
      const timeOnly = exitTimeRaw.includes(' ') ? exitTimeRaw.split(' ')[1] : exitTimeRaw;

      const hour = parseInt(timeOnly.split(':')[0] || '0', 10);
      const minute = parseInt(timeOnly.split(':')[1] || '0', 10);

      const rowTags: string[] = [];
      if ((hour === 1 && minute >= 30) || (hour >= 2 && hour < 6)) {
        rowTags.push('#0130초과');
      }
      if (hour >= 2 && hour < 6) {
        rowTags.push('#02시이후진입');
      }
      if (grossPnl >= 50) {
        rowTags.push('#추세홀딩');
      }

      parsedRows.push({
        id: parsedRows.length + 1,
        symbol,
        qty,
        side,
        entryPrice,
        exitPrice,
        grossPnl,
        fee,
        netPnl,
        exitDate,
        exitTime: exitTimeRaw,
        rowTags
      });
    }

    if (parsedRows.length === 0) {
      return { rows: [], summary: null };
    }

    const totalTrades = parsedRows.length;
    const wins = parsedRows.filter((r) => r.netPnl > 0).length;
    const losses = parsedRows.filter((r) => r.netPnl < 0).length;
    const draws = parsedRows.filter((r) => r.netPnl === 0).length;
    const winRate = ((wins / totalTrades) * 100).toFixed(1);
    const grossSum = parsedRows.reduce((acc, r) => acc + r.grossPnl, 0);
    const feeSum = parsedRows.reduce((acc, r) => acc + r.fee, 0);
    const netSum = parsedRows.reduce((acc, r) => acc + r.netPnl, 0);
    const feeRatio =
      grossSum > 0 ? ((feeSum / grossSum) * 100).toFixed(1) : feeSum > 0 ? '100+' : '0.0';

    const detectedTags = new Set<string>();
    const sessionDayObj = new Date(csvSessionDate + 'T12:00:00');
    if (sessionDayObj.getDay() === 5) detectedTags.add('#금요휴장위반');
    if (totalTrades > 10) detectedTags.add('#10건초과');
    if (parsedRows.some((r) => r.rowTags.includes('#0130초과'))) detectedTags.add('#0130초과');
    if (parsedRows.some((r) => r.rowTags.includes('#02시이후진입'))) detectedTags.add('#02시이후진입');
    if (feeSum > 0 && (grossSum <= feeSum || (grossSum > 0 && feeSum / grossSum >= 0.4))) {
      detectedTags.add('#수수료잠식');
    }
    if (parsedRows.some((r) => r.grossPnl >= 50)) detectedTags.add('#추세홀딩');
    if (detectedTags.size === 0 || (detectedTags.size === 1 && detectedTags.has('#추세홀딩'))) {
      detectedTags.add('#타임스탑준수');
    }

    return {
      rows: parsedRows,
      summary: {
        totalTrades,
        wins,
        losses,
        draws,
        winRate,
        grossSum,
        feeSum,
        netSum,
        feeRatio,
        tags: Array.from(detectedTags)
      }
    };
  }, [csvInput, csvSessionDate]);

  // 양식 2 파서: 주문체결상세 (실제 체결 건 필터링 및 요약)
  const parsedOrderResult = useMemo(() => {
    const rawLines = orderCsvInput
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    let headers: string[] = [];
    const filledOrders: Array<{
      orderNo: string;
      execNo: string;
      symbol: string;
      side: string;
      orderType: string;
      price: string;
      qty: string;
      execTime: string;
    }> = [];
    let totalOrderLines = 0;

    for (const line of rawLines) {
      if (line.startsWith('Version=')) continue;
      const cols = line.split(',').map((c) => c.trim());
      if (cols.includes('주문번호') && cols.includes('체결번호')) {
        headers = cols;
        continue;
      }
      if (headers.length === 0 && cols.length >= 17) {
        headers = [
          '주문번호',
          '체결번호',
          '종목코드',
          '종목명',
          '구분',
          '주문가격',
          '주문수량',
          'LIMIT',
          'STOP',
          '체결가',
          '체결수량',
          '미체결',
          '원주문',
          '종류',
          '유효일',
          '주문시간',
          '체결시간',
          '통화',
          '거래소'
        ];
      }
      if (cols.length < 5) continue;
      totalOrderLines += 1;

      const getVal = (name: string, fallbackIdx: number) => {
        const idx = headers.findIndex((h) => h.includes(name));
        return idx !== -1 ? cols[idx] : cols[fallbackIdx] || '';
      };

      const execNo = getVal('체결번호', 1);
      if (!execNo) continue;

      filledOrders.push({
        orderNo: getVal('주문번호', 0),
        execNo,
        symbol: getVal('종목코드', 2) || 'NNQZ26',
        side: getVal('구분', 4),
        price: getVal('체결가', 9) || getVal('주문가격', 5),
        qty: getVal('체결수량', 10) || getVal('주문수량', 6),
        orderType: getVal('종류', 13),
        execTime: getVal('체결시간', 16) || getVal('주문시간', 15)
      });
    }

    const lateExecCount = filledOrders.filter((o) => {
      const t = o.execTime.includes(' ') ? o.execTime.split(' ')[1] : o.execTime;
      const h = parseInt(t.split(':')[0] || '0', 10);
      const m = parseInt(t.split(':')[1] || '0', 10);
      return (h === 1 && m >= 30) || h >= 2;
    }).length;

    return {
      totalOrderLines,
      filledCount: filledOrders.length,
      lateExecCount,
      rows: filledOrders
    };
  }, [orderCsvInput]);

  // 통합 파일 업로더 (청산내역 CSV / 주문체결상세 CSV / 백업 JSON 자동 판별)
  const handleMultiFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const statusNotes: string[] = [];
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = typeof event.target?.result === 'string' ? event.target.result : '';
        if (!text.trim()) return;

        if (file.name.toLowerCase().endsWith('.json') || text.trim().startsWith('{')) {
          try {
            const backup = JSON.parse(text);
            if (backup.planRows && Array.isArray(backup.planRows)) setPlanRows(backup.planRows);
            if (backup.checkedItems && typeof backup.checkedItems === 'object') {
              setCheckedItems(backup.checkedItems);
            }
            if (typeof backup.currentSeedKrw === 'number') setCurrentSeedKrw(backup.currentSeedKrw);
            if (typeof backup.usdKrwRate === 'number') setUsdKrwRate(backup.usdKrwRate);
            if (typeof backup.csvInput === 'string') setCsvInput(backup.csvInput);
            if (typeof backup.orderCsvInput === 'string') setOrderCsvInput(backup.orderCsvInput);
            statusNotes.push(`백업 복원 완료: ${file.name}`);
          } catch {
            statusNotes.push(`JSON 파싱 오류: ${file.name}`);
          }
        } else if (text.includes('주문번호') && text.includes('체결번호')) {
          setOrderCsvInput(text);
          statusNotes.push(`주문체결상세 반영: ${file.name}`);
        } else {
          setCsvInput(text);
          statusNotes.push(`청산내역/손익현황 반영: ${file.name}`);
        }
        setUploadedFileSummary([...statusNotes]);
      };
      reader.readAsText(file, 'UTF-8');
    });
  };

  const masterHeaderText = `작성일시: ${kstInfo.dateStr.slice(0, 10)} ${kstInfo.timeStr.slice(
    0,
    5
  )} KST | 버전: v3.0 | 대상기간: 2026년 12월 1주차 (11/30~12/04) | 기준: 통합운영헌장 v3.0`;

  const weeklyPlanPromptText = `${masterHeaderText}

노트북의 [MASTER TEMPLATE v3.0] 고정 양식 A와 통합운영헌장 v3.0을 기준으로 2026년 12월 1주차(11/30~12/04) 매매 계획표를 작성해 줘.
- 핵심 일정: 12/01(화) 00:00 ISM 제조업 PMI [★★★], 12/04(금) 22:30 비농업 고용(NFP) [★★★ / 금요휴장]
- 첫 줄 메타 헤더를 반드시 포함하고, 테이블 열 구조와 표준 태그 표기를 임의로 바꾸지 마.`;

  const handleCopyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  // 양식 3 다운로드: 고정 양식 A·B·C 마크다운 시트
  const handleDownloadMasterTemplatesMd = () => {
    const mdContent = `${masterHeaderText}

### [고정 양식 A] 전장 계획 및 리스크 점검표
| 구분 | 기준항목 | 이번기간설정값 | 직전기간실적·상태 | 통과여부 |
| --- | --- | --- | --- | --- |
${planRows
  .map(
    (r) =>
      `| ${r.category} | ${r.item} | ${r.targetValue} | ${r.prevStatus} | ${r.passed ? 'Y' : 'N'} |`
  )
  .join('\n')}

### [고정 양식 B] 거래일별 통합 대조표 (11월 요약 발췌)
| 날짜(요일) | 수급·이벤트(KST) | 장중변동폭(pt) | 건수(승/패/무) | 청산손익/수수료/순손익 | 규율체크(표준태그) | 차트복기포인트(1·3·5분봉) |
| --- | --- | --- | --- | --- | --- | --- |
${NOVEMBER_DAILY_RECORDS.filter((d) => !d.isWeekend)
  .map(
    (d) =>
      `| ${d.date} (${d.day}) | ${d.eventText} | ${d.rangePt.toFixed(2)} pt | ${d.trades}건 (${d.wins}승${
        d.losses
      }패${d.draws}무) | ${d.grossPnl >= 0 ? '+' : ''}$${d.grossPnl.toFixed(2)} / $${d.fee.toFixed(2)} / ${
        d.netPnl >= 0 ? '+' : ''
      }$${d.netPnl.toFixed(2)} | ${d.tags.join(', ')} | ${d.chartCheckpoint} |`
  )
  .join('\n')}

### [고정 양식 C-2] 월간 수급·변동폭 레짐별 백테스팅표
| 장세·수급유형 | 해당일수 | 청산건수 | 승률(승/패/무) | 청산손익 | 수수료(비중) | 순손익(건당평균) | 핵심작동패턴및주의점 |
| --- | --- | --- | --- | --- | --- | --- | --- |
${REGIME_BACKTEST_DATA.map(
  (r) =>
    `| ${r.regime} | ${r.days}일 | ${r.trades}건 | ${r.winRate}% (${r.record}) | ${
      r.grossPnl >= 0 ? '+' : ''
    }$${r.grossPnl.toFixed(2)} | $${r.fee.toFixed(2)} (${r.feeRatio}%) | ${
      r.netPnl >= 0 ? '+' : ''
    }$${r.netPnl.toFixed(2)} (${r.perTrade >= 0 ? '+' : ''}$${r.perTrade.toFixed(2)}) | ${r.insight} |`
).join('\n')}
`;
    triggerDownload(`나이스민_고정양식_ABC_${kstInfo.dateStr.slice(0, 10)}.md`, mdContent, 'text/markdown;charset=utf-8;');
  };

  // 전체 상태 백업 JSON 다운로드
  const handleDownloadBackupJson = () => {
    const payload = {
      metaHeader: masterHeaderText,
      exportedAt: new Date().toISOString(),
      currentSeedKrw,
      usdKrwRate,
      checkedItems,
      planRows,
      csvSessionDate,
      csvInput,
      orderCsvInput
    };
    triggerDownload(
      `나이스민_관제센터_백업_${kstInfo.dateStr.slice(0, 10)}.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8;'
    );
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      <header className="sticky top-0 z-40 bg-[#0B0F19]/95 backdrop-blur-md border-b border-[#1F2937]">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 border border-cyan-500/40 flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                  나이스민 나스닥 선물 관제 센터
                </h1>
                <span className="px-2 py-0.5 text-xs font-mono font-semibold rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  v3.1
                </span>
              </div>
              <p className="text-xs text-slate-400">
                기준: 통합운영헌장 v3.0 · “잘하려고 노력하지 말고, 내 시스템을 유지한다 (Student Pilot)”
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#111827] border border-[#1F2937] font-mono">
              <Clock className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span className="text-slate-300">{kstInfo.dateStr}</span>
              <span className="text-cyan-300 font-semibold">{kstInfo.timeStr}</span>
            </div>

            <div className={`px-3 py-1.5 rounded-lg border font-medium ${kstInfo.sessionColor}`}>
              {kstInfo.sessionLabel}
            </div>

            <div className="px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/40 text-amber-300 font-semibold">
              1단계: 나노(NNQ) 1~4계약 | 시드 270만 원
            </div>
          </div>
        </div>

        <nav className="max-w-7xl mx-auto px-4 flex overflow-x-auto no-scrollbar border-t border-[#1F2937]/70">
          {[
            { id: 'cockpit', label: '1. 브릿지 관제탑 (Cockpit & SOP)', icon: PlaneTakeoff },
            { id: 'analytics', label: '2. 11월 통합 복기 & 레짐 백테스팅', icon: BarChart3 },
            { id: 'audit', label: '3. 주간 감사 & CSV 판독기', icon: Upload },
            { id: 'planner', label: '4. 전장 계획 플래너 (Template v3.0)', icon: CalendarIcon }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                  isActive
                    ? 'border-cyan-400 text-cyan-300 bg-cyan-500/5'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* ===================================================================
            TAB 1: 브릿지 관제탑
        =================================================================== */}
        {activeTab === 'cockpit' && (
          <div className="space-y-6">
            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-400">11월 최종 누적 순손익</span>
                  <span className="px-2 py-0.5 text-[11px] font-semibold rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    흑자 완주
                  </span>
                </div>
                <div className="my-3">
                  <div className="text-3xl font-bold font-mono text-emerald-400">+$463.10</div>
                  <p className="text-xs text-slate-400 mt-1">
                    최저 <span className="text-rose-400 font-mono">-$341.20</span> (11/06) → 고점{' '}
                    <span className="text-emerald-400 font-mono">+$502.60</span> (11/25)
                  </p>
                </div>
                <div className="text-[11px] text-slate-500 border-t border-[#1F2937] pt-2">
                  11/27 금요휴장 위반(-$39.50) 반납 후 최종 마감
                </div>
              </div>

              <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-400">11월 총 청산 건수</span>
                  <span className="px-2 py-0.5 text-[11px] font-semibold rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                    19거래일 기준
                  </span>
                </div>
                <div className="my-3">
                  <div className="text-3xl font-bold font-mono text-white">
                    222<span className="text-base font-normal text-slate-400 ml-1">건</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    10월 말 2거래일(14건) 포함 전체 누적 <span className="text-cyan-300 font-mono">236건</span>
                  </p>
                </div>
                <div className="text-[11px] text-slate-500 border-t border-[#1F2937] pt-2">
                  일평균 11.7건 · 목표 기준 일 최대 10건 이하
                </div>
              </div>

              <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-400">핵심 승부처 승률 대조</span>
                  <span className="px-2 py-0.5 text-[11px] font-semibold rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    추세 돌파 우위
                  </span>
                </div>
                <div className="my-3 space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-300">추세·고변동 돌파</span>
                    <span className="font-mono font-bold text-emerald-400">56.1% (+$712.90)</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">OPEX·만기 왕복장</span>
                    <span className="font-mono font-bold text-rose-400">46.8% (-$264.90)</span>
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 border-t border-[#1F2937] pt-2">
                  수익 100%가 630pt+ 추세 돌파장에서 발생
                </div>
              </div>

              <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-400">금요휴장 규율 리스크</span>
                  <span className="px-2 py-0.5 text-[11px] font-semibold rounded bg-rose-500/15 text-rose-400 border border-rose-500/30">
                    12월 최우선 교정
                  </span>
                </div>
                <div className="my-3">
                  <div className="text-3xl font-bold font-mono text-rose-400">
                    4회 <span className="text-base font-normal text-slate-400">전부 위반</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    금요일 4거래일(11/06·13·20·27) 총 <span className="text-rose-300 font-mono">56건</span> 매매
                  </p>
                </div>
                <div className="text-[11px] text-slate-500 border-t border-[#1F2937] pt-2">
                  12/4(NFP)·12/11·12/18(네마녀)·12/25 HTS 접속 금지
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-[#111827] border border-[#1F2937] rounded-2xl p-5 flex flex-col justify-between space-y-5">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="w-5 h-5 text-amber-400" />
                      <h2 className="text-base font-bold text-white">150pt 역행 방어 게이지</h2>
                    </div>
                    <span className="text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded">
                      헌장 v3.0 제2조
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    당일 정규장 150pt 역행 변동성에서도 반대매매 및 심리 붕괴가 없는 시드·계약 수 검증기
                  </p>
                </div>

                <div className="space-y-4 bg-[#0B0F19] p-4 rounded-xl border border-[#1F2937]">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">상품 선택 (체급)</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setCalcProduct('NNQ')}
                        className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                          calcProduct === 'NNQ'
                            ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                            : 'bg-[#111827] border-[#1F2937] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        나노 NNQ ($0.20/pt)
                      </button>
                      <button
                        onClick={() => setCalcProduct('MNQ')}
                        className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                          calcProduct === 'MNQ'
                            ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                            : 'bg-[#111827] border-[#1F2937] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        마이크로 MNQ ($2.00/pt)
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-400">운용 계약 수</span>
                      <span className="font-mono font-bold text-white">{calcContracts} 계약</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {[1, 2, 3, 4].map((num) => (
                        <button
                          key={num}
                          onClick={() => setCalcContracts(num)}
                          className={`py-2 rounded-lg font-mono text-xs font-bold border transition-all ${
                            calcContracts === num
                              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                              : 'bg-[#111827] border-[#1F2937] text-slate-400 hover:text-white'
                          }`}
                        >
                          {num}계약
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">현재 계좌 시드 (원)</label>
                      <input
                        type="number"
                        step={100000}
                        value={currentSeedKrw}
                        onChange={(e) => setCurrentSeedKrw(Math.max(0, Number(e.target.value)))}
                        className="w-full px-3 py-1.5 rounded-lg bg-[#111827] border border-[#1F2937] text-sm font-mono text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">적용 환율 (원/$)</label>
                      <input
                        type="number"
                        step={10}
                        value={usdKrwRate}
                        onChange={(e) => setUsdKrwRate(Math.max(1000, Number(e.target.value)))}
                        className="w-full px-3 py-1.5 rounded-lg bg-[#111827] border border-[#1F2937] text-sm font-mono text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>
                </div>

                <div
                  className={`p-4 rounded-xl border ${
                    bufferStats.isSafeTier
                      ? 'bg-emerald-950/30 border-emerald-500/40'
                      : 'bg-rose-950/40 border-rose-500/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-300">150pt 역행 시 예상 손실액</span>
                    <span
                      className={`px-2 py-0.5 text-[11px] font-bold rounded ${
                        bufferStats.isSafeTier
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {bufferStats.isSafeTier ? 'SAFE (허용 체급)' : 'CIRCUIT BREAKER 경고'}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <div className="text-2xl font-bold font-mono text-white">
                      -${bufferStats.lossUsd.toFixed(0)}{' '}
                      <span className="text-sm font-normal text-slate-300">
                        (약 {bufferStats.lossKrw.toLocaleString()}원)
                      </span>
                    </div>
                    <div className="text-xs font-mono text-amber-300">
                      시드 대비 {bufferStats.seedRiskPct.toFixed(1)}%
                    </div>
                  </div>

                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden mt-3">
                    <div
                      className={`h-full transition-all duration-300 ${
                        bufferStats.isSafeTier ? 'bg-emerald-400' : 'bg-rose-500'
                      }`}
                      style={{ width: `${Math.min(100, bufferStats.seedRiskPct * 4)}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-300 mt-2">
                    {bufferStats.isSafeTier
                      ? '방향 불분명 시 1계약으로 출발하고, 구조 확정 시에만 허용 범위 내 운용하세요.'
                      : '현재 시드 대비 150pt 역행 손실 비중이 과도합니다! 하위 계약 또는 나노(NNQ)로 즉시 복귀하세요.'}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7 bg-[#111827] border border-[#1F2937] rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <PlaneTakeoff className="w-5 h-5 text-cyan-400" />
                        <h2 className="text-base font-bold text-white">
                          장전 10초 비행 점검표 (Pre-Flight Gate)
                        </h2>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        23:00~23:30 브리핑 시 6개 항목을 모두 점검해야 이륙 허가(READY FOR TAKEOFF)가 활성화됩니다.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-slate-300 bg-[#0B0F19] px-2.5 py-1 rounded-lg border border-[#1F2937]">
                        점검 완료: <strong className="text-cyan-300">{completedCount}</strong> / {PREFLIGHT_ITEMS.length}
                      </span>
                      <button
                        onClick={resetPreflight}
                        className="text-xs text-slate-400 hover:text-white px-2.5 py-1 rounded-lg bg-[#0B0F19] border border-[#1F2937]"
                      >
                        초기화
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {PREFLIGHT_ITEMS.map((item, idx) => {
                      const isChecked = !!checkedItems[item.id];
                      return (
                        <button
                          key={item.id}
                          onClick={() => togglePreflight(item.id)}
                          className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-3 ${
                            isChecked
                              ? 'bg-emerald-950/25 border-emerald-500/40'
                              : 'bg-[#0B0F19] border-[#1F2937] hover:border-slate-600'
                          }`}
                        >
                          <div
                            className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 border ${
                              isChecked
                                ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                                : 'border-slate-600 bg-slate-900'
                            }`}
                          >
                            {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div
                              className={`text-sm font-semibold ${
                                isChecked ? 'text-emerald-200' : 'text-slate-200'
                              }`}
                            >
                              {idx + 1}. {item.title}
                            </div>
                            <div className="text-xs text-slate-400 mt-0.5">{item.desc}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div
                  className={`mt-4 p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                    isReadyForTakeoff
                      ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200'
                      : 'bg-slate-900/90 border-slate-700 text-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {isReadyForTakeoff ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                    )}
                    <span className="text-xs sm:text-sm font-semibold">
                      {isReadyForTakeoff
                        ? 'READY FOR TAKEOFF — 전 항목 점검 완료! 23:30 정규장 첫 5분봉 구조 확정 후 1계약 출발하십시오.'
                        : 'HOLD SHORT — 장전 6대 안전 수칙을 모두 체크하기 전에는 주문을 입력하지 마십시오.'}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-emerald-400" />
                    계좌 체급 성장 로드맵 (Crawl → Walk → Run)
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    단순 시드 도달뿐 아니라 원칙 준수율과 리스크 관리 안정성이 검증된 후 다음 단계로 승급합니다.
                  </p>
                </div>
                <span className="text-xs text-slate-400 bg-[#0B0F19] px-3 py-1.5 rounded-lg border border-[#1F2937]">
                  마이너스 대출 한도 일괄 투입 금지 · 단계별 필요 시드만 제한 운용
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                {GROWTH_ROADMAP.map((phase) => (
                  <div
                    key={phase.stage}
                    className={`rounded-xl p-4 border flex flex-col justify-between ${
                      phase.active
                        ? 'bg-cyan-950/20 border-cyan-500/50 ring-1 ring-cyan-500/20'
                        : 'bg-[#0B0F19] border-[#1F2937]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded ${
                            phase.active
                              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {phase.stage}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">{phase.currentSeed}</span>
                      </div>

                      <h3 className="text-base font-bold text-white">{phase.product}</h3>
                      <div className="mt-2 space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-slate-400">필요 시드:</span>
                          <span className="font-semibold text-slate-200">{phase.seedRange}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">150pt 역행:</span>
                          <span className="font-mono text-amber-300">{phase.loss150pt}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">틱 가치:</span>
                          <span className="font-mono text-slate-300">{phase.tickInfo}</span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 bg-[#111827] p-2.5 rounded-lg border border-[#1F2937] mt-3">
                        {phase.goal}
                      </p>
                    </div>

                    <div className="mt-3 pt-3 border-t border-[#1F2937]">
                      <div className="text-[11px] font-semibold text-slate-400 mb-1.5">승급 Go/No-Go 조건</div>
                      <ul className="space-y-1">
                        {phase.criteria.map((c, i) => (
                          <li key={i} className="text-[11px] text-slate-300 flex items-start gap-1.5">
                            <ChevronRight className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ===================================================================
            TAB 2: 11월 통합 복기 & 레짐 백테스팅
        =================================================================== */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#111827] border border-[#1F2937] p-4 rounded-2xl">
              <div>
                <h2 className="text-base font-bold text-white">
                  2026년 11월 통합 복기 · 변동폭 · 수급 백테스팅 (v3.0)
                </h2>
                <p className="text-xs text-slate-400">
                  11월 19거래일 실매매 222건(누적 236건)과 NDX 변동폭·수급 일정을 교차 검증한 마스터 데이터입니다.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'regime', label: 'A. 수급·레짐별 백테스팅표' },
                  { id: 'calendar', label: 'B. 주차별 달력 그리드 뷰' },
                  { id: 'table', label: 'C. 일자별 상세 대조표' }
                ].map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setAnalyticsView(v.id as typeof analyticsView)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                      analyticsView === v.id
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                        : 'bg-[#0B0F19] border-[#1F2937] text-slate-400 hover:text-white'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>

            {analyticsView === 'regime' && (
              <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-white">
                    [고정 양식 C-2] 월간 수급·변동폭 레짐별 백테스팅표 (11/02~11/27, 총 222건)
                  </h3>
                  <span className="text-xs font-mono text-slate-400">MASTER TEMPLATE v3.0</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#1F2937] bg-[#0B0F19] text-slate-400">
                        <th className="py-3 px-3">장세·수급유형</th>
                        <th className="py-3 px-3 text-center">해당일수</th>
                        <th className="py-3 px-3 text-center">청산건수(일평균)</th>
                        <th className="py-3 px-3 text-center">승률(승/패/무)</th>
                        <th className="py-3 px-3 text-right">청산손익</th>
                        <th className="py-3 px-3 text-right">수수료(비중)</th>
                        <th className="py-3 px-3 text-right">순손익(건당평균)</th>
                        <th className="py-3 px-3">핵심작동패턴및주의점</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1F2937]">
                      {REGIME_BACKTEST_DATA.map((r) => (
                        <tr key={r.regime} className="hover:bg-slate-800/30">
                          <td className="py-3 px-3 font-semibold text-white whitespace-nowrap">{r.regime}</td>
                          <td className="py-3 px-3 text-center font-mono">{r.days}일</td>
                          <td className="py-3 px-3 text-center font-mono">
                            {r.trades}건 ({r.avgTrades}건)
                          </td>
                          <td className="py-3 px-3 text-center font-mono">
                            {r.winRate}% ({r.record})
                          </td>
                          <td
                            className={`py-3 px-3 text-right font-mono ${
                              r.grossPnl >= 0 ? 'text-emerald-300' : 'text-rose-300'
                            }`}
                          >
                            {r.grossPnl >= 0 ? '+' : ''}${r.grossPnl.toFixed(2)}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-amber-300">
                            -${r.fee.toFixed(2)} ({r.feeRatio}%)
                          </td>
                          <td
                            className={`py-3 px-3 text-right font-mono font-bold ${
                              r.netPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {r.netPnl >= 0 ? '+' : ''}${r.netPnl.toFixed(2)} ({r.perTrade >= 0 ? '+' : ''}$
                            {r.perTrade.toFixed(2)})
                          </td>
                          <td className="py-3 px-3 text-slate-300 min-w-[240px]">{r.insight}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {analyticsView === 'calendar' && (
              <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5 space-y-4">
                <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400 pb-1 border-b border-[#1F2937]">
                  <div className="text-rose-400">일 (SUN)</div>
                  <div>월 (MON)</div>
                  <div>화 (TUE)</div>
                  <div>수 (WED)</div>
                  <div>목 (THU)</div>
                  <div className="text-amber-400">금 (FRI 휴장규율)</div>
                  <div className="text-cyan-400">토 (SAT)</div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5">
                  {NOVEMBER_DAILY_RECORDS.map((d) => {
                    const isWin = !d.isWeekend && d.netPnl > 0;
                    const isLoss = !d.isWeekend && d.netPnl < 0;
                    return (
                      <button
                        key={d.date}
                        onClick={() => setSelectedDay(d)}
                        className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between min-h-[140px] ${
                          d.isFridayRule
                            ? 'bg-amber-950/15 border-amber-500/40'
                            : isWin
                            ? 'bg-emerald-950/15 border-emerald-500/30'
                            : isLoss
                            ? 'bg-rose-950/15 border-rose-500/30'
                            : 'bg-[#0B0F19] border-[#1F2937]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-mono font-bold text-white">
                              {d.date.slice(5)} ({d.day})
                            </span>
                            {d.isFridayRule && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                                금요휴장
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-300 line-clamp-2">{d.eventText}</p>
                        </div>
                        <div className="mt-2 pt-2 border-t border-[#1F2937]/80 text-xs font-mono flex justify-between">
                          <span className="text-slate-400">{d.trades > 0 ? `${d.trades}건` : '휴장'}</span>
                          {d.trades > 0 && (
                            <span className={d.netPnl >= 0 ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                              {d.netPnl >= 0 ? '+' : ''}${d.netPnl.toFixed(2)}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {analyticsView === 'table' && (
              <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'ALL', label: '전체 (29일)' },
                    { id: 'WIN', label: '순수익일' },
                    { id: 'LOSS', label: '순손실일' },
                    { id: 'FRIDAY', label: '금요휴장일' },
                    { id: 'OVERTRADE', label: '10건초과' },
                    { id: 'MODEL', label: '소수정예 모범일' }
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setDayFilter(f.id as typeof dayFilter)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                        dayFilter === f.id
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                          : 'bg-[#0B0F19] border-[#1F2937] text-slate-400 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#1F2937] bg-[#0B0F19] text-slate-400">
                        <th className="py-3 px-3">날짜(요일)</th>
                        <th className="py-3 px-3">수급·이벤트(KST)</th>
                        <th className="py-3 px-3 text-right">장중변동폭(pt)</th>
                        <th className="py-3 px-3 text-center">건수(승/패/무)</th>
                        <th className="py-3 px-3 text-right">청산손익/수수료/순손익</th>
                        <th className="py-3 px-3">규율체크(표준태그)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1F2937]">
                      {filteredNovemberDays.map((row) => (
                        <tr
                          key={row.date}
                          onClick={() => setSelectedDay(row)}
                          className="hover:bg-slate-800/40 cursor-pointer"
                        >
                          <td className="py-3 px-3 font-mono font-semibold text-white whitespace-nowrap">
                            {row.date} ({row.day})
                          </td>
                          <td className="py-3 px-3 text-slate-300">{row.eventText}</td>
                          <td className="py-3 px-3 text-right font-mono">
                            {row.rangePt > 0 ? `${row.rangePt.toLocaleString()} pt` : '휴장'}
                          </td>
                          <td className="py-3 px-3 text-center font-mono">
                            {row.trades > 0 ? `${row.trades}건 (${row.wins}승${row.losses}패)` : '-'}
                          </td>
                          <td className="py-3 px-3 text-right font-mono">
                            {row.trades > 0 ? (
                              <strong className={row.netPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                                {row.netPnl >= 0 ? '+' : ''}${row.netPnl.toFixed(2)}
                              </strong>
                            ) : (
                              '$0.00'
                            )}
                          </td>
                          <td className="py-3 px-3 font-mono text-cyan-300">{row.tags.join(' ')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===================================================================
            TAB 3: 주간 감사 & 영웅문 3종 양식 업로드/다운로드 센터
        =================================================================== */}
        {activeTab === 'audit' && (
          <div className="space-y-6">
            {/* 영웅문 3종 양식 기본 다운로드 & 다중 파일 업로드 바 */}
            <section className="bg-[#111827] border border-cyan-500/30 rounded-2xl p-5 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Database className="w-5 h-5 text-cyan-400" />
                    <h2 className="text-base font-bold text-white">
                      영웅문 3종 기본 양식 다운로드 & 다중 파일 업로드/복원
                    </h2>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    웹 환경에서 영웅문 CSV(청산내역·손익현황, 주문체결상세) 또는 JSON 백업 파일을 한 번에 업로드하거나 기본 양식 3종을 내려받을 수 있습니다.
                  </p>
                </div>

                <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-cyan-500/20 border border-cyan-400 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer shrink-0">
                  <Upload className="w-4 h-4" />
                  파일 업로드 (CSV / JSON 복수 선택 가능)
                  <input
                    type="file"
                    multiple
                    accept=".csv,.txt,.json"
                    onChange={handleMultiFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {/* 기본 양식 3종 + 백업 다운로드 버튼 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                <button
                  onClick={() =>
                    triggerDownload('영웅문_양식1_청산내역_기간별손익현황_샘플.csv', TEMPLATE_LIQUIDATION_CSV)
                  }
                  className="p-3.5 rounded-xl bg-[#0B0F19] border border-[#1F2937] hover:border-emerald-400/60 text-left flex items-center justify-between gap-2 transition-colors"
                >
                  <div>
                    <div className="text-xs font-bold text-emerald-300">양식 1. 청산내역 / 손익현황 CSV</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">청산손익·수수료·순손익·청산체결시간</div>
                  </div>
                  <Download className="w-4 h-4 text-emerald-400 shrink-0" />
                </button>

                <button
                  onClick={() => triggerDownload('영웅문_양식2_주문체결상세_샘플.csv', TEMPLATE_ORDERS_CSV)}
                  className="p-3.5 rounded-xl bg-[#0B0F19] border border-[#1F2937] hover:border-cyan-400/60 text-left flex items-center justify-between gap-2 transition-colors"
                >
                  <div>
                    <div className="text-xs font-bold text-cyan-300">양식 2. 주문체결상세 CSV</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">주문번호·체결번호·STOP·체결시간</div>
                  </div>
                  <Download className="w-4 h-4 text-cyan-400 shrink-0" />
                </button>

                <button
                  onClick={handleDownloadMasterTemplatesMd}
                  className="p-3.5 rounded-xl bg-[#0B0F19] border border-[#1F2937] hover:border-amber-400/60 text-left flex items-center justify-between gap-2 transition-colors"
                >
                  <div>
                    <div className="text-xs font-bold text-amber-300">양식 3. 고정 양식 A·B·C 시트 (.md)</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">메타 헤더 + 전장계획·대조표·백테스팅</div>
                  </div>
                  <FileSpreadsheet className="w-4 h-4 text-amber-400 shrink-0" />
                </button>

                <button
                  onClick={handleDownloadBackupJson}
                  className="p-3.5 rounded-xl bg-[#0B0F19] border border-[#1F2937] hover:border-purple-400/60 text-left flex items-center justify-between gap-2 transition-colors"
                >
                  <div>
                    <div className="text-xs font-bold text-purple-300">전체 데이터 백업 (.json)</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">계획표·체크리스트·CSV 통째 저장</div>
                  </div>
                  <Download className="w-4 h-4 text-purple-400 shrink-0" />
                </button>
              </div>

              {uploadedFileSummary.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {uploadedFileSummary.map((note, i) => (
                    <span
                      key={i}
                      className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-slate-800/90 text-cyan-200 border border-slate-700"
                    >
                      {note}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {/* Weekly Audit Table */}
            <section className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-bold text-white">
                    [고정 양식 C-1] 11월 주차별 규율 감사표
                  </h2>
                  <p className="text-xs text-slate-400">
                    주간 실매매일수, 일평균 거래 횟수, 수수료 비중, 최다 위반 태그 및 차주 최우선 교정 과제입니다.
                  </p>
                </div>
                <span className="text-xs font-mono text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-1 rounded">
                  W1 ~ W4 통합 감사
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#1F2937] bg-[#0B0F19] text-slate-400">
                      <th className="py-3 px-3">주차/기간</th>
                      <th className="py-3 px-3 text-center">실매매일수</th>
                      <th className="py-3 px-3 text-center">총건수(일평균)</th>
                      <th className="py-3 px-3 text-center">승률</th>
                      <th className="py-3 px-3 text-right">청산손익</th>
                      <th className="py-3 px-3 text-right">수수료(비중)</th>
                      <th className="py-3 px-3 text-right">주간순손익</th>
                      <th className="py-3 px-3">최다위반태그</th>
                      <th className="py-3 px-3">차주최우선교정1가지</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1F2937]">
                    {WEEKLY_AUDIT_DATA.map((w) => (
                      <tr key={w.week} className="hover:bg-slate-800/30">
                        <td className="py-3 px-3 font-mono font-bold text-white whitespace-nowrap">{w.week}</td>
                        <td className="py-3 px-3 text-center font-mono">{w.activeDays}일</td>
                        <td className="py-3 px-3 text-center font-mono">
                          {w.totalTrades}건 ({w.avgTrades}건)
                        </td>
                        <td className="py-3 px-3 text-center font-mono">{w.winRate}%</td>
                        <td
                          className={`py-3 px-3 text-right font-mono ${
                            w.grossPnl >= 0 ? 'text-emerald-300' : 'text-rose-300'
                          }`}
                        >
                          {w.grossPnl >= 0 ? '+' : ''}${w.grossPnl.toFixed(2)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-amber-300">
                          -${w.fee.toFixed(2)} ({w.feeRatio}%)
                        </td>
                        <td
                          className={`py-3 px-3 text-right font-mono font-bold ${
                            w.netPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {w.netPnl >= 0 ? '+' : ''}${w.netPnl.toFixed(2)}
                        </td>
                        <td className="py-3 px-3 font-mono text-rose-300">{w.topViolation}</td>
                        <td className="py-3 px-3 text-slate-300">{w.nextAction}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 양식 1 판독기: 청산내역 / 기간별손익현황 */}
            <section className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-white">
                    [양식 1] 청산내역 / 기간별손익현황 자동 판독기
                  </h3>
                  <p className="text-xs text-slate-400">
                    청산손익·수수료·순손익과 청산체결시각을 분석해 MASTER TEMPLATE v3.0 표준 태그를 자동 산출합니다.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="date"
                    value={csvSessionDate}
                    onChange={(e) => setCsvSessionDate(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#0B0F19] border border-[#1F2937] text-xs font-mono text-white"
                  />
                  <button
                    onClick={() => setCsvInput(CSV_SAMPLE_LIQUIDATION)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/15 border border-emerald-500/40 text-emerald-300"
                  >
                    11/17 청산샘플 로드
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-5">
                  <textarea
                    rows={9}
                    value={csvInput}
                    onChange={(e) => setCsvInput(e.target.value)}
                    className="w-full p-3 rounded-xl bg-[#0B0F19] border border-[#1F2937] text-xs font-mono text-slate-300 focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div className="lg:col-span-7 space-y-3">
                  {parsedCsvResult.summary ? (
                    <>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="bg-[#0B0F19] p-3 rounded-xl border border-[#1F2937]">
                          <div className="text-[11px] text-slate-400">건수 (승률)</div>
                          <div className="text-base font-bold font-mono text-white mt-0.5">
                            {parsedCsvResult.summary.totalTrades}건 ({parsedCsvResult.summary.winRate}%)
                          </div>
                        </div>
                        <div className="bg-[#0B0F19] p-3 rounded-xl border border-[#1F2937]">
                          <div className="text-[11px] text-slate-400">청산손익</div>
                          <div
                            className={`text-base font-bold font-mono mt-0.5 ${
                              parsedCsvResult.summary.grossSum >= 0 ? 'text-emerald-300' : 'text-rose-300'
                            }`}
                          >
                            {parsedCsvResult.summary.grossSum >= 0 ? '+' : ''}$
                            {parsedCsvResult.summary.grossSum.toFixed(2)}
                          </div>
                        </div>
                        <div className="bg-[#0B0F19] p-3 rounded-xl border border-[#1F2937]">
                          <div className="text-[11px] text-slate-400">수수료 (비중)</div>
                          <div className="text-base font-bold font-mono text-amber-300 mt-0.5">
                            -${parsedCsvResult.summary.feeSum.toFixed(2)} ({parsedCsvResult.summary.feeRatio}%)
                          </div>
                        </div>
                        <div className="bg-[#0B0F19] p-3 rounded-xl border border-[#1F2937]">
                          <div className="text-[11px] text-slate-400">최종 순손익</div>
                          <div
                            className={`text-base font-bold font-mono mt-0.5 ${
                              parsedCsvResult.summary.netSum >= 0 ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {parsedCsvResult.summary.netSum >= 0 ? '+' : ''}$
                            {parsedCsvResult.summary.netSum.toFixed(2)}
                          </div>
                        </div>
                      </div>

                      <div className="bg-[#0B0F19] p-3 rounded-xl border border-[#1F2937] flex flex-wrap gap-2">
                        {parsedCsvResult.summary.tags.map((tag, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-cyan-500/15 border border-cyan-500/40 text-cyan-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </>
                  ) : null}
                </div>
              </div>
            </section>

            {/* 양식 2 판독기: 주문체결상세 */}
            <section className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-white">
                    [양식 2] 영웅문 주문체결상세 체결 로그 점검기
                  </h3>
                  <p className="text-xs text-slate-400">
                    미체결·취소·정정 줄을 제외한 실제 체결(`체결번호` 보유) 주문 수와 01:30 이후 체결 건수를 집계합니다.
                  </p>
                </div>
                <div className="flex gap-2 text-xs font-mono">
                  <span className="px-2.5 py-1 rounded-lg bg-[#0B0F19] border border-[#1F2937] text-slate-300">
                    전체 라인: {parsedOrderResult.totalOrderLines}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                    실체결: {parsedOrderResult.filledCount}건
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300">
                    01:30 이후: {parsedOrderResult.lateExecCount}건
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-5">
                  <textarea
                    rows={6}
                    value={orderCsvInput}
                    onChange={(e) => setOrderCsvInput(e.target.value)}
                    className="w-full p-3 rounded-xl bg-[#0B0F19] border border-[#1F2937] text-xs font-mono text-slate-300 focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div className="lg:col-span-7 overflow-x-auto max-h-48 border border-[#1F2937] rounded-xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="sticky top-0 bg-[#0B0F19] text-slate-400 border-b border-[#1F2937]">
                      <tr>
                        <th className="py-2 px-2.5">체결번호</th>
                        <th className="py-2 px-2.5">구분</th>
                        <th className="py-2 px-2.5">유형</th>
                        <th className="py-2 px-2.5 text-right">체결가</th>
                        <th className="py-2 px-2.5 text-right">수량</th>
                        <th className="py-2 px-2.5">체결시간</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1F2937] bg-[#111827]">
                      {parsedOrderResult.rows.map((o) => (
                        <tr key={o.execNo}>
                          <td className="py-2 px-2.5 font-mono text-cyan-300">{o.execNo}</td>
                          <td className="py-2 px-2.5">{o.side}</td>
                          <td className="py-2 px-2.5 text-slate-400">{o.orderType}</td>
                          <td className="py-2 px-2.5 text-right font-mono text-white">{o.price}</td>
                          <td className="py-2 px-2.5 text-right font-mono">{o.qty}</td>
                          <td className="py-2 px-2.5 font-mono text-slate-300">{o.execTime}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ===================================================================
            TAB 4: 전장 계획 플래너
        =================================================================== */}
        {activeTab === 'planner' && (
          <div className="space-y-6">
            <section className="bg-[#111827] border border-cyan-500/40 rounded-2xl p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-cyan-300">
                    문서 상단 메타 헤더 의무 규칙 (첫 페이지 최상단 고정)
                  </span>
                  <p className="text-xs text-slate-400">
                    모든 복기·계획·백테스팅 문서 생성 시 첫 줄에 아래 메타 헤더가 자동으로 포함됩니다.
                  </p>
                </div>
                <button
                  onClick={() => handleCopyText('header', masterHeaderText)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-400 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/30 self-start"
                >
                  {copiedKey === 'header' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedKey === 'header' ? '메타 헤더 복사됨' : '메타 헤더 복사'}
                </button>
              </div>
              <div className="p-3 rounded-xl bg-[#0B0F19] border border-[#1F2937] font-mono text-xs text-cyan-200 overflow-x-auto">
                {masterHeaderText}
              </div>
            </section>

            <section className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-white">
                    [고정 양식 A] 월초·주초 전장 계획 및 리스크 점검표 — 2026년 12월 1주차 (11/30~12/04)
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    각 항목의 설정값을 직접 수정하고 통과 여부(Y/N)를 토글하여 주간 전장 시나리오를 확정하십시오.
                  </p>
                </div>
                <span className="text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded">
                  12/4(금) NFP · 금요휴장 주의 주간
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#1F2937] bg-[#0B0F19] text-slate-400">
                      <th className="py-3 px-3">구분</th>
                      <th className="py-3 px-3">기준항목</th>
                      <th className="py-3 px-3">이번기간설정값 (직접 편집 가능)</th>
                      <th className="py-3 px-3">직전기간실적·상태</th>
                      <th className="py-3 px-3 text-center">통과여부</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1F2937]">
                    {planRows.map((row, idx) => (
                      <tr key={row.category} className="hover:bg-slate-800/20">
                        <td className="py-3 px-3 font-bold text-cyan-300 whitespace-nowrap">{row.category}</td>
                        <td className="py-3 px-3 font-medium text-slate-200 whitespace-nowrap">{row.item}</td>
                        <td className="py-3 px-3 min-w-[280px]">
                          <input
                            type="text"
                            value={row.targetValue}
                            onChange={(e) => {
                              const updated = [...planRows];
                              updated[idx].targetValue = e.target.value;
                              setPlanRows(updated);
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B0F19] border border-[#1F2937] text-xs text-white focus:outline-none focus:border-cyan-400"
                          />
                        </td>
                        <td className="py-3 px-3 text-slate-400 min-w-[220px]">{row.prevStatus}</td>
                        <td className="py-3 px-3 text-center">
                          <button
                            onClick={() => {
                              const updated = [...planRows];
                              updated[idx].passed = !updated[idx].passed;
                              setPlanRows(updated);
                            }}
                            className={`px-3 py-1 rounded-lg font-mono font-bold text-xs border transition-colors ${
                              row.passed
                                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                                : 'bg-rose-500/20 border-rose-400 text-rose-300'
                            }`}
                          >
                            {row.passed ? 'Y (확정)' : 'N (점검)'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-400" />
                    노트북 새 채팅창 호출용 표준 프롬프트 (복사용)
                  </h3>
                </div>
                <button
                  onClick={() => handleCopyText('prompt', weeklyPlanPromptText)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30 self-start"
                >
                  {copiedKey === 'prompt' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedKey === 'prompt' ? '표준 프롬프트 복사됨' : '표준 프롬프트 복사'}
                </button>
              </div>
              <pre className="p-3.5 rounded-xl bg-[#0B0F19] border border-[#1F2937] text-xs font-mono text-slate-300 whitespace-pre-wrap leading-relaxed">
                {weeklyPlanPromptText}
              </pre>
            </section>
          </div>
        )}
      </main>

      {selectedDay && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedDay(null)}
        >
          <div
            className="bg-[#111827] border border-slate-700 rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#1F2937] pb-3">
              <div>
                <span className="text-lg font-bold font-mono text-white">
                  {selectedDay.date} ({selectedDay.day})
                </span>
                <p className="text-xs text-slate-300 mt-1">{selectedDay.eventText}</p>
              </div>
              <button
                onClick={() => setSelectedDay(null)}
                className="p-1.5 rounded-lg bg-[#0B0F19] border border-[#1F2937] text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="bg-[#0B0F19] p-3.5 rounded-xl border border-[#1F2937]">
                <div className="font-bold text-amber-300 mb-1">헌장 v3.0 규율 진단</div>
                <p className="text-slate-200 leading-relaxed">{selectedDay.diagnosis}</p>
              </div>
              <div className="bg-[#0B0F19] p-3.5 rounded-xl border border-[#1F2937]">
                <div className="font-bold text-cyan-300 mb-1">영웅문 차트 복기 체크포인트</div>
                <p className="text-slate-200 leading-relaxed">{selectedDay.chartCheckpoint}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
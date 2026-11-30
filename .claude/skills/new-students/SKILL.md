---
name: new-students
description: 일본 서버에 신규 출시된 블루아카이브 학생을 웹으로 조사해 ba-skillup-calc 데이터(students/skill_costs/schools/tags/override/sid 레지스트리)에 추가한다. "신규 학생 추가", "학생 DB 업데이트", "최신 학생 확인" 요청에 사용.
---

# 신규 학생 추가

워크북에 없는 학생은 SchaleDB에서 가져온다. 워크북 값은 건드리지 않는다. 명령 3개와 웹 검색 1~2회로 끝나는 것이 정상이다.

## 1. 대기 목록

```
python scripts/add_students.py --dry-run
```

SchaleDB에 있고 우리에게 없는 학생을 출시 순(`DefaultOrder`)으로 출력한다. **`nothing to add` 면 여기서 끝 — 웹 조사도 하지 않는다.** 네트워크 타임아웃은 그냥 재시도.

## 2. 출시 확인 (웹)

SchaleDB의 `IsReleased`는 데이터마이닝 기반이라 **예고만 된 학생도 `true`** 다. 대기 학생 전원을 한 번에 검색한다.

- ★3: `ブルアカ 新生徒 <名前> <名前> ピックアップ募集` (extended). game8.jp · gamer.ne.jp 공지가 잡힌다.
- ★1·★2: 대개 **이벤트 보상**이라 픽업 기사에 없다. 같은 패치의 이벤트명이나 `ブルアカ <名前> 実装 イベント報酬` 로 찾는다. (라나를 픽업 기사만 보고 미출시로 잘못 보류한 적 있음.)
- 판정: `N月N日メンテナンス後` 날짜가 **오늘 이전** = 출시. `実装が決定` 만 있고 날짜 없음 = 예고 → 보류.
- 한글 이름이 안 걸리면 일본어 표기로 (히후미(레이싱) → レーシングヒフミ).

출시된 마지막 학생을 정한다. 사용자가 "X까지"라고 하면 그 지정이 우선.

## 3. 추가

```
python scripts/add_students.py                    # 전원 출시
python scripts/add_students.py --until "<이름>"    # 그 학생까지만, 뒤는 held back
```

한 번에 전부 쓴다: sid 할당(append-only, ADR 0002), `students` · `skill_costs`(append) · `schools` · `tags` · `skill_costs_override`(reason `missing`) · `student_ids`(byName·officialId). `fetch_tags.py` 는 따로 돌릴 필요 없다.

멈추면 데이터 손실을 막은 것이다. 마스터를 먼저 고치고 다시 실행한다.

| 증상 | 조치 |
|---|---|
| `needs artifact index N, but materials.json has 20` | 새 오파츠 종류. `materials.json` 추가 + `extract_icons.py` |
| `has gear type [...] which gear.json does not list` | `fetch_overrides.py` 의 `EQUIP_KO` 또는 gear 마스터에 추가 |
| 학교가 `콜라보` 로 들어감 | 실제 신규 학교면 `SCHOOL_KO` 의 실제 학교 줄에 추가 (`콜라보` 는 모르는 값 fallback) |
| `no skill material data yet` | SchaleDB에 재료가 아직 없음. 다음 패치까지 대기 |
| 이름 표기가 SchaleDB와 다름 | `scripts/schaledb.py` 의 `NAME_FIX` (전 스크립트 공용) |

## 4. 검증

```
npm test && npm run parity
```

`tests/roster.test.mjs` 가 모든 학생의 sid 등록 · 태그 · 라벨 · officialId · 학교 · 비용 행을 확인하므로, 추가가 반쪽이면 여기서 실패한다. parity 는 전 카테고리 `match`.

## 5. 마무리

README 의 학생 수(`**N students**`)를 갱신하고, 사용자가 원하면 커밋·푸시. 여유 기준(ADR 0009)은 데이터에서 파생되므로 손대지 않는다.

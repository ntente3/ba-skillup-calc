---
name: new-students
description: 일본 서버에 신규 출시된 블루아카이브 학생을 웹으로 조사해 ba-skillup-calc 데이터(students/skill_costs/schools/override/sid 레지스트리/tags)에 추가한다. "신규 학생 추가", "학생 DB 업데이트", "최신 학생 확인" 요청에 사용.
---

# 신규 학생 추가

워크북에 아직 없는 학생은 SchaleDB에서 가져온다. 워크북 값은 건드리지 않는다 — 없는 학생이라 잃을 검증값이 없다.

## 1. 현황 확인

```
python scripts/add_students.py --dry-run
```

SchaleDB에 있고 우리에게 없는 학생을 `DefaultOrder` 순으로 출력한다. 아무것도 없으면 끝.

## 2. 웹 조사 (건너뛰지 말 것)

**SchaleDB의 `IsReleased`는 데이터마이닝 기반이라 미출시 예고 학생도 `true`로 나온다.** 1단계 목록의 각 학생이 일본 서버에 실제로 출시됐는지 확인한다.

- 검색: `ブルアカ <이름> 実装` / `ブルーアーカイブ <이름> ピックアップ募集`
- 출처: 4gamer.net, gamer.ne.jp, game8.jp, dengekionline.com 공지
- 판정: `N月N日メンテナンス後に実装` = **출시**, `実装が決定`(날짜 없음) = **예고, 추가 금지**
- 한글 이름이 검색에 안 걸리면 일본어 표기로 (히후미(레이싱) → レーシングヒフミ)

출시된 마지막 학생을 정한다. 사용자가 "X까지"라고 지정하면 그 지정이 우선.

## 3. 추가

```
python scripts/add_students.py --until "아즈사(레이싱)"
```

`--until` 은 `DefaultOrder` 순으로 그 학생까지만 추가하고, 뒤는 `held back after ...` 로 출력한다. 전원 출시됐으면 생략. 이름이 목록에 없으면 거부한다.

쓰는 것: `data/student_ids.json`(다음 sid 할당, append-only — ADR 0002), `data/game/students.json`, `skill_costs.json`(순수 append), `schools.json`, `skill_costs_override.json`(reason `missing`).

```
python scripts/fetch_tags.py
```

새 sid의 속성 태그. 몇 분 걸리고 네트워크 타임아웃이 잦으니 그냥 재시도한다.

## 4. 막히는 경우

스크립트가 멈추면 데이터 손실을 막은 것이다. 마스터를 먼저 고친다.

| 증상 | 조치 |
|---|---|
| `needs artifact index N, but materials.json has 20` | 새 오파츠 종류. `materials.json` 추가 + `extract_icons.py` |
| `has gear type [...] which gear.json does not list` | `fetch_overrides.py` 의 `EQUIP_KO` 에 영문→한글 추가, 또는 gear 마스터에 추가 |
| 학교가 `콜라보` 로 들어감 | 실제 신규 학교면 `SCHOOL_KO` 의 실제 학교 줄에 추가 (`콜라보` 는 모르는 값 fallback). `schools.json` 에는 `콜라보` 앞에 자동 삽입 |
| `no skill material data yet` | SchaleDB에 스킬 재료가 아직 없음. 다음 패치까지 대기 |
| 이름 표기가 SchaleDB와 다름 | `NAME_FIX` |

## 5. 검증

```
npm test                              # 전부 pass
npm run parity                        # 전 카테고리 match
python scripts/student_ids.py         # 레지스트리 무결성 clear
python scripts/add_students.py --dry-run   # 멱등: nothing to add (또는 미출시분만 남음)
```

`git diff --stat` 로 기존 sid·행이 바뀌지 않았는지(append만) 확인. 마지막으로 README의 학생 수를 갱신하고 커밋한다.

여유 기준(ADR 0009)은 데이터에서 파생되므로 손댈 필요 없다 — 학생이 늘면 자동으로 따라간다.

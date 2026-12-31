# 성경 본문 데이터

## 번역본과 이용 조건

- 번역본: 「성경전서 개역한글판」(KRV), 대한성서공회, 1961년 발행
- [대한성서공회 안내](https://www.bskorea.or.kr/bbs/content.php?co_id=subpage2_3_4_1)에 따르면 개역한글판의 저작재산권 보호기간은 2011년 12월 31일에 끝나 저작권료 없이 쓸 수 있습니다.
- 저작인격권은 지켜야 합니다. **번역본 이름과 대한성서공회를 표시**하고(성명표시권), **본문을 고치지 않습니다**(동일성유지권).
- 이 안내는 개역한글판에만 해당합니다. 개역개정, 새번역 등 다른 번역본은 따로 허락을 받아야 합니다.
- 문의: 대한성서공회 저작권 담당 02-2103-8730, kbscopyright@bskorea.or.kr

## 원본 파일

| 항목   | 값                                                                     |
| ------ | ---------------------------------------------------------------------- |
| 저장소 | [thiagobodruk/bible](https://github.com/thiagobodruk/bible)            |
| 파일   | `json/ko_krv.json`                                                     |
| 커밋   | `df0860fe0921b5b899d1b554041900ab072cd4c4`                             |
| SHA256 | `5b76e6372773aca94806042de7874d2ae9e1f45b581bf5d0f2b3d0fb12e93d49`     |
| 조건   | MIT는 파일 구조에 적용됩니다. 본문의 권리는 위의 이용 조건을 따릅니다. |

대한성서공회가 배포하는 공식 전자 파일은 찾지 못했습니다. 위 파일은 수집기로 만든 것이고 원래 수집처는 적혀 있지 않습니다. 그래서 채택하기 전에 다른 본문과 대조했습니다.

### 대조 결과 (2026-12-31, 한글 글자만 비교하고 띄어쓰기와 부호는 제외)

| 대조한 본문                                                                               | 결과                                                          |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| [crizin/bible-db](https://github.com/crizin/bible-db)의 bible.bskorea.or.kr 수집본        | 수집본에 빠진 시편 92편을 빼면 2곳만 다름                     |
| [crizin/bible-db](https://github.com/crizin/bible-db)의 holybible.or.kr 수집본            | 1,189장 중 1,176장 일치. 나머지 13장은 한 글자씩 다름         |
| [seven1m/open-bibles](https://github.com/seven1m/open-bibles)의 OSIS 파일 (위키문헌 계열) | 181장만 일치. 표기 계열이 다르고 오타로 보이는 곳이 있어 제외 |

대한성서공회 사이트 수집본과 다른 두 곳은 다음과 같습니다. 원본을 고치지 않고 그대로 두었습니다.

- 역대상 15:18: `베레야` (수집본은 `베레갸`)
- 아가 6:13: 수집본에는 뒷부분 `너희가 어찌하여 마하나임의 춤추는 것을…`이 없음

### 한계

- 대조에 쓴 수집본도 다른 사람이 모은 것입니다. 공식 사이트나 인쇄본과 직접 대조하지는 않았습니다.
- 띄어쓰기와 문장부호는 대조하지 않았습니다.
- 인쇄물이나 출판에 쓰려면 대한성서공회에 확인하는 것이 안전합니다.

## 저장 구조

| 위치                                         | 내용                                                |
| -------------------------------------------- | --------------------------------------------------- |
| `public/data/bible/krv/{bookId}.json`        | 책별 본문 66개. `bookId`는 USFM 책 코드             |
| `public/data/bible/krv/manifest.json`        | 원본 정보와 장마다의 절 수                          |
| `docs/bible-book.schema.json`                | 책 파일의 JSON Schema                               |
| `src/data/bible/passageTexts.generated.json` | 추천 구절의 본문. 책 파일에서 자동으로 뽑는다       |
| `src/data/mock/passageMetadata.ts`           | 추천 메타데이터(`themes`, `keywords`, `summary`)    |
| `src/data/mock/songBibleLinks.ts`            | 말씀과 찬양의 연결. 읽을 때 `relatedSongs`로 합친다 |

앱에서 쓰는 한 절(`BibleVerse`)은 `translation`, `bookId`, `bookName`, `testament`, `chapter`, `verse`, `text`를 모두 가집니다. 파일에서는 되풀이되는 값을 책 단위로 한 번만 적습니다.

본문이 없는 절 36개는 누락이 아니라 원본의 표시입니다.

- `mergedInto`: "(18절에 포함되어 있음)"처럼 앞 절에 합쳐진 절 23개
- `omitted`: "(없음)"으로 표시된 절 13개

개역한글의 옛 표기(`찌어다`, `파숫군`)는 화면에 그대로 보여 줍니다. 검색할 때만 현행 표기와 같은 말로 봅니다(`src/utils/searchText.ts`).

## 가져오기와 검증

```bash
npm run bible:import                  # 고정한 커밋에서 받아 변환
npm run bible:import -- ./원본.json   # 내려받은 파일로 변환
npm run bible:validate                # 저장소의 데이터 검사
```

가져오기는 해시가 다르거나 검증을 통과하지 못하면 아무 파일도 쓰지 않습니다. 검증은 책 66권(구약 39, 신약 27), 1,189장, 절 번호 누락과 중복, 빈 본문, 형식 오류를 확인하고 누락된 책과 장을 이름으로 알려 줍니다. `npm test`에서도 같은 검사를 합니다.

추천 구절을 추가하거나 범위를 바꾸면 `bible:import`를 다시 실행해야 본문이 함께 갱신됩니다.

## DB로 옮길 때

본문 조회와 검색은 `src/data/repositories/bibleTextRepository.ts`의 함수 세 개(`findChapter`, `searchVerses`, `findSimilarVerses`)로만 이루어집니다. 책 파일을 `BibleVerse` 한 줄씩 테이블에 넣고 이 함수들을 쿼리로 바꾸면 서비스와 화면은 그대로 쓸 수 있습니다.

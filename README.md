# 부산 · 용두산공원과 영도대교

[부산 디오라마 열기](https://kimwoo-ya.github.io/diorama_busan/) · [전경](preview/busan.png) · [용두산공원](preview/yongdusan.png) · [영도대교 도개](preview/yeongdo.png)

서버 없이 보려면 [단독 실행용 HTML](https://kimwoo-ya.github.io/diorama_busan/busan.html)을 파일로 저장한 뒤 브라우저에서 열어 주세요. 지도와 3D 코드, 미리보기 이미지가 한 파일에 들어 있습니다. WebGL 2를 사용할 수 없는 환경에서는 전경 이미지가 보입니다.

![남포동에서 영도까지 2km × 2km를 담은 모형](preview/busan.png)

## 둘러보기

- **항구 산책**에서 사진을 고르거나 아래쪽 장소 이름을 누르면 시점이 이동합니다. 휴대전화에서는 장소 목록을 좌우로 밀어 보세요.
- **도개 보기**를 누르면 차량 정지, 차단기 작동, 다리 열림, 선박 통과, 다리 닫힘, 차량 출발 순서로 약 32초 동안 재생합니다. 도개 중에 다른 장소로 이동해도 시연은 이어집니다.
- **뱃길**에서 **따라가기**를 누르면 남항 여객선과 함께 이동합니다. Esc 키나 **추적 끄기**로 종료합니다.
- **도로**를 누르면 도로와 뱃길을 위에서 살펴볼 수 있습니다. 다시 누르거나 Esc 키를 누르면 이전 시점으로 돌아갑니다.
- 드래그로 회전하고 오른쪽 버튼으로 드래그해 이동합니다. 휠이나 두 손가락으로 크기를 조절하고, 원하는 곳을 두 번 눌러 다가갈 수 있습니다.
- 위쪽 시각과 아래쪽 교통 재생은 따로 동작합니다. T 키는 타임랩스, 스페이스바는 움직임을 제어합니다. 카메라 버튼은 조작 화면을 제외한 장면을 PNG로 저장합니다.

## 개발 및 확인

`main` 브랜치에 푸시하면 [GitHub Actions](https://github.com/kimwoo-ya/diorama_busan/actions/workflows/pages.yml)가 테스트와 빌드를 실행합니다. 모두 통과하면 `dist/`의 내용을 GitHub Pages에 배포합니다.

Node.js 24와 npm으로 확인했습니다. 새로 받은 프로젝트에서는 프로젝트 폴더에서 다음 명령을 실행합니다.

```sh
npm ci
npm run dev
```

`npm test`로 지도와 지형의 기준점, 영도대교와 교통의 움직임, 정박 위치와 뱃길, 계절에 따른 햇빛을 검사합니다. `npm run build`는 TypeScript 검사 후 웹용 `dist/index.html`과 단독 실행용 `dist/busan.html`을 생성합니다. `npm run preview`로 빌드 결과를 확인할 수 있습니다. 별도 API 키가 필요 없습니다.

## 실제 자료와 모형의 차이

[남산 디오라마](https://namsan-summit.bouncydell16.chatgpt.site/)의 전경과 장소별 탐색 방식을 참고했습니다. 부산의 지형, 건물, 교량, 선박과 애니메이션은 이 프로젝트에서 별도로 구현했습니다.

- 중심은 북위 35.0984°, 동경 129.0344°입니다. 동쪽과 남쪽을 각각 x, z의 양의 방향으로 두고 1단위를 1m로 잡았습니다.
- 도로·해안선·공원과 건물 윤곽 800개는 [OpenStreetMap](https://www.openstreetmap.org/copyright)에서 가져왔습니다. [Overture Maps](https://docs.overturemaps.org/attribution/)에서 중복을 제외한 건물 윤곽 1,109개를 더했습니다. 출처별 개수는 `public/busan.json`의 `counts`에 원래 순서로 기록합니다.
- 나머지 4,510개는 도로, 공원, 부두의 경계를 피해서 만든 모형용 건물입니다. 높이·층수가 없는 건물과 상점 간판, 나무, 사람과 차량, 선박의 항로는 장면을 위해 추정하거나 연출했습니다. 실제 운항이나 통행 안내용으로 사용할 수 없습니다.
- [Mapzen 고도 자료](https://registry.opendata.aws/terrain-tiles/)를 보간한 10m 간격의 격자로 땅을 만들고 해안선, 부두, 계단과 광장 높이를 조정했습니다. 지형 원본의 해상도 및 오차는 보간 간격과 다릅니다.
- [부산시의 용두산공원 소개](https://www.busan.go.kr/news/storyreport/view?dataNo=63435), [영도대교 제원](https://www.busan.go.kr/news/totalnews01/view?dataNo=42690), [도개 시운전 자료](https://www.busan.go.kr/news/totalnews01/view?dataNo=41508)를 참고했습니다. 타워 높이를 120m, 다리 길이와 폭을 214.8m와 25.3m로 잡았습니다. 31.3m 길이의 상판이 최대 75°까지 올라갑니다. 세부 치수와 도개 시간은 모형에 맞게 조정했습니다.
- [부산타워](https://commons.wikimedia.org/wiki/Category:Busan_Tower), [용두산공원](https://commons.wikimedia.org/wiki/Category:Yongdusan_Park), [영도대교](https://commons.wikimedia.org/wiki/Category:Yeongdo_Bridge), [자갈치시장](https://commons.wikimedia.org/wiki/Category:Jagalchi_Market)의 공개 사진을 관찰해 형태를 만들었습니다. 작품의 미리보기는 3D 장면을 직접 렌더링한 이미지입니다.
- [NOAA 태양 위치 계산식](https://gml.noaa.gov/grad/solcalc/solareqns.PDF)을 바탕으로 봄 4월 5일, 여름 7월 15일, 가을 10월 25일, 겨울 1월 15일의 한국 시각을 사용합니다. 해가 지평선에 가까우면 그림자와 색을 보정합니다.

## 지도 데이터 재생성

일반적인 실행과 빌드는 가공된 `public/busan.json`을 사용합니다. 지도 가공 기준을 바꿀 때만 다음 명령이 필요합니다. 원본은 `data/`에 보관하며 파일이 없으면 인터넷에서 가져옵니다.

```sh
uv venv --python 3.12 .venv
uv pip install numpy==2.5.5 shapely==2.2.0 pillow==13.0.0 overturemaps==2.1.2
PATH="$PWD/.venv/bin:$PATH" python tools/prepare.py
npm test
npm run build
```

원본을 새로 받으면 공개 지도의 갱신으로 결과가 달라질 수 있습니다. 이 모형은 2026년 12월 14일자 OpenStreetMap과 2026년 11월 18일자 Overture Maps를 사용했습니다.

## 출처와 이용 조건

- 지도 데이터 © OpenStreetMap contributors, Overture Maps Foundation. 가공한 [지도 데이터](public/busan.json)는 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)으로 제공합니다. 작품 정보에서도 내려받을 수 있습니다.
- Overture에서 가져온 동아시아 건물 윤곽은 Qian Shi, Jiajun Zhu, Zhengyu Liu, Haonan Guo, Mengxi Liu, Zihong Liu, Xiaoping Liu의 [2023년 데이터](https://doi.org/10.5281/zenodo.8174931)입니다. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)에 따라 출처를 표기합니다. 해당 구역을 잘라 좌표를 변환하고 중복 제거 및 윤곽 단순화를 거쳤습니다.
- Mapzen Terrain Tiles, [원천 자료 표기](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey. Global ETOPO1 terrain data, U.S. National Oceanic and Atmospheric Administration.
- Three.js © 2010–2026 three.js authors. [MIT 라이선스](https://kimwoo-ya.github.io/diorama_busan/three-license.txt)는 웹용 빌드와 단독 HTML에 포함됩니다.

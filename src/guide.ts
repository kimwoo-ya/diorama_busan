import * as T from 'three'
import { drawMap } from './island'
import { drawTexture } from './kit'
import { ferryPath } from './ships'
import type { MapData } from './model'

export function streetMap(data: MapData) {
  const scene = new T.Scene()
  const map = drawTexture(4096, 4096, (c) => {
    drawMap(c, data, false, true)
    c.save()
    c.translate(2048, 2048)
    c.scale(2.048, 2.048)
    c.lineWidth = 6
    c.setLineDash([12, 8])
    c.strokeStyle = '#167198'
    c.beginPath()
    for (const { x, z } of ferryPath.getSpacedPoints(180)) c.lineTo(x, z)
    c.stroke()
    c.setLineDash([])
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    const labels: [string, number, number, number?, number?][] = [
      ['용두산공원', -163, -257],
      ['국제시장', -628, -340],
      ['남포동', -122, 112],
      ['자갈치시장', -415, 264],
      ['영도대교', 167, 323],
      ['부산대교', 449, 195],
      ['영도', 459, 814, 52],
      ['중앙동', 151, -617],
      ['북항', 738, -126, 46],
      ['남항', -506, 664, 46],
      ['보수대로', -869, -235, 22, -1.52],
      ['대청로', -427, -502, 21, 0.02],
      ['광복로', -251, -33, 21, 0.19],
      ['구덕로', -474, 48, 21, -0.33],
      ['중앙대로', 183, -282, 21, 1.68],
      ['태종로', 276, 503, 21, 1.31],
      ['대교로', 298, -620, 21, -1.51],
      ['봉래나루로', 708, 393, 21, -0.34],
      ['복병산공원', -147, -754]
    ]
    for (const [text, x, z, size = 30, a = 0] of labels) {
      c.save()
      c.translate(x, z)
      c.rotate(a)
      c.font = 'bold ' + size + 'px "Apple SD Gothic Neo",sans-serif'
      c.lineJoin = 'round'
      c.lineWidth = 7
      c.strokeStyle = '#fffcf3'
      c.fillStyle = size < 23 ? '#3c4f51' : '#163f44'
      c.strokeText(text, 0, 0)
      c.fillText(text, 0, 0)
      c.restore()
    }
    c.restore()
  })
  const plane = new T.Mesh(new T.PlaneGeometry(2000, 2000), new T.MeshBasicMaterial({ map }))
  plane.rotation.x = -Math.PI / 2
  scene.add(plane)
  return scene
}

export const places = [
  ['tower', '부산타워', '팔각 전망대 지붕과 유리창을 가까이서 살펴보세요.'],
  ['park', '용두산공원', '광장에서 계단을 따라 부산타워까지 올라갑니다.'],
  ['plaza', '꽃시계와 광장', '꽃시계는 화면에서 고른 부산 시각을 가리킵니다.'],
  ['bell', '시민의 종각', '기와지붕 아래로 단청과 종이 보입니다.'],
  ['street', '광복로', '좁은 골목과 상점 사이를 가로지르는 거리입니다.'],
  ['market', '자갈치시장', '갈매기의 날개를 닮은 지붕 너머로 남항이 펼쳐집니다.'],
  ['bridge', '영도대교', '도개 보기를 누르면 배가 다리를 통과합니다.'],
  ['boat', '남항 뱃길', '따라가기를 켜고 배 위에서 부두를 둘러보세요.']
]

export function information(data: MapData) {
  const [osm, overture, illustrated] = data.counts.map((n) => n.toLocaleString('ko-KR'))
  return `
    <p>용두산공원에서 남포동 골목을 지나 영도 앞바다까지, 가로세로 2km를 모형에 담았습니다. 영도대교에서 배가 지나는 순간을 보려면 <strong>도개 보기</strong>를 눌러 주세요.</p>
    <h3>조작 방법</h3>
    <p>드래그하면 회전하고 휠로 확대합니다. 오른쪽 버튼으로 드래그하거나 두 손가락으로 밀면 시점이 이동합니다. 두 번 누르면 그곳에 다가갑니다. 뱃길에서 따라가기를 켠 뒤에도 회전과 확대가 가능합니다.</p>
    <p>스페이스바로 움직임을, T 키로 시간의 흐름을 켜고 끕니다. Esc 키로 지도나 따라가기를 종료합니다. 카메라 버튼은 현재 장면을 PNG로 저장합니다.</p>
    <h3>모형 제작 기준</h3>
    <p>도로와 해안선은 OpenStreetMap을 기준으로 그렸습니다. 건물 윤곽은 OpenStreetMap ${osm}개, Overture Maps ${overture}개를 사용했고, 빈 구역에는 모형용 건물 ${illustrated}개를 배치했습니다. 높이와 층수가 없는 건물은 면적과 주변 건물을 기준으로 추정했습니다.</p>
    <p>지형은 공개 고도 자료를 부드럽게 다듬고 공원과 부두 높이를 조정했습니다. 부산타워는 높이 120m, 영도대교는 폭 25.3m, 들어 올리는 구간 31.3m, 최대 각도 75도를 기준으로 만들었습니다. 건축물의 세부 형태와 간판, 교통, 뱃길은 모형을 위한 연출입니다. 약 32초의 도개 장면은 실제 행사 시간을 압축했습니다.</p>
    <p>햇빛은 부산 시각으로 4월 5일, 7월 15일, 10월 25일, 1월 15일의 태양 위치를 계산했습니다. 꽃과 눈, 야간 조명은 계절감을 살리기 위해 조정했습니다.</p>
    <h3>지도와 자료</h3>
    <p class="sources"><a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a> ·
    <a target="_blank" rel="noopener" href="https://docs.overturemaps.org/attribution/">Overture Maps Foundation</a> ·
    <a target="_blank" rel="noopener" href="https://doi.org/10.5281/zenodo.8174931">동아시아 건물 데이터</a> (Qian Shi 외, 2023, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>) ·
    <a download="busan.json">가공한 지도 데이터</a> (<a target="_blank" rel="noopener" href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL 1.0</a>)<br>
    <a target="_blank" rel="noopener" href="https://registry.opendata.aws/terrain-tiles/">Mapzen Terrain Tiles</a> · SRTM, GMTED2010 courtesy of USGS · ETOPO1, NOAA<br>
    <a target="_blank" rel="noopener" href="https://www.busan.go.kr/news/totalnews01/view?dataNo=41508">부산시 영도대교 자료</a> ·
    <a target="_blank" rel="noopener" href="https://www.busan.go.kr/news/storyreport/view?dataNo=63435">용두산공원 자료</a> ·
    <a target="_blank" rel="noopener" href="https://gml.noaa.gov/grad/solcalc/solareqns.PDF">NOAA 태양 위치 계산식</a></p>`
}

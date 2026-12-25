var viewSize = 42; // 設定可同時容納環形群島與中央島的初始攝影機距離。
var scene; // 保存 Three.js 場景物件。
var camera; // 保存 Three.js 透視攝影機。
var cameraPresets = [ // 建立四組固定的相機方向與容易辨認的繁體中文名稱。
  { name: "預設右上方", direction: [1, 1.15, 1.45], distanceScale: 1.2 }, // 保留原本斜俯視方向並拉遠以完整呈現六島。
  { name: "左側全景", direction: [-1.45, 1.05, 1.1], distanceScale: 1.2 }, // 從左側斜上方以全景距離觀看整座群島。
  { name: "高空俯瞰", direction: [0.08, 2.8, 0.1], distanceScale: 1.2 }, // 以全景距離從高空俯瞰六座平台與橋樑。
  { name: "正面近看", direction: [0, 0.62, 1.8], distanceScale: 1.15 } // 以較低的正面角度觀看並盡量保留六島全景。
]; // 結束四組固定相機預設資料。
var cameraPresetIndex = 0; // 記錄目前使用的固定相機預設索引。
var cameraDestination; // 保存目前預設與 viewSize 計算出的攝影機目標位置。
var cameraLookTarget; // 保存攝影機持續鎖定的群島中心座標。
var cameraPositionInitialized = false; // 記錄攝影機初始位置是否已直接放置完成。
var renderer; // 保存 Three.js WebGL 繪圖器。
var sceneInitialized = false; // 記錄場景是否已完成初始化。
var walkableMeshes = []; // 保存玩家可點擊移動的島面與橋面網格。
var playerActor; // 保存玩家角色與移動狀態。
var playerOutfitIndex = 0; // 記錄玩家目前穿著的配色索引並以冒險藍作為預設。
var playerOutfitPalettes = [{ name: "冒險藍", body: 0x2879d0, limb: 0x214c82, hat: 0x1858ad }, { name: "森林綠", body: 0x4e9a62, limb: 0x356b42, hat: 0x2d7a47 }, { name: "皇家紫", body: 0x8855c5, limb: 0x59368e, hat: 0x6a3db0 }, { name: "暖陽橘", body: 0xe58a34, limb: 0xa65522, hat: 0xc46b21 }]; // 設定冒險藍、森林綠、皇家紫與暖陽橘四套服裝色彩。
var followerPetActor; // 保存跟隨玩家的小動物根群組、造型與跳躍狀態。
var followerPetTypes = ["兔兔", "小狐狸", "小貓咪"]; // 設定可循環切換的三種低多邊形小動物造型名稱。
var fairyActor; // 保存跟隨玩家的提示小精靈。
var walkerActors = []; // 保存會自動往返行走的背景路人。
var bicycleActor; // 保存腳踏車、騎士與輪胎動畫狀態。
var actorClock; // 保存角色動畫更新所需的時間時鐘。
var questionerActors = []; // 保存三位提問者與頭頂的完成狀態標記。
var guideActor; // 保存初始島上的規則引導員與旋轉資訊標記。
var guideMarkerBaseY = 3.2; // 保存引導員頭頂資訊標記的浮動基準高度。
var questionMarkTexture; // 保存三位提問者共用的金色問號符號貼圖。
var starDustActors = []; // 保存六座島嶼上的魔法星屑與收集狀態。
var gloryGateActors = []; // 保存所有通往榮耀島橋口的魔法封印光牆。
var gloryGateUnlocked = false; // 記錄六道試煉是否已完成並正式解開榮耀島封印。
var gloryGateElapsed = 0; // 記錄榮耀島光牆解鎖後的淡出與縮小時間。
var gloryGateTransitionDuration = 1.45; // 設定榮耀島光牆縮小消失的動畫秒數。
var clickRing; // 保存玩家點擊地面時顯示的金色光圈網格。
var clickRingElapsed = 0; // 保存目前金色光圈已播放的時間。
var clickRingActive = false; // 記錄金色光圈動畫是否正在播放。
var clickRingDuration = 0.72; // 設定金色光圈擴散與淡出的總秒數。
var waterWheelRotor; // 保存潮汐試煉島魔法水車的旋轉葉片群組。
var windmillRotor; // 保存潮汐試煉島中世紀風車持續旋轉的扇葉群組。
var wishingFountainParticles = []; // 保存中央休息站許願噴泉循環上升與落下的水滴方塊。
var wishingFountainElapsed = 0; // 保存許願噴泉水滴動畫的累積時間。
var flagCloth; // 保存橋樑守衛廣場旗幟的擺動群組。
var floatingCrystal; // 保存星辰賢者聖域石塔上方漂浮的晶體群組。
var floatingCrystalBaseY = 0; // 保存星辰晶體上下浮動的基準高度。
var floatingBarrels = []; // 保存水面上會漂浮晃動的木桶群組。
var cloudPuffs = []; // 保存高空中會緩慢飄動循環的方塊雲群。
var seagullActors = []; // 保存沿著浮空群島外圍盤旋的海鷗與拍翼狀態。
var smallFishActors = []; // 保存群島海面下繞島緩游的小魚與尾鰭狀態。
var ambientLight; // 保存可隨白天與黃昏切換顏色及強度的環境光。
var sunLight; // 保存可隨白天與黃昏切換角度及色溫的主光源。
var streetLampBulbMaterials = []; // 保存所有路燈燈泡材質以同步調整自發光強度。
var bridgeLanternBulbMaterials = []; // 保存所有橋頭燈籠的共用燈泡材質以同步切換日夜光度。
var isDusk = false; // 記錄目前是否已切換至暖橘黃昏時段。
var celebrationParticles = []; // 保存答對題目後正在彈跳與淡出的彩色方塊粒子。
var celebrationParticleGeometry; // 保存答對慶祝粒子共用的方塊幾何。
var rewardChest; // 保存全通關後在終點榮耀島升起的中世紀寶箱群組。
var rewardChestLid; // 保存全通關寶箱可掀開的方塊箱蓋。
var rewardChestCore; // 保存寶箱內發光跳動的金色核心網格。
var rewardChestCoreMaterial; // 保存寶箱核心自發光材質以更新脈動亮度。
var rewardChestLight; // 保存照亮榮耀島寶箱周圍的金色點光源。
var rewardChestElapsed = 0; // 保存寶箱升起動畫已播放的時間。
var rewardChestActive = false; // 記錄全通關寶箱是否正在升起或發光。
var restCampfireFlame; // 保存休息站營火火焰以供微幅跳動動畫更新。
var restCampfireLight; // 保存休息站營火點光源以供亮度閃爍動畫更新。
var restCampfireRoot; // 保存中央休息站營火根群組供點擊射線偵測。
var campfireSparkRoot; // 保存附著於中央營火並容納火星粒子的群組。
var campfireSparkGeometry; // 保存營火橘黃色方塊火星共用幾何。
var campfireSparkParticles = []; // 保存中央營火持續上升並淡出的火星粒子。
var campfireSparkSpawnTimer = 0; // 保存營火下一批火星粒子的生成倒數。
var campfireSparkNextIndex = 0; // 保存循環重用的下一個火星粒子索引。
var waterSurface; // 保存使用漸層頂點色並會產生波浪起伏的海面網格。
var waterBasePositions; // 保存海面頂點的初始平面座標以供每影格重新計算波高。
var seaFoamPieces = []; // 保存環繞島嶼與橋樑入口並會起伏閃爍的白色泡沫塊。
var seaFoamGeometry; // 保存所有海面泡沫共用的低多邊形方塊幾何。
var seaFoamMaterial; // 保存所有海面泡沫共用的白色半透明材質。
var currentWeatherMode = "sunny"; // 記錄目前天氣模式並以晴天作為場景預設。
var weatherParticleRoot; // 保存雨滴與雪花共用的場景根群組。
var weatherParticleActors = []; // 保存雨雪粒子的位置、速度、類型與搖曳相位。
var rainLineGeometry; // 保存所有雨滴線段共用的細長雨滴幾何。
var rainLineMaterial; // 保存雨滴共用的柔和藍灰色透明材質。
var snowflakeGeometry; // 保存低多邊形雪花共用的方塊幾何。
var snowflakeMaterial; // 保存白色微亮雪花共用材質。
var islandPlatforms = [{ x: 9.19, y: 0.3, z: 9.19 }, { x: -5.89, y: 0.05, z: 11.59 }, { x: 0, y: 0.2, z: 0 }, { x: -12.85, y: 0.5, z: -2.03 }, { x: -2.03, y: 0.1, z: -12.85 }, { x: 11.59, y: 0.4, z: -5.89 }]; // 依序設定右前起點、潮汐島、中央休息站、守衛島、賢者島與榮耀島的錯落座標。
var islandHalfSize = 3.75; // 保存方形平台半邊長以統一橋口與地面邊界計算。
var islandLinks = [{ from: 0, to: 1 }, { from: 1, to: 3 }, { from: 3, to: 4 }, { from: 4, to: 5 }, { from: 5, to: 0 }, { from: 2, to: 0 }, { from: 2, to: 3 }, { from: 2, to: 5 }]; // 建立外圈五島環橋與通往中央休息站的三條樞紐橋。

function getIslandTopY(islandIndex) { // 依指定平台資料取得可供角色行走的頂面高度。
  return islandPlatforms[islandIndex].y + 0.85; // 將平台中心高度換算為頂面高度。
} // 結束平台頂面高度查詢函式。

function getIslandBridgeEndpoints(linkIndex) { // 計算指定連接橋在兩座方形平台邊緣的端點。
  var link = islandLinks[linkIndex]; // 取得橋樑連接的兩座島嶼索引。
  var start = islandPlatforms[link.from]; // 取得橋樑起點平台中心。
  var end = islandPlatforms[link.to]; // 取得橋樑終點平台中心。
  var dx = end.x - start.x; // 計算兩座島中心的水平差。
  var dz = end.z - start.z; // 計算兩座島中心的深度差。
  var length = Math.sqrt(dx * dx + dz * dz); // 計算中心到中心的地面距離。
  var directionX = dx / length; // 將橋樑方向正規化為水平分量。
  var directionZ = dz / length; // 將橋樑方向正規化為深度分量。
  var startInset = islandHalfSize / Math.max(Math.abs(directionX), Math.abs(directionZ)); // 計算中心線與方形平台出入口邊界的距離。
  var startDistance = startInset; // 設定橋樑起點從平台中心到方形邊界的距離。
  var endDistance = length - startInset; // 設定橋樑終點從起點中心量起的距離。
  return { start: new THREE.Vector3(start.x + directionX * startDistance, getIslandTopY(link.from), start.z + directionZ * startDistance), end: new THREE.Vector3(start.x + directionX * endDistance, getIslandTopY(link.to), start.z + directionZ * endDistance), length: endDistance - startDistance, directionX: directionX, directionZ: directionZ }; // 回傳貼合兩座平台邊緣的橋面端點、高度與方向。
} // 結束方形島嶼橋接端點計算函式。

function getBridgePathPoint(bridgeIndex) { // 計算指定橋樑中心供玩家跨島移動使用。
  var endpoints = getIslandBridgeEndpoints(bridgeIndex); // 取得目前橋樑兩端貼合平台的位置與高度。
  return endpoints.start.clone().lerp(endpoints.end, 0.5); // 回傳位於橋面中心線的安全中繼點。
} // 結束橋樑中繼點計算函式。

function getIslandLinkIndex(fromIndex, toIndex) { // 查詢兩座島嶼之間的橋樑索引。
  for (var index = 0; index < islandLinks.length; index += 1) { // 逐一檢查已建立的島嶼連接。
    var link = islandLinks[index]; // 取得目前橋樑連接資料。
    if ((link.from === fromIndex && link.to === toIndex) || (link.from === toIndex && link.to === fromIndex)) { // 比對正向或反向的島嶼連接。
      return index; // 回傳符合的橋樑索引。
    } // 結束目前橋樑比對。
  } // 結束所有橋樑搜尋。
  return -1; // 找不到直接橋樑時回傳無效索引。
} // 結束島嶼橋樑索引查詢函式。

function findIslandPath(startIndex, endIndex) { // 以最短路徑搜尋可通行的島嶼與橋樑序列。
  var distances = []; // 建立各平台目前最短距離清單。
  var previous = []; // 建立各平台最短路徑前一節點清單。
  var visited = []; // 建立各平台是否已完成最短距離確認的清單。
  for (var index = 0; index < islandPlatforms.length; index += 1) { // 初始化所有平台的路徑搜尋狀態。
    distances[index] = Infinity; // 將每個平台初始距離設為無限遠。
    previous[index] = -1; // 將每個平台的前一節點初始設為不存在。
    visited[index] = false; // 將每個平台標記為尚未檢查。
  } // 結束路徑搜尋狀態初始化。
  distances[startIndex] = 0; // 將起點平台到自身的距離設為零。
  for (var step = 0; step < islandPlatforms.length; step += 1) { // 逐步選出距離最近且尚未檢查的平台。
    var nearestIndex = -1; // 初始化目前尚未檢查的最近平台索引。
    for (var candidate = 0; candidate < islandPlatforms.length; candidate += 1) { // 搜尋距離最短的未拜訪平台。
      if (!visited[candidate] && (nearestIndex < 0 || distances[candidate] < distances[nearestIndex])) { // 保留目前距離最短的候選平台。
        nearestIndex = candidate; // 更新最近平台索引。
      } // 結束候選平台距離判斷。
    } // 結束最近平台搜尋。
    if (nearestIndex < 0 || distances[nearestIndex] === Infinity || nearestIndex === endIndex) { // 路網已搜尋完畢或抵達目標平台時停止。
      break; // 結束最短路徑搜尋。
    } // 結束路徑搜尋停止條件。
    visited[nearestIndex] = true; // 標記目前最近平台已完成檢查。
    for (var linkIndex = 0; linkIndex < islandLinks.length; linkIndex += 1) { // 檢查目前平台所有直接相連的橋樑。
      var link = islandLinks[linkIndex]; // 取得目前正在檢查的連接橋。
      var neighbor = link.from === nearestIndex ? link.to : link.to === nearestIndex ? link.from : -1; // 找出橋樑另一端平台或標記為不相鄰。
      if (neighbor < 0 || visited[neighbor] || (!gloryGateUnlocked && (nearestIndex === 5 || neighbor === 5))) { // 封印未解開時略過榮耀島及其所有橋接路線。
        continue; // 繼續檢查其他橋樑連接。
      } // 結束相鄰平台有效性檢查。
      var current = islandPlatforms[nearestIndex]; // 取得目前平台中心座標。
      var adjacent = islandPlatforms[neighbor]; // 取得相鄰平台中心座標。
      var routeLength = Math.hypot(adjacent.x - current.x, adjacent.z - current.z); // 以平台中心距離作為路網邊權重。
      if (distances[nearestIndex] + routeLength < distances[neighbor]) { // 確認經由目前平台可取得更短路徑。
        distances[neighbor] = distances[nearestIndex] + routeLength; // 更新相鄰平台目前最短距離。
        previous[neighbor] = nearestIndex; // 記錄相鄰平台最短路徑的前一節點。
      } // 結束最短距離更新。
    } // 結束目前平台橋樑鄰居檢查。
  } // 結束最短路徑節點搜尋。
  if (startIndex !== endIndex && previous[endIndex] < 0) { // 確認起點與目標不同且路網中不存在通路。
    return []; // 回傳空路徑以便呼叫端保留安全行為。
  } // 結束無法抵達目標檢查。
  var path = []; // 建立由起點至目標平台的路徑清單。
  for (var pathIndex = endIndex; pathIndex >= 0; pathIndex = previous[pathIndex]) { // 從目標平台沿前驅節點反向回溯路徑。
    path.unshift(pathIndex); // 將目前平台插入路徑清單前端。
    if (pathIndex === startIndex) { // 確認已回溯至起點平台。
      break; // 完成路徑回溯。
    } // 結束起點回溯檢查。
  } // 結束路徑回溯迴圈。
  return path; // 回傳最短平台路徑序列。
} // 結束島嶼最短路徑搜尋函式。

function getBridgeSurfaceData(x, z) { // 取得座標是否落在某座橋面以及沿橋方向的進度。
  for (var linkIndex = 0; linkIndex < islandLinks.length; linkIndex += 1) { // 逐一檢查環圈橋與中央樞紐橋。
    var endpoints = getIslandBridgeEndpoints(linkIndex); // 取得目前橋樑在島緣的起訖點。
    var dx = endpoints.end.x - endpoints.start.x; // 計算橋面方向的水平跨度。
    var dz = endpoints.end.z - endpoints.start.z; // 計算橋面方向的深度跨度。
    var lengthSquared = dx * dx + dz * dz; // 計算橋面長度平方供投影使用。
    var progress = ((x - endpoints.start.x) * dx + (z - endpoints.start.z) * dz) / lengthSquared; // 將目標位置投影至橋面中心線。
    if (progress < 0 || progress > 1) { // 略過落在橋樑端點範圍外的投影。
      continue; // 繼續檢查其他橋面。
    } // 結束橋面方向投影範圍檢查。
    var nearestX = endpoints.start.x + dx * progress; // 計算投影點的水平位置。
    var nearestZ = endpoints.start.z + dz * progress; // 計算投影點的深度位置。
    var distance = Math.hypot(x - nearestX, z - nearestZ); // 計算目前座標與橋面中心線的垂直距離。
    if (distance <= 1.05) { // 確認座標落在橋面寬度範圍內。
      return { linkIndex: linkIndex, progress: progress, startY: endpoints.start.y, endY: endpoints.end.y }; // 回傳橋樑索引、坡面進度與兩端高度。
    } // 結束橋面寬度判斷。
  } // 結束所有橋面投影檢查。
  return null; // 座標不在任何可行走橋面上時回傳空值。
} // 結束橋面位置與進度查詢函式。

function getNearestIslandIndex(x, z) { // 找出最接近目前座標的島嶼中心。
  var nearestIndex = 0; // 將起點島設為最近平台的初始候選。
  var nearestDistance = Infinity; // 將最近平台距離初始化為無限遠。
  for (var index = 0; index < islandPlatforms.length; index += 1) { // 逐座計算目前位置與島嶼中心的距離。
    var island = islandPlatforms[index]; // 取得目前候選島嶼中心座標。
    var distance = Math.hypot(x - island.x, z - island.z); // 計算目前座標與候選島中心的平面距離。
    if (distance < nearestDistance) { // 確認目前平台比先前候選更接近。
      nearestDistance = distance; // 更新最近平台距離。
      nearestIndex = index; // 更新最近平台索引。
    } // 結束最近平台候選更新。
  } // 結束所有平台距離計算。
  return nearestIndex; // 回傳最接近目前座標的平台索引。
} // 結束最近島嶼查詢函式。

function getIslandRoutePoints(islandIndices) { // 將島嶼索引序列轉成貼合平台高度的世界座標路徑。
  var points = []; // 建立將依序經過的島嶼中心點清單。
  for (var index = 0; index < islandIndices.length; index += 1) { // 依指定順序取得各島嶼中心。
    var islandIndex = islandIndices[index]; // 讀取目前路徑節點的島嶼索引。
    var island = islandPlatforms[islandIndex]; // 取得目前路徑節點的平台座標。
    points.push(new THREE.Vector3(island.x, getIslandTopY(islandIndex), island.z)); // 將島嶼中心與頂面高度加入路徑。
  } // 結束島嶼路徑座標建立迴圈。
  return points; // 回傳可供角色沿環圈移動的三維路徑。
} // 結束島嶼中心路徑建立函式。

function getWalkSurfaceHeight(x, z) { // 依目前座標查詢平台或橋面的正確行走高度。
  for (var index = 0; index < islandPlatforms.length; index += 1) { // 逐座檢查玩家座標是否位於方形平台範圍內。
    var island = islandPlatforms[index]; // 取得目前平台的位置與高度資料。
    if (Math.abs(x - island.x) <= islandHalfSize && Math.abs(z - island.z) <= islandHalfSize) { // 確認水平座標落在平台頂面範圍內。
      return getIslandTopY(index); // 回傳目前平台的實際頂面高度。
    } // 結束平台頂面範圍判斷。
  } // 結束六座平台頂面搜尋迴圈。
  var bridgeData = getBridgeSurfaceData(x, z); // 查詢目前座標是否位於任一條環圈或中央橋面上。
  if (bridgeData) { // 座標位於橋面時依兩端平台高度計算斜坡高度。
    return bridgeData.startY + (bridgeData.endY - bridgeData.startY) * bridgeData.progress; // 回傳橋面所在位置的線性插值高度。
  } // 結束橋面高度插值。
  return 0.85; // 無法對應既有步道時回傳原本平台高度作為安全預設。
} // 結束行走表面高度查詢函式。

function initializeScene() { // 建立 Three.js 場景、攝影機、光源與模型。
  if (sceneInitialized) { // 檢查場景是否已經初始化過。
    return; // 避免重複建立場景與渲染器。
  } // 結束初始化狀態檢查。

  sceneInitialized = true; // 標記場景開始初始化。
  scene = new THREE.Scene(); // 建立新的 Three.js 場景。
  scene.background = new THREE.Color(0xdff5ff); // 設定場景背景為淡藍色。

  camera = new THREE.PerspectiveCamera(45, windowWidth / windowHeight, 0.1, 250); // 建立透視攝影機並設定視野與裁切範圍。
  updateCameraView(); // 將攝影機放到固定的右上方斜俯視位置。

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false }); // 建立支援抗鋸齒的 WebGL 繪圖器。
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); // 限制像素比例以平衡清晰度與效能。
  renderer.setSize(windowWidth, windowHeight); // 將 Three.js 畫布設為視窗大小。
  renderer.shadowMap.enabled = true; // 開啟陰影貼圖。
  renderer.shadowMap.type = THREE.PCFSoftShadowMap; // 使用柔和的 PCF 陰影。
  renderer.domElement.id = "three-canvas"; // 設定畫布識別名稱以套用分層樣式。
  document.body.appendChild(renderer.domElement); // 將 Three.js 畫布加入頁面。

  addLighting(); // 加入環境光與產生柔和陰影的方向光。
  addWater(); // 建立淡藍色水面。
  addWeatherEffects(); // 預先建立可依天氣切換顯示的雨滴與雪花粒子。
  addWaterAndClouds(); // 在水面與高空加入漂浮木桶及低多邊形白雲。
  addSeagulls(); // 在群島上空建立五隻沿外圈盤旋的幾何海鷗。
  addSmallFish(); // 在六座島嶼周邊的水下建立七條緩慢繞游的小魚。
  addFloatingPlatforms(); // 建立六塊浮空平台與五座連接橋樑。
  addSeaFoam(); // 在六座平台邊緣與八座環圈、樞紐橋入口周圍建立白色泡沫。
  addIslandDecorations(); // 在試煉島與路線兩側加入裝飾物件。
  addNarrativeIslandDetails(); // 依六島主題補上營地、休息廣場、路標與魔法樹。
  addMagicStarDust(); // 在六座島嶼各放置一顆發光並會浮動旋轉的魔法星屑。
  addMovingCharacters(); // 建立玩家、小精靈、路人與腳踏車騎士。
  addGuideNPC(); // 在初始島建立可直接點擊開啟規則對話的引導員。
  addQuestioners(); // 在三座試煉島上建立可互動的提問者 NPC。
  addIslandLandmarks(); // 建立三座試煉島各自的特色中世紀地標。
  addSmallReefs(); // 在主群島周圍加入不屬於可行走清單的陪襯礁石。
  applyDayNightMode(); // 套用白天預設天空、霧氣、光源與路燈亮度。
  actorClock = new THREE.Clock(); // 建立計算角色動畫時間差的時鐘。
  renderer.setAnimationLoop(updateAndRenderThree); // 啟動角色、光圈與 Three.js 場景的持續更新。
} // 結束 Three.js 場景初始化函式。

function updateCameraView() { // 依照目前預設與 viewSize 更新攝影機的平滑移動目標。
  if (!camera) { // 確認攝影機已建立。
    return; // 攝影機尚未建立時不執行位置更新。
  } // 結束攝影機狀態檢查。
  if (!cameraLookTarget) { // 首次更新時建立穩定的群島中心注視點。
    cameraLookTarget = new THREE.Vector3(0, 0.4, 0); // 將攝影機焦點固定在群島中心高度。
  } // 結束攝影機注視點初始化。
  if (!cameraDestination) { // 首次更新時建立攝影機目標位置向量。
    cameraDestination = new THREE.Vector3(); // 建立可重複使用的攝影機目標座標。
  } // 結束攝影機目標向量初始化。
  var preset = cameraPresets[cameraPresetIndex]; // 取得目前選取的固定觀看角度。
  var direction = new THREE.Vector3(preset.direction[0], preset.direction[1], preset.direction[2]).normalize(); // 將目前預設方向正規化為單位向量。
  cameraDestination.copy(cameraLookTarget).addScaledVector(direction, viewSize * preset.distanceScale); // 依目前視角預設與滾輪縮放更新目標位置。
  if (!cameraPositionInitialized) { // 只在場景初始化時直接設定預設右上方位置。
    camera.position.copy(cameraDestination); // 將攝影機初始位置放在原本鎖定的斜俯視方向。
    cameraPositionInitialized = true; // 記錄攝影機初始放置已完成。
  } // 結束攝影機初始位置設定。
  camera.lookAt(cameraLookTarget); // 讓攝影機持續朝向固定的群島中心。
} // 結束攝影機更新函式。

function cycleCameraPreset() { // 依序切換四個固定觀看角度。
  cameraPresetIndex = (cameraPresetIndex + 1) % cameraPresets.length; // 將目前視角索引循環移至下一個預設。
  updateCameraView(); // 依新預設與目前縮放距離計算攝影機目標位置。
} // 結束固定視角循環切換函式。

function updateCameraTransition(deltaTime) { // 以平滑線性插值讓攝影機移動到目標位置。
  if (!camera || !cameraDestination || !cameraLookTarget) { // 確認攝影機、目標位置與群島焦點皆已建立。
    return; // 場景初始化前略過攝影機轉場更新。
  } // 結束攝影機轉場有效性檢查。
  var lerpAmount = 1 - Math.exp(-4.5 * deltaTime); // 依影格時間計算穩定且不受影格率影響的插值比例。
  camera.position.lerp(cameraDestination, lerpAmount); // 逐影格平滑插值攝影機位置至目前預設目標。
  camera.lookAt(cameraLookTarget); // 轉場期間仍固定朝向群島中心。
} // 結束攝影機平滑轉場更新函式。

function resizeThreeScene() { // 同步更新 Three.js 畫布與攝影機比例。
  if (!renderer || !camera) { // 檢查繪圖器與攝影機是否已建立。
    return; // 場景尚未初始化時不進行尺寸更新。
  } // 結束場景狀態檢查。
  camera.aspect = windowWidth / windowHeight; // 依視窗比例更新攝影機長寬比。
  camera.updateProjectionMatrix(); // 套用新的攝影機投影矩陣。
  renderer.setSize(windowWidth, windowHeight); // 調整 Three.js 畫布尺寸。
} // 結束 Three.js 畫面尺寸更新函式。

function addLighting() { // 加入場景環境光與方向光。
  ambientLight = new THREE.HemisphereLight(0xffffff, 0x7b98a8, 2.1); // 建立柔和的天空與地面環境光。
  scene.add(ambientLight); // 將環境光加入場景。

  sunLight = new THREE.DirectionalLight(0xfff0cf, 3.2); // 建立暖色方向光作為場景主光源。
  sunLight.position.set(-12, 24, 14); // 將主光源放在場景左上方。
  sunLight.castShadow = true; // 開啟方向光投射的陰影。
  sunLight.shadow.mapSize.set(2048, 2048); // 提高陰影貼圖解析度。
  sunLight.shadow.camera.left = -38; // 擴大陰影攝影機左側範圍以涵蓋六座島。
  sunLight.shadow.camera.right = 38; // 擴大陰影攝影機右側範圍以涵蓋六座島。
  sunLight.shadow.camera.top = 32; // 擴大陰影攝影機上側範圍以保留地標陰影。
  sunLight.shadow.camera.bottom = -32; // 擴大陰影攝影機下側範圍以保留群島下方陰影。
  sunLight.shadow.bias = -0.0004; // 微調陰影深度以減少表面陰影瑕疵。
  scene.add(sunLight); // 將方向光加入場景。
} // 結束場景光源建立函式。

function toggleDayNightMode() { // 在白天與暖橘黃昏之間切換場景氛圍。
  isDusk = !isDusk; // 反轉目前時段狀態以切換至另一種光影模式。
  applyDayNightMode(); // 套用新的天空、霧氣、主光源與路燈亮度。
} // 結束白天與黃昏切換函式。

function applyDayNightMode() { // 依目前時段更新天空、霧氣、光源與路燈燈泡。
  if (!scene || !ambientLight || !sunLight) { // 確認場景與主要光源都已建立。
    return; // 場景初始化完成前不套用光影模式。
  } // 結束場景與光源狀態檢查。
  var skyColor = isDusk ? 0xe7abc0 : 0xdff5ff; // 預設黃昏使用柔和粉橘天空，晴天白日維持明亮淡藍。
  if (currentWeatherMode === "rain") { // 下雨時將天空調為柔和的灰藍色並保留日夜差異。
    skyColor = isDusk ? 0xb9a7b5 : 0xa9bbc7; // 以低飽和灰藍或暮色灰紫呈現細雨天候。
  } else if (currentWeatherMode === "snow") { // 飄雪時將天空調為明亮清冷的藍白色。
    skyColor = isDusk ? 0xd1c4d2 : 0xd4e7ef; // 依時段使用柔和冷色天空搭配白色雪花。
  } // 結束天氣天空色彩選擇。
  scene.background.setHex(skyColor); // 更新場景背景天空顏色。
  scene.fog = new THREE.Fog(skyColor, 55, 190); // 拉遠霧氣範圍以清楚呈現六座島並與天空自然融合。
  ambientLight.color.setHex(isDusk ? 0xffc2a0 : 0xffffff); // 黃昏環境光轉為暖橘色，白天維持明亮白光。
  ambientLight.groundColor.setHex(isDusk ? 0x80617d : 0x7b98a8); // 依時段調整環境光照亮地面的色彩。
  var weatherLightScale = currentWeatherMode === "rain" ? 0.84 : currentWeatherMode === "snow" ? 0.96 : 1; // 細雨稍微柔化光線，飄雪只降低少許明亮度。
  ambientLight.intensity = (isDusk ? 1.45 : 2.1) * weatherLightScale; // 依時段與天氣調整環境光強度。
  sunLight.color.setHex(isDusk ? 0xff9a62 : 0xfff0cf); // 黃昏主光源轉為暖橘光，白天使用暖白光。
  sunLight.intensity = (isDusk ? 2.0 : 3.2) * weatherLightScale; // 依時段與天氣稍微調整主光源亮度。
  sunLight.position.set(isDusk ? -16 : -12, isDusk ? 8 : 24, isDusk ? 7 : 14); // 將黃昏主光源降至較低角度，白天維持高處照明。
  for (var index = 0; index < streetLampBulbMaterials.length; index += 1) { // 逐一調整群島所有路燈的自發光材質。
    var bulbMaterial = streetLampBulbMaterials[index]; // 取得目前路燈燈泡的共用發光材質。
    bulbMaterial.emissive.setHex(isDusk ? 0xffa04d : 0xff8a26); // 黃昏提高燈泡橘色光感，白天維持柔和暖色微光。
    bulbMaterial.emissiveIntensity = isDusk ? 3.8 : 0.8; // 黃昏明顯提高自發光強度，白天降低為溫和微光。
  } // 結束路燈燈泡材質更新迴圈。
  for (var index = 0; index < bridgeLanternBulbMaterials.length; index += 1) { // 逐一調整八座橋樑兩端的暖光燈籠燈泡。
    var lanternMaterial = bridgeLanternBulbMaterials[index]; // 取得目前橋樑使用的共用燈籠燈泡材質。
    lanternMaterial.emissive.setHex(isDusk ? 0xff842d : 0xffa52f); // 黃昏將燈籠自發光轉為更暖的橘金色。
    lanternMaterial.emissiveIntensity = isDusk ? 3.5 : 0.75; // 黃昏提高燈籠亮度，白天保留柔和微光。
  } // 結束橋頭燈籠日夜光度更新迴圈。
  for (var index = 0; index < bridgeLanternBulbMaterials.length; index += 1) { // 逐一調整八座橋樑兩端的暖光燈籠燈泡。
    var lanternMaterial = bridgeLanternBulbMaterials[index]; // 取得目前橋樑使用的共用燈籠燈泡材質。
    lanternMaterial.emissive.setHex(isDusk ? 0xff842d : 0xffa52f); // 黃昏將燈籠自發光轉為更暖的橘金色。
    lanternMaterial.emissiveIntensity = isDusk ? 3.5 : 0.75; // 黃昏提高燈籠亮度，白天保留柔和微光。
  } // 結束橋頭燈籠日夜光度更新迴圈。
} // 結束日夜光影模式套用函式。

function setWeatherMode(mode) { // 切換晴天、微雨與飄雪並同步更新天空、霧氣及雨雪粒子。
  if (mode !== "sunny" && mode !== "rain" && mode !== "snow") { // 僅允許三種已支援的天氣模式。
    throw new Error("不支援的天氣模式：" + mode); // 對無效天氣名稱明確回報錯誤以避免靜默失敗。
  } // 結束天氣模式輸入檢查。
  currentWeatherMode = mode; // 更新目前場景天氣狀態供動畫與 HUD 讀取。
  if (weatherParticleRoot) { // 確認雨雪粒子群組已經建立。
    weatherParticleRoot.visible = mode !== "sunny"; // 晴天隱藏粒子群組，其餘天氣顯示粒子群組。
  } // 結束粒子群組顯示狀態更新。
  for (var index = 0; index < weatherParticleActors.length; index += 1) { // 逐一切換雨滴與雪花粒子的顯示狀態。
    weatherParticleActors[index].mesh.visible = weatherParticleActors[index].type === mode; // 只顯示符合目前天氣的雨滴或雪花。
  } // 結束雨雪粒子顯示狀態更新迴圈。
  applyDayNightMode(); // 套用結合目前白天或黃昏狀態的天空、霧氣與光線色調。
  return currentWeatherMode; // 回傳實際套用的天氣模式供介面更新使用。
} // 結束場景天氣模式切換函式。

function addWater() { // 建立淡藍色水面平面。
  var waterGeometry = new THREE.PlaneGeometry(320, 320, 96, 96); // 建立範圍更大且含有細分頂點的方形海面幾何。
  var waterPositions = waterGeometry.attributes.position; // 取得海面頂點以建立漸層色與起伏動畫。
  var waterColors = []; // 建立儲存每個海面頂點漸層顏色的陣列。
  var nearSeaColor = new THREE.Color(0x61d6c6); // 設定島嶼周邊與近處海水的明亮藍綠色。
  var farSeaColor = new THREE.Color(0x185b86); // 設定遠處海水的深邃海洋藍色。
  for (var index = 0; index < waterPositions.count; index += 1) { // 逐一為海面網格頂點計算遠近漸層顏色。
    var localX = waterPositions.getX(index); // 取得目前頂點的水平座標。
    var localZ = waterPositions.getY(index); // 取得目前頂點映射到世界深度方向的平面座標。
    var distanceFromIslands = Math.sqrt(localX * localX + localZ * localZ); // 計算目前頂點距離六座島嶼所在海域中心的距離。
    var gradient = THREE.MathUtils.smoothstep(distanceFromIslands, 8, 48); // 讓島嶼周邊保持藍綠近海並在可視範圍內漸變為深藍遠海。
    var vertexColor = nearSeaColor.clone().lerp(farSeaColor, gradient); // 依遠近比例混合藍綠近海與深藍遠海顏色。
    var colorVariation = Math.sin(localX * 0.055 + localZ * 0.038) * 0.025; // 為大面積海水漸層加入細微色彩波動。
    vertexColor.offsetHSL(0, 0, colorVariation); // 以輕微明暗變化增加海面色彩層次。
    waterColors.push(vertexColor.r, vertexColor.g, vertexColor.b); // 將目前頂點的 RGB 漸層色寫入頂點色陣列。
  } // 結束海面頂點漸層顏色建立迴圈。
  waterGeometry.setAttribute("color", new THREE.Float32BufferAttribute(waterColors, 3)); // 將漸層 RGB 顏色套用至海面幾何頂點。
  waterBasePositions = waterPositions.array.slice(); // 複製平面頂點座標供後續波浪動畫使用。
  var waterMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.36, metalness: 0.16, transparent: true, opacity: 0.68, depthWrite: false }); // 使用帶有漸層、柔和反光與適度透明的海面材質呈現水下魚群。
  waterSurface = new THREE.Mesh(waterGeometry, waterMaterial); // 建立具備漸層與波浪動畫的海面網格。
  waterSurface.rotation.x = -Math.PI / 2; // 將海面平面旋轉為水平水面。
  waterSurface.position.y = -1.5; // 將海面放在浮空平台下方。
  waterSurface.receiveShadow = true; // 讓海面接收平台與橋樑投射的柔和陰影。
  scene.add(waterSurface); // 將海面網格加入 Three.js 場景。
} // 結束淡藍色水面建立函式。

function addWeatherEffects() { // 預先建立可循環顯示的細雨線段與低多邊形雪花。
  weatherParticleRoot = new THREE.Group(); // 建立管理所有天氣粒子的共用場景群組。
  weatherParticleRoot.visible = false; // 初始晴天時隱藏所有雨雪粒子。
  scene.add(weatherParticleRoot); // 將天氣粒子群組加入 Three.js 場景。
  rainLineGeometry = new THREE.BufferGeometry(); // 建立細雨線段共用的緊湊幾何資料。
  rainLineGeometry.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0.055, -0.46, 0.015], 3)); // 將雨滴線段設定成略微傾斜的細長下落軌跡。
  rainLineMaterial = new THREE.LineBasicMaterial({ color: 0xb9d8e8, transparent: true, opacity: 0.48, depthWrite: false, toneMapped: false }); // 建立清淡藍灰色透明雨線材質。
  for (var rainIndex = 0; rainIndex < 125; rainIndex += 1) { // 在六座島嶼上空預先配置細密而柔和的雨滴。
    var rainDrop = new THREE.Line(rainLineGeometry, rainLineMaterial); // 使用共用線段幾何與材質建立雨滴。
    rainDrop.position.set(Math.random() * 40 - 20, 2 + Math.random() * 15, Math.random() * 40 - 20); // 將雨滴散布於群島上方的寬廣空域。
    rainDrop.visible = false; // 初始晴天時隱藏目前雨滴。
    rainDrop.frustumCulled = false; // 避免小型雨線因動態位置被錯誤剔除。
    weatherParticleRoot.add(rainDrop); // 將目前雨滴加入共用天氣群組。
    weatherParticleActors.push({ mesh: rainDrop, type: "rain", baseX: rainDrop.position.x, baseZ: rainDrop.position.z, speed: 7 + Math.random() * 4, phase: Math.random() * Math.PI * 2 }); // 保存雨滴下落速度、位置與輕微漂移相位。
  } // 結束細雨粒子建立迴圈。
  snowflakeGeometry = new THREE.BoxGeometry(0.16, 0.16, 0.16); // 建立白色低多邊形雪花共用方塊幾何。
  snowflakeMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xb9dced, emissiveIntensity: 0.28, flatShading: true, roughness: 0.58 }); // 建立柔和明亮的白色雪花材質。
  for (var snowIndex = 0; snowIndex < 105; snowIndex += 1) { // 在空中均勻配置緩慢飄落的低多邊形雪花。
    var snowflake = new THREE.Mesh(snowflakeGeometry, snowflakeMaterial); // 使用共用幾何與材質建立單片方塊雪花。
    snowflake.position.set(Math.random() * 40 - 20, 3 + Math.random() * 16, Math.random() * 40 - 20); // 將雪花散布在高空與整座群島上方。
    snowflake.scale.setScalar(0.55 + Math.random() * 0.9); // 隨機調整雪花大小以增加層次。
    snowflake.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI); // 為低多邊形雪花設定不同初始朝向。
    snowflake.visible = false; // 初始晴天時隱藏目前雪花。
    snowflake.castShadow = false; // 避免細小雪花投射不必要的陰影。
    snowflake.receiveShadow = false; // 避免細小雪花接收陰影而降低亮度。
    weatherParticleRoot.add(snowflake); // 將目前雪花加入共用天氣群組。
    weatherParticleActors.push({ mesh: snowflake, type: "snow", baseX: snowflake.position.x, baseZ: snowflake.position.z, speed: 0.65 + Math.random() * 0.75, phase: Math.random() * Math.PI * 2 }); // 保存雪花緩降速度、搖曳位置與旋轉相位。
  } // 結束飄雪粒子建立迴圈。
} // 結束雨雪天氣粒子建立函式。

function addSeaFoam() { // 在六座島嶼邊緣與八座環圈、樞紐橋入口周圍建立白色海浪泡沫。
  seaFoamGeometry = new THREE.BoxGeometry(1, 1, 1); // 建立所有低多邊形泡沫方塊共用的幾何。
  seaFoamMaterial = new THREE.MeshStandardMaterial({ color: 0xf3ffff, emissive: 0xc3f3ff, emissiveIntensity: 0.22, transparent: true, opacity: 0.82, roughness: 0.72 }); // 建立帶有微光的半透明白色泡沫材質。
  for (var islandIndex = 0; islandIndex < islandPlatforms.length; islandIndex += 1) { // 逐座島嶼沿著四邊配置海浪泡沫。
    var centerX = islandPlatforms[islandIndex].x; // 取得目前平台的水平中心。
    var centerZ = islandPlatforms[islandIndex].z; // 取得目前平台的深度中心。
    for (var side = 0; side < 4; side += 1) { // 依序處理平台前、後、左、右四側邊緣。
      for (var pieceIndex = 0; pieceIndex < 6; pieceIndex += 1) { // 沿每一側均勻配置六團泡沫方塊。
        var offset = -3.15 + pieceIndex * 1.26; // 計算目前泡沫沿平台邊緣的相對位置。
        var foamX = side < 2 ? centerX + offset : centerX + (side === 2 ? -3.82 : 3.82); // 依平台邊方向計算泡沫水平座標。
        var foamZ = side < 2 ? centerZ + (side === 0 ? -3.82 : 3.82) : centerZ + offset; // 依平台深度中心與邊方向計算泡沫深度座標。
        addSeaFoamPiece(foamX, foamZ, islandIndex * 2.3 + side * 0.8 + pieceIndex * 0.47); // 建立目前島邊的泡沫並安排不同起伏相位。
      } // 結束單側平台泡沫配置迴圈。
    } // 結束平台四側泡沫配置迴圈。
  } // 結束六座平台泡沫配置迴圈。
  for (var bridgeIndex = 0; bridgeIndex < islandLinks.length; bridgeIndex += 1) { // 逐一在環圈與中央橋樑的平台銜接端點添加浪花泡沫。
    var endpoints = getIslandBridgeEndpoints(bridgeIndex); // 取得目前橋樑貼合平台邊緣的兩個端點。
    for (var endpoint = 0; endpoint < 2; endpoint += 1) { // 依序處理橋樑兩端的平台接合位置。
      var bridgePoint = endpoint === 0 ? endpoints.start : endpoints.end; // 取得目前橋樑的起點或終點位置。
      for (var sideIndex = -1; sideIndex <= 1; sideIndex += 2) { // 在目前橋端的左右水面各配置泡沫。
        addSeaFoamPiece(bridgePoint.x - endpoints.directionZ * sideIndex * 1.12, bridgePoint.z + endpoints.directionX * sideIndex * 1.12, bridgeIndex * 1.9 + endpoint + sideIndex); // 沿橋樑法線方向在端點一側建立細碎泡沫。
        addSeaFoamPiece(bridgePoint.x + endpoints.directionZ * sideIndex * 1.12, bridgePoint.z - endpoints.directionX * sideIndex * 1.12, bridgeIndex * 1.9 + endpoint + sideIndex + 0.6); // 沿橋樑法線方向在另一側補上錯落泡沫。
      } // 結束橋端左右泡沫配置迴圈。
    } // 結束橋樑兩端泡沫配置迴圈。
  } // 結束八座橋樑端點泡沫配置迴圈。
} // 結束海面泡沫建立函式。

function addSeaFoamPiece(x, z, phase) { // 建立單一可起伏閃爍的低多邊形泡沫方塊。
  var foam = new THREE.Mesh(seaFoamGeometry, seaFoamMaterial); // 使用共用幾何與材質建立泡沫方塊。
  var scaleX = 0.2 + Math.random() * 0.3; // 隨機設定泡沫方塊的水平長度。
  var scaleY = 0.07 + Math.random() * 0.06; // 隨機設定泡沫方塊的薄片高度。
  var scaleZ = 0.16 + Math.random() * 0.24; // 隨機設定泡沫方塊的深度大小。
  foam.position.set(x + (Math.random() - 0.5) * 0.34, -1.39, z + (Math.random() - 0.5) * 0.34); // 將泡沫散布在平台或橋樑入口附近的水面上。
  foam.scale.set(scaleX, scaleY, scaleZ); // 將共用方塊幾何縮放成細小浪花形狀。
  foam.rotation.set((Math.random() - 0.5) * 0.18, Math.random() * Math.PI, (Math.random() - 0.5) * 0.18); // 為泡沫加入略微歪斜的低多邊形外觀。
  foam.castShadow = false; // 避免細小泡沫對場景產生不必要的陰影。
  foam.receiveShadow = false; // 避免細小泡沫接收陰影而降低辨識度。
  scene.add(foam); // 將目前泡沫方塊加入場景。
  seaFoamPieces.push({ mesh: foam, baseY: foam.position.y, phase: phase, speed: 1.2 + Math.random() * 1.1, scaleY: scaleY }); // 保存泡沫起伏、閃爍與基準大小資料。
} // 結束單一海面泡沫建立函式。

function updateOceanWaves(deltaTime) { // 以兩組不同方向與頻率的波浪帶動海面頂點起伏。
  if (!waterSurface || !waterBasePositions) { // 確認海面網格與初始頂點資料都已建立。
    return; // 場景初始化完成前略過波浪更新。
  } // 結束海面資料狀態檢查。
  var positions = waterSurface.geometry.attributes.position; // 取得目前可動態更新的海面頂點座標。
  var elapsed = actorClock.elapsedTime + deltaTime * 0.5; // 以本影格中點時間計算場景海浪相位。
  var waveSpeedScale = currentWeatherMode === "rain" ? 1.42 : 1; // 微雨時稍微加快兩組海浪的推進節奏。
  for (var index = 0; index < positions.count; index += 1) { // 逐頂點疊加兩種方向與頻率的海浪。
    var localX = waterBasePositions[index * 3]; // 讀取目前頂點的初始水平座標。
    var localZ = waterBasePositions[index * 3 + 1]; // 讀取目前頂點的初始深度座標。
    var waveOne = Math.sin(localX * 0.075 + localZ * 0.028 + elapsed * 0.9 * waveSpeedScale) * 0.045; // 計算沿斜向傳遞並依天氣調速的第一組長波起伏。
    var waveTwo = Math.cos(localZ * 0.12 - localX * 0.035 - elapsed * 1.35 * waveSpeedScale) * 0.027; // 計算由另一方向傳來並依天氣調速的第二組短波起伏。
    positions.setZ(index, waveOne + waveTwo); // 疊加兩組波浪並更新目前海面頂點高度。
  } // 結束全海面頂點波浪更新迴圈。
  positions.needsUpdate = true; // 通知 Three.js 上傳本影格更新後的海面頂點。
  waterSurface.geometry.computeVertexNormals(); // 重新計算法線以讓反光隨波面起伏自然變化。
} // 結束海面波浪更新函式。

function updateSeaFoam(deltaTime) { // 讓島嶼與橋樑入口周圍的泡沫輕柔起伏。
  if (!seaFoamPieces.length || !actorClock) { // 確認泡沫物件與動畫時鐘都已準備完成。
    return; // 尚未建立泡沫或時鐘時略過動畫更新。
  } // 結束海面泡沫狀態檢查。
  var foamSpeedScale = currentWeatherMode === "rain" ? 1.38 : 1; // 微雨時讓海面泡沫起伏略微加快。
  for (var index = 0; index < seaFoamPieces.length; index += 1) { // 逐一更新平台與橋樑周圍的泡沫方塊。
    var piece = seaFoamPieces[index]; // 取得目前泡沫網格與起伏設定。
    var wave = Math.sin(actorClock.elapsedTime * piece.speed * foamSpeedScale + piece.phase); // 依天氣節奏計算泡沫個別的起伏與閃爍相位。
    piece.mesh.position.y = piece.baseY + wave * 0.035; // 讓泡沫隨水面輕微上下浮動。
    piece.mesh.scale.y = piece.scaleY * (0.78 + (wave + 1) * 0.11); // 以細微厚度變化營造泡沫閃爍消長感。
    piece.mesh.rotation.z = Math.sin(actorClock.elapsedTime * 0.8 + piece.phase) * 0.08; // 讓泡沫方塊隨波浪微微傾斜。
  } // 結束所有海面泡沫動畫更新迴圈。
} // 結束海面泡沫動畫更新函式。

function updateWeatherParticles(deltaTime) { // 更新雨滴下落循環與雪花緩慢飄落搖曳動畫。
  if (!weatherParticleRoot || currentWeatherMode === "sunny" || !actorClock) { // 晴天或尚未初始化時略過雨雪粒子動畫。
    return; // 沒有需要顯示的雨雪粒子時結束更新。
  } // 結束雨雪粒子更新狀態檢查。
  var elapsed = actorClock.elapsedTime; // 取得目前場景動畫時間供雪花左右搖曳使用。
  for (var index = 0; index < weatherParticleActors.length; index += 1) { // 逐一更新目前天氣類型的可見粒子。
    var particle = weatherParticleActors[index]; // 取得目前雨滴或雪花及其動畫資料。
    if (!particle.mesh.visible) { // 略過目前天氣中隱藏的另一類粒子。
      continue; // 繼續更新下一個可見天氣粒子。
    } // 結束不可見粒子略過條件。
    particle.mesh.position.y -= particle.speed * deltaTime; // 依雨滴或雪花設定速度向下移動。
    if (particle.type === "snow") { // 為雪花加入柔和的左右與前後漂移。
      particle.mesh.position.x = particle.baseX + Math.sin(elapsed * 0.9 + particle.phase) * 0.68; // 讓雪花以不同相位緩慢左右搖曳。
      particle.mesh.position.z = particle.baseZ + Math.cos(elapsed * 0.72 + particle.phase) * 0.32; // 讓雪花同時在深度方向輕微飄移。
      particle.mesh.rotation.x += deltaTime * 0.24; // 讓方塊雪花在空中緩慢翻轉。
      particle.mesh.rotation.y += deltaTime * 0.36; // 讓雪花持續緩慢旋轉以增加立體感。
    } else { // 細雨沿著微風方向加入不明顯的橫向偏移。
      particle.mesh.position.x = particle.baseX + Math.sin(elapsed * 1.3 + particle.phase) * 0.07; // 讓細雨線段稍微左右擺動而非完全垂直。
    } // 結束雨滴與雪花的個別漂移動畫。
    if (particle.mesh.position.y < -1.9) { // 粒子落到海面下方時循環放回群島上空。
      particle.mesh.position.y = 14 + Math.random() * 6; // 將雨滴或雪花重新放回較高空域。
      particle.baseX = Math.random() * 40 - 20; // 為下一次下落重新抽選水平起點。
      particle.baseZ = Math.random() * 40 - 20; // 為下一次下落重新抽選深度起點。
      particle.mesh.position.x = particle.baseX; // 將粒子水平位置同步至新的起點。
      particle.mesh.position.z = particle.baseZ; // 將粒子深度位置同步至新的起點。
    } // 結束粒子落底循環處理。
  } // 結束雨滴與雪花粒子更新迴圈。
} // 結束天氣粒子下落與漂移動畫函式。

function createStripeTexture() { // 使用 Canvas 動態繪製黃黑斜條紋貼圖。
  var stripeCanvas = document.createElement("canvas"); // 建立用來繪製貼圖的離屏畫布。
  stripeCanvas.width = 192; // 設定斜條紋貼圖畫布寬度。
  stripeCanvas.height = 192; // 設定斜條紋貼圖畫布高度。
  var context = stripeCanvas.getContext("2d"); // 取得 2D 繪圖環境。
  context.fillStyle = "#f4c542"; // 設定底色為明亮黃色。
  context.fillRect(0, 0, stripeCanvas.width, stripeCanvas.height); // 填滿黃色貼圖底色。
  context.strokeStyle = "#202020"; // 設定斜條紋顏色為深黑灰色。
  context.lineWidth = 19; // 設定黑色斜條紋寬度。
  for (var offset = -stripeCanvas.height; offset < stripeCanvas.width + stripeCanvas.height; offset += 42) { // 以固定間距繪製多條斜線。
    context.beginPath(); // 開始繪製單一斜線路徑。
    context.moveTo(offset, 0); // 設定斜線起點。
    context.lineTo(offset - stripeCanvas.height, stripeCanvas.height); // 設定斜線終點以形成斜向條紋。
    context.stroke(); // 繪出目前的黑色斜線。
  } // 結束斜條紋繪製迴圈。
  var stripeTexture = new THREE.CanvasTexture(stripeCanvas); // 將 Canvas 內容轉為 Three.js 貼圖。
  stripeTexture.colorSpace = THREE.SRGBColorSpace; // 設定貼圖使用 sRGB 色彩空間。
  stripeTexture.wrapS = THREE.RepeatWrapping; // 允許貼圖在水平方向重複。
  stripeTexture.wrapT = THREE.RepeatWrapping; // 允許貼圖在垂直方向重複。
  stripeTexture.anisotropy = renderer.capabilities.getMaxAnisotropy(); // 提升斜角觀看時的貼圖清晰度。
  stripeTexture.needsUpdate = true; // 通知 Three.js 更新動態繪製的貼圖。
  return stripeTexture; // 回傳黃黑斜條紋貼圖。
} // 結束斜條紋 Canvas 貼圖建立函式。

function addFloatingPlatforms() { // 建立六塊方形平台與環圈、樞紐黃色欄杆橋樑。
  var stripeTexture = createStripeTexture(); // 建立平台側面共用的黃黑斜條紋貼圖。
  var sideMaterial = new THREE.MeshStandardMaterial({ map: stripeTexture, roughness: 0.8 }); // 建立側面使用的斜條紋材質。
  var topMaterial = new THREE.MeshStandardMaterial({ color: 0x7e8d75, roughness: 0.95 }); // 建立平台頂部使用的石質材質。
  var platformGeometry = new THREE.BoxGeometry(7.5, 1.7, 7.5); // 建立六塊相同尺寸的方形平台幾何。
  var platformMaterials = [sideMaterial, sideMaterial, topMaterial, sideMaterial, sideMaterial, sideMaterial]; // 依 BoxGeometry 面順序將頂面指定為石質材質。

  for (var index = 0; index < islandPlatforms.length; index += 1) { // 逐一依五島環圈與中央樞紐配置建立六塊浮空平台。
    var platform = new THREE.Mesh(platformGeometry, platformMaterials); // 建立平台網格並套用頂部與條紋側面材質。
    platform.position.set(islandPlatforms[index].x, islandPlatforms[index].y, islandPlatforms[index].z); // 將平台放置於各自的水平、高度與深度座標。
    platform.castShadow = true; // 讓平台對水面與橋樑投射陰影。
    platform.receiveShadow = true; // 讓平台接收橋樑與欄杆的陰影。
    platform.userData.walkable = true; // 標記平台頂面為可供玩家點擊行走的區域。
    platform.userData.islandIndex = index; // 記錄平台索引以便封印榮耀島時辨識目標島面。
    walkableMeshes.push(platform); // 將平台加入滑鼠射線檢測清單。
    scene.add(platform); // 將平台加入場景。
  } // 結束六塊平台建立迴圈。
  for (var bridgeIndex = 0; bridgeIndex < islandLinks.length; bridgeIndex += 1) { // 依環圈與中央樞紐路網建立所有黃色欄杆橋樑。
    addBridge(bridgeIndex); // 依指定連接資料建立目前兩座島之間的橋。
  } // 結束八座外圈與中央樞紐橋樑建立迴圈。
} // 結束浮空平台與橋樑建立函式。

function addBridge(linkIndex) { // 建立指定兩座高低錯落平台間具有黃色欄杆的斜橋。
  var endpoints = getIslandBridgeEndpoints(linkIndex); // 計算橋面貼合方形平台邊緣的端點。
  var heightDifference = endpoints.end.y - endpoints.start.y; // 計算橋樑兩端平台頂面的高度差。
  var bridgeLength = endpoints.length; // 取得平台邊緣之間的實際橋面長度。
  var bridgeGroup = new THREE.Group(); // 建立可整體定位的橋樑群組。
  var deckMaterial = new THREE.MeshStandardMaterial({ color: 0x8c8067, roughness: 0.9 }); // 建立橋面使用的石木色材質。
  var railMaterial = new THREE.MeshStandardMaterial({ color: 0xffc928, roughness: 0.55, metalness: 0.1 }); // 建立醒目的黃色欄杆材質。
  var lanternIronMaterial = new THREE.MeshStandardMaterial({ color: 0x343b3c, roughness: 0.58, metalness: 0.62 }); // 建立燈籠底座與帽沿使用的深鐵色材質。
  var lanternBulbMaterial = new THREE.MeshStandardMaterial({ color: 0xffd76b, emissive: 0xffa52f, emissiveIntensity: 0.75, roughness: 0.32, metalness: 0.08 }); // 建立白天柔和微亮、黃昏可增亮的暖黃色燈泡材質。
  var lanternCapMaterial = new THREE.MeshStandardMaterial({ color: 0x4a5050, roughness: 0.62, metalness: 0.55 }); // 建立燈籠小錐帽使用的深鐵色材質。
  bridgeLanternBulbMaterials.push(lanternBulbMaterial); // 保存目前橋樑的共用燈泡材質供白天與黃昏切換。
  var deck = new THREE.Mesh(new THREE.BoxGeometry(bridgeLength, 0.3, 2.1), deckMaterial); // 建立橋樑的窄長橋面。
  deck.position.y = -0.15; // 將橋面頂面對齊兩端平台之間的斜坡中心高度。
  deck.castShadow = true; // 讓橋面投射陰影。
  deck.receiveShadow = true; // 讓橋面接收欄杆陰影。
  deck.userData.walkable = true; // 標記橋面為可供玩家點擊行走的區域。
  deck.userData.bridgeIndex = linkIndex; // 記錄橋樑索引以便辨識通往榮耀島的封印橋面。
  walkableMeshes.push(deck); // 將橋面加入滑鼠射線檢測清單。
  bridgeGroup.add(deck); // 將橋面加入橋樑群組。

  for (var side = -1; side <= 1; side += 2) { // 在橋面兩側分別建立欄杆。
    var railZ = side * 0.82; // 設定每側欄杆與橋面中央的距離。
    for (var postIndex = 0; postIndex < 4; postIndex += 1) { // 沿著橋面長度均勻排列欄杆柱。
      var post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.78, 0.18), railMaterial); // 建立方形黃色欄杆柱。
      post.position.set(-bridgeLength / 2 + postIndex * bridgeLength / 3, 0.39, railZ); // 將欄杆柱固定在橋面上方。
      post.castShadow = true; // 讓欄杆柱投射陰影。
      bridgeGroup.add(post); // 將欄杆柱加入橋樑群組。
      if (postIndex === 0 || postIndex === 3) { // 只在橋樑兩端的欄杆柱頂安裝小燈籠。
        addBridgeLantern(bridgeGroup, post.position.x, 0.81, railZ, lanternIronMaterial, lanternBulbMaterial, lanternCapMaterial); // 將燈籠底部放在欄杆柱與扶手頂端。
      } // 結束橋樑端點燈籠配置條件。
    } // 結束單側欄杆柱建立迴圈。
    var rail = new THREE.Mesh(new THREE.BoxGeometry(bridgeLength, 0.16, 0.18), railMaterial); // 建立沿橋樑延伸的水平扶手。
    rail.position.set(0, 0.73, railZ); // 將扶手放在欄杆柱頂端。
    rail.castShadow = true; // 讓水平扶手投射陰影。
    bridgeGroup.add(rail); // 將水平扶手加入橋樑群組。
  } // 結束橋樑兩側欄杆建立迴圈。

  bridgeGroup.position.set((endpoints.start.x + endpoints.end.x) / 2, (endpoints.start.y + endpoints.end.y) / 2, (endpoints.start.z + endpoints.end.z) / 2); // 將橋樑中心放在兩端平台高度與平面座標的中間。
  bridgeGroup.rotation.y = -Math.atan2(endpoints.end.z - endpoints.start.z, endpoints.end.x - endpoints.start.x); // 旋轉橋樑沿實際島嶼連接方向銜接兩端。
  bridgeGroup.rotation.z = Math.atan2(heightDifference, bridgeLength); // 依平台高度差讓整座橋形成平緩斜坡。
  bridgeGroup.traverse(function (object) { // 逐一檢查橋樑群組中的所有物件。
    if (object.isMesh) { // 確認目前物件為可渲染的網格。
      object.castShadow = true; // 確保橋樑網格能投射陰影。
    } // 結束網格物件檢查。
  }); // 結束橋樑陰影設定遍歷。
  if (islandLinks[linkIndex].from === 5 || islandLinks[linkIndex].to === 5) { // 確認目前橋樑是否直接連接通關榮耀島。
    addGloryGateBarrier(bridgeGroup, linkIndex, bridgeLength, endpoints); // 在每條通往榮耀島的橋口建立一道半透明魔法封印。
  } // 結束榮耀島橋口封印配置條件。
  scene.add(bridgeGroup); // 將完成的橋樑加入場景。
} // 結束橋樑建立函式。

function addBridgeLantern(parent, x, y, z, ironMaterial, bulbMaterial, capMaterial) { // 在指定橋頭柱頂組裝深鐵底座、發光球泡與小錐帽。
  var lantern = new THREE.Group(); // 建立可依橋樑斜度整體定位的燈籠群組。
  var base = createShadowMesh(lantern, new THREE.BoxGeometry(0.18, 0.12, 0.18), ironMaterial); // 建立燈籠下方的深鐵色小底座。
  base.position.y = 0.06; // 將底座底部對齊燈籠群組基準。
  var bulb = createShadowMesh(lantern, new THREE.SphereGeometry(0.12, 8, 6), bulbMaterial); // 建立自發暖黃色光芒的圓球燈泡。
  bulb.position.y = 0.23; // 將球體燈泡放在深鐵底座上方。
  var cap = createShadowMesh(lantern, new THREE.ConeGeometry(0.16, 0.16, 6), capMaterial); // 建立覆蓋燈泡頂端的小型深鐵圓錐帽。
  cap.position.y = 0.39; // 將錐形帽安置在球形燈泡上方。
  lantern.position.set(x, y, z); // 將燈籠放在目前橋頭欄杆柱頂。
  parent.add(lantern); // 將完整燈籠加入橋樑群組以隨橋面坡度同步定位。
} // 結束橋頭暖光燈籠建立函式。

function addGloryGateBarrier(bridgeGroup, bridgeIndex, bridgeLength, endpoints) { // 在榮耀島入口橋面建立會浮動閃爍並可動畫解封的光牆。
  var link = islandLinks[bridgeIndex]; // 取得目前封印橋樑連接的兩座島嶼。
  var sourceIsStart = link.from !== 5; // 判斷橋樑起點是否為榮耀島以決定封印前的安全側。
  var sourceIsland = sourceIsStart ? link.from : link.to; // 取得封印橋口外側的起點島嶼索引。
  var sourceEndpoint = sourceIsStart ? endpoints.start : endpoints.end; // 取得封印橋口外側的平台邊緣座標。
  var gloryEndpoint = sourceIsStart ? endpoints.end : endpoints.start; // 取得封印橋口內側的榮耀島平台邊緣座標。
  var towardGloryX = (gloryEndpoint.x - sourceEndpoint.x) / endpoints.length; // 計算由安全側通往榮耀島的水平方向分量。
  var towardGloryZ = (gloryEndpoint.z - sourceEndpoint.z) / endpoints.length; // 計算由安全側通往榮耀島的深度方向分量。
  var localSourceX = sourceIsStart ? -bridgeLength / 2 : bridgeLength / 2; // 計算橋樑群組內安全側入口的本地水平座標。
  var localGloryDirection = sourceIsStart ? 1 : -1; // 設定橋樑本地座標中朝向榮耀島的移動方向。
  var gate = new THREE.Group(); // 建立可整體縮小淡出並附帶浮動光點的封印群組。
  var wallMaterial = new THREE.MeshStandardMaterial({ color: 0xa5dfff, emissive: 0x568bff, emissiveIntensity: 0.9, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide, roughness: 0.3, metalness: 0.08 }); // 建立淡藍紫色半透明自發光光牆材質。
  var wallPanel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.82, 2.05), wallMaterial); // 建立橫跨橋面的薄型方塊魔法屏障。
  wallPanel.position.y = 0.91; // 將光牆底部對齊橋面頂部並讓牆體高於欄杆。
  wallPanel.castShadow = false; // 避免半透明光牆投射不自然的硬陰影。
  wallPanel.receiveShadow = false; // 避免陰影降低光牆的發光辨識度。
  gate.add(wallPanel); // 將半透明方塊光牆加入封印群組。
  var sparkMaterial = new THREE.MeshStandardMaterial({ color: 0xc3eaff, emissive: 0x72aaff, emissiveIntensity: 1.4, transparent: true, opacity: 0.92, roughness: 0.25, flatShading: true }); // 建立封印牆周圍浮動光點使用的藍白色發光材質。
  var sparks = []; // 建立保存目前封印牆四顆漂浮光點的清單。
  for (var sparkIndex = 0; sparkIndex < 4; sparkIndex += 1) { // 沿光牆兩側與高低位置配置四顆魔法光點。
    var spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), sparkMaterial); // 建立一顆低多邊形藍白色魔法光點。
    var side = sparkIndex % 2 === 0 ? -1 : 1; // 交錯安排光點在屏障兩側的位置。
    var height = sparkIndex < 2 ? 0.52 : 1.42; // 將前兩顆放低、後兩顆放高形成錯落光點。
    spark.position.set(side * 0.22, height, side * 0.72); // 將光點放在方塊屏障邊緣外側。
    spark.castShadow = false; // 避免細小發光粒子投射陰影。
    gate.add(spark); // 將目前浮動光點加入封印群組。
    sparks.push({ mesh: spark, baseX: spark.position.x, baseY: spark.position.y, baseZ: spark.position.z, phase: sparkIndex * 1.7 }); // 保存光點浮動動畫所需的位置與錯開相位。
  } // 結束四顆封印光點建立迴圈。
  gate.position.set(localSourceX + localGloryDirection * 0.42, 0, 0); // 將光牆放在安全側橋口內一小段位置以擋住入口。
  bridgeGroup.add(gate); // 將封印光牆加入橋樑群組以對齊橋面方向與坡度。
  var approachPoint = sourceEndpoint.clone().add(new THREE.Vector3(-towardGloryX * 0.34, 0, -towardGloryZ * 0.34)); // 設定玩家停在橋口前且仍位於安全平台內的目標點。
  gloryGateActors.push({ root: gate, panel: wallPanel, wallMaterial: wallMaterial, sparkMaterial: sparkMaterial, sparks: sparks, bridgeIndex: bridgeIndex, sourceIsland: sourceIsland, approachPoint: approachPoint, phase: bridgeIndex * 0.83 }); // 保存光牆、光點、封印橋索引與安全停靠位置。
} // 結束榮耀島橋口光牆建立函式。

function updateAndRenderThree() { // 更新角色與點擊光圈動畫並渲染 Three.js 場景。
  var deltaTime = actorClock.getDelta(); // 取得距離上一影格的時間差。
  updateCharacterAnimations(deltaTime); // 依實際影格時間更新角色移動與擺動動畫。
  updateFollowerPet(deltaTime); // 讓小動物在玩家身後平滑跟隨並隨步伐跳動。
  updateClickRing(deltaTime); // 更新金色光圈的擴散、透明度與結束狀態。
  updateIslandLandmarkAnimations(deltaTime); // 更新水車轉動、旗幟擺動與星辰晶體浮動。
  updateWishingFountain(deltaTime); // 更新中央休息站許願噴泉持續升起與落下的淺藍色水滴。
  updateMagicStarDust(deltaTime); // 更新尚未收集的星屑旋轉與上下漂浮動畫。
  updateCampfireSparks(deltaTime); // 更新中央休息站營火持續上升與淡出的橘黃色火星。
  updateGloryGateAnimation(deltaTime); // 更新封印光牆周圍漂浮光點或解鎖時的淡出縮小動畫。
  updateWaterAndCloudAnimations(deltaTime); // 更新水面木桶晃動漂移與高空白雲循環。
  updateSeagulls(deltaTime); // 更新海鷗沿群島外圍盤旋與上下拍動翅膀。
  updateSmallFish(deltaTime); // 更新島嶼附近小魚的繞島游動與尾鰭擺動。
  updateOceanWaves(deltaTime); // 以兩組不同方向與頻率的波浪更新海面頂點。
  updateSeaFoam(deltaTime); // 更新島嶼與橋樑入口周圍白色泡沫的起伏動畫。
  updateWeatherParticles(deltaTime); // 依目前天氣更新雨滴下落或雪花飄落動畫。
  updateCelebrationParticles(deltaTime); // 更新答對後彈跳、旋轉與淡出的彩色方塊粒子。
  updateAllClearReward(deltaTime); // 更新全通關寶箱升起、掀蓋與核心發光動畫。
  updateCameraTransition(deltaTime); // 平滑更新攝影機視角或滾輪縮放位置。
  renderer.render(scene, camera); // 使用固定攝影機繪製場景內容。
} // 結束 Three.js 場景更新與渲染函式。

function triggerAnswerCelebration(npcId) { // 在答對題目的提問者附近噴出彩色方塊粒子。
  if (!scene) { // 確認 Three.js 場景已經建立。
    return; // 場景尚未初始化時不建立慶祝粒子。
  } // 結束場景狀態檢查。
  var origin = playerActor ? playerActor.root.position : new THREE.Vector3(0, 0.85, 0); // 預設以玩家位置作為慶祝特效中心。
  for (var index = 0; index < questionerActors.length; index += 1) { // 逐一尋找本次答對題目的提問者。
    if (questionerActors[index].id === npcId) { // 確認目前提問者識別碼與答題者一致。
      origin = questionerActors[index].root.position; // 將粒子特效移至答對的提問者身邊。
      break; // 找到答題者後停止搜尋。
    } // 結束提問者識別碼比對。
  } // 結束答題者搜尋迴圈。
  if (!celebrationParticleGeometry) { // 確認共用粒子方塊幾何尚未建立。
    celebrationParticleGeometry = new THREE.BoxGeometry(0.16, 0.16, 0.16); // 建立所有彩色慶祝粒子共用的小方塊幾何。
  } // 結束共用粒子幾何建立條件。
  var particleColors = [0xffd34d, 0x62d9ff, 0xff6b83, 0x8be36b, 0xb18aff, 0xffa64d]; // 設定金黃、藍、粉紅、綠、紫與橘色粒子配色。
  for (var index = 0; index < 15; index += 1) { // 每次答對固定噴出十五顆彩色方塊粒子。
    var particleColor = particleColors[index % particleColors.length]; // 依序選取繽紛粒子的顏色。
    var particleMaterial = new THREE.MeshStandardMaterial({ color: particleColor, emissive: particleColor, emissiveIntensity: 0.3, transparent: true, opacity: 1, roughness: 0.55 }); // 建立目前彩色粒子的半透明自發光材質。
    var particleMesh = new THREE.Mesh(celebrationParticleGeometry, particleMaterial); // 建立目前慶祝用的彩色方塊粒子。
    particleMesh.position.set(origin.x + (Math.random() - 0.5) * 0.9, origin.y + 1.35 + Math.random() * 0.55, origin.z + (Math.random() - 0.5) * 0.9); // 將粒子隨機散布在提問者頭頂周圍。
    particleMesh.scale.setScalar(0.7 + Math.random() * 0.7); // 為粒子設定略有差異的初始大小。
    scene.add(particleMesh); // 將新粒子加入場景並開始播放慶祝效果。
    celebrationParticles.push({ mesh: particleMesh, velocity: new THREE.Vector3((Math.random() - 0.5) * 2.2, 2.2 + Math.random() * 1.8, (Math.random() - 0.5) * 2.2), spin: new THREE.Vector3((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9), elapsed: 0, duration: 1.35 }); // 保存粒子彈跳速度、旋轉速度與淡出壽命。
  } // 結束十五顆慶祝粒子建立迴圈。
} // 結束答對慶祝粒子觸發函式。

function updateCelebrationParticles(deltaTime) { // 更新慶祝粒子的拋物線彈跳、旋轉與淡出。
  for (var index = celebrationParticles.length - 1; index >= 0; index -= 1) { // 從陣列尾端逐一更新並安全移除過期粒子。
    var particle = celebrationParticles[index]; // 取得目前粒子的網格與動畫狀態。
    particle.elapsed += deltaTime; // 累加目前粒子的存活時間。
    particle.velocity.y -= 5.2 * deltaTime; // 以重力逐漸減少粒子的向上速度並帶動下落。
    particle.mesh.position.addScaledVector(particle.velocity, deltaTime); // 依當前速度更新粒子三維位置。
    particle.mesh.rotation.x += particle.spin.x * deltaTime; // 依隨機角速度旋轉粒子 X 軸。
    particle.mesh.rotation.y += particle.spin.y * deltaTime; // 依隨機角速度旋轉粒子 Y 軸。
    particle.mesh.rotation.z += particle.spin.z * deltaTime; // 依隨機角速度旋轉粒子 Z 軸。
    particle.mesh.material.opacity = Math.max(0, 1 - particle.elapsed / particle.duration); // 隨存活時間逐漸淡出粒子材質。
    if (particle.elapsed >= particle.duration) { // 粒子壽命結束時移除網格並釋放專屬材質。
      scene.remove(particle.mesh); // 將完全淡出的粒子從場景移除。
      particle.mesh.material.dispose(); // 釋放粒子專屬材質資源。
      celebrationParticles.splice(index, 1); // 從動畫清單移除已結束的粒子。
    } // 結束粒子壽命檢查。
  } // 結束慶祝粒子動畫更新迴圈。
} // 結束慶祝粒子更新函式。

function unlockGloryGate() { // 完成六道試煉時解開所有通往榮耀島的封印並觸發煙火。
  if (gloryGateUnlocked) { // 避免重複完成題目時再次播放解封動畫。
    return; // 封印已經解除時不重複觸發。
  } // 結束重複解封狀態檢查。
  gloryGateUnlocked = true; // 開放所有通往榮耀島的橋面路徑。
  gloryGateElapsed = 0; // 從零開始計算光牆縮小淡出的動畫時間。
  if (bicycleActor) { // 確認腳踏車已建立並需在道路解封後更新巡邏路線。
    bicycleActor.routePoints = getIslandRoutePoints([0, 1, 3, 4, 5]); // 讓騎士在光牆解封後也能沿外圈橋樑騎往榮耀島。
  } // 結束腳踏車解封路線更新。
  triggerGloryGateFireworks(); // 在榮耀島上空噴出一束彩色方塊煙火粒子。
} // 結束榮耀島封印解鎖函式。

function triggerGloryGateFireworks() { // 在榮耀島上空建立三束向外綻放的彩色方塊煙火。
  if (!scene) { // 確認 Three.js 場景已經建立。
    return; // 場景尚未初始化時略過煙火建立。
  } // 結束場景有效性檢查。
  if (!celebrationParticleGeometry) { // 確認答對慶祝粒子共用幾何尚未建立。
    celebrationParticleGeometry = new THREE.BoxGeometry(0.16, 0.16, 0.16); // 建立煙火粒子共用的小型方塊幾何。
  } // 結束煙火粒子幾何初始化。
  var particleColors = [0xffd34d, 0x62d9ff, 0xff6b83, 0x8be36b, 0xb18aff, 0xffa64d]; // 使用金黃、藍、粉紅、綠、紫與橘色煙火配色。
  var gloryIsland = islandPlatforms[5]; // 取得煙火綻放位置所在的通關榮耀島。
  for (var burstIndex = 0; burstIndex < 3; burstIndex += 1) { // 在榮耀島上方錯落建立三束煙火。
    var burstOrigin = new THREE.Vector3(gloryIsland.x + (burstIndex - 1) * 1.8, getIslandTopY(5) + 4.2 + (burstIndex % 2) * 0.8, gloryIsland.z); // 將三束煙火安排在榮耀島上空不同高度。
    for (var particleIndex = 0; particleIndex < 10; particleIndex += 1) { // 每束煙火以十顆彩色粒子向外綻放。
      var angle = particleIndex * Math.PI * 2 / 10 + burstIndex * 0.24; // 均勻計算目前粒子向外散射的水平角度。
      var speed = 1.5 + Math.random() * 1.5; // 為粒子設定一點五至三單位的放射速度。
      var color = particleColors[(particleIndex + burstIndex) % particleColors.length]; // 依束次與粒子序號交錯取用彩色煙火。
      var material = new THREE.MeshStandardMaterial({ color: color, emissive: color, emissiveIntensity: 0.75, transparent: true, opacity: 1, roughness: 0.45 }); // 建立明亮且會淡出的彩色煙火材質。
      var mesh = new THREE.Mesh(celebrationParticleGeometry, material); // 建立目前向外綻放的方塊煙火粒子。
      mesh.position.copy(burstOrigin); // 將煙火粒子放在目前煙火束的綻放中心。
      mesh.scale.setScalar(0.75 + Math.random() * 0.85); // 為方塊煙火設定略有不同的大小。
      mesh.castShadow = false; // 避免高空煙火粒子投射不必要的陰影。
      scene.add(mesh); // 將目前煙火粒子加入場景並開始播放。
      celebrationParticles.push({ mesh: mesh, velocity: new THREE.Vector3(Math.cos(angle) * speed, 1.2 + Math.random() * 2.2, Math.sin(angle) * speed), spin: new THREE.Vector3((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8), elapsed: 0, duration: 1.7 + Math.random() * 0.55 }); // 保存煙火粒子的放射速度、旋轉與淡出時間。
    } // 結束目前煙火束的十顆粒子建立迴圈。
  } // 結束三束煙火建立迴圈。
} // 結束榮耀島彩色煙火粒子函式。

function updateGloryGateAnimation(deltaTime) { // 更新封印光牆的漂浮光點與解鎖後的透明縮小動畫。
  if (!gloryGateActors.length || !actorClock) { // 確認榮耀島光牆與場景動畫時鐘都已建立。
    return; // 場景初始化完成前略過封印動畫。
  } // 結束光牆動畫狀態檢查。
  if (gloryGateUnlocked) { // 全部題目答對後持續計算光牆解封進度。
    gloryGateElapsed = Math.min(gloryGateElapsed + deltaTime, gloryGateTransitionDuration); // 將光牆解封時間限制在動畫總長度內。
  } // 結束光牆解封時間更新。
  var progress = gloryGateUnlocked ? gloryGateElapsed / gloryGateTransitionDuration : 0; // 取得光牆淡出縮小的正規化進度。
  var easedProgress = progress * progress * (3 - 2 * progress); // 使用平滑曲線避免光牆突然縮小或消失。
  for (var gateIndex = 0; gateIndex < gloryGateActors.length; gateIndex += 1) { // 逐一更新每個榮耀島入口的封印光牆。
    var gate = gloryGateActors[gateIndex]; // 取得目前光牆及其漂浮光點。
    if (progress >= 1) { // 解封動畫完成後完全隱藏目前光牆。
      gate.root.visible = false; // 移除目前橋口的光牆與浮動光點。
      continue; // 繼續處理其他榮耀島入口。
    } // 結束光牆動畫完成檢查。
    var pulse = 0.5 + Math.sin(actorClock.elapsedTime * 2.6 + gate.phase) * 0.5; // 計算封印光牆與光點的柔和明暗脈動。
    gate.wallMaterial.opacity = 0.62 * (1 - easedProgress) * (0.9 + pulse * 0.1); // 讓光牆隨解封動畫逐漸透明並在鎖定時微微呼吸。
    gate.sparkMaterial.opacity = 0.92 * (1 - easedProgress); // 讓牆邊魔法光點隨解封進度一同淡出。
    gate.root.scale.set(1 - easedProgress * 0.3, 1 - easedProgress * 0.82, 1 - easedProgress * 0.3); // 讓光牆在解封時逐漸縮小並向橋面收起。
    for (var sparkIndex = 0; sparkIndex < gate.sparks.length; sparkIndex += 1) { // 逐顆更新目前光牆周圍的浮動光點。
      var spark = gate.sparks[sparkIndex]; // 取得目前光點與初始位置資料。
      var sparkleTime = actorClock.elapsedTime * 1.2 + spark.phase; // 計算目前光點獨立的浮動相位。
      spark.mesh.position.x = spark.baseX + Math.cos(sparkleTime) * 0.07; // 讓魔法光點微微左右漂浮。
      spark.mesh.position.y = spark.baseY + Math.sin(sparkleTime) * 0.12; // 讓魔法光點沿光牆邊緣緩慢上下浮動。
      spark.mesh.position.z = spark.baseZ + Math.sin(sparkleTime * 0.8) * 0.06; // 讓光點在屏障前後輕微漂移。
      spark.mesh.rotation.y += deltaTime * 1.4; // 讓八面體光點緩慢旋轉閃爍。
    } // 結束目前光牆光點動畫更新迴圈。
  } // 結束所有榮耀島光牆動畫更新迴圈。
} // 結束封印光牆淡出與浮動光點動畫函式。

function triggerAllClearReward() { // 建立並啟動終點榮耀島的全通關寶箱獎勵。
  if (!scene) { // 確認 Three.js 場景已經建立。
    return; // 場景尚未初始化時不建立全通關寶箱。
  } // 結束場景初始化檢查。
  if (rewardChest) { // 再次通關時重用先前建立的寶箱而不重複新增模型。
    rewardChest.visible = true; // 重新顯示重置時隱藏的寶箱。
    rewardChest.position.set(islandPlatforms[5].x, getIslandTopY(5) - 2.5, islandPlatforms[5].z - 1.25); // 將寶箱放回榮耀島地面下方準備再次升起。
    rewardChestLid.rotation.x = 0; // 將箱蓋重設為關閉狀態。
    rewardChestCore.scale.setScalar(1); // 將發光核心恢復為初始尺寸。
    rewardChestCoreMaterial.emissiveIntensity = 1.2; // 將核心亮度恢復為升起動畫初始值。
    rewardChestLight.intensity = 0.5; // 將寶箱周圍的點光源恢復為初始亮度。
    rewardChestElapsed = 0; // 重設寶箱升起與開蓋動畫計時。
    rewardChestActive = true; // 重新啟動重用寶箱的升起與發光動畫。
    return; // 重用完成後不再建立第二個寶箱。
  } // 結束寶箱建立狀態檢查。
  rewardChest = new THREE.Group(); // 建立寶箱根群組以便整體升起與跳動。
  var chestWoodMaterial = new THREE.MeshStandardMaterial({ color: 0x704526, roughness: 0.8 }); // 建立寶箱身體使用的深色木材質。
  var chestGoldMaterial = new THREE.MeshStandardMaterial({ color: 0xe9b83e, emissive: 0x9b5b12, emissiveIntensity: 0.55, metalness: 0.48, roughness: 0.42 }); // 建立箱箍與裝飾使用的金色金屬材質。
  var chestBody = createShadowMesh(rewardChest, new THREE.BoxGeometry(1.4, 0.8, 1), chestWoodMaterial); // 建立中世紀寶箱的方塊木箱身。
  chestBody.position.y = 0.4; // 將箱身底部對齊寶箱根群組基準。
  var frontBand = createShadowMesh(rewardChest, new THREE.BoxGeometry(0.16, 0.82, 1.04), chestGoldMaterial); // 建立箱身正面的垂直金色裝飾箍。
  frontBand.position.set(0, 0.4, 0.02); // 將正面金箍固定在木箱中央。
  var sideBand = createShadowMesh(rewardChest, new THREE.BoxGeometry(1.44, 0.12, 0.12), chestGoldMaterial); // 建立箱身上緣的橫向金色裝飾箍。
  sideBand.position.set(0, 0.72, 0); // 將橫向金箍固定在箱身上緣。
  rewardChestLid = new THREE.Group(); // 建立可繞後側鉸鏈掀開的方塊箱蓋。
  rewardChestLid.position.set(0, 0.78, -0.46); // 將箱蓋旋轉支點放在寶箱後側上緣。
  rewardChest.add(rewardChestLid); // 將箱蓋支點加入寶箱群組。
  var lidBlock = createShadowMesh(rewardChestLid, new THREE.BoxGeometry(1.48, 0.26, 0.98), chestWoodMaterial); // 建立厚實的方塊木製掀蓋。
  lidBlock.position.set(0, 0, 0.48); // 將箱蓋置於鉸鏈前方並覆蓋箱身。
  var lidBand = createShadowMesh(rewardChestLid, new THREE.BoxGeometry(0.16, 0.29, 0.99), chestGoldMaterial); // 建立箱蓋中央的金色裝飾箍。
  lidBand.position.set(0, 0, 0.48); // 將箱蓋金箍固定於木蓋中央。
  rewardChestCoreMaterial = new THREE.MeshStandardMaterial({ color: 0xffd84d, emissive: 0xffb400, emissiveIntensity: 1.2, metalness: 0.15, roughness: 0.22 }); // 建立寶箱核心使用的金色自發光材質。
  rewardChestCore = createShadowMesh(rewardChest, new THREE.IcosahedronGeometry(0.28, 0), rewardChestCoreMaterial); // 建立寶箱中央閃耀的多面體金色核心。
  rewardChestCore.position.set(0, 0.94, 0); // 將金色核心放在箱身上方並確保掀蓋後清楚可見。
  rewardChestLight = new THREE.PointLight(0xffc13b, 0.5, 5); // 建立隨核心脈動的暖金色點光源。
  rewardChestLight.position.set(0, 1.05, 0); // 將寶箱點光源放在金色核心中央。
  rewardChest.add(rewardChestLight); // 將金色光源加入寶箱根群組。
  rewardChest.position.set(islandPlatforms[5].x, getIslandTopY(5) - 2.5, islandPlatforms[5].z - 1.25); // 將寶箱藏在終點島地面下方並留出通往拱門的路線。
  scene.add(rewardChest); // 將寶箱加入終點榮耀島場景。
  rewardChestElapsed = 0; // 從零開始計算寶箱升起與掀蓋動畫。
  rewardChestActive = true; // 啟動全通關寶箱動畫。
} // 結束全通關寶箱建立與觸發函式。

function updateAllClearReward(deltaTime) { // 更新寶箱升起、箱蓋開啟與核心發光跳動。
  if (!rewardChest || !rewardChestActive) { // 確認全通關寶箱已建立且動畫正在播放。
    return; // 尚未達成全通關時略過寶箱更新。
  } // 結束全通關寶箱動畫狀態檢查。
  rewardChestElapsed += deltaTime; // 累加寶箱升起動畫時間。
  var progress = Math.min(rewardChestElapsed / 2.2, 1); // 將升起動畫限制在二點二秒內完成。
  var easedProgress = 1 - Math.pow(1 - progress, 3); // 使用緩出曲線讓寶箱升起時逐漸減速。
  rewardChest.position.y = getIslandTopY(5) - 2.5 + easedProgress * 2.5; // 將寶箱由終點島下方平順升至島面高度。
  if (progress >= 1) { // 寶箱完全升起後持續加入微幅跳動。
    rewardChest.position.y = getIslandTopY(5) + Math.sin(rewardChestElapsed * 3.2) * 0.035; // 讓寶箱在終點島中央輕輕上下跳動。
  } // 結束寶箱升起完成檢查。
  var lidProgress = Math.max(0, Math.min((progress - 0.58) / 0.42, 1)); // 讓箱蓋在寶箱升起後段逐漸打開。
  rewardChestLid.rotation.x = -0.92 * lidProgress; // 繞後側鉸鏈掀開方塊箱蓋並露出核心。
  var pulse = 0.5 + Math.sin(rewardChestElapsed * 5.4) * 0.5; // 計算金色核心的明暗脈動相位。
  rewardChestCore.scale.setScalar(0.9 + pulse * 0.2); // 讓多面體金色核心隨光芒輕微縮放跳動。
  rewardChestCore.rotation.y += deltaTime * 1.1; // 讓核心持續緩慢自轉並反射金色光芒。
  rewardChestCoreMaterial.emissiveIntensity = 1.2 + pulse * 2.2; // 依脈動相位提高或降低核心自發光強度。
  rewardChestLight.intensity = 0.45 + pulse * 1.5; // 同步脈動寶箱周圍的金色點光亮度。
} // 結束全通關寶箱動畫更新函式。

function resetSceneState() { // 將玩家、題目標記、星屑、封印與通關寶箱還原至初始狀態。
  if (!scene || !playerActor) { // 確認場景與玩家角色都已建立。
    return; // 場景尚未初始化時不執行遊戲狀態重置。
  } // 結束場景有效性檢查。
  var startIsland = islandPlatforms[0]; // 取得冒險起點島的位置與高度資料。
  playerActor.waypoints = []; // 清除玩家尚未抵達的路徑目標。
  playerActor.waypointIndex = 0; // 將玩家行走路徑索引重設至起點。
  playerActor.walkCycle = 0; // 將玩家走路動畫相位重設為站立狀態。
  playerActor.root.position.set(startIsland.x, getIslandTopY(0), startIsland.z); // 將玩家送回初始島中央出生位置。
  playerActor.root.rotation.set(0, 0, 0); // 將玩家面向重設為初始方向。
  if (followerPetActor) { // 確認跟隨小動物已建立以便同步送回初始島。
    followerPetActor.root.position.set(startIsland.x, getIslandTopY(0), startIsland.z - 1.05); // 將小動物放回玩家出生點後方以避免重玩時遠距追趕。
    followerPetActor.root.rotation.set(0, 0, 0); // 將小動物面向重設為初始方向。
  } // 結束重玩時小動物位置與方向同步處理。
  animateCharacterLimbs(playerActor, playerActor.walkCycle, false); // 立即讓玩家手腳停止擺動並恢復站立姿勢。
  for (var npcIndex = 0; npcIndex < questionerActors.length; npcIndex += 1) { // 逐一重設三位提問者的完成標記。
    updateQuestionerMarkerCompletion(questionerActors[npcIndex].id, false); // 將提問者頭頂標記與狀態恢復為金色未完成。
  } // 結束提問者標記重設迴圈。
  for (var starIndex = 0; starIndex < starDustActors.length; starIndex += 1) { // 逐一重新顯示六座島嶼上的魔法星屑。
    starDustActors[starIndex].collected = false; // 清除目前星屑的收集狀態。
    starDustActors[starIndex].mesh.visible = true; // 重新顯示已收集後隱藏的星屑。
    starDustActors[starIndex].mesh.position.y = starDustActors[starIndex].baseY; // 將星屑放回各自的浮動基準高度。
  } // 結束魔法星屑狀態重設迴圈。
  gloryGateUnlocked = false; // 重新關閉通往榮耀島的所有封印橋口。
  gloryGateElapsed = 0; // 重設光牆解封動畫計時。
  for (var gateIndex = 0; gateIndex < gloryGateActors.length; gateIndex += 1) { // 逐一恢復所有橋口的魔法光牆。
    var gate = gloryGateActors[gateIndex]; // 取得目前榮耀島橋口封印資料。
    gate.root.visible = true; // 重新顯示已解封後隱藏的光牆。
    gate.root.scale.set(1, 1, 1); // 將光牆與光點群組恢復為完整尺寸。
    gate.wallMaterial.opacity = 0.62; // 將半透明光牆恢復為封印時的初始透明度。
    gate.sparkMaterial.opacity = 0.92; // 將牆邊魔法光點恢復為初始亮度。
    for (var sparkIndex = 0; sparkIndex < gate.sparks.length; sparkIndex += 1) { // 逐顆將魔法光點放回封印初始位置。
      var spark = gate.sparks[sparkIndex]; // 取得目前光點與其保存的基準位置。
      spark.mesh.position.set(spark.baseX, spark.baseY, spark.baseZ); // 將光點放回牆邊並重設浮動起點。
      spark.mesh.rotation.set(0, 0, 0); // 將八面體光點的旋轉姿態恢復至初始狀態。
    } // 結束單座光牆的光點位置重設迴圈。
  } // 結束所有榮耀島光牆重設迴圈。
  if (rewardChest) { // 確認全通關寶箱曾經建立並需要隱藏。
    rewardChest.visible = false; // 隱藏已升起的榮耀島寶箱。
    rewardChest.position.set(islandPlatforms[5].x, getIslandTopY(5) - 2.5, islandPlatforms[5].z - 1.25); // 將寶箱放回榮耀島地面下方。
    rewardChestLid.rotation.x = 0; // 將寶箱蓋回到關閉狀態。
    rewardChestCore.scale.setScalar(1); // 將核心尺寸恢復為初始大小。
    rewardChestCoreMaterial.emissiveIntensity = 1.2; // 將核心自發光恢復為初始亮度。
    rewardChestLight.intensity = 0.5; // 將寶箱點光源恢復為初始亮度。
  } // 結束通關寶箱隱藏與狀態重設。
  rewardChestElapsed = 0; // 重設寶箱動畫時間。
  rewardChestActive = false; // 停止隱藏寶箱的動畫更新。
  for (var particleIndex = celebrationParticles.length - 1; particleIndex >= 0; particleIndex -= 1) { // 逐一清除答題或通關後尚未消失的慶祝煙火粒子。
    var particle = celebrationParticles[particleIndex]; // 取得目前場景中的慶祝粒子。
    scene.remove(particle.mesh); // 將粒子網格從 Three.js 場景移除。
    particle.mesh.material.dispose(); // 釋放粒子專用材質資源。
    celebrationParticles.splice(particleIndex, 1); // 從粒子動畫清單移除目前粒子。
  } // 結束慶祝與煙火粒子清理迴圈。
  clickRingActive = false; // 停止目前正在播放的點擊地面光圈。
  clickRingElapsed = 0; // 重設金色光圈動畫計時。
  if (clickRing) { // 確認玩家點擊光圈已經建立。
    clickRing.visible = false; // 隱藏重置前可能仍顯示的點擊光圈。
  } // 結束點擊光圈狀態重設。
  if (bicycleActor) { // 確認腳踏車騎士已建立並需回到封印狀態的安全路線。
    bicycleActor.routePoints = getIslandRoutePoints([0, 1, 3, 4]); // 移除通往榮耀島的腳踏車路線。
    bicycleActor.routeIndex = 0; // 將騎士路線索引重設至起點島。
    bicycleActor.direction = 1; // 讓騎士重新沿安全外圈方向出發。
    bicycleActor.root.position.copy(bicycleActor.routePoints[0]); // 將腳踏車與騎士放回起點島。
  } // 結束腳踏車路徑重設。
} // 結束 Three.js 場景狀態重設函式。

function addIslandDecorations() { // 在四座試煉與起點島配置樹木、長椅、路燈與石柱地標。
  var treePalettes = [[0x43894f, 0x6846a6, 0x5ca85b], [0x7046a8, 0x46935a, 0x805cc2], [0x4b9854, 0x7650a8, 0x68ad60], [0x4a8e50, 0x7046a8, 0x62a85b], [0x7149a7, 0x4b9456, 0x8a60bf], [0x67429a, 0x8052b4, 0x56358a]]; // 為六座島的樹冠安排交錯的綠色與紫色配色。
  for (var index = 0; index < islandPlatforms.length; index += 1) { // 逐座島嶼放置符合用途的裝飾。
    var island = islandPlatforms[index]; // 取得目前島嶼的水平、高度與深度資料。
    var groundY = getIslandTopY(index); // 取得目前島嶼的實際地面高度。
    if (index === 0) { // 起點島保留補給與橋路通行空間，僅將長椅放在不穿越橋口的角落。
      addWoodenBench(island.x - 2.1, island.z + 1.9, groundY); // 將起點島長椅放在西北角並避開三條出島路線。
      addStoneLandmarks(island.x, island.z, groundY); // 在起點島四角保留中世紀石柱地標。
    } else if (index !== 2 && index !== 5) { // 休息站與榮耀島使用專屬配置，避免重複堆疊裝飾。
      addMagicTree(island.x - 1.45, island.z + 1.9, treePalettes[index], groundY); // 將魔法樹放在島嶼左後側以避開橋口。
      addWoodenBench(island.x + 1.35, island.z - 2.05, groundY); // 將長椅放在島嶼右前側並避開中央通道。
      addVintageLamp(island.x + 1.7, island.z + 1.95, groundY); // 將復古路燈放在島嶼右後側。
      addStoneLandmarks(island.x, island.z, groundY); // 在島嶼四個角落建立石柱地標。
    } // 結束一般島嶼裝飾條件。
  } // 結束六座島嶼裝飾配置迴圈。
} // 結束島嶼裝飾配置函式。

function addNarrativeIslandDetails() { // 為六座島嶼補上起點、試煉、休息與榮耀主題裝飾。
  var departureIsland = islandPlatforms[0]; // 取得冒險起點島的位置資料。
  var restIsland = islandPlatforms[2]; // 取得位於兩座試煉島之間的休息站資料。
  var plazaIsland = islandPlatforms[3]; // 取得橋樑守衛交會廣場的位置資料。
  var sanctuaryIsland = islandPlatforms[4]; // 取得星辰賢者聖域的位置資料。
  var gloryIsland = islandPlatforms[5]; // 取得群島最末端的通關榮耀島資料。
  addSupplyDepot(departureIsland.x + 1.85, departureIsland.z + 1.8, getIslandTopY(0)); // 在起點島東北角建立補給堆並避開環圈與樞紐橋路。
  addCampSignpost(departureIsland.x - 3.05, departureIsland.z - 1.25, getIslandTopY(0)); // 在起點島西南側建立引導旅人的營地路標。
  addRestStopDetails(restIsland, getIslandTopY(2)); // 在休息島配置兩張長椅、兩盞路燈、樹木、桌子與營火。
  addWishingFountain(restIsland, getIslandTopY(2)); // 在中央休息站後側空地建立會持續噴水的中世紀許願噴泉。
  addStoneWaymarker(plazaIsland.x + 0.6, plazaIsland.z - 3.25, getIslandTopY(3)); // 在守衛廣場主要行走路線外側豎立石造方向路標。
  addSageGroveTree(sanctuaryIsland.x - 1.3, sanctuaryIsland.z + 3.05, getIslandTopY(4), 0.62); // 在賢者聖域後緣增加第一棵紫色魔法樹。
  addSageGroveTree(sanctuaryIsland.x + 2.3, sanctuaryIsland.z + 3.05, getIslandTopY(4), 0.58); // 在賢者聖域後緣增加第二棵紫色魔法樹。
  addVictoryIslandDetails(gloryIsland, getIslandTopY(5)); // 在終點榮耀島建立紫色魔法樹群與發光拱門。
} // 結束六島環境敘事裝飾配置函式。

function addMagicStarDust() { // 在六座浮空島各放置一顆可收集的發光金色八面體星屑。
  var starSettings = [{ islandIndex: 0, offsetX: -0.4, offsetZ: 2.7 }, { islandIndex: 1, offsetX: 2.45, offsetZ: 1.35 }, { islandIndex: 2, offsetX: 0, offsetZ: 0.55 }, { islandIndex: 3, offsetX: 2.65, offsetZ: -0.55 }, { islandIndex: 4, offsetX: -2.65, offsetZ: 0.45 }, { islandIndex: 5, offsetX: 0, offsetZ: -2.85 }]; // 將星屑錯落放在六座島上的空地並避開主要橋口。
  var starMaterial = new THREE.MeshStandardMaterial({ color: 0xffd84a, emissive: 0xffb900, emissiveIntensity: 1.8, metalness: 0.12, roughness: 0.28, flatShading: true }); // 建立具有柔和金色自發光的低多邊體材質。
  for (var index = 0; index < starSettings.length; index += 1) { // 依序在六座平台上建立各自的魔法星屑。
    var settings = starSettings[index]; // 取得目前星屑的島嶼索引與平台內偏移。
    var island = islandPlatforms[settings.islandIndex]; // 取得目前星屑所屬島嶼的中心位置。
    var starGroup = new THREE.Group(); // 建立星屑群組以統一控制旋轉與浮動。
    var crystal = createShadowMesh(starGroup, new THREE.OctahedronGeometry(0.34, 0), starMaterial); // 建立醒目的金黃色八面體魔法晶屑。
    crystal.rotation.set(0.22, 0.15, 0.12); // 將晶屑微微傾斜以呈現多面折光。
    var starLight = new THREE.PointLight(0xffc928, 0.62, 2.8); // 建立照亮星屑周圍的柔和金色點光。
    starGroup.add(starLight); // 將金色點光源加入星屑群組。
    var baseY = getIslandTopY(settings.islandIndex) + 1.25; // 將星屑懸浮在所屬平台地面上方。
    starGroup.position.set(island.x + settings.offsetX, baseY, island.z + settings.offsetZ); // 將星屑放在指定島面的安全空地。
    starGroup.userData.starDustIndex = index; // 記錄星屑索引供冒險日誌與收集邏輯使用。
    starGroup.castShadow = false; // 避免小型發光星屑投射不必要的陰影。
    starGroup.traverse(function (object) { // 逐一設定星屑群組中的網格陰影。
      if (object.isMesh) { // 確認目前星屑子物件為可渲染網格。
        object.castShadow = false; // 保持星屑光效明亮並避免細小陰影。
      } // 結束星屑網格陰影設定。
    }); // 結束星屑群組陰影遍歷。
    scene.add(starGroup); // 將目前發光星屑加入 Three.js 場景。
    starDustActors.push({ mesh: starGroup, islandIndex: settings.islandIndex, baseY: baseY, phase: index * 1.13, collected: false }); // 保存星屑所屬島、浮動相位與尚未收集狀態。
  } // 結束六顆魔法星屑建立迴圈。
} // 結束六島魔法星屑建立函式。

function updateMagicStarDust(deltaTime) { // 讓尚未收集的魔法星屑持續旋轉與上下浮動。
  if (!starDustActors.length || !actorClock) { // 確認星屑清單與場景動畫時鐘都已建立。
    return; // 場景初始化完成前略過星屑動畫。
  } // 結束星屑動畫狀態檢查。
  for (var index = 0; index < starDustActors.length; index += 1) { // 逐一更新六顆尚未收集的魔法星屑。
    var star = starDustActors[index]; // 取得目前星屑與其動畫資料。
    if (star.collected) { // 已收集的星屑不再更新動畫。
      continue; // 繼續檢查其他尚未收集的星屑。
    } // 結束已收集星屑檢查。
    star.mesh.rotation.y += deltaTime * 1.25; // 讓金色八面體持續緩慢自轉。
    star.mesh.rotation.x = Math.sin(actorClock.elapsedTime * 1.2 + star.phase) * 0.12; // 讓晶屑以細微角度來回傾斜閃耀。
    star.mesh.position.y = star.baseY + Math.sin(actorClock.elapsedTime * 2.1 + star.phase) * 0.2; // 讓星屑平順地上下浮動。
  } // 結束六顆魔法星屑動畫更新迴圈。
} // 結束魔法星屑旋轉與浮動函式。

function addRestStopDetails(island, groundY) { // 建立溫馨休息站的座椅、路燈、小樹、木桌與營火。
  addWoodenBench(island.x - 2.05, island.z - 0.15, groundY); // 在休息廣場左側放置第一張厚木板長椅。
  addWoodenBench(island.x + 2.05, island.z - 0.15, groundY); // 在休息廣場右側放置第二張厚木板長椅。
  addVintageLamp(island.x - 2.9, island.z + 0.65, groundY); // 在休息廣場左後側放置暖光復古路燈。
  addVintageLamp(island.x + 2.9, island.z + 0.65, groundY); // 在休息廣場右後側放置暖光復古路燈。
  addRestStopTree(island.x - 2.35, island.z + 2.35, groundY); // 在休息廣場左後角種植一棵低矮綠色多面體樹。
  addRestStopTree(island.x + 2.35, island.z + 2.35, groundY); // 在休息廣場右後角種植一棵低矮綠色多面體樹。
  addRestStopTable(island.x + 1.05, island.z - 2.15, groundY); // 在營火旁放置小型木桌供旅人停留。
  addRestStopCampfire(island.x - 1.05, island.z - 2.15, groundY); // 在休息站前側空地建立可微微閃爍的營火。
} // 結束休息站場景裝飾建立函式。

function addWishingFountain(island, groundY) { // 在中央休息站後側空地以石材圓柱與方塊組成許願噴泉。
  var fountainRoot = new THREE.Group(); // 建立噴泉根群組以便整體放在休息島指定位置。
  var stoneMaterial = new THREE.MeshStandardMaterial({ color: 0x87928f, roughness: 0.92, flatShading: true }); // 建立噴泉主體使用的低多邊淺灰石材質。
  var trimMaterial = new THREE.MeshStandardMaterial({ color: 0x596a69, roughness: 0.76, metalness: 0.12 }); // 建立噴泉外緣與出水口使用的深色石材質。
  var waterMaterial = new THREE.MeshStandardMaterial({ color: 0x73cde8, emissive: 0x258bb1, emissiveIntensity: 0.38, roughness: 0.3, metalness: 0.08 }); // 建立噴泉盆內清澈淺藍色水面的材質。
  var basin = createShadowMesh(fountainRoot, new THREE.CylinderGeometry(0.78, 0.88, 0.3, 12), stoneMaterial); // 建立寬闊而低矮的圓柱形石製水盆。
  basin.position.y = 0.16; // 將水盆底部貼齊休息站地面。
  var basinRim = createShadowMesh(fountainRoot, new THREE.TorusGeometry(0.77, 0.085, 6, 16), trimMaterial); // 建立環繞水盆上緣的厚實石造圓環。
  basinRim.rotation.x = Math.PI / 2; // 將水盆圓環轉為水平並沿盆口排列。
  basinRim.position.y = 0.31; // 將石造圓環放在水盆頂端。
  var waterSurface = createShadowMesh(fountainRoot, new THREE.CylinderGeometry(0.69, 0.69, 0.035, 12), waterMaterial); // 建立嵌在水盆內的淺藍圓形水面。
  waterSurface.position.y = 0.31; // 將水面置於盆口內側並避免遮住石造圓環。
  var centralColumn = createShadowMesh(fountainRoot, new THREE.CylinderGeometry(0.14, 0.2, 0.88, 8), stoneMaterial); // 建立從盆中央升起的圓柱石造噴泉柱。
  centralColumn.position.y = 0.76; // 將噴泉柱底部接在圓盆水面中央。
  var squareCapital = createShadowMesh(fountainRoot, new THREE.BoxGeometry(0.48, 0.16, 0.48), trimMaterial); // 建立噴泉柱頂端的方形石座裝飾。
  squareCapital.position.y = 1.22; // 將方形石座固定在中央圓柱上端。
  var outlet = createShadowMesh(fountainRoot, new THREE.BoxGeometry(0.2, 0.28, 0.2), stoneMaterial); // 建立中央方形出水口並作為水滴噴出的起點。
  outlet.position.y = 1.42; // 將出水口放在噴泉石座上方。
  fountainRoot.position.set(island.x, groundY, island.z + 2.55); // 將噴泉安置於休息島後側空地並避開營火、橋口與主要通道。
  scene.add(fountainRoot); // 將石盆、中央石柱與方形出水口加入 Three.js 場景。
  wishingFountainParticles = []; // 清空噴泉水滴清單以便初始化時建立固定數量的循環粒子。
  for (var index = 0; index < 12; index += 1) { // 預先建立十二顆錯開時序的淺藍方塊水滴。
    var dropMaterial = new THREE.MeshStandardMaterial({ color: 0x9beaff, emissive: 0x55c9ed, emissiveIntensity: 0.72, transparent: true, opacity: 0.9, roughness: 0.26, flatShading: true }); // 建立每顆水滴專用的淺藍色微光材質以便獨立淡出。
    var drop = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.17, 0.12), dropMaterial); // 建立低多邊形方塊水滴。
    drop.castShadow = false; // 避免細小水滴投射不必要的陰影。
    drop.receiveShadow = false; // 保持水滴明亮並避免接收多餘陰影。
    fountainRoot.add(drop); // 將水滴加入噴泉群組以同步其位置。
    wishingFountainParticles.push({ mesh: drop, phase: index / 12, angle: index * Math.PI * 2 / 12, duration: 1.55 + (index % 3) * 0.12 }); // 保存每顆水滴的錯開相位、飛散方向與循環時間。
  } // 結束十二顆噴泉水滴建立迴圈。
} // 結束中央休息站許願噴泉建立函式。

function updateWishingFountain(deltaTime) { // 讓許願噴泉的淺藍方塊水滴持續上升、散開、落回水盆。
  if (!wishingFountainParticles.length) { // 確認噴泉水滴粒子池已經建立。
    return; // 場景初始化完成前略過噴泉粒子更新。
  } // 結束噴泉水滴狀態檢查。
  wishingFountainElapsed += deltaTime; // 累加動畫時間以推進所有水滴的錯開循環。
  for (var index = 0; index < wishingFountainParticles.length; index += 1) { // 逐一更新十二顆噴泉水滴的上升與落下位置。
    var particle = wishingFountainParticles[index]; // 取得目前水滴網格與其飛行設定。
    var progress = (wishingFountainElapsed / particle.duration + particle.phase) % 1; // 計算水滴本次噴起循環的零至一進度。
    var riseProgress = Math.min(progress / 0.44, 1); // 計算水滴在循環前段上升至最高點的進度。
    var fallProgress = Math.max(0, (progress - 0.44) / 0.56); // 計算水滴越過最高點後落回水盆的進度。
    var height = progress < 0.44 ? 1.46 + riseProgress * 1.02 : 2.48 - fallProgress * 2.05; // 先將水滴由出水口拋高，再沿弧線落回盆內水面。
    var radius = 0.08 + Math.min(progress / 0.72, 1) * 0.54; // 讓水滴上升與落下時逐漸向水盆周圍散開。
    particle.mesh.position.set(Math.cos(particle.angle) * radius, height, Math.sin(particle.angle) * radius); // 沿各自方向更新水滴在噴泉周圍的三維位置。
    particle.mesh.rotation.x += deltaTime * 2.1; // 讓方塊水滴在空中輕微翻轉。
    particle.mesh.rotation.y += deltaTime * 1.5; // 讓方塊水滴持續旋轉並呈現低多邊折光。
    particle.mesh.material.opacity = 0.9 * (0.55 + Math.sin(progress * Math.PI) * 0.45); // 讓水滴升起與落下時以柔和亮度變化保持清楚可見。
  } // 結束十二顆噴泉水滴動畫更新迴圈。
} // 結束許願噴泉方塊水滴動畫更新函式。

function addRestStopTree(x, z, groundY) { // 用短圓柱樹幹與綠色多面體樹冠建立小型休息站樹。
  var trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x68452e, roughness: 0.98 }); // 建立小樹幹使用的深棕色木質材質。
  var foliageMaterial = new THREE.MeshStandardMaterial({ color: 0x5b9c58, roughness: 0.9, flatShading: true }); // 建立低多邊綠色樹冠材質。
  var trunk = createShadowMesh(scene, new THREE.CylinderGeometry(0.1, 0.14, 0.88, 7), trunkMaterial); // 建立矮小的圓柱樹幹。
  trunk.position.set(x, groundY + 0.44, z); // 將樹幹底部放在休息島地面。
  var lowerCrown = createShadowMesh(scene, new THREE.IcosahedronGeometry(0.42, 0), foliageMaterial); // 建立小樹下層的低多邊體樹冠。
  lowerCrown.position.set(x, groundY + 1.03, z); // 將下層樹冠放在樹幹上方。
  var upperCrown = createShadowMesh(scene, new THREE.IcosahedronGeometry(0.31, 0), foliageMaterial); // 建立小樹上層的低多邊體樹冠。
  upperCrown.position.set(x + 0.08, groundY + 1.47, z - 0.04); // 將上層樹冠稍微錯開疊在下層樹冠上。
} // 結束休息站小樹建立函式。

function addRestStopTable(x, z, groundY) { // 用木方塊桌板與深色金屬桌腳建立休息站小木桌。
  var woodMaterial = new THREE.MeshStandardMaterial({ color: 0x70472c, roughness: 0.92 }); // 建立木桌使用的深棕木材質。
  var metalMaterial = new THREE.MeshStandardMaterial({ color: 0x45494b, roughness: 0.65, metalness: 0.32 }); // 建立桌腳使用的深色金屬材質。
  var top = createShadowMesh(scene, new THREE.BoxGeometry(1.05, 0.16, 0.72), woodMaterial); // 建立厚實的長方形木桌面。
  top.position.set(x, groundY + 0.82, z); // 將桌面放在桌腳上方並維持適合高度。
  for (var legX = -1; legX <= 1; legX += 2) { // 在桌面左右兩側各安裝一組金屬桌腳。
    var leg = createShadowMesh(scene, new THREE.BoxGeometry(0.12, 0.72, 0.12), metalMaterial); // 建立支撐桌面的方形金屬桌腳。
    leg.position.set(x + legX * 0.38, groundY + 0.36, z); // 將桌腳底部放在休息島地面。
  } // 結束小木桌桌腳配置迴圈。
} // 結束休息站小木桌建立函式。

function addRestStopCampfire(x, z, groundY) { // 用石塊、木柴與發光圓錐火焰建立休息站營火。
  var fireRoot = new THREE.Group(); // 建立營火群組以便統一定位火焰與木柴。
  var stoneMaterial = new THREE.MeshStandardMaterial({ color: 0x777e7a, roughness: 0.98, flatShading: true }); // 建立營火周圍使用的低多邊灰石材質。
  var woodMaterial = new THREE.MeshStandardMaterial({ color: 0x68452e, roughness: 0.96 }); // 建立營火木柴使用的深褐木材質。
  var flameMaterial = new THREE.MeshStandardMaterial({ color: 0xff8a35, emissive: 0xff4a12, emissiveIntensity: 1.8, roughness: 0.42 }); // 建立橘色自發光營火材質。
  var flameCoreMaterial = new THREE.MeshStandardMaterial({ color: 0xffdf6b, emissive: 0xffa51e, emissiveIntensity: 2.1, roughness: 0.35 }); // 建立火焰中心的暖黃色自發光材質。
  for (var stoneIndex = 0; stoneIndex < 7; stoneIndex += 1) { // 在營火周圍均勻排列七塊低矮石頭。
    var stoneAngle = stoneIndex * Math.PI * 2 / 7; // 計算目前圍石沿圓周排列的角度。
    var stone = createShadowMesh(fireRoot, new THREE.DodecahedronGeometry(0.16, 0), stoneMaterial); // 建立一塊低多邊營火圍石。
    stone.position.set(Math.cos(stoneAngle) * 0.48, 0.11, Math.sin(stoneAngle) * 0.48); // 將圍石放在火焰外圍的地面上。
  } // 結束營火圍石排列迴圈。
  for (var logIndex = 0; logIndex < 2; logIndex += 1) { // 交錯放置兩根短木柴支撐火焰。
    var log = createShadowMesh(fireRoot, new THREE.BoxGeometry(0.78, 0.14, 0.16), woodMaterial); // 建立可交錯堆疊的方塊木柴。
    log.position.set(0, 0.16, 0); // 將木柴放在石圈中央貼近地面。
    log.rotation.y = logIndex * Math.PI / 2; // 讓第二根木柴與第一根交叉堆疊。
  } // 結束交錯木柴配置迴圈。
  restCampfireFlame = new THREE.Group(); // 建立獨立火焰群組供動畫微幅跳動。
  var outerFlame = createShadowMesh(restCampfireFlame, new THREE.ConeGeometry(0.25, 0.82, 6), flameMaterial); // 建立外層橘色低多邊火焰。
  outerFlame.position.y = 0.54; // 將橘色火焰放在木柴上方。
  var innerFlame = createShadowMesh(restCampfireFlame, new THREE.ConeGeometry(0.15, 0.55, 5), flameCoreMaterial); // 建立火焰中央較小的金黃色火苗。
  innerFlame.position.set(0.02, 0.42, 0.015); // 將金黃色火苗置於橘色火焰中心。
  fireRoot.add(restCampfireFlame); // 將可動畫火焰加入營火群組。
  restCampfireLight = new THREE.PointLight(0xff9a45, 1.05, 5); // 建立照亮附近長椅的暖橘色營火點光。
  restCampfireLight.position.set(0, 0.62, 0); // 將營火光源放在火焰中心。
  fireRoot.add(restCampfireLight); // 將暖光加入營火群組。
  fireRoot.position.set(x, groundY, z); // 將營火整體放在休息島地面。
  restCampfireRoot = fireRoot; // 保存營火群組供玩家點擊互動與射線偵測。
  scene.add(fireRoot); // 將營火、木柴與石圈加入場景。
  addCampfireSparks(fireRoot); // 在火焰上方建立持續飄散的橘黃色方塊火星。
} // 結束休息站營火建立函式。

function addCampfireSparks(parent) { // 建立中央營火使用的循環方塊火星粒子池。
  campfireSparkRoot = new THREE.Group(); // 建立火星群組以便粒子隨營火一同定位。
  parent.add(campfireSparkRoot); // 將火星群組附加至中央營火根物件。
  campfireSparkGeometry = new THREE.BoxGeometry(0.075, 0.075, 0.075); // 建立低多邊形橘黃色方塊火星共用幾何。
  for (var index = 0; index < 18; index += 1) { // 預先建立十八顆可循環重用的火星粒子。
    var color = index % 2 === 0 ? 0xff9b32 : 0xffd05a; // 交錯選用暖橘與金黃色火星。
    var material = new THREE.MeshStandardMaterial({ color: color, emissive: color, emissiveIntensity: 0.75, transparent: true, opacity: 0, roughness: 0.48 }); // 建立獨立淡出且自發光的火星材質。
    var spark = new THREE.Mesh(campfireSparkGeometry, material); // 建立目前可重複使用的方塊火星網格。
    spark.visible = false; // 尚未生成的火星先保持隱藏。
    spark.castShadow = false; // 避免細小火星投射多餘陰影。
    campfireSparkRoot.add(spark); // 將火星網格加入隨營火移動的粒子群組。
    campfireSparkParticles.push({ mesh: spark, velocity: new THREE.Vector3(), elapsed: 0, duration: 1.35, active: false }); // 保存火星的速度、生命週期與顯示狀態。
  } // 結束十八顆營火火星粒子建立迴圈。
} // 結束營火火星粒子池建立函式。

function spawnCampfireSpark(particle) { // 在營火上方重新發射一顆橘黃色方塊火星。
  particle.elapsed = 0; // 將新火星的存活時間歸零。
  particle.duration = 1.1 + Math.random() * 0.8; // 為火星設定一點一至一點九秒的淡出時間。
  particle.velocity.set((Math.random() - 0.5) * 0.42, 0.8 + Math.random() * 0.75, (Math.random() - 0.5) * 0.42); // 設定火星微幅飄移並持續向上升起的速度。
  particle.mesh.position.set((Math.random() - 0.5) * 0.5, 0.7 + Math.random() * 0.38, (Math.random() - 0.5) * 0.5); // 將火星從火焰上方隨機位置發射。
  particle.mesh.scale.setScalar(0.65 + Math.random() * 0.75); // 讓火星方塊呈現些微不同的大小。
  particle.mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI); // 為火星加入隨機初始旋轉角度。
  particle.mesh.material.opacity = 0.92; // 讓新生成火星以明亮但柔和的透明度出現。
  particle.mesh.visible = true; // 顯示剛生成的火星網格。
  particle.active = true; // 標記火星已進入上升與淡出動畫。
} // 結束單顆營火火星發射函式。

function updateCampfireSparks(deltaTime) { // 讓中央營火火星持續上升、微幅漂移並逐漸消失。
  if (!campfireSparkRoot || !campfireSparkParticles.length) { // 確認火星群組與粒子池都已建立。
    return; // 場景尚未建立營火時略過火星動畫。
  } // 結束火星系統狀態檢查。
  campfireSparkSpawnTimer += Math.min(deltaTime, 0.255); // 累加火星生成時間並限制分頁恢復時的單次補發量。
  while (campfireSparkSpawnTimer >= 0.085) { // 以短間隔持續從火焰中發射新的火星。
    campfireSparkSpawnTimer -= 0.085; // 扣除目前已經過的粒子生成間隔。
    var particle = campfireSparkParticles[campfireSparkNextIndex]; // 取得循環粒子池中下一顆可重用火星。
    campfireSparkNextIndex = (campfireSparkNextIndex + 1) % campfireSparkParticles.length; // 將粒子池索引循環移至下一顆火星。
    spawnCampfireSpark(particle); // 從火焰上方重新發射目前火星。
  } // 結束火星連續發射迴圈。
  for (var index = 0; index < campfireSparkParticles.length; index += 1) { // 逐一更新每顆火星的飄升與淡出狀態。
    var activeParticle = campfireSparkParticles[index]; // 取得目前正在更新的火星粒子。
    if (!activeParticle.active) { // 尚未發射的粒子維持隱藏狀態。
      continue; // 繼續更新粒子池中的其他火星。
    } // 結束未啟動火星檢查。
    activeParticle.elapsed += deltaTime; // 累加目前火星的存活時間。
    if (activeParticle.elapsed >= activeParticle.duration) { // 火星生命週期結束時隱藏並等待循環重用。
      activeParticle.active = false; // 標記火星動畫已結束。
      activeParticle.mesh.visible = false; // 隱藏已完全淡出的火星方塊。
      activeParticle.mesh.material.opacity = 0; // 將火星透明度歸零。
      continue; // 結束目前粒子更新並前往下一顆火星。
    } // 結束火星壽命檢查。
    activeParticle.velocity.y -= deltaTime * 0.12; // 以極輕微阻力讓火星升起速度緩慢減弱。
    activeParticle.mesh.position.addScaledVector(activeParticle.velocity, deltaTime); // 依火星速度更新局部三維位置。
    activeParticle.mesh.rotation.x += deltaTime * 2.2; // 讓火星上升時輕微旋轉。
    activeParticle.mesh.rotation.y += deltaTime * 1.8; // 繼續轉動火星方塊以增加活潑感。
    activeParticle.mesh.material.opacity = 0.92 * (1 - activeParticle.elapsed / activeParticle.duration); // 依存活時間逐漸淡出火星亮度。
  } // 結束所有營火火星粒子更新迴圈。
} // 結束中央營火火星動畫更新函式。

function addVictoryIslandDetails(island, groundY) { // 在榮耀島建立紫色魔法樹群與中央發光拱門。
  addSageGroveTree(island.x - 2.5, island.z - 1.55, groundY, 0.82); // 在榮耀島左前側種植第一棵盛大的紫色魔法樹。
  addSageGroveTree(island.x + 2.5, island.z - 1.55, groundY, 0.82); // 在榮耀島右前側種植第二棵盛大的紫色魔法樹。
  addSageGroveTree(island.x + 2.45, island.z + 2.5, groundY, 0.72); // 在榮耀島後側增加第三棵紫色魔法樹。
  var gate = new THREE.Group(); // 建立由石柱與方塊橫梁組成的通關拱門群組。
  var stoneMaterial = new THREE.MeshStandardMaterial({ color: 0x777c91, roughness: 0.88, flatShading: true }); // 建立拱門柱體使用的低多邊灰紫石材。
  var trimMaterial = new THREE.MeshStandardMaterial({ color: 0x8461c2, emissive: 0x48259c, emissiveIntensity: 1.25, roughness: 0.38, metalness: 0.18 }); // 建立拱門頂部紫色發光裝飾材質。
  for (var side = -1; side <= 1; side += 2) { // 在拱門左右兩側建立對稱石柱與尖頂。
    var pillar = createShadowMesh(gate, new THREE.BoxGeometry(0.48, 2.75, 0.48), stoneMaterial); // 建立厚實方形石造拱門立柱。
    pillar.position.set(side * 1.18, 1.38, 1.25); // 將立柱底部對齊榮耀島地面。
    var finial = createShadowMesh(gate, new THREE.ConeGeometry(0.38, 0.72, 6), trimMaterial); // 建立立柱頂端的紫色發光尖錐。
    finial.position.set(side * 1.18, 3.06, 1.25); // 將發光尖頂安裝在石柱上方。
  } // 結束拱門左右石柱建立迴圈。
  var lintel = createShadowMesh(gate, new THREE.BoxGeometry(3.12, 0.48, 0.58), stoneMaterial); // 建立連接左右石柱的方塊橫梁。
  lintel.position.set(0, 2.86, 1.25); // 將橫梁固定在兩側立柱上方。
  var gateCrystal = createShadowMesh(gate, new THREE.OctahedronGeometry(0.32, 0), trimMaterial); // 建立懸掛在拱門中央上方的紫色多面體晶石。
  gateCrystal.position.set(0, 3.38, 1.25); // 將發光晶石放在拱門橫梁中央。
  gateCrystal.rotation.set(0.2, 0.3, 0.12); // 以微斜角呈現晶石的多面折光。
  var gateLight = new THREE.PointLight(0x9e70ff, 1.2, 5); // 建立照亮榮耀島拱門的紫色點光源。
  gateLight.position.set(0, 2.5, 1.25); // 將紫色光源置於拱門中央。
  gate.add(gateLight); // 將發光點光源加入拱門。
  gate.position.set(island.x, groundY, island.z); // 將拱門根群組放在終點榮耀島中央後側。
  scene.add(gate); // 將發光拱門加入終點榮耀島。
} // 結束榮耀島魔法樹群與拱門建立函式。

function addSupplyDepot(x, z, groundY) { // 使用堆疊木箱與木桶營造起點島補給站景象。
  var depot = new THREE.Group(); // 建立補給堆根群組以便整體定位。
  var crateWood = new THREE.MeshStandardMaterial({ color: 0x80532f, roughness: 0.94 }); // 建立補給木箱使用的深褐木材質。
  var crateTrim = new THREE.MeshStandardMaterial({ color: 0xb48a54, roughness: 0.82 }); // 建立木箱表面的淺色木條裝飾材質。
  var barrelWood = new THREE.MeshStandardMaterial({ color: 0x70472c, roughness: 0.95 }); // 建立補給木桶使用的深色木材質。
  var barrelHoop = new THREE.MeshStandardMaterial({ color: 0x4c5150, roughness: 0.68, metalness: 0.3 }); // 建立木桶金屬箍使用的暗灰材質。
  addSupplyCrate(depot, -0.42, 0, 0, 0.86, crateWood, crateTrim); // 在堆疊左下方放置第一只木箱。
  addSupplyCrate(depot, 0.43, 0, 0.08, 0.82, crateWood, crateTrim); // 在堆疊右下方錯開放置第二只木箱。
  addSupplyCrate(depot, -0.08, 0.82, -0.04, 0.78, crateWood, crateTrim); // 將第三只木箱疊在底層箱子上方。
  var barrel = createShadowMesh(depot, new THREE.CylinderGeometry(0.28, 0.32, 0.7, 8), barrelWood); // 建立圓柱形低多邊木桶。
  barrel.position.set(1.02, 0.35, 0.38); // 將木桶放在木箱堆右側並使桶底貼地。
  for (var bandIndex = 0; bandIndex < 2; bandIndex += 1) { // 在桶身上下各裝設一道金屬固定箍。
    var hoop = createShadowMesh(depot, new THREE.TorusGeometry(0.3 - bandIndex * 0.015, 0.025, 5, 10), barrelHoop); // 建立目前木桶的圓形金屬箍。
    hoop.rotation.x = Math.PI / 2; // 將金屬箍轉成環繞直立桶身的方向。
    hoop.position.set(1.02, bandIndex === 0 ? 0.18 : 0.54, 0.38); // 將金屬箍固定在桶身下段或上段。
  } // 結束木桶上下金屬箍配置迴圈。
  depot.position.set(x, groundY, z); // 將補給堆放在起點島實際地面高度。
  scene.add(depot); // 將木箱與木桶補給堆加入場景。
} // 結束起點島補給站建立函式。

function addSupplyCrate(parent, x, y, z, size, woodMaterial, trimMaterial) { // 以方塊與木條組合單只中世紀補給木箱。
  var body = createShadowMesh(parent, new THREE.BoxGeometry(size, size, size), woodMaterial); // 建立方形木箱主體。
  body.position.set(x, y + size / 2, z); // 將木箱底部放在指定堆疊高度。
  var frontPlank = createShadowMesh(parent, new THREE.BoxGeometry(size * 0.82, 0.085, 0.07), trimMaterial); // 建立木箱正面的橫向木條。
  frontPlank.position.set(x, y + size / 2, z + size / 2 + 0.04); // 將橫向木條貼在木箱正面。
  var diagonalPlank = createShadowMesh(parent, new THREE.BoxGeometry(size * 0.78, 0.085, 0.07), trimMaterial); // 建立木箱正面的交叉斜木條。
  diagonalPlank.position.set(x, y + size / 2, z + size / 2 + 0.045); // 將斜木條放在橫向木條前方形成補強紋路。
  diagonalPlank.rotation.z = Math.PI / 4; // 將補強木條旋轉成斜向木板。
  var sidePlank = createShadowMesh(parent, new THREE.BoxGeometry(0.07, size * 0.82, size * 0.82), trimMaterial); // 建立木箱側邊的垂直補強木條。
  sidePlank.position.set(x + size / 2 + 0.04, y + size / 2, z); // 將垂直木條固定在木箱右側面。
} // 結束單只補給木箱建立函式。

function addCampSignpost(x, z, groundY) { // 以木柱、雙向木牌與箭頭建立冒險起點營地路標。
  var woodMaterial = new THREE.MeshStandardMaterial({ color: 0x68452e, roughness: 0.94 }); // 建立營地路標的深棕色木柱材質。
  var boardMaterial = new THREE.MeshStandardMaterial({ color: 0x9a6a39, roughness: 0.9 }); // 建立營地方向牌的暖褐色木材質。
  var accentMaterial = new THREE.MeshStandardMaterial({ color: 0xe7bd65, roughness: 0.72, metalness: 0.12 }); // 建立方向牌箭頭使用的金色裝飾材質。
  var foot = createShadowMesh(scene, new THREE.BoxGeometry(0.48, 0.22, 0.48), boardMaterial); // 建立固定營地路標的方形木座。
  foot.position.set(x, groundY + 0.11, z); // 將木座放在起點島地面上。
  var post = createShadowMesh(scene, new THREE.CylinderGeometry(0.1, 0.14, 2.05, 7), woodMaterial); // 建立支撐方向牌的低多邊圓柱木柱。
  post.position.set(x, groundY + 1.14, z); // 將木柱立在木座中央。
  for (var boardIndex = 0; boardIndex < 2; boardIndex += 1) { // 在木柱上方裝設兩片指向不同方向的木牌。
    var board = createShadowMesh(scene, new THREE.BoxGeometry(1.06, 0.32, 0.12), boardMaterial); // 建立目前營地方向木牌。
    board.position.set(x + (boardIndex === 0 ? 0.12 : -0.12), groundY + 1.48 + boardIndex * 0.43, z); // 將兩片方向牌交錯固定於木柱上段。
    board.rotation.y = boardIndex === 0 ? 0.04 : -0.04; // 讓木牌略微錯向呈現手工安裝感。
    var arrow = createShadowMesh(scene, new THREE.ConeGeometry(0.16, 0.25, 4), accentMaterial); // 建立木牌端點的四角錐形方向箭頭。
    arrow.position.set(x + (boardIndex === 0 ? 0.58 : -0.58), groundY + 1.48 + boardIndex * 0.43, z + 0.08); // 將方向箭頭固定於木牌外端。
    arrow.rotation.z = boardIndex === 0 ? -Math.PI / 2 : Math.PI / 2; // 讓上下兩片木牌分別指向左右。
  } // 結束營地雙向木牌建立迴圈。
} // 結束冒險起點營地路標建立函式。

function addStoneWaymarker(x, z, groundY) { // 以石柱與多向石牌打造中央廣場的交會指引。
  var stoneMaterial = new THREE.MeshStandardMaterial({ color: 0x858d89, roughness: 0.96 }); // 建立中央路標的淺灰石材質。
  var plaqueMaterial = new THREE.MeshStandardMaterial({ color: 0x687370, roughness: 0.91 }); // 建立石牌深色表面的材質。
  var stoneBase = createShadowMesh(scene, new THREE.BoxGeometry(0.78, 0.28, 0.78), plaqueMaterial); // 建立石造方向路標的穩固方形基座。
  stoneBase.position.set(x, groundY + 0.14, z); // 將石造基座放在中央廣場地面。
  var shaft = createShadowMesh(scene, new THREE.CylinderGeometry(0.2, 0.28, 1.85, 6), stoneMaterial); // 建立低多邊六角石柱作為路標主幹。
  shaft.position.set(x, groundY + 1.2, z); // 將石柱主幹直立於方形基座上。
  for (var plaqueIndex = 0; plaqueIndex < 3; plaqueIndex += 1) { // 在石柱不同高度安裝三塊指向群島道路的石牌。
    var plaque = createShadowMesh(scene, new THREE.BoxGeometry(1.12, 0.28, 0.18), plaqueMaterial); // 建立目前的長方形石造方向牌。
    plaque.position.set(x + (plaqueIndex === 1 ? 0.12 : -0.1), groundY + 1.05 + plaqueIndex * 0.48, z); // 將三塊石牌錯落堆疊在石柱上段。
    plaque.rotation.y = plaqueIndex === 1 ? 0.08 : -0.08; // 為方向牌加入微小偏角以呈現多向路口標示。
    var arrowTip = createShadowMesh(scene, new THREE.ConeGeometry(0.18, 0.28, 4), stoneMaterial); // 建立與石牌同材質的尖錐形方向端點。
    arrowTip.position.set(x + (plaqueIndex === 1 ? -0.56 : 0.56), groundY + 1.05 + plaqueIndex * 0.48, z); // 將石質尖端固定在方向牌外側。
    arrowTip.rotation.z = plaqueIndex === 1 ? Math.PI / 2 : -Math.PI / 2; // 讓中間石牌指左、上下石牌指右。
  } // 結束三塊石造方向牌配置迴圈。
  var cap = createShadowMesh(scene, new THREE.ConeGeometry(0.26, 0.42, 6), stoneMaterial); // 建立石柱頂端的六角形尖頂。
  cap.position.set(x, groundY + 2.35, z); // 將尖頂放在最高一片石牌上方。
} // 結束中央廣場石造路標建立函式。

function addSageGroveTree(x, z, groundY, scale) { // 使用圓柱樹幹與紫色多面體樹冠建立賢者聖域與榮耀島魔法樹。
  var groveTree = new THREE.Group(); // 建立可縮放定位的聖域紫色魔法樹群組。
  var trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x51384b, roughness: 0.98 }); // 建立紫色樹群使用的暗紫棕樹幹材質。
  var trunk = createShadowMesh(groveTree, new THREE.CylinderGeometry(0.13, 0.2, 1.18, 7), trunkMaterial); // 建立略帶錐度的低多邊圓柱樹幹。
  trunk.position.y = 0.59; // 將樹幹底部對齊聖域平台地面。
  var crownColors = [0x6d45a4, 0x8058b9, 0x59358e]; // 為三層紫色樹冠設定深淺不同的魔法色彩。
  var crownRadii = [0.52, 0.42, 0.33]; // 設定從下往上逐漸縮小的多面體樹冠尺寸。
  var crownHeights = [1.35, 1.86, 2.32]; // 設定三層樹冠相對平台的高度。
  var crownOffsets = [[-0.08, 0, 0.02], [0.12, 0.03, -0.06], [-0.06, -0.02, 0.08]]; // 讓紫色樹冠稍微錯位，營造低多邊手工樹形。
  for (var index = 0; index < crownRadii.length; index += 1) { // 逐層建立具有平面著色的紫色多面體樹冠。
    var foliageMaterial = new THREE.MeshStandardMaterial({ color: crownColors[index], roughness: 0.88, flatShading: true }); // 建立目前樹冠使用的紫色低多邊材質。
    var crown = createShadowMesh(groveTree, new THREE.IcosahedronGeometry(crownRadii[index], 0), foliageMaterial); // 以二十面體幾何建立低多邊紫色樹冠。
    crown.position.set(crownOffsets[index][0], crownHeights[index], crownOffsets[index][2]); // 將目前樹冠放在樹幹周圍的錯落位置。
  } // 結束三層魔法樹冠建立迴圈。
  groveTree.scale.setScalar(scale); // 依聖域配置調整魔法樹整體大小。
  groveTree.position.set(x, groundY, z); // 將魔法樹根部固定於指定島嶼地面。
  scene.add(groveTree); // 將紫色多面體魔法樹加入所屬島嶼。
} // 結束賢者聖域紫色魔法樹建立函式。

function addMagicTree(x, z, foliageColors, groundY) { // 以圓柱樹幹和錯落的低多邊形樹冠建立魔法樹。
  var trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x68452e, roughness: 1 }); // 建立深棕色樹幹材質。
  var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.27, 1.5, 7), trunkMaterial); // 建立略帶錐度的低多邊形圓柱樹幹。
  trunk.position.set(x, groundY + 0.75, z); // 將樹幹底部放在平台表面。
  trunk.castShadow = true; // 讓樹幹投射陰影。
  trunk.receiveShadow = true; // 讓樹幹接收陰影。
  scene.add(trunk); // 將樹幹加入場景。
  var crownRadii = [0.62, 0.49, 0.37]; // 設定由下而上的三顆樹冠尺寸。
  var crownOffsets = [[-0.16, 1.8, 0.02], [0.15, 2.34, 0.12], [-0.08, 2.82, -0.13]]; // 設定樹冠位置，讓各顆球體微微錯開。
  for (var index = 0; index < crownRadii.length; index += 1) { // 逐顆建立不同大小的低多邊形樹冠。
    var crownMaterial = new THREE.MeshStandardMaterial({ color: foliageColors[index], roughness: 0.9, flatShading: true }); // 建立啟用平面著色的綠色或紫色樹冠材質。
    var crown = new THREE.Mesh(new THREE.IcosahedronGeometry(crownRadii[index], 0), crownMaterial); // 以二十面體幾何建立低多邊形球狀樹冠。
    crown.position.set(x + crownOffsets[index][0], groundY + crownOffsets[index][1], z + crownOffsets[index][2]); // 將樹冠錯落排列在樹幹周圍。
    crown.castShadow = true; // 讓樹冠投射陰影。
    crown.receiveShadow = true; // 讓樹冠接收陰影。
    scene.add(crown); // 將目前樹冠加入場景。
  } // 結束三顆低多邊形樹冠建立迴圈。
} // 結束魔法樹建立函式。

function addWoodenBench(x, z, groundY) { // 以厚木板與深色金屬椅腳建立中世紀長椅。
  var woodMaterial = new THREE.MeshStandardMaterial({ color: 0x493020, roughness: 0.95 }); // 建立深色厚木板材質。
  var metalMaterial = new THREE.MeshStandardMaterial({ color: 0x34383b, roughness: 0.65, metalness: 0.45 }); // 建立深色金屬椅腳材質。
  var seat = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.24, 0.62), woodMaterial); // 建立厚實的長方形木製座板。
  seat.position.set(x, groundY + 0.72, z); // 將座板放在適合乘坐的高度。
  seat.castShadow = true; // 讓座板投射陰影。
  seat.receiveShadow = true; // 讓座板接收陰影。
  scene.add(seat); // 將座板加入場景。
  var backrest = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.62, 0.2), woodMaterial); // 建立長椅後方的厚木背板。
  backrest.position.set(x, groundY + 1.12, z + 0.24); // 將背板立在座板後緣。
  backrest.castShadow = true; // 讓背板投射陰影。
  backrest.receiveShadow = true; // 讓背板接收陰影。
  scene.add(backrest); // 將背板加入場景。
  for (var side = -1; side <= 1; side += 2) { // 在座板兩側各裝設一組金屬椅腳。
    for (var depth = -1; depth <= 1; depth += 2) { // 在長椅前後邊緣各放置一支椅腳。
      var leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.68, 0.14), metalMaterial); // 建立厚實的深色金屬椅腳。
      leg.position.set(x + side * 0.88, groundY + 0.34, z + depth * 0.2); // 將椅腳固定在座板下方四角。
      leg.castShadow = true; // 讓椅腳投射陰影。
      leg.receiveShadow = true; // 讓椅腳接收陰影。
      scene.add(leg); // 將椅腳加入場景。
    } // 結束前後椅腳配置迴圈。
  } // 結束左右椅腳配置迴圈。
} // 結束中世紀木造長椅建立函式。

function addVintageLamp(x, z, groundY) { // 以石座、燈柱、發光燈泡與圓錐燈罩建立復古路燈。
  var stoneMaterial = new THREE.MeshStandardMaterial({ color: 0x777b79, roughness: 0.95 }); // 建立灰色石材底座材質。
  var poleMaterial = new THREE.MeshStandardMaterial({ color: 0x41494b, roughness: 0.7, metalness: 0.35 }); // 建立深色燈柱與燈罩材質。
  var base = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.36, 0.72), stoneMaterial); // 建立穩固的方形石座。
  base.position.set(x, groundY + 0.18, z); // 將石座放在平台表面。
  base.castShadow = true; // 讓石座投射陰影。
  base.receiveShadow = true; // 讓石座接收陰影。
  scene.add(base); // 將石座加入場景。
  var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.8, 8), poleMaterial); // 建立帶有低多邊形造型的圓柱燈柱。
  pole.position.set(x, groundY + 1.26, z); // 將燈柱立在石座中央。
  pole.castShadow = true; // 讓燈柱投射陰影。
  pole.receiveShadow = true; // 讓燈柱接收陰影。
  scene.add(pole); // 將燈柱加入場景。
  var bulbMaterial = new THREE.MeshStandardMaterial({ color: 0xffc76a, emissive: 0xff8a26, emissiveIntensity: 2.2, roughness: 0.35 }); // 建立帶暖色自發光效果的燈泡材質。
  streetLampBulbMaterials.push(bulbMaterial); // 保存燈泡材質以便日夜切換時調整光芒。
  var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 8), bulbMaterial); // 建立圓球形暖色燈泡。
  bulb.position.set(x, groundY + 2.28, z); // 將燈泡安裝在燈柱頂端。
  bulb.castShadow = true; // 讓燈泡投射陰影。
  bulb.receiveShadow = true; // 讓燈泡接收陰影。
  scene.add(bulb); // 將燈泡加入場景。
  var shade = new THREE.Mesh(new THREE.ConeGeometry(0.43, 0.38, 8), poleMaterial); // 建立八角形低多邊形圓錐燈罩。
  shade.position.set(x, groundY + 2.55, z); // 將燈罩置於燈泡上方。
  shade.castShadow = true; // 讓燈罩投射陰影。
  shade.receiveShadow = true; // 讓燈罩接收陰影。
  scene.add(shade); // 將燈罩加入場景。
} // 結束復古路燈建立函式。

function addStoneLandmarks(centerX, centerZ, groundY) { // 在平台四角建立由方塊、六角柱與尖頂組成的石柱。
  var stoneMaterial = new THREE.MeshStandardMaterial({ color: 0x8e9692, roughness: 0.95 }); // 建立淺灰色石材材質。
  var accentMaterial = new THREE.MeshStandardMaterial({ color: 0x676f6c, roughness: 0.9 }); // 建立深灰色石材裝飾材質。
  var cornerOffsets = [[-3.02, -3.02], [-3.02, 3.02], [3.02, -3.02], [3.02, 3.02]]; // 將地標放在平台四角並與邊緣保留距離。
  for (var index = 0; index < cornerOffsets.length; index += 1) { // 逐角建立四座石柱地標。
    var x = centerX + cornerOffsets[index][0]; // 計算目前地標的水平座標。
    var z = centerZ + cornerOffsets[index][1]; // 依平台深度中心計算目前地標的深度座標。
    var footing = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.3, 0.86), accentMaterial); // 建立最底層的方形石座。
    footing.position.set(x, groundY + 0.15, z); // 將方形石座置於平台表面。
    footing.castShadow = true; // 讓方形石座投射陰影。
    footing.receiveShadow = true; // 讓方形石座接收陰影。
    scene.add(footing); // 將方形石座加入場景。
    var column = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.96, 6), stoneMaterial); // 建立六角形石柱主體。
    column.position.set(x, groundY + 0.78, z); // 將六角柱堆疊在方形石座上。
    column.castShadow = true; // 讓六角柱投射陰影。
    column.receiveShadow = true; // 讓六角柱接收陰影。
    scene.add(column); // 將六角柱加入場景。
    var capital = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.2, 0.72), accentMaterial); // 建立柱頂的方形石塊裝飾。
    capital.position.set(x, groundY + 1.36, z); // 將方形柱頂裝飾放在六角柱上方。
    capital.castShadow = true; // 讓方形柱頂裝飾投射陰影。
    capital.receiveShadow = true; // 讓方形柱頂裝飾接收陰影。
    scene.add(capital); // 將方形柱頂裝飾加入場景。
    var spire = new THREE.Mesh(new THREE.ConeGeometry(0.43, 0.78, 6), stoneMaterial); // 建立六角形尖頂圓錐。
    spire.position.set(x, groundY + 1.85, z); // 將尖頂圓錐放在方形柱頂裝飾上。
    spire.castShadow = true; // 讓尖頂圓錐投射陰影。
    spire.receiveShadow = true; // 讓尖頂圓錐接收陰影。
    scene.add(spire); // 將尖頂圓錐加入場景。
  } // 結束四角石柱地標建立迴圈。
} // 結束石柱地標建立函式。

function createShadowMesh(parent, geometry, material) { // 建立會投射並接收陰影的網格物件。
  var mesh = new THREE.Mesh(geometry, material); // 依指定幾何與材質建立網格。
  mesh.castShadow = true; // 開啟此網格投射陰影。
  mesh.receiveShadow = true; // 開啟此網格接收陰影。
  parent.add(mesh); // 將網格加入指定的父物件。
  return mesh; // 回傳網格供呼叫端調整位置與動畫。
} // 結束陰影網格建立函式。

function createNpcInteractionAura(parent, colorHex, emissiveHex) { // 在 NPC 腳下建立扁平且自發光的互動圓環。
  var auraMaterial = new THREE.MeshStandardMaterial({ color: colorHex, emissive: emissiveHex, emissiveIntensity: 1.35, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false, roughness: 0.38, toneMapped: false }); // 建立高辨識度且柔和透亮的光環材質。
  var aura = createShadowMesh(parent, new THREE.TorusGeometry(0.66, 0.045, 8, 40), auraMaterial); // 建立薄實心截面的圓環幾何以便斜俯視辨識。
  aura.rotation.x = Math.PI / 2; // 將圓環由垂直平面轉為貼近地面的水平方向。
  aura.position.y = 0.035; // 將光環抬離地面一點以避免與平台表面閃爍。
  aura.castShadow = false; // 避免自發光環在平台上產生不必要的陰影。
  aura.receiveShadow = false; // 避免光環表面受到角色或欄杆陰影干擾。
  aura.renderOrder = 1; // 讓光環在相近高度的地面裝飾之前清楚繪製。
  return aura; // 回傳光環供提問者完成時同步切換顏色。
} // 結束 NPC 腳下互動光環建立函式。

function createCharacter(options) { // 以幾何體組合出可擺動手腳的人形角色。
  var character = new THREE.Group(); // 建立角色根群組以便整體移動與轉向。
  var bodyMaterial = new THREE.MeshStandardMaterial({ color: options.bodyColor, roughness: 0.85 }); // 建立角色衣服的主要材質。
  var skinMaterial = new THREE.MeshStandardMaterial({ color: 0xe7b68a, roughness: 0.9 }); // 建立角色頭部與手部膚色材質。
  var hairMaterial = new THREE.MeshStandardMaterial({ color: options.hairColor, roughness: 1 }); // 建立角色半球髮型材質。
  var limbMaterial = new THREE.MeshStandardMaterial({ color: options.limbColor || options.bodyColor, roughness: 0.9 }); // 建立角色手腳材質並允許使用不同顏色。
  var torso = createShadowMesh(character, new THREE.CylinderGeometry(0.27, 0.36, 0.92, 8), bodyMaterial); // 建立圓柱形衣身。
  torso.position.set(0, 1.08, 0); // 將衣身放在角色軀幹位置。
  var head = createShadowMesh(character, new THREE.SphereGeometry(0.32, 12, 8), skinMaterial); // 建立圓球形頭部。
  head.position.set(0, 1.83, 0); // 將頭部放在衣身上方。
  var hair = createShadowMesh(character, new THREE.SphereGeometry(0.335, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), hairMaterial); // 建立覆蓋頭頂的半球髮型。
  hair.position.set(0, 1.86, 0); // 將半球髮型放在頭部上半部。
  var arms = []; // 建立手臂關節陣列以供走路動畫擺動。
  for (var side = -1; side <= 1; side += 2) { // 在身體左右兩側建立手臂與手掌。
    var armPivot = new THREE.Group(); // 建立手臂旋轉支點。
    armPivot.position.set(side * 0.39, 1.43, 0); // 將手臂支點放在肩膀位置。
    character.add(armPivot); // 將手臂支點加入角色群組。
    var arm = createShadowMesh(armPivot, new THREE.CylinderGeometry(0.09, 0.12, 0.67, 7), limbMaterial); // 建立圓柱形手臂。
    arm.position.y = -0.31; // 將手臂垂掛在肩膀支點下方。
    var hand = createShadowMesh(armPivot, new THREE.SphereGeometry(0.105, 8, 6), skinMaterial); // 建立手臂末端的球形手掌。
    hand.position.set(0, -0.66, 0); // 將手掌放在手臂末端。
    arms.push(armPivot); // 保存手臂支點以便動畫更新。
  } // 結束左右手臂建立迴圈。
  var legs = []; // 建立腿部關節陣列以供走路動畫擺動。
  for (var side = -1; side <= 1; side += 2) { // 在身體左右兩側建立腿部。
    var legPivot = new THREE.Group(); // 建立腿部旋轉支點。
    legPivot.position.set(side * 0.17, 0.62, 0); // 將腿部支點放在腰部下方。
    character.add(legPivot); // 將腿部支點加入角色群組。
    var leg = createShadowMesh(legPivot, new THREE.CylinderGeometry(0.12, 0.14, 0.62, 7), limbMaterial); // 建立圓柱形腿部。
    leg.position.y = -0.29; // 將腿部垂掛在腿部支點下方。
    var foot = createShadowMesh(legPivot, new THREE.BoxGeometry(0.2, 0.13, 0.32), limbMaterial); // 建立方塊形鞋子。
    foot.position.set(0, -0.58, 0.09); // 將鞋子放在腿部下端並朝角色前方。
    legs.push(legPivot); // 保存腿部支點以便動畫更新。
  } // 結束左右腿部建立迴圈。
  var hatMaterial = null; // 預先保留帽子材質參考以供玩家換裝時更新。
  if (options.hatColor) { // 確認角色設定了帽子顏色。
    hatMaterial = new THREE.MeshStandardMaterial({ color: options.hatColor, roughness: 0.8 }); // 建立尖帽使用的材質並保留可切換色彩的參考。
    var hatBrim = createShadowMesh(character, new THREE.CylinderGeometry(0.39, 0.39, 0.1, 10), hatMaterial); // 建立尖帽下方的圓形帽沿。
    hatBrim.position.set(0, 2.13, 0); // 將帽沿放在頭部上方。
    var hatTip = createShadowMesh(character, new THREE.ConeGeometry(0.34, 0.76, 8), hatMaterial); // 建立冒險者的尖錐帽頂。
    hatTip.position.set(0, 2.54, 0); // 將尖帽頂端置於帽沿上方。
  } // 結束尖帽建立條件。
  return { root: character, arms: arms, legs: legs, bodyMaterial: bodyMaterial, limbMaterial: limbMaterial, hatMaterial: hatMaterial }; // 回傳角色模型、手腳支點與換裝所需的材質。
} // 結束幾何人形角色建立函式。

function addGuideNPC() { // 在初始島建立綠衣圓帽引導員與旋轉的藍色資訊標記。
  var guide = createCharacter({ bodyColor: 0x4f8d58, hairColor: 0x493a2a, limbColor: 0x34563b }); // 建立穿著綠色旅行服的引導員角色。
  guide.root.scale.setScalar(0.92); // 將引導員調整為與玩家相近且容易辨識的尺寸。
  guide.root.position.set(islandPlatforms[0].x + 2.55, getIslandTopY(0), islandPlatforms[0].z - 1.0); // 將引導員放在初始島橋口旁並避開木箱與主要路線。
  var guideAura = createNpcInteractionAura(guide.root, 0x63d5ff, 0x167ba8); // 在規則引導員腳下加上醒目的藍青色互動光環。
  guide.root.userData.characterRole = "guide"; // 標記角色用途以便射線命中時辨識。
  var hatMaterial = new THREE.MeshStandardMaterial({ color: 0x3f693f, roughness: 0.86 }); // 建立引導員綠色圓帽使用的材質。
  var hatBrim = createShadowMesh(guide.root, new THREE.CylinderGeometry(0.43, 0.43, 0.11, 10), hatMaterial); // 建立圓帽下方寬帽沿。
  hatBrim.position.set(0, 2.12, 0); // 將圓帽帽沿放在角色頭頂。
  var hatCrown = createShadowMesh(guide.root, new THREE.SphereGeometry(0.29, 10, 6), hatMaterial); // 建立略圓的帽冠。
  hatCrown.scale.y = 0.68; // 將球體壓扁成柔和的中世紀圓帽造型。
  hatCrown.position.set(0, 2.22, 0); // 將帽冠固定在帽沿上方。
  var markerGroup = new THREE.Group(); // 建立會繞垂直軸旋轉並上下浮動的資訊標記群組。
  markerGroup.position.y = guideMarkerBaseY; // 將資訊標記放在引導員頭頂上方。
  guide.root.add(markerGroup); // 將資訊標記附加至引導員角色以同步移動。
  var markerMaterial = new THREE.MeshStandardMaterial({ color: 0x55b9ff, emissive: 0x1678cb, emissiveIntensity: 1.35, flatShading: true }); // 建立明亮藍色自發光多面體標記材質。
  var marker = createShadowMesh(markerGroup, new THREE.OctahedronGeometry(0.38, 0), markerMaterial); // 建立醒目的藍色八面體資訊底牌。
  var glyphMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.38 }); // 建立資訊符號使用的白色高對比材質。
  var infoStem = createShadowMesh(markerGroup, new THREE.CylinderGeometry(0.055, 0.055, 0.22, 8), glyphMaterial); // 用短白色圓柱拼出小寫 i 的直筆畫。
  infoStem.position.y = -0.025; // 將 i 的直筆畫放在藍色八面體中央。
  var infoDot = createShadowMesh(markerGroup, new THREE.SphereGeometry(0.065, 8, 6), glyphMaterial); // 用白色小球拼出小寫 i 上方的圓點。
  infoDot.position.y = 0.17; // 將 i 的圓點放在直筆畫上方。
  scene.add(guide.root); // 將引導員與頭頂資訊標記加入 Three.js 場景。
  guideActor = { root: guide.root, markerGroup: markerGroup, aura: guideAura }; // 保存引導員角色、頭頂標記與腳下互動光環。
} // 結束初始島規則引導員建立函式。

function addMovingCharacters() { // 建立玩家、跟隨精靈、背景路人與騎乘腳踏車的騎士。
  playerActor = createCharacter({ bodyColor: 0x2879d0, hairColor: 0x493322, limbColor: 0x214c82, hatColor: 0x1858ad }); // 建立戴尖帽的藍色冒險者。
  playerActor.root.position.set(islandPlatforms[0].x, getIslandTopY(0), islandPlatforms[0].z); // 將玩家放在外圈右前方起點島中央出生。
  playerActor.root.userData.characterRole = "player"; // 標記玩家角色以利場景檢視。
  scene.add(playerActor.root); // 將玩家角色加入場景。
  playerActor.waypoints = []; // 初始化玩家待行走的目標點清單。
  playerActor.waypointIndex = 0; // 初始化玩家目前行走目標索引。
  playerActor.walkCycle = 0; // 初始化玩家走路擺動動畫相位。
  playerActor.speed = 3.1; // 設定玩家每秒行走距離。
  addFollowerPet(); // 建立會在玩家身後跟隨跳動並可切換造型的小動物。
  addFairy(); // 建立會跟隨玩家的發光提示精靈。
  addWalkingNPC(islandPlatforms[2].x - 2.2, islandPlatforms[2].x + 2.3, islandPlatforms[2].z - 1.55, getIslandTopY(2), 0x8c542d, 0x3b3028, 2.0, islandPlatforms[2].x + 1.35); // 讓休息站路人在長椅旁往返並短暫停留。
  addWalkingNPC(islandPlatforms[3].x - 2.0, islandPlatforms[3].x + 2.0, islandPlatforms[3].z - 1.55, getIslandTopY(3), 0x557c45, 0x49352c, 1.65, islandPlatforms[3].x + 1.0); // 讓守衛廣場路人在不同位置之間往返休息。
  addBridgeWalker(); // 讓額外路人在試煉島、休息站與多座橋面之間來回穿梭。
  addBicycleRider(); // 建立沿著島嶼與橋樑往返騎乘的騎士。
} // 結束場景角色建立函式。

function addFollowerPet() { // 建立兔兔、小狐狸與小貓咪三種可切換的跟隨造型。
  var petRoot = new THREE.Group(); // 建立小動物根群組以便整體跟隨玩家。
  var petModels = []; // 建立保存三種可切換動物造型的陣列。
  var petTails = []; // 建立保存各動物尾巴以供跳動動畫更新的陣列。
  for (var index = 0; index < followerPetTypes.length; index += 1) { // 逐一建立可由 HUD 切換的三種小動物。
    var petModel = createFollowerPetModel(index); // 依指定種類組合低多邊形身體、耳朵、臉與尾巴。
    petModel.root.visible = index === 0; // 初始只顯示親切的兔兔造型。
    petRoot.add(petModel.root); // 將目前造型加入小動物根群組。
    petModels.push(petModel.root); // 保存目前造型供稍後顯示切換。
    petTails.push(petModel.tail); // 保存目前造型的尾巴支點供動畫更新。
  } // 結束三種小動物模型建立迴圈。
  petRoot.position.set(playerActor.root.position.x, playerActor.root.position.y, playerActor.root.position.z - 1.05); // 將小動物放在玩家出生位置後方。
  petRoot.scale.setScalar(0.82); // 將小動物縮放為可愛且不遮擋玩家的大小。
  petRoot.userData.characterRole = "followerPet"; // 標記小動物用途以便檢視場景物件。
  scene.add(petRoot); // 將跟隨小動物加入 Three.js 場景。
  followerPetActor = { root: petRoot, models: petModels, tails: petTails, modelIndex: 0, hopPhase: 0 }; // 保存小動物造型、尾巴與跳躍動畫狀態。
} // 結束跟隨小動物建立函式。

function createFollowerPetModel(typeIndex) { // 以圓球、圓錐與幾何耳尾拼出單一低多邊小動物。
  var modelRoot = new THREE.Group(); // 建立目前動物造型的獨立群組。
  var coatColors = [0xe8ddc8, 0xd97932, 0x8793a1]; // 設定兔兔、小狐狸與小貓咪的毛色。
  var muzzleColors = [0xfff0df, 0xffe6c6, 0xe9e5df]; // 設定三種小動物臉頰與胸前的淺色毛色。
  var noseColors = [0xd98b9b, 0x57362b, 0xe391a1]; // 設定兔兔、小狐狸與小貓咪各自的鼻子顏色。
  var coatMaterial = new THREE.MeshStandardMaterial({ color: coatColors[typeIndex], roughness: 0.88, flatShading: true }); // 建立目前動物的主毛色材質。
  var muzzleMaterial = new THREE.MeshStandardMaterial({ color: muzzleColors[typeIndex], roughness: 0.9, flatShading: true }); // 建立目前動物的淺色胸口與尾端材質。
  var noseMaterial = new THREE.MeshStandardMaterial({ color: noseColors[typeIndex], roughness: 0.8, flatShading: true }); // 建立目前動物的小鼻子材質。
  var eyeMaterial = new THREE.MeshStandardMaterial({ color: 0x28252c, roughness: 0.45 }); // 建立清楚可見的深色圓眼睛材質。
  var body = createShadowMesh(modelRoot, new THREE.SphereGeometry(0.42, 9, 7), coatMaterial); // 建立圓潤的低多邊小動物身體。
  body.position.set(0, 0.36, -0.02); // 將身體放在小動物根群組中央。
  body.scale.set(0.82, 0.78, 1.08); // 將球體壓成短小柔和的身體比例。
  var chest = createShadowMesh(modelRoot, new THREE.SphereGeometry(0.23, 8, 6), muzzleMaterial); // 建立胸口的淺色毛團。
  chest.position.set(0, 0.35, 0.31); // 將胸口毛團放在動物身體前側。
  chest.scale.set(0.8, 0.95, 0.55); // 將胸口調整成貼合身體的柔和斑塊。
  var head = createShadowMesh(modelRoot, new THREE.SphereGeometry(0.29, 9, 7), coatMaterial); // 建立小動物圓球頭部。
  head.position.set(0, 0.7, 0.27); // 將頭部放在胸口與身體前上方。
  head.scale.set(1, 0.92, 0.92); // 將頭部調整成親切的圓潤比例。
  for (var eyeSide = -1; eyeSide <= 1; eyeSide += 2) { // 在臉部兩側各建立一顆黑亮的小眼睛。
    var eye = createShadowMesh(modelRoot, new THREE.SphereGeometry(0.035, 7, 5), eyeMaterial); // 建立目前動物的一顆小圓眼睛。
    eye.position.set(eyeSide * 0.105, 0.735, 0.525); // 將眼睛放在臉部前方並左右對稱。
    eye.castShadow = false; // 避免小眼睛在臉部產生不必要的陰影。
  } // 結束小動物眼睛建立迴圈。
  var nose = createShadowMesh(modelRoot, new THREE.SphereGeometry(0.055, 7, 5), noseMaterial); // 建立顯眼而柔和的小動物鼻子。
  nose.position.set(0, 0.66, 0.55); // 將鼻子放在兩眼下方的臉部前側。
  nose.scale.set(1.05, 0.72, 0.72); // 將圓鼻微微壓扁以符合幾何小人比例。
  var ears = []; // 建立保存兩隻耳朵以調整造型角度的陣列。
  for (var earSide = -1; earSide <= 1; earSide += 2) { // 在頭頂左右兩側建立一對特色耳朵。
    var earGeometry = typeIndex === 0 ? new THREE.SphereGeometry(0.13, 7, 5) : new THREE.ConeGeometry(typeIndex === 1 ? 0.14 : 0.13, typeIndex === 1 ? 0.34 : 0.28, 5); // 兔兔使用長橢圓耳朵，狐狸與貓咪使用尖耳朵。
    var ear = createShadowMesh(modelRoot, earGeometry, coatMaterial); // 建立目前小動物的一隻主色耳朵。
    ear.position.set(earSide * 0.16, typeIndex === 0 ? 1.02 : 0.94, 0.23); // 將耳朵對稱地放在頭頂。
    ear.scale.set(typeIndex === 0 ? 0.72 : 1, typeIndex === 0 ? 1.9 : 1, typeIndex === 0 ? 0.58 : 1); // 將兔耳拉長並保留狐狸或貓咪的尖耳比例。
    ear.rotation.z = -earSide * (typeIndex === 0 ? 0.12 : 0.18); // 讓左右耳朵自然向外微微傾斜。
    ears.push(ear); // 保存目前耳朵以便小動物跳躍時同步晃動。
  } // 結束小動物左右耳朵建立迴圈。
  if (typeIndex === 0) { // 兔兔耳朵加入淡粉色內耳細節。
    for (var innerSide = -1; innerSide <= 1; innerSide += 2) { // 在兔兔兩隻耳朵內側各加一塊粉色毛面。
      var innerEar = createShadowMesh(modelRoot, new THREE.SphereGeometry(0.07, 6, 5), noseMaterial); // 建立一片柔和粉色的兔耳內側。
      innerEar.position.set(innerSide * 0.16, 1.04, 0.31); // 將粉色內耳放在長耳朵的前面。
      innerEar.scale.set(0.58, 1.55, 0.35); // 將粉色內耳壓成細長的橢圓形。
    } // 結束兔兔內耳細節建立迴圈。
  } // 結束兔兔內耳外觀條件。
  var tail = new THREE.Group(); // 建立會輕柔擺動的小動物尾巴支點。
  tail.position.set(0, 0.42, -0.34); // 將尾巴支點放在身體後端。
  modelRoot.add(tail); // 將尾巴支點加入目前動物造型。
  var tailBall = createShadowMesh(tail, new THREE.SphereGeometry(typeIndex === 1 ? 0.2 : 0.14, 7, 5), typeIndex === 1 ? muzzleMaterial : coatMaterial); // 以毛球拼出狐狸蓬尾或兔兔、貓咪短尾。
  tailBall.position.set(0, 0.06, -0.14); // 將尾巴毛球往動物後方延伸。
  tailBall.scale.set(typeIndex === 1 ? 0.86 : 0.9, typeIndex === 1 ? 0.86 : 0.9, typeIndex === 2 ? 1.65 : 1.2); // 讓狐狸尾巴更蓬鬆並使貓咪尾巴稍微修長。
  if (typeIndex === 1) { // 小狐狸蓬尾尖端加上淺色毛球。
    var tailTip = createShadowMesh(tail, new THREE.SphereGeometry(0.12, 7, 5), muzzleMaterial); // 建立小狐狸尾巴最末端的奶油白毛尖。
    tailTip.position.set(0, 0.06, -0.34); // 將淺色尾尖接在橘色蓬尾末端。
    tailTip.scale.set(0.9, 0.9, 1.1); // 將尾尖調整成與橘色尾巴相連的圓潤形狀。
  } // 結束小狐狸白色尾尖建立條件。
  return { root: modelRoot, tail: tail, ears: ears }; // 回傳目前小動物造型、尾巴與耳朵動畫支點。
} // 結束單一低多邊形小動物模型建立函式。

function getCurrentPlayerOutfitName() { // 回傳玩家目前穿著配色的繁體中文名稱。
  return playerOutfitPalettes[playerOutfitIndex].name; // 依目前配色索引取得服裝名稱供 HUD 顯示。
} // 結束玩家目前服裝名稱查詢函式。

function cyclePlayerOutfit() { // 在冒險藍、森林綠、皇家紫與暖陽橘間切換玩家服裝。
  if (!playerActor || !playerActor.hatMaterial) { // 確認玩家服裝與尖帽材質都已建立。
    throw new Error("玩家角色尚未準備完成，無法換裝。"); // 明確回報尚未初始化的換裝操作。
  } // 結束玩家換裝狀態檢查。
  playerOutfitIndex = (playerOutfitIndex + 1) % playerOutfitPalettes.length; // 前進至下一套配色並在最後一套後回到冒險藍。
  var palette = playerOutfitPalettes[playerOutfitIndex]; // 取得本次要套用的服裝、手腳與帽子顏色。
  playerActor.bodyMaterial.color.setHex(palette.body); // 更新玩家衣服主體的顏色。
  playerActor.limbMaterial.color.setHex(palette.limb); // 同步更新玩家手腳與鞋子的顏色。
  playerActor.hatMaterial.color.setHex(palette.hat); // 更新玩家尖帽的顏色。
  return palette.name; // 回傳新服裝名稱以便 HUD 或回饋訊息使用。
} // 結束玩家服裝配色切換函式。

function getCurrentFollowerPetName() { // 回傳目前跟隨小動物造型的繁體中文名稱。
  if (!followerPetActor) { // 確認跟隨小動物已經建立。
    throw new Error("跟隨小動物尚未準備完成，無法查詢造型。"); // 明確回報尚未初始化的小動物查詢。
  } // 結束小動物造型查詢狀態檢查。
  return followerPetTypes[followerPetActor.modelIndex]; // 依目前造型索引回傳小動物名稱。
} // 結束目前小動物名稱查詢函式。

function cycleFollowerPet() { // 在兔兔、小狐狸與小貓咪造型間切換跟隨小動物。
  if (!followerPetActor) { // 確認跟隨小動物的模型已經建立。
    throw new Error("跟隨小動物尚未準備完成，無法切換造型。"); // 明確回報尚未初始化的小動物切換操作。
  } // 結束小動物切換狀態檢查。
  followerPetActor.models[followerPetActor.modelIndex].visible = false; // 隱藏目前顯示的小動物造型。
  followerPetActor.modelIndex = (followerPetActor.modelIndex + 1) % followerPetActor.models.length; // 前進至下一種造型並在最後一種後回到兔兔。
  followerPetActor.models[followerPetActor.modelIndex].visible = true; // 顯示切換後的小動物造型。
  return getCurrentFollowerPetName(); // 回傳新造型名稱供 HUD 或回饋訊息使用。
} // 結束跟隨小動物造型切換函式。

function updateFollowerPet(deltaTime) { // 平滑追隨玩家並讓小動物行走時跳躍、休息時輕微晃動。
  if (!followerPetActor || !playerActor) { // 確認玩家與小動物都已完成建立。
    return; // 任一角色尚未建立時略過跟隨動畫。
  } // 結束跟隨角色有效性檢查。
  playerActor.root.updateMatrixWorld(true); // 確保本影格玩家位置與朝向已更新供小動物計算跟隨點。
  var desiredPosition = new THREE.Vector3(0, 0, -0.95); // 將小動物目標放在玩家後方並稍微錯開。
  playerActor.root.localToWorld(desiredPosition); // 將玩家後方的區域座標轉換成世界座標。
  followerPetActor.root.position.lerp(desiredPosition, 1 - Math.exp(-5.4 * deltaTime)); // 以平滑指數插值追隨玩家並避免瞬間位移。
  var isWalking = playerActor.waypointIndex < playerActor.waypoints.length; // 依玩家是否仍有行走目標決定小動物跳躍節奏。
  followerPetActor.hopPhase += deltaTime * (isWalking ? 10 : 2.3); // 行走時加快跳躍相位，停下時改為慢速呼吸晃動。
  var groundHeight = getWalkSurfaceHeight(followerPetActor.root.position.x, followerPetActor.root.position.z); // 依小動物所在的島面或橋面取得地面高度。
  var hopHeight = isWalking ? Math.abs(Math.sin(followerPetActor.hopPhase)) * 0.24 : Math.abs(Math.sin(followerPetActor.hopPhase)) * 0.045; // 行走時跳得更明顯，停留時僅輕微上下晃動。
  followerPetActor.root.position.y = groundHeight + hopHeight; // 將小動物放在當前地面上並套用跳躍高度。
  followerPetActor.root.rotation.y = playerActor.root.rotation.y; // 讓小動物大致面向與玩家相同的方向。
  followerPetActor.root.rotation.z = isWalking ? Math.sin(followerPetActor.hopPhase) * 0.08 : 0; // 跳躍時加入細微左右傾斜增加活潑感。
  var currentTail = followerPetActor.tails[followerPetActor.modelIndex]; // 取得目前造型的尾巴支點。
  currentTail.rotation.x = Math.sin(followerPetActor.hopPhase * 0.7) * 0.22; // 讓小動物尾巴隨跳躍相位溫柔擺動。
  currentTail.rotation.y = Math.sin(followerPetActor.hopPhase * 0.5) * 0.18; // 讓尾巴再加入輕微左右搖擺。
} // 結束小動物平滑跟隨與跳躍動畫函式。

function addFairy() { // 建立發光黃色八面體精靈與拍動翅膀。
  var fairyRoot = new THREE.Group(); // 建立精靈根群組供平滑跟隨玩家。
  var fairyMaterial = new THREE.MeshStandardMaterial({ color: 0xffe45c, emissive: 0xffc21b, emissiveIntensity: 2.1, flatShading: true }); // 建立黃色自發光低多邊體材質。
  var fairyBody = createShadowMesh(fairyRoot, new THREE.OctahedronGeometry(0.27, 0), fairyMaterial); // 建立八面體形狀的精靈身體。
  fairyBody.position.y = 0.08; // 將精靈身體置於根群組中央。
  var wingMaterial = new THREE.MeshStandardMaterial({ color: 0xfff1a8, emissive: 0xffd95e, emissiveIntensity: 0.7, transparent: true, opacity: 0.82, side: THREE.DoubleSide }); // 建立半透明淡黃色翅膀材質。
  var leftWing = new THREE.Group(); // 建立左側翅膀旋轉支點。
  leftWing.position.set(-0.18, 0.1, 0); // 將左翅根部連接在精靈身體左側。
  fairyRoot.add(leftWing); // 將左翅旋轉支點加入精靈。
  var leftWingShape = createShadowMesh(leftWing, new THREE.SphereGeometry(0.22, 8, 6), wingMaterial); // 建立左側橢圓形翅膀。
  leftWingShape.scale.set(0.85, 0.12, 0.5); // 將左翅壓扁並沿外側延伸。
  leftWingShape.position.x = -0.16; // 將左翅形狀放在支點外側。
  var rightWing = new THREE.Group(); // 建立右側翅膀旋轉支點。
  rightWing.position.set(0.18, 0.1, 0); // 將右翅根部連接在精靈身體右側。
  fairyRoot.add(rightWing); // 將右翅旋轉支點加入精靈。
  var rightWingShape = createShadowMesh(rightWing, new THREE.SphereGeometry(0.22, 8, 6), wingMaterial); // 建立右側橢圓形翅膀。
  rightWingShape.scale.set(0.85, 0.12, 0.5); // 將右翅壓扁並沿外側延伸。
  rightWingShape.position.x = 0.16; // 將右翅形狀放在支點外側。
  var fairyLight = new THREE.PointLight(0xffd34d, 0.9, 3.5); // 建立照亮附近地面的暖黃色精靈光源。
  fairyLight.position.y = 0.08; // 將精靈光源放在八面體身體位置。
  fairyRoot.add(fairyLight); // 將光源加入精靈群組。
  fairyRoot.position.set(playerActor.root.position.x + 0.9, playerActor.root.position.y + 2.15, playerActor.root.position.z + 0.5); // 將精靈初始放在玩家附近的空中。
  scene.add(fairyRoot); // 將精靈加入場景。
  fairyActor = { root: fairyRoot, leftWing: leftWing, rightWing: rightWing }; // 保存精靈物件與翅膀以供動畫更新。
} // 結束精靈建立函式。

function addWalkingNPC(startX, endX, z, groundY, bodyColor, hairColor, speed, restPointX) { // 建立會在路徑端點與長椅旁休息的往返路人。
  var npc = createCharacter({ bodyColor: bodyColor, hairColor: hairColor, limbColor: 0x493c34 }); // 建立配色不同的背景人形角色。
  npc.root.scale.setScalar(0.78); // 將背景路人縮小以區別於玩家。
  npc.root.position.set(startX, groundY, z); // 將路人放在指定平台的起點與高度。
  scene.add(npc.root); // 將路人加入場景。
  walkerActors.push({ rig: npc, startX: startX, endX: endX, z: z, groundY: groundY, restPointX: restPointX, direction: 1, pendingDirection: 0, speed: speed, walkCycle: 0, restTimer: 0, restDuration: 1.25 + walkerActors.length * 0.2 }); // 保存路線、地面高度、長椅休息點與停留計時狀態。
} // 結束背景路人建立函式。

function addBridgeWalker() { // 建立會沿外圈橋樑穿梭並在守衛島短暫休息的城鎮路人。
  var walker = createCharacter({ bodyColor: 0x8a6a3e, hairColor: 0x49352c, limbColor: 0x62482f }); // 建立穿著赭金色旅人服裝的低多邊人形角色。
  walker.root.scale.setScalar(0.72); // 將穿梭路人的尺寸調小以襯托群島城鎮感。
  var routePoints = getIslandRoutePoints([1, 3, 4]); // 設定路人從潮汐島經守衛島往賢者島往返穿梭。
  walker.root.position.copy(routePoints[0]); // 將路人放在潮汐試煉島中心並對齊平台高度。
  scene.add(walker.root); // 將穿梭路人加入場景。
  walkerActors.push({ rig: walker, routePoints: routePoints, routeIndex: 0, restAtRouteIndex: 1, direction: 1, pendingDirection: 0, speed: 1.45, walkCycle: 0, restTimer: 0, restDuration: 1.1 }); // 保存外圈橋路、島嶼停留點與路人移動狀態。
} // 結束中央廣場與橋面穿梭路人建立函式。

function addBicycleRider() { // 建立幾何腳踏車、旋轉輪胎與乘坐其上的騎士。
  var bicycle = new THREE.Group(); // 建立腳踏車根群組以便沿路線移動。
  var frameMaterial = new THREE.MeshStandardMaterial({ color: 0x9b3d2c, roughness: 0.65, metalness: 0.25 }); // 建立深紅色金屬車架材質。
  var tireMaterial = new THREE.MeshStandardMaterial({ color: 0x292d30, roughness: 0.9 }); // 建立深色輪胎材質。
  var rimMaterial = new THREE.MeshStandardMaterial({ color: 0xb7c2c4, roughness: 0.4, metalness: 0.65 }); // 建立銀灰色輪框與輻條材質。
  var wheelCenters = [new THREE.Vector3(-0.82, 0.37, 0), new THREE.Vector3(0.82, 0.37, 0)]; // 設定後輪與前輪的中心位置。
  var wheels = []; // 建立輪組清單以便逐輪旋轉。
  for (var index = 0; index < wheelCenters.length; index += 1) { // 逐一建立腳踏車前後輪。
    var wheel = new THREE.Group(); // 建立單一輪胎的旋轉群組。
    wheel.position.copy(wheelCenters[index]); // 將輪胎群組放置在車架輪軸位置。
    createShadowMesh(wheel, new THREE.TorusGeometry(0.35, 0.055, 6, 12), tireMaterial); // 使用圓環幾何建立低多邊形輪胎。
    var hub = createShadowMesh(wheel, new THREE.CylinderGeometry(0.075, 0.075, 0.18, 8), rimMaterial); // 建立穿過輪心的金屬輪軸。
    hub.rotation.x = Math.PI / 2; // 將輪軸旋轉為沿腳踏車左右方向。
    for (var spokeIndex = 0; spokeIndex < 8; spokeIndex += 1) { // 在輪圈中均勻配置八根輻條。
      var spoke = createShadowMesh(wheel, new THREE.BoxGeometry(0.035, 0.59, 0.035), rimMaterial); // 建立連接輪軸與輪圈的金屬輻條。
      spoke.rotation.z = spokeIndex * Math.PI / 4; // 將每根輻條以四十五度間距旋轉。
    } // 結束單輪輻條建立迴圈。
    bicycle.add(wheel); // 將輪胎加入腳踏車群組。
    wheels.push(wheel); // 保存輪胎供騎乘時旋轉。
  } // 結束前後輪建立迴圈。
  var rearWheel = wheelCenters[0]; // 取得後輪中心做為車架定位參考。
  var frontWheel = wheelCenters[1]; // 取得前輪中心做為車架定位參考。
  var seatJoint = new THREE.Vector3(-0.2, 0.78, 0); // 設定座墊下方車架接點。
  var handleJoint = new THREE.Vector3(0.55, 0.83, 0); // 設定車把下方車架接點。
  var pedalJoint = new THREE.Vector3(0, 0.4, 0); // 設定踏板曲柄中心。
  addBicycleBeam(bicycle, rearWheel, seatJoint, 0.075, frameMaterial); // 連接後輪軸與座墊接點。
  addBicycleBeam(bicycle, seatJoint, pedalJoint, 0.075, frameMaterial); // 連接座墊接點與踏板接點。
  addBicycleBeam(bicycle, pedalJoint, rearWheel, 0.075, frameMaterial); // 連接踏板接點與後輪軸。
  addBicycleBeam(bicycle, seatJoint, handleJoint, 0.075, frameMaterial); // 連接座墊接點與車把接點。
  addBicycleBeam(bicycle, pedalJoint, frontWheel, 0.075, frameMaterial); // 連接踏板接點與前輪軸。
  addBicycleBeam(bicycle, handleJoint, frontWheel, 0.075, frameMaterial); // 連接車把接點與前輪軸。
  var saddle = createShadowMesh(bicycle, new THREE.BoxGeometry(0.48, 0.12, 0.28), tireMaterial); // 建立騎士乘坐的方形座墊。
  saddle.position.set(-0.23, 0.91, 0); // 將座墊固定在車架後上方。
  var handlebar = createShadowMesh(bicycle, new THREE.CylinderGeometry(0.045, 0.045, 0.52, 6), rimMaterial); // 建立橫向金屬車把。
  handlebar.position.set(0.62, 0.96, 0); // 將車把放在前叉上方。
  handlebar.rotation.x = Math.PI / 2; // 將車把旋轉為沿車身左右方向。
  var crank = new THREE.Group(); // 建立會轉動的踏板曲柄群組。
  crank.position.copy(pedalJoint); // 將曲柄群組放在車架踏板接點。
  bicycle.add(crank); // 將踏板曲柄群組加入腳踏車。
  var crankBar = createShadowMesh(crank, new THREE.BoxGeometry(0.48, 0.07, 0.08), rimMaterial); // 建立曲柄橫桿。
  var leftPedal = createShadowMesh(crank, new THREE.BoxGeometry(0.2, 0.08, 0.16), tireMaterial); // 建立曲柄一端的踏板。
  leftPedal.position.x = -0.29; // 將左踏板放在曲柄外端。
  var rightPedal = createShadowMesh(crank, new THREE.BoxGeometry(0.2, 0.08, 0.16), tireMaterial); // 建立曲柄另一端的踏板。
  rightPedal.position.x = 0.29; // 將右踏板放在曲柄另一端。
  var rider = createCharacter({ bodyColor: 0x74452d, hairColor: 0x382d27, limbColor: 0x49382e }); // 建立穿著棕色衣物的腳踏車騎士。
  rider.root.scale.setScalar(0.62); // 縮小騎士模型以配合腳踏車尺寸。
  rider.root.position.set(-0.18, 0.57, 0); // 將騎士放在座墊上方。
  rider.root.rotation.y = Math.PI / 2; // 讓騎士面朝腳踏車前進方向。
  rider.arms[0].rotation.x = -0.95; // 讓左臂向前伸向車把。
  rider.arms[1].rotation.x = -0.95; // 讓右臂向前伸向車把。
  rider.legs[0].rotation.x = -0.85; // 將左腿彎向踏板位置。
  rider.legs[1].rotation.x = -0.85; // 將右腿彎向踏板位置。
  bicycle.add(rider.root); // 將騎士安裝在腳踏車上。
  var bicycleRoutePoints = getIslandRoutePoints(gloryGateUnlocked ? [0, 1, 3, 4, 5] : [0, 1, 3, 4]); // 封印開啟前讓騎士在賢者島折返，開啟後再加入榮耀島路線。
  bicycle.position.copy(bicycleRoutePoints[0]); // 將腳踏車放在右前方起點島中心並對齊島面。
  bicycle.position.y += 0.035; // 將車輪底部微微抬離地面以避免模型與平台表面重疊。
  scene.add(bicycle); // 將腳踏車與騎士加入場景。
  bicycleActor = { root: bicycle, wheels: wheels, crank: crank, rider: rider, routePoints: bicycleRoutePoints, routeIndex: 0, direction: 1, speed: 2.35, rideCycle: 0 }; // 保存外圈往返路線、前進方向與輪胎動畫狀態。
} // 結束腳踏車與騎士建立函式。

function addBicycleBeam(parent, start, end, thickness, material) { // 以細長方塊連接腳踏車車架的兩個端點。
  var direction = new THREE.Vector3().subVectors(end, start); // 計算車架管件的方向與長度。
  var beam = createShadowMesh(parent, new THREE.BoxGeometry(thickness, direction.length(), thickness), material); // 建立符合車架長度的方形管件。
  beam.position.copy(start).add(end).multiplyScalar(0.5); // 將管件中心放在兩個接點的中間。
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize()); // 將管件長軸旋轉至兩接點方向。
  return beam; // 回傳管件供呼叫端需要時調整。
} // 結束腳踏車車架管件建立函式。

function getGloryGateForTarget(targetObject) { // 找出點擊榮耀島或封印橋面時應停靠的最近光牆入口。
  if (!targetObject || gloryGateUnlocked) { // 沒有目標物件或封印已開啟時不攔截移動。
    return null; // 回傳沒有需要處理的封印入口。
  } // 結束封印攔截狀態檢查。
  if (typeof targetObject.userData.bridgeIndex === "number") { // 確認玩家點擊的是具有橋樑索引的橋面。
    for (var gateIndex = 0; gateIndex < gloryGateActors.length; gateIndex += 1) { // 尋找目前橋面對應的榮耀島封印。
      if (gloryGateActors[gateIndex].bridgeIndex === targetObject.userData.bridgeIndex) { // 確認目前橋面就是通往榮耀島的封印橋。
        return gloryGateActors[gateIndex]; // 回傳該橋口光牆以便將玩家停在入口前。
      } // 結束封印橋樑索引比對。
    } // 結束封印橋樑搜尋迴圈。
  } // 結束橋面目標封印查詢。
  if (targetObject.userData.islandIndex !== 5) { // 只有直接點擊榮耀島平台時才搜尋最近的入口。
    return null; // 其他平台無需顯示榮耀島封印提示。
  } // 結束榮耀島平台點擊檢查。
  var nearestGate = null; // 保存目前距離玩家最近的榮耀島入口。
  var nearestDistance = Infinity; // 將最近入口距離初始化為無限遠。
  for (var gateIndex = 0; gateIndex < gloryGateActors.length; gateIndex += 1) { // 逐一比較每個封印橋口外側的島嶼位置。
    var gate = gloryGateActors[gateIndex]; // 取得目前榮耀島入口資料。
    var sourceIsland = islandPlatforms[gate.sourceIsland]; // 取得目前橋口安全側所在島嶼中心。
    var distance = Math.hypot(playerActor.root.position.x - sourceIsland.x, playerActor.root.position.z - sourceIsland.z); // 計算玩家到目前入口外側島嶼的水平距離。
    if (distance < nearestDistance) { // 保留目前離玩家最近的安全側入口。
      nearestDistance = distance; // 更新最近入口距離。
      nearestGate = gate; // 記錄目前最適合停靠的封印入口。
    } // 結束最近入口選擇。
  } // 結束榮耀島封印入口搜尋迴圈。
  return nearestGate; // 回傳最近的封印入口供玩家停止在橋口前。
} // 結束榮耀島封印入口查詢函式。

function setPlayerDestination(target, targetObject) { // 設定玩家行走目標、攔截封印並安排必要的橋面中繼點。
  if (!playerActor || !target) { // 確認玩家與點擊目標都已存在。
    return null; // 玩家尚未建立或目標無效時不設定移動。
  } // 結束目標有效性檢查。
  var destination = target.clone(); // 複製目標避免修改射線交點資料。
  destination.y = getWalkSurfaceHeight(destination.x, destination.z); // 依點擊位置查詢平台或橋面的正確高度。
  playerActor.waypoints = []; // 清除先前路徑以便接受最新的點擊目標。
  playerActor.waypointIndex = 0; // 重設目前路徑節點索引。
  var currentIsland = getNearestIslandIndex(playerActor.root.position.x, playerActor.root.position.z); // 以玩家目前位置最近的平台作為圖路徑起點。
  var blockedGate = getGloryGateForTarget(targetObject); // 判斷目前點擊目標是否為尚未解封的榮耀島或其橋口。
  if (blockedGate) { // 玩家嘗試進入封印橋或直接點擊榮耀島時先改走到安全停靠點。
    destination.copy(blockedGate.approachPoint); // 將目的地改為所選橋口前的安全平台位置。
    destination.y = getWalkSurfaceHeight(destination.x, destination.z); // 依安全停靠位置重新取得正確平台高度。
  } // 結束封印橋口目的地攔截。
  var destinationIsland = -1; // 初始化點擊目的地所屬平台索引。
  for (var islandIndex = 0; islandIndex < islandPlatforms.length; islandIndex += 1) { // 判斷點擊位置是否直接落在任一平台頂面。
    var island = islandPlatforms[islandIndex]; // 取得目前平台中心與平面位置。
    if (Math.abs(destination.x - island.x) <= islandHalfSize && Math.abs(destination.z - island.z) <= islandHalfSize) { // 確認點擊點位於平台方形邊界內。
      destinationIsland = islandIndex; // 記錄點擊平台作為目的島嶼。
      break; // 找到目的平台後停止檢查。
    } // 結束平台範圍判斷。
  } // 結束目的平台搜尋。
  var destinationBridge = destinationIsland < 0 ? getBridgeSurfaceData(destination.x, destination.z) : null; // 只有未命中平台時才判斷目的地是否位於橋面。
  var destinationPath = []; // 建立玩家從目前島嶼到目的地的島嶼路徑。
  if (destinationIsland >= 0) { // 點擊在平台時直接搜尋通往目的島的最短橋路。
    destinationPath = findIslandPath(currentIsland, destinationIsland); // 計算所有外圈與中央橋的最短可行路徑。
    for (var pathIndex = 0; pathIndex < destinationPath.length - 1; pathIndex += 1) { // 依路徑相鄰島嶼插入跨橋中繼點。
      var platformLink = getIslandLinkIndex(destinationPath[pathIndex], destinationPath[pathIndex + 1]); // 找出目前路徑相鄰島之間的橋樑。
      if (platformLink >= 0) { // 確認兩座路徑島嶼之間存在可通行橋樑。
        playerActor.waypoints.push(getBridgePathPoint(platformLink)); // 將橋面中心作為安全移動中繼點。
        var nextPathIsland = destinationPath[pathIndex + 1]; // 取得目前橋樑另一端的平台索引。
        var nextPathPlatform = islandPlatforms[nextPathIsland]; // 取得目前橋樑另一端的平台中心位置。
        playerActor.waypoints.push(new THREE.Vector3(nextPathPlatform.x, getIslandTopY(nextPathIsland), nextPathPlatform.z)); // 先沿橋面中心線走到對岸平台中心再前往點擊位置。
      } // 結束路徑橋樑有效性檢查。
    } // 結束平台目的地跨島路徑建立。
  } else if (destinationBridge) { // 點擊在橋面時比較從橋樑任一端抵達目的點的路徑成本。
    var targetLink = islandLinks[destinationBridge.linkIndex]; // 取得目的橋面所連接的兩座島。
    var pathFromStart = findIslandPath(currentIsland, targetLink.from); // 搜尋玩家到目的橋樑起點的最短島嶼路徑。
    var pathFromEnd = findIslandPath(currentIsland, targetLink.to); // 搜尋玩家到目的橋樑終點的最短島嶼路徑。
    var startIsland = islandPlatforms[targetLink.from]; // 取得目的橋樑起點島中心位置。
    var endIsland = islandPlatforms[targetLink.to]; // 取得目的橋樑終點島中心位置。
    var startCost = Math.hypot(destination.x - startIsland.x, destination.z - startIsland.z); // 計算從橋樑起點接近點擊位置的額外距離。
    var endCost = Math.hypot(destination.x - endIsland.x, destination.z - endIsland.z); // 計算從橋樑終點接近點擊位置的額外距離。
    for (var startStep = 0; startStep < pathFromStart.length - 1; startStep += 1) { // 累加經由橋樑起點路徑的中心間距離。
      var startStepIsland = islandPlatforms[pathFromStart[startStep]]; // 取得目前起點路徑島嶼。
      var nextStartIsland = islandPlatforms[pathFromStart[startStep + 1]]; // 取得起點路徑中的下一座島。
      startCost += Math.hypot(nextStartIsland.x - startStepIsland.x, nextStartIsland.z - startStepIsland.z); // 累加起點路徑的橋接距離。
    } // 結束起點方向路徑成本計算。
    for (var endStep = 0; endStep < pathFromEnd.length - 1; endStep += 1) { // 累加經由橋樑終點路徑的中心間距離。
      var endStepIsland = islandPlatforms[pathFromEnd[endStep]]; // 取得目前終點路徑島嶼。
      var nextEndIsland = islandPlatforms[pathFromEnd[endStep + 1]]; // 取得終點路徑中的下一座島。
      endCost += Math.hypot(nextEndIsland.x - endStepIsland.x, nextEndIsland.z - endStepIsland.z); // 累加終點路徑的橋接距離。
    } // 結束終點方向路徑成本計算。
    destinationPath = startCost <= endCost ? pathFromStart : pathFromEnd; // 選擇能較短抵達點擊橋面的島嶼序列。
    for (var bridgePathIndex = 0; bridgePathIndex < destinationPath.length - 1; bridgePathIndex += 1) { // 依所選路徑插入已連接橋樑的中心點。
      var pathLink = getIslandLinkIndex(destinationPath[bridgePathIndex], destinationPath[bridgePathIndex + 1]); // 查詢目前跨島路徑的橋樑索引。
      if (pathLink >= 0) { // 確認目前相鄰平台存在實際橋樑。
        playerActor.waypoints.push(getBridgePathPoint(pathLink)); // 將橋面中心加入玩家安全路徑。
        var pathEndIslandIndex = destinationPath[bridgePathIndex + 1]; // 取得目前橋樑另一端的平台索引。
        var pathEndIsland = islandPlatforms[pathEndIslandIndex]; // 取得目前橋樑另一端的平台中心。
        playerActor.waypoints.push(new THREE.Vector3(pathEndIsland.x, getIslandTopY(pathEndIslandIndex), pathEndIsland.z)); // 先走到對岸平台中心以維持橋面中心線行走。
      } // 結束相鄰橋樑有效性檢查。
    } // 結束橋面目的地的前置跨島路徑建立。
  } // 結束目的地平台或橋面路徑選擇。
  playerActor.waypoints.push(destination); // 將點擊位置設為最後一個行走目標。
  return !blockedGate; // 回報是否接受原始目標，false 代表已安全攔截在封印橋口前。
} // 結束玩家目的地設定函式。

function returnPlayerToRestStation() { // 將玩家安全傳送至中央休息站並停止目前行走路徑。
  if (!playerActor) { // 確認玩家角色已經建立。
    return false; // 玩家尚未建立時回報無法執行返回。
  } // 結束玩家角色有效性檢查。
  var restIsland = islandPlatforms[2]; // 取得中央休息站島的位置與高度資料。
  playerActor.waypoints = []; // 清除目前尚未完成的跨島行走路徑。
  playerActor.waypointIndex = 0; // 重設玩家路徑節點索引。
  playerActor.root.position.set(restIsland.x, getIslandTopY(2), restIsland.z + 1.15); // 將玩家傳送到中央休息站內安全且遠離營火的位置。
  playerActor.root.rotation.y = 0; // 讓玩家返回後面向休息站前方。
  animateCharacterLimbs(playerActor, playerActor.walkCycle, false); // 立即停止手腳擺動並恢復站立姿勢。
  return true; // 回報玩家已成功返回中央休息站。
} // 結束中央休息站快速返回函式。

function animateCharacterLimbs(rig, phase, walking) { // 依走路狀態擺動人形角色的手腳。
  for (var index = 0; index < rig.arms.length; index += 1) { // 逐一更新角色左右手臂。
    rig.arms[index].rotation.x = walking ? Math.sin(phase + index * Math.PI) * 0.65 : 0; // 行走時讓手臂交替擺動，停止時放鬆垂下。
  } // 結束手臂動畫更新迴圈。
  for (var index = 0; index < rig.legs.length; index += 1) { // 逐一更新角色左右腿部。
    rig.legs[index].rotation.x = walking ? Math.sin(phase + index * Math.PI) * 0.72 : 0; // 行走時讓雙腿交替邁步，停止時回到站立姿勢。
  } // 結束腿部動畫更新迴圈。
} // 結束人形角色手腳動畫函式。

function updatePlayerMovement(deltaTime) { // 沿著目標點與橋面中繼點移動玩家。
  if (!playerActor) { // 確認玩家角色已建立。
    return; // 玩家不存在時略過移動更新。
  } // 結束玩家存在檢查。
  var isWalking = playerActor.waypointIndex < playerActor.waypoints.length; // 判斷玩家是否還有尚未抵達的路徑節點。
  if (isWalking) { // 玩家仍有目標節點時更新位置。
    var waypoint = playerActor.waypoints[playerActor.waypointIndex]; // 取得目前正在前往的目標節點。
    var dx = waypoint.x - playerActor.root.position.x; // 計算玩家到目標的水平位移。
    var dz = waypoint.z - playerActor.root.position.z; // 計算玩家到目標的深度位移。
    var distance = Math.sqrt(dx * dx + dz * dz); // 計算玩家到目標的地面距離。
    var movement = playerActor.speed * deltaTime; // 依影格時間計算本次可移動距離。
    if (distance <= movement || distance < 0.015) { // 判斷玩家是否已到達目前路徑節點。
      playerActor.root.position.x = waypoint.x; // 將玩家精確放到節點水平位置。
      playerActor.root.position.z = waypoint.z; // 將玩家精確放到節點深度位置。
      playerActor.waypointIndex += 1; // 切換到下一個路徑節點。
    } else { // 玩家尚未到達目標時持續向前行走。
      playerActor.root.position.x += dx / distance * movement; // 沿目標方向更新玩家水平座標。
      playerActor.root.position.z += dz / distance * movement; // 沿目標方向更新玩家深度座標。
      playerActor.root.rotation.y = Math.atan2(dx, dz); // 讓玩家面向目前的行走方向。
    } // 結束玩家目標節點距離判斷。
    playerActor.walkCycle += deltaTime * 10; // 累加玩家走路動畫相位。
  } // 結束玩家行走狀態更新。
  isWalking = playerActor.waypointIndex < playerActor.waypoints.length; // 重新確認是否仍有待前往節點。
  playerActor.root.position.y = getWalkSurfaceHeight(playerActor.root.position.x, playerActor.root.position.z) + (isWalking ? Math.abs(Math.sin(playerActor.walkCycle * 2)) * 0.045 : 0); // 依目前島面或橋面高度更新玩家並以輕微起伏表現步伐。
  animateCharacterLimbs(playerActor, playerActor.walkCycle, isWalking); // 依行走狀態更新玩家手腳擺動。
} // 結束玩家移動動畫更新函式。

function updateWalkerMovement(actor, deltaTime) { // 讓一位背景路人在兩個端點間來回行走。
  if (actor.routePoints) { // 對具有島嶼路徑的城鎮路人使用任意方向橋路更新。
    updateBridgeWalkerMovement(actor, deltaTime); // 沿預先連接的橋樑與島嶼中心更新路人。
    return; // 避免島嶼路人落入僅適用水平往返的舊路徑。
  } // 結束跨島路人路徑分流。
  if (actor.restTimer > 0) { // 路人休息計時尚未結束時維持站立姿勢。
    actor.restTimer = Math.max(0, actor.restTimer - deltaTime); // 逐影格倒數目前的休息時間。
    if (actor.restTimer === 0 && actor.pendingDirection !== 0) { // 休息結束時確認是否需要在端點轉身。
      actor.direction = actor.pendingDirection; // 套用休息完成後的行走方向。
      actor.pendingDirection = 0; // 清除待套用的轉向資料。
    } // 結束休息後的轉向處理。
    actor.rig.root.position.y = actor.groundY; // 休息時將一般路人穩定放在所屬平台表面。
    actor.rig.root.rotation.y = actor.direction > 0 ? Math.PI / 2 : -Math.PI / 2; // 休息期間維持面向目前或接續的路徑方向。
    animateCharacterLimbs(actor.rig, actor.walkCycle, false); // 休息時讓手腳自然垂下並停止擺動。
    return; // 休息期間不更新路人位置。
  } // 結束路人休息狀態處理。
  var currentX = actor.rig.root.position.x; // 取得路人目前的水平座標。
  var directionX = actor.direction > 0 ? actor.endX - actor.rig.root.position.x : actor.startX - actor.rig.root.position.x; // 計算路人目前朝向的端點位移。
  var distance = Math.abs(directionX); // 取得路人到端點的水平距離。
  var movement = actor.speed * deltaTime; // 依影格時間計算路人移動距離。
  var restDistance = Math.abs(actor.restPointX - currentX); // 計算路人與長椅旁休息點的距離。
  var movingTowardRestPoint = actor.direction > 0 ? actor.restPointX > currentX : actor.restPointX < currentX; // 確認路人目前是否朝長椅休息點前進。
  var reachesRestPoint = movingTowardRestPoint && restDistance <= movement; // 判斷本影格是否將抵達長椅旁休息點。
  if (reachesRestPoint) { // 路人抵達長椅附近時停下稍作休息。
    actor.rig.root.position.x = actor.restPointX; // 將路人精確停在長椅旁的路徑位置。
    actor.pendingDirection = actor.direction; // 休息後沿原方向繼續行走。
    actor.restTimer = actor.restDuration; // 開始一至兩秒的短暫休息。
  } else if (distance <= movement || distance < 0.015) { // 判斷路人是否抵達目前路徑端點。
    actor.rig.root.position.x = actor.direction > 0 ? actor.endX : actor.startX; // 將路人精確放到端點。
    actor.pendingDirection = -actor.direction; // 記錄休息結束後折返的方向。
    actor.restTimer = actor.restDuration; // 抵達路徑端點時開始短暫休息。
  } else { // 路人仍在兩個端點之間時持續行走。
    actor.rig.root.position.x += actor.direction * movement; // 依目前方向更新路人的水平位置。
  } // 結束路人端點距離判斷。
  var isWalking = actor.restTimer === 0; // 判斷路人本影格是否仍在移動。
  actor.rig.root.position.y = actor.groundY + (isWalking ? Math.abs(Math.sin(actor.walkCycle * 2)) * 0.035 : 0); // 行走時輕微起伏，休息時站穩在所屬平台。
  actor.rig.root.rotation.y = actor.direction > 0 ? Math.PI / 2 : -Math.PI / 2; // 讓路人面向目前行走方向。
  if (isWalking) { // 僅在路人行走時累加手腳擺動相位。
    actor.walkCycle += deltaTime * actor.speed * 4; // 累加路人的走路動畫相位。
  } // 結束路人行走相位更新條件。
  animateCharacterLimbs(actor.rig, actor.walkCycle, isWalking); // 行走時擺動手腳，休息時讓手腳站直。
} // 結束單一背景路人移動函式。

function updateBridgeWalkerMovement(actor, deltaTime) { // 沿任意方向的相鄰島嶼中心路徑移動並在端點或廣場停留。
  if (actor.restTimer > 0) { // 路人仍在島嶼休息時暫停移動並站直。
    actor.restTimer = Math.max(0, actor.restTimer - deltaTime); // 逐影格倒數目前島嶼上的休息時間。
    if (actor.restTimer === 0 && actor.pendingDirection !== 0) { // 確認端點休息已結束並需改變前進方向。
      actor.direction = actor.pendingDirection; // 套用休息完成後的路徑方向。
      actor.pendingDirection = 0; // 清除等待套用的路徑方向。
    } // 結束路人休息後的轉向處理。
    animateCharacterLimbs(actor.rig, actor.walkCycle, false); // 休息時停止手腳擺動並維持站立姿勢。
    return; // 休息期間不推進路線。
  } // 結束跨島路人休息狀態。
  var nextIndex = actor.routeIndex + actor.direction; // 計算路人沿目前方向的下一個路徑節點索引。
  if (nextIndex < 0 || nextIndex >= actor.routePoints.length) { // 抵達路線端點時先停下休息再轉身。
    actor.pendingDirection = -actor.direction; // 記錄休息後折返的方向。
    actor.restTimer = actor.restDuration; // 開始端點停留時間。
    return; // 等待端點停留結束後再沿原路折返。
  } // 結束路徑端點休息判斷。
  var target = actor.routePoints[nextIndex]; // 取得路人目前要前往的島嶼中心點。
  var dx = target.x - actor.rig.root.position.x; // 計算路人到目標島嶼的水平差。
  var dz = target.z - actor.rig.root.position.z; // 計算路人到目標島嶼的深度差。
  var distance = Math.hypot(dx, dz); // 計算路人到目標島嶼的平面距離。
  var movement = actor.speed * deltaTime; // 依本影格時間計算路人可移動距離。
  if (distance <= movement || distance < 0.015) { // 抵達目前橋路末端時將角色安置在平台中心。
    actor.rig.root.position.x = target.x; // 將路人水平座標對齊島嶼中心。
    actor.rig.root.position.z = target.z; // 將路人深度座標對齊島嶼中心。
    actor.rig.root.position.y = target.y; // 將路人高度對齊島嶼頂面。
    actor.routeIndex = nextIndex; // 更新目前所在的島嶼路徑節點。
    if (actor.routeIndex === actor.restAtRouteIndex || actor.routeIndex === 0 || actor.routeIndex === actor.routePoints.length - 1) { // 在守衛廣場與路線端點短暫停留。
      actor.pendingDirection = actor.routeIndex === 0 || actor.routeIndex === actor.routePoints.length - 1 ? -actor.direction : 0; // 只在路線端點安排休息後折返。
      actor.restTimer = actor.restDuration; // 讓路人短暫停留並在停止時自然站直。
    } // 結束路徑節點休息條件。
  } else { // 路人尚未抵達下個島嶼時沿橋樑中心線平順前進。
    actor.rig.root.position.x += dx / distance * movement; // 依目標方向更新路人水平座標。
    actor.rig.root.position.z += dz / distance * movement; // 依目標方向更新路人深度座標。
  } // 結束跨島路人節點移動判斷。
  var isWalking = actor.restTimer === 0; // 確認路人本影格是否仍在移動。
  actor.rig.root.position.y = getWalkSurfaceHeight(actor.rig.root.position.x, actor.rig.root.position.z) + (isWalking ? Math.abs(Math.sin(actor.walkCycle * 2)) * 0.035 : 0); // 依橋面斜坡或平台高度更新路人並加入步伐起伏。
  actor.rig.root.rotation.y = Math.atan2(dx, dz); // 讓路人面向目前前往的島嶼與橋樑方向。
  if (isWalking) { // 只在跨島行走時更新手腳擺動相位。
    actor.walkCycle += deltaTime * actor.speed * 4; // 累加跨島路人的步伐動畫相位。
  } // 結束跨島路人動畫相位更新。
  animateCharacterLimbs(actor.rig, actor.walkCycle, isWalking); // 依行走或休息狀態更新路人的四肢姿勢。
} // 結束跨島路人移動與休息函式。

function updateBicycleMovement(deltaTime) { // 讓腳踏車沿外圈島嶼與任意方向橋樑往返騎乘。
  if (!bicycleActor) { // 確認腳踏車已建立。
    return; // 腳踏車不存在時略過更新。
  } // 結束腳踏車存在檢查。
  var routePoints = bicycleActor.routePoints; // 取得腳踏車沿外圈行進的島嶼中心節點。
  var remainingMovement = bicycleActor.speed * deltaTime; // 計算本影格腳踏車可沿路線移動的總距離。
  var segmentStart; // 保存目前路徑線段的起始位置。
  var segmentEnd; // 保存目前路徑線段的結束位置。
  var segmentDistance; // 保存目前路徑線段的平面長度。
  var nextIndex; // 保存腳踏車目前前進方向的下一個路徑節點。
  while (remainingMovement > 0) { // 逐段消耗本影格移動距離以正確通過島嶼與橋樑。
    nextIndex = (bicycleActor.routeIndex + bicycleActor.direction + routePoints.length) % routePoints.length; // 依順逆方向循環取得下一座外圈島。
    segmentStart = routePoints[bicycleActor.routeIndex]; // 取得目前路徑線段的起始島嶼中心。
    segmentEnd = routePoints[nextIndex]; // 取得目前路徑線段的下一座島嶼中心。
    segmentDistance = Math.hypot(segmentEnd.x - segmentStart.x, segmentEnd.z - segmentStart.z); // 計算目前環形路徑線段的長度。
    var segmentRemaining = segmentDistance * (1 - (bicycleActor.routeProgress || 0)); // 計算抵達目前下一座島之前尚需移動的距離。
    if (remainingMovement >= segmentRemaining) { // 本影格足以抵達目前路段的下一座島。
      remainingMovement -= segmentRemaining; // 保留剩餘移動量繼續處理下一段橋路。
      bicycleActor.routeIndex = nextIndex; // 將目前路徑節點更新為已抵達的島嶼。
      bicycleActor.routeProgress = 0; // 從下一個路段起點重新計算移動比例。
      if (bicycleActor.routeIndex === 0 || bicycleActor.routeIndex === routePoints.length - 1) { // 在環形行程兩端改變方向以呈現來回騎乘。
        bicycleActor.direction *= -1; // 抵達起點島或榮耀島後沿環圈反向騎回。
      } // 結束腳踏車環形路線端點轉向。
    } else { // 腳踏車尚未抵達下一座島時沿目前橋路繼續前進。
      bicycleActor.routeProgress = (bicycleActor.routeProgress || 0) + remainingMovement / segmentDistance; // 更新目前路段已完成的移動比例。
      remainingMovement = 0; // 本影格可移動距離已全部用完。
    } // 結束本影格路段移動判斷。
  } // 結束環形腳踏車路徑距離更新。
  nextIndex = (bicycleActor.routeIndex + bicycleActor.direction + routePoints.length) % routePoints.length; // 重新取得目前行進方向前方的下一座島。
  segmentStart = routePoints[bicycleActor.routeIndex]; // 取得目前線段起點以計算腳踏車的實際位置。
  segmentEnd = routePoints[nextIndex]; // 取得目前線段終點以計算腳踏車的實際位置。
  var progress = bicycleActor.routeProgress || 0; // 取得目前線段進度並保留零起點狀態。
  bicycleActor.root.position.x = segmentStart.x + (segmentEnd.x - segmentStart.x) * progress; // 依目前線段比例更新腳踏車水平位置。
  bicycleActor.root.position.z = segmentStart.z + (segmentEnd.z - segmentStart.z) * progress; // 依目前線段比例更新腳踏車深度位置。
  var directionX = segmentEnd.x - segmentStart.x; // 取得目前前進方向的水平分量。
  var directionZ = segmentEnd.z - segmentStart.z; // 取得目前前進方向的深度分量。
  bicycleActor.root.rotation.y = Math.atan2(-directionZ, directionX); // 讓車架與騎士面向環形路線的實際移動方向。
  bicycleActor.rideCycle += deltaTime * bicycleActor.speed * 7; // 累加輪胎與踏板的旋轉相位。
  var bridgeData = getBridgeSurfaceData(bicycleActor.root.position.x, bicycleActor.root.position.z); // 確認腳踏車目前是否正在通過環圈或中央橋面。
  var bridgeProgress = bridgeData ? bridgeData.progress : 0; // 取得橋上位置比例並在島面時清零。
  var bridgeLift = bridgeData ? Math.sin(bridgeProgress * Math.PI) * 0.12 : 0; // 讓車身通過橋中央時輕微抬升並在橋端平順落下。
  var bridgeRipple = bridgeData ? Math.sin(bicycleActor.rideCycle * 2) * 0.018 : 0; // 只在橋面上加入幅度細微的騎乘顛簸感。
  bicycleActor.root.position.y = getWalkSurfaceHeight(bicycleActor.root.position.x, bicycleActor.root.position.z) + 0.035 + bridgeLift + bridgeRipple; // 依島面或任意方向橋面高度更新車身位置。
  bicycleActor.root.rotation.z = bridgeData ? Math.cos(bridgeProgress * Math.PI) * 0.025 * bicycleActor.direction : 0; // 讓車身在上橋與下橋時隨行進方向輕微傾斜。
  for (var index = 0; index < bicycleActor.wheels.length; index += 1) { // 逐一更新腳踏車前後輪。
    bicycleActor.wheels[index].rotation.z += bicycleActor.direction * deltaTime * 7; // 依騎乘方向旋轉圓環輪胎與輻條。
  } // 結束車輪旋轉更新迴圈。
  bicycleActor.crank.rotation.z = Math.sin(bicycleActor.rideCycle) * 0.8; // 讓曲柄與踏板持續轉動。
  bicycleActor.rider.legs[0].rotation.x = -0.85 + Math.sin(bicycleActor.rideCycle) * 0.3; // 讓騎士左腿配合踏板輕微踩踏。
  bicycleActor.rider.legs[1].rotation.x = -0.85 - Math.sin(bicycleActor.rideCycle) * 0.3; // 讓騎士右腿交替踩踏。
} // 結束腳踏車移動與轉輪動畫函式。

function updateFairyMovement(deltaTime) { // 讓精靈平滑漂浮並跟隨玩家。
  if (!fairyActor || !playerActor) { // 確認精靈與玩家都已建立。
    return; // 任一角色不存在時略過跟隨更新。
  } // 結束跟隨角色有效性檢查。
  playerActor.root.updateMatrixWorld(true); // 確保精靈使用玩家本影格的世界座標與朝向。
  var desiredPosition = new THREE.Vector3(0.82, 2.05, 0.45); // 設定精靈相對玩家的上方偏右跟隨位置。
  playerActor.root.localToWorld(desiredPosition); // 將跟隨偏移轉換為場景世界座標。
  desiredPosition.y += Math.sin(actorClock.elapsedTime * 2.6) * 0.14; // 加入緩慢的上下漂浮動作。
  fairyActor.root.position.lerp(desiredPosition, 1 - Math.exp(-4.2 * deltaTime)); // 以平滑指數插值追隨玩家位置。
  fairyActor.root.rotation.y += deltaTime * 1.8; // 讓八面體精靈緩慢自轉。
  var flap = Math.sin(actorClock.elapsedTime * 18) * 0.62; // 計算精靈翅膀的快速拍動角度。
  fairyActor.leftWing.rotation.z = flap; // 拍動精靈左側翅膀。
  fairyActor.rightWing.rotation.z = -flap; // 以反向角度拍動精靈右側翅膀。
} // 結束精靈漂浮與跟隨動畫函式。

function updateCharacterAnimations(deltaTime) { // 統一更新玩家、路人、腳踏車與精靈動畫。
  if (!playerActor || !actorClock) { // 確認角色與動畫時鐘都已準備完成。
    return; // 場景初始化尚未完成時略過動畫更新。
  } // 結束動畫更新狀態檢查。
  updatePlayerMovement(deltaTime); // 更新玩家點擊移動與行走動畫。
  for (var index = 0; index < walkerActors.length; index += 1) { // 逐一更新背景路人。
    updateWalkerMovement(walkerActors[index], deltaTime); // 讓目前路人沿自己的路線來回行走。
  } // 結束背景路人更新迴圈。
  updateBicycleMovement(deltaTime); // 更新腳踏車路線、輪胎與騎士踩踏動畫。
  updateFairyMovement(deltaTime); // 更新精靈的跟隨、漂浮與拍翅動畫。
  updateQuestionerMarkers(deltaTime); // 更新提問者頭頂標記的旋轉與浮動動畫。
} // 結束場景角色動畫統一更新函式。

function addQuestioners() { // 建立位於三座試煉島上的潮汐法師、橋樑守衛與星辰賢者。
  var questionerSettings = [{ id: "tideMage", name: "潮汐法師", islandIndex: 1, offsetX: 2.15, offsetZ: -2.25, bodyColor: 0x2596b8, hairColor: 0x263e59, hatColor: 0x176c91 }, { id: "bridgeGuard", name: "橋樑守衛", islandIndex: 3, offsetX: -1.9, offsetZ: -2.6, bodyColor: 0xb43e38, hairColor: 0x392c2a, hatColor: 0x862b2b }, { id: "starSage", name: "星辰賢者", islandIndex: 4, offsetX: -1.85, offsetZ: -2.6, bodyColor: 0x7446a8, hairColor: 0x34264c, hatColor: 0x59368e }]; // 將三位提問者固定在潮汐、守衛與賢者島上並避開放射橋口。
  if (!questionMarkTexture) { // 首次建立提問者時繪製供頭頂金色標記共用的問號貼圖。
    var questionMarkCanvas = document.createElement("canvas"); // 建立繪製問號字樣的離屏畫布。
    questionMarkCanvas.width = 128; // 設定問號貼圖的清晰水平像素尺寸。
    questionMarkCanvas.height = 128; // 設定問號貼圖的清晰垂直像素尺寸。
    var questionMarkContext = questionMarkCanvas.getContext("2d"); // 取得二維繪圖環境以渲染白色問號字樣。
    questionMarkContext.font = "bold 104px sans-serif"; // 設定醒目易讀的粗體問號字型大小。
    questionMarkContext.textAlign = "center"; // 將問號字樣水平置中於貼圖。
    questionMarkContext.textBaseline = "middle"; // 將問號字樣垂直置中於貼圖。
    questionMarkContext.fillStyle = "#fff8d8"; // 將問號設定為淡金白色以對比金色標記底牌。
    questionMarkContext.fillText("?", 64, 64); // 在貼圖中央繪製清楚可辨識的問號。
    questionMarkTexture = new THREE.CanvasTexture(questionMarkCanvas); // 將問號畫布轉為 Three.js 可用的貼圖。
  } // 結束提問者問號共用貼圖建立條件。
  var questionMarkMaterial = new THREE.SpriteMaterial({ map: questionMarkTexture, transparent: true, depthTest: false, toneMapped: false }); // 建立不受角度遮擋的白色問號精靈材質。
  for (var index = 0; index < questionerSettings.length; index += 1) { // 逐一建立三位提問者角色。
    var settings = questionerSettings[index]; // 取得目前提問者的設定資料。
    var island = islandPlatforms[settings.islandIndex]; // 取得提問者所屬平台的位置與高度資料。
    var rig = createCharacter({ bodyColor: settings.bodyColor, hairColor: settings.hairColor, limbColor: settings.bodyColor, hatColor: settings.hatColor }); // 建立符合角色配色並戴尖帽的人形角色。
    rig.root.scale.setScalar(0.9); // 將提問者縮小至適合島上 NPC 的尺寸。
    rig.root.position.set(island.x + settings.offsetX, getIslandTopY(settings.islandIndex), island.z + settings.offsetZ); // 將提問者放在所屬島嶼安全角落並避開主要橋面中心線。
    var aura = createNpcInteractionAura(rig.root, 0xffd14e, 0xa86f12); // 在未完成試煉的提問者腳下建立金黃色發光圓環。
    rig.root.userData.questionerId = settings.id; // 將提問者識別碼記錄在角色資料中。
    scene.add(rig.root); // 將提問者角色加入場景。
    var markerGroup = new THREE.Group(); // 建立可在 NPC 頭頂旋轉浮動的標記群組。
    markerGroup.position.y = 3.25; // 將標記群組放在尖帽上方。
    rig.root.add(markerGroup); // 將標記群組附加在提問者角色上。
    var markerMaterial = new THREE.MeshStandardMaterial({ color: 0xffd34d, emissive: 0x9a6412, emissiveIntensity: 0.8, flatShading: true }); // 建立醒目的金色發光標記材質。
    var marker = createShadowMesh(markerGroup, new THREE.OctahedronGeometry(0.25, 0), markerMaterial); // 建立金色八面體菱形標記。
    marker.userData.npcId = settings.id; // 將提問者識別碼記錄在頭頂標記上。
    var questionMark = new THREE.Sprite(questionMarkMaterial); // 建立朝向攝影機顯示的白色問號符號。
    questionMark.scale.set(0.28, 0.28, 1); // 將問號符號縮放至清楚置於金色八面體內的大小。
    questionMark.position.set(0, 0, 0.22); // 將問號放在標記朝向攝影機的一側。
    questionMark.renderOrder = 2; // 讓問號符號優先顯示在金色標記底牌前方。
    markerGroup.add(questionMark); // 將問號符號加入金色旋轉標記群組。
    questionerActors.push({ id: settings.id, name: settings.name, root: rig.root, rootBaseY: rig.root.position.y, baseRotationZ: rig.root.rotation.z, markerGroup: markerGroup, marker: marker, aura: aura, baseY: 3.25, phase: index * 1.7, completed: false, happyDuration: 0.62, happyElapsed: 0.62, shakeDuration: 0.48, shakeElapsed: 0.48, moodDuration: 1.2, moodElapsed: 1.2, glowDuration: 0.82, glowElapsed: 0.82 }); // 保存提問者、標記、光環與答題反應動畫狀態。
  } // 結束三位提問者建立迴圈。
} // 結束提問者角色建立函式。

function updateQuestionerMarkers(deltaTime) { // 讓提問者依完成狀態顯示標記並更新答題跳躍、搖晃與發光反應。
  for (var index = 0; index < questionerActors.length; index += 1) { // 逐一更新三位提問者頭頂的標記。
    var actor = questionerActors[index]; // 取得目前提問者與其標記資料。
    actor.markerGroup.rotation.y += deltaTime * 1.35; // 讓標記持續繞垂直軸旋轉。
    actor.markerGroup.position.y = actor.baseY + Math.sin(actorClock.elapsedTime * 2.4 + actor.phase) * 0.16; // 讓標記在尖帽上方緩慢浮動。
    actor.happyElapsed = Math.min(actor.happyElapsed + deltaTime, actor.happyDuration); // 推進答對後的開心跳躍動畫計時。
    var happyProgress = actor.happyElapsed / actor.happyDuration; // 計算目前開心跳躍的正規化進度。
    actor.root.position.y = actor.rootBaseY + (happyProgress < 1 ? Math.sin(happyProgress * Math.PI) * 0.42 : 0); // 讓答對的提問者短暫微跳後回到原本平台高度。
    actor.shakeElapsed = Math.min(actor.shakeElapsed + deltaTime, actor.shakeDuration); // 推進答錯後的輕微晃動動畫計時。
    var shakeProgress = actor.shakeElapsed / actor.shakeDuration; // 計算目前答錯晃動的正規化進度。
    actor.root.rotation.z = actor.baseRotationZ + (shakeProgress < 1 ? Math.sin(shakeProgress * Math.PI * 6) * (1 - shakeProgress) * 0.075 : 0); // 答錯時讓提問者短暫左右微晃並自然停止。
    actor.moodElapsed = Math.min(actor.moodElapsed + deltaTime, actor.moodDuration); // 推進答錯後暖橘鼓勵標記的顯示時間。
    var orangeMood = actor.moodElapsed < actor.moodDuration; // 判斷目前是否仍處於暖橘色鼓勵狀態。
    actor.glowElapsed = Math.min(actor.glowElapsed + deltaTime, actor.glowDuration); // 推進答對後標記短暫加亮的動畫時間。
    var glowStrength = 1 - actor.glowElapsed / actor.glowDuration; // 取得標記答對發亮效果逐漸淡出的比例。
    actor.marker.material.color.setHex(orangeMood ? 0xffa64d : actor.completed ? 0x65e27a : 0xffd34d); // 依答錯鼓勵、完成綠色或未完成金色狀態更新標記。
    actor.marker.material.emissive.setHex(orangeMood ? 0xc86a24 : actor.completed ? 0x1c8b38 : 0x9a6412); // 同步更新暖橘、柔綠或金色標記的自發光色。
    actor.marker.material.emissiveIntensity = orangeMood ? 1.45 : (actor.completed ? 0.72 : 0.8) + glowStrength * 2.4; // 答錯時維持溫暖微光，答對瞬間短暫提高發光強度。
  } // 結束提問者標記動畫更新迴圈。
  if (guideActor) { // 確認初始島引導員與資訊標記已經建立。
    guideActor.markerGroup.rotation.y += deltaTime * 1.25; // 讓藍色資訊標記持續緩慢旋轉。
    guideActor.markerGroup.position.y = guideMarkerBaseY + Math.sin(actorClock.elapsedTime * 2.1) * 0.12; // 讓資訊標記在圓帽上方輕柔浮動。
  } // 結束引導員資訊標記動畫更新條件。
} // 結束提問者標記動畫函式。

function triggerQuestionerReaction(npcId, reactionType) { // 觸發指定提問者答對跳躍或答錯搖晃的短暫反應。
  if (reactionType !== "correct" && reactionType !== "wrong") { // 僅接受答對與答錯兩種題目反應狀態。
    throw new Error("不支援的提問者反應：" + reactionType); // 對未知反應名稱明確回報錯誤。
  } // 結束提問者反應類型檢查。
  for (var index = 0; index < questionerActors.length; index += 1) { // 逐一尋找指定識別碼的提問者。
    var actor = questionerActors[index]; // 取得目前提問者與其視覺動畫狀態。
    if (actor.id === npcId) { // 確認目前角色就是觸發反應的答題 NPC。
      actor.root.position.y = actor.rootBaseY; // 從穩定的平台基準高度開始本次新反應。
      actor.root.rotation.z = actor.baseRotationZ; // 清除前一次反應留下的角色側傾。
      if (reactionType === "correct") { // 答對時準備開心跳躍與標記閃亮效果。
        actor.happyElapsed = 0; // 從頭播放一次輕柔向上跳躍。
        actor.shakeElapsed = actor.shakeDuration; // 取消可能尚未結束的答錯搖晃。
        actor.moodElapsed = actor.moodDuration; // 取消先前暖橘色鼓勵狀態並恢復完成或金色狀態。
        actor.glowElapsed = 0; // 從頭播放頭頂標記短暫發亮動畫。
      } else { // 答錯時準備鼓勵色標記與輕柔左右晃動。
        actor.happyElapsed = actor.happyDuration; // 取消可能尚未結束的答對跳躍。
        actor.shakeElapsed = 0; // 從頭播放短暫的角色左右晃動。
        actor.moodElapsed = 0; // 顯示暖橘色鼓勵標記並開始計算恢復時間。
        actor.glowElapsed = actor.glowDuration; // 避免答錯反應錯誤套用答對時的發亮動畫。
      } // 結束答對與答錯的角色反應狀態設定。
      return true; // 回報已成功觸發指定提問者的答題反應。
    } // 結束提問者識別碼比對。
  } // 結束三位提問者搜尋迴圈。
  throw new Error("找不到提問者 NPC：" + npcId); // 對無效 NPC 識別碼明確回報錯誤。
} // 結束提問者答題視覺反應觸發函式。

function updateQuestionerMarkerCompletion(npcId, isComplete) { // 將完成兩題的提問者標記由金色切換為綠色。
  for (var index = 0; index < questionerActors.length; index += 1) { // 逐一尋找符合識別碼的提問者。
    var actor = questionerActors[index]; // 取得目前提問者與標記資料。
    if (actor.id === npcId) { // 確認目前角色就是指定的提問者。
      actor.completed = isComplete; // 記錄該提問者是否已完成全部題目。
      actor.happyElapsed = actor.happyDuration; // 清除前次答對後尚未結束的跳躍動畫。
      actor.shakeElapsed = actor.shakeDuration; // 清除前次答錯後尚未結束的搖晃動畫。
      actor.moodElapsed = actor.moodDuration; // 讓完成狀態更新時重設暖橘鼓勵色計時。
      actor.glowElapsed = actor.glowDuration; // 清除前次答對後尚未結束的標記閃光。
      actor.root.position.y = actor.rootBaseY; // 將提問者角色放回所屬島嶼的固定高度。
      actor.root.rotation.z = actor.baseRotationZ; // 將提問者角色姿勢恢復為站立方向。
      actor.marker.material.color.setHex(isComplete ? 0x65e27a : 0xffd34d); // 將已完成標記改為綠色，未完成則維持金色。
      actor.marker.material.emissive.setHex(isComplete ? 0x1c8b38 : 0x9a6412); // 同步更新標記的綠色或金色自發光。
      actor.aura.material.color.setHex(isComplete ? 0x91e5a5 : 0xffd14e); // 將完成試煉的腳下光環轉為柔和綠色。
      actor.aura.material.emissive.setHex(isComplete ? 0x287a3e : 0xa86f12); // 同步更新光環的綠色或金色自發光。
      actor.aura.material.emissiveIntensity = isComplete ? 0.95 : 1.35; // 讓已完成的綠色光環保持柔和而未完成金環更醒目。
      return; // 找到並更新目標後結束搜尋。
    } // 結束提問者識別碼比對。
  } // 結束提問者搜尋迴圈。
} // 結束提問者標記完成狀態更新函式。

function triggerClickRing(position) { // 在指定的可行走地面座標播放金色光圈特效。
  if (!scene || !position) { // 確認場景與滑鼠命中的三維座標都有效。
    return; // 場景尚未初始化或座標無效時不建立特效。
  } // 結束光圈觸發條件檢查。
  if (!clickRing) { // 首次觸發時才建立可重複使用的光圈網格。
    var ringGeometry = new THREE.RingGeometry(0.34, 0.48, 48); // 建立薄環狀幾何作為地面光圈。
    var ringMaterial = new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }); // 建立明亮且支援透明淡出的金色材質。
    clickRing = new THREE.Mesh(ringGeometry, ringMaterial); // 建立可在每次點擊時重用的光圈網格。
    clickRing.rotation.x = -Math.PI / 2; // 將圓環由垂直平面轉為水平地面方向。
    clickRing.renderOrder = 2; // 讓光圈在同一地面上方優先繪製。
    clickRing.visible = false; // 初始時隱藏尚未播放的光圈。
    scene.add(clickRing); // 將光圈加入 Three.js 場景。
  } // 結束光圈首次建立條件。
  clickRing.position.set(position.x, position.y + 0.025, position.z); // 將光圈放在點擊交點上方以避免與地面重疊閃爍。
  clickRing.scale.setScalar(0.32); // 將光圈重設為擴散動畫的起始尺寸。
  clickRing.material.opacity = 0.9; // 將光圈透明度重設為明亮可見狀態。
  clickRing.visible = true; // 顯示剛觸發的金色光圈。
  clickRingElapsed = 0; // 從零重新計算本次光圈動畫時間。
  clickRingActive = true; // 啟動本次光圈的擴散與淡出動畫。
} // 結束點擊光圈觸發函式。

function updateClickRing(deltaTime) { // 更新光圈擴散並在淡出完成後隱藏。
  if (!clickRing || !clickRingActive) { // 確認光圈網格存在且動畫正在播放。
    return; // 沒有作用中的光圈時略過更新。
  } // 結束光圈動畫狀態檢查。
  clickRingElapsed += deltaTime; // 累加本影格經過的動畫時間。
  var progress = Math.min(clickRingElapsed / clickRingDuration, 1); // 計算從零到一的動畫完成比例。
  var scale = 0.32 + progress * 2.9; // 讓光圈隨時間逐漸向外擴散。
  clickRing.scale.setScalar(scale); // 將擴散尺寸套用到圓環網格。
  clickRing.material.opacity = 0.9 * (1 - progress); // 隨動畫進度逐漸降低光圈透明度。
  if (progress >= 1) { // 動畫播完時重設並隱藏光圈。
    clickRingActive = false; // 停止更新已完成的光圈動畫。
    clickRing.visible = false; // 隱藏淡出完成的光圈。
    clickRing.scale.setScalar(0.32); // 將光圈尺寸重設以供下次點擊重用。
    clickRing.material.opacity = 0; // 將隱藏光圈透明度歸零。
  } // 結束光圈動畫完成處理。
} // 結束點擊光圈動畫更新函式。

function addIslandLandmarks() { // 分別為三座試煉島建立專屬的中世紀地標。
  addTideIslandWindmill(); // 在潮汐試煉島西側邊緣建立持續緩慢旋轉的中世紀小風車。
  addMagicWaterWheel(); // 在潮汐試煉島靠水邊建立可緩慢轉動的魔法水車。
  addPlazaFlagpole(); // 在橋樑守衛廣場建立會輕柔擺動的旗幟高桿。
  addSageSpireTower(); // 在星辰賢者聖域建立尖頂石塔與發光星辰晶體。
} // 結束三島專屬地標建立函式。

function addTideIslandWindmill() { // 以方塊塔身、圓柱輪軸與圓錐屋頂拼出潮汐島中世紀風車。
  var island = islandPlatforms[1]; // 取得潮汐試煉島的位置資料以放置風車。
  var groundY = getIslandTopY(1); // 取得潮汐試煉島可行走的平台頂面高度。
  var windmillRoot = new THREE.Group(); // 建立風車根群組以便整體定位於島嶼邊緣。
  var wallMaterial = new THREE.MeshStandardMaterial({ color: 0xc3a77a, roughness: 0.94, flatShading: true }); // 建立風車塔身使用的暖米色低多邊石灰牆材質。
  var woodMaterial = new THREE.MeshStandardMaterial({ color: 0x68452e, roughness: 0.91 }); // 建立風車木梁、門板與扇葉使用的深棕木材質。
  var sailMaterial = new THREE.MeshStandardMaterial({ color: 0xd8c79b, roughness: 0.9 }); // 建立扇葉帆板使用的淺色布木材質。
  var roofMaterial = new THREE.MeshStandardMaterial({ color: 0x71463a, roughness: 0.92, flatShading: true }); // 建立風車尖頂使用的紅褐色低多邊屋瓦材質。
  var tower = createShadowMesh(windmillRoot, new THREE.BoxGeometry(1.05, 1.72, 0.96), wallMaterial); // 建立中世紀風車厚實的方形塔身。
  tower.position.y = 0.86; // 將方形塔身底部對齊潮汐島地面。
  var frontTimber = createShadowMesh(windmillRoot, new THREE.BoxGeometry(0.13, 1.62, 0.1), woodMaterial); // 建立塔身正面的中央直向木梁。
  frontTimber.position.set(0, 0.83, 0.51); // 將木梁固定在塔身朝外的一面。
  var door = createShadowMesh(windmillRoot, new THREE.BoxGeometry(0.34, 0.68, 0.08), woodMaterial); // 建立塔身底部的方形木門。
  door.position.set(0, 0.36, 0.53); // 將木門放在塔身正面並貼近地面。
  var roof = createShadowMesh(windmillRoot, new THREE.ConeGeometry(0.84, 0.88, 4), roofMaterial); // 建立覆蓋塔身頂部的方形圓錐尖屋頂。
  roof.position.y = 2.08; // 將屋頂底部放在方形塔身上緣。
  roof.rotation.y = Math.PI / 4; // 將四角屋頂轉成與塔身牆面錯角的中世紀造型。
  windmillRotor = new THREE.Group(); // 建立獨立轉子群組以便每影格緩慢旋轉扇葉。
  windmillRotor.position.set(0, 1.94, 0.62); // 將轉子軸心裝在風車塔身朝外的上半部。
  var axle = createShadowMesh(windmillRotor, new THREE.CylinderGeometry(0.14, 0.14, 0.34, 10), woodMaterial); // 建立連接塔身與扇葉的圓柱形輪軸。
  axle.rotation.x = Math.PI / 2; // 將輪軸轉為朝向風車正面的前後方向。
  for (var bladeIndex = 0; bladeIndex < 4; bladeIndex += 1) { // 以十字形配置四組方塊木臂與淺色帆板。
    var angle = bladeIndex * Math.PI / 2; // 計算目前扇葉繞圓形輪軸的放射角度。
    var bladeArm = createShadowMesh(windmillRotor, new THREE.BoxGeometry(0.15, 1.02, 0.12), woodMaterial); // 建立目前扇葉的細長方塊木臂。
    bladeArm.position.set(Math.sin(angle) * 0.55, Math.cos(angle) * 0.55, 0); // 將木臂中心放在風車輪軸外圍。
    bladeArm.rotation.z = -angle; // 依放射方向旋轉木臂以形成完整十字扇葉。
    var sail = createShadowMesh(windmillRotor, new THREE.BoxGeometry(0.28, 0.52, 0.075), sailMaterial); // 建立固定在木臂外側的淺色方形風車帆板。
    sail.position.set(Math.sin(angle) * 0.83, Math.cos(angle) * 0.83, 0.015); // 將帆板放在各木臂的外段以增加受風面積。
    sail.rotation.z = -angle; // 讓帆板沿著扇葉方向排列。
  } // 結束四組風車扇葉建立迴圈。
  windmillRoot.add(windmillRotor); // 將可旋轉的扇葉轉子安裝到固定塔身。
  windmillRoot.position.set(island.x - 2.2, groundY, island.z - 0.3); // 將風車放在潮汐島西側邊緣並避開橋口、提問者與既有水車。
  scene.add(windmillRoot); // 將完整風車加入 Three.js 場景並啟用各部件柔和陰影。
} // 結束潮汐試煉島中世紀風車建立函式。

function addSmallReefs() { // 建立七座位於六島聚落周圍且不供玩家行走的小礁石。
  var reefSettings = [{ x: 0, z: 21, scale: 1.05, tree: true }, { x: 16.4, z: 13.1, scale: 0.82, lamp: true }, { x: 20, z: -6, scale: 0.92 }, { x: 8, z: -19, scale: 0.86, tree: true }, { x: -12, z: -17, scale: 1.08, lamp: true }, { x: -21, z: -2, scale: 0.96 }, { x: -12, z: 17, scale: 0.84, tree: true }]; // 將七座礁石環繞新群島外圈錯落配置並保留島嶼周邊水道。
  var rockMaterial = new THREE.MeshStandardMaterial({ color: 0x737f80, roughness: 0.98, flatShading: true }); // 建立低多邊形深灰礁石共用材質。
  var rockAccentMaterial = new THREE.MeshStandardMaterial({ color: 0x929d97, roughness: 0.98, flatShading: true }); // 建立礁石上層的淺灰色石材質。
  for (var index = 0; index < reefSettings.length; index += 1) { // 逐一建立周圍七座礁石小島。
    var settings = reefSettings[index]; // 取得目前礁石的位置、大小與裝飾設定。
    var reef = new THREE.Group(); // 建立礁石根群組以便整體縮放與定位。
    var baseRock = createShadowMesh(reef, new THREE.DodecahedronGeometry(0.82, 0), rockMaterial); // 建立礁石底部的不規則低多邊形石塊。
    baseRock.position.set(0, 0.24, 0); // 將底層石塊放在水面下方並露出礁頂。
    baseRock.scale.set(1.32, 0.72, 1.08); // 將底層石塊壓成自然寬扁的礁石外形。
    baseRock.rotation.y = index * 0.73; // 旋轉礁石底層以避免外形完全相同。
    var topRock = createShadowMesh(reef, new THREE.DodecahedronGeometry(0.48, 0), rockAccentMaterial); // 建立礁石頂部較小的淺色石塊。
    topRock.position.set(0.12, 0.62, -0.08); // 將淺色石塊錯落堆在礁石頂面。
    topRock.rotation.y = index * 0.41; // 讓上層石塊與底層呈現不同方向。
    if (settings.tree) { // 需要樹木裝飾時建立一棵迷你低多邊體樹。
      addReefTree(reef); // 在目前礁石頂面放置小型多面體樹。
    } // 結束礁石樹木裝飾條件。
    if (settings.lamp) { // 需要燈光裝飾時建立一盞微亮的迷你石燈。
      addReefLamp(reef); // 在目前礁石頂面放置小型暖光燈。
    } // 結束礁石小燈裝飾條件。
    reef.scale.setScalar(settings.scale); // 依各自設定調整礁石與裝飾的整體大小。
    reef.position.set(settings.x, -1.48, settings.z); // 將礁石根部放在水面高度並分布於主島外圍。
    scene.add(reef); // 將礁石加入場景但不加入 walkableMeshes，避免滑鼠點擊後走入。
  } // 結束七座礁石小島建立迴圈。
} // 結束陪襯礁石群建立函式。

function addReefTree(parent) { // 在小礁石上建立迷你樹幹與綠紫低多邊體樹冠。
  var trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x68452e, roughness: 1 }); // 建立迷你樹木使用的深棕色樹幹材質。
  var trunk = createShadowMesh(parent, new THREE.CylinderGeometry(0.1, 0.15, 0.82, 6), trunkMaterial); // 建立礁石裝飾用的低多邊體圓柱樹幹。
  trunk.position.set(0, 1.04, 0); // 將迷你樹幹底部固定在礁石頂端。
  var foliageMaterial = new THREE.MeshStandardMaterial({ color: 0x558d57, roughness: 0.95, flatShading: true }); // 建立綠色平面著色的迷你樹冠材質。
  var lowerCrown = createShadowMesh(parent, new THREE.IcosahedronGeometry(0.42, 0), foliageMaterial); // 建立迷你樹木下層的低多邊體樹冠。
  lowerCrown.position.set(0, 1.62, 0); // 將下層樹冠置於樹幹上方。
  var upperCrownMaterial = new THREE.MeshStandardMaterial({ color: 0x7653a7, roughness: 0.95, flatShading: true }); // 建立紫色平面著色的魔法樹冠材質。
  var upperCrown = createShadowMesh(parent, new THREE.IcosahedronGeometry(0.31, 0), upperCrownMaterial); // 建立迷你樹木上層的紫色多面體樹冠。
  upperCrown.position.set(0.12, 2.08, -0.04); // 將紫色樹冠微微錯開放在樹幹上方。
} // 結束礁石迷你樹木建立函式。

function addReefLamp(parent) { // 在小礁石上建立一盞微亮的石座暖光燈。
  var stoneMaterial = new THREE.MeshStandardMaterial({ color: 0x737b7c, roughness: 0.95 }); // 建立迷你石燈的灰色底座材質。
  var poleMaterial = new THREE.MeshStandardMaterial({ color: 0x55585a, roughness: 0.7, metalness: 0.25 }); // 建立迷你石燈的深色燈柱材質。
  var base = createShadowMesh(parent, new THREE.BoxGeometry(0.42, 0.2, 0.42), stoneMaterial); // 建立礁石燈具的方形石座。
  base.position.y = 0.72; // 將方形石座放在礁石頂面。
  var pole = createShadowMesh(parent, new THREE.CylinderGeometry(0.07, 0.09, 0.72, 6), poleMaterial); // 建立短小的低多邊形圓柱燈柱。
  pole.position.y = 1.18; // 將燈柱立在石座中央。
  var bulbMaterial = new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffa32d, emissiveIntensity: 1.3, roughness: 0.35 }); // 建立暖黃色自發光燈泡材質。
  var bulb = createShadowMesh(parent, new THREE.SphereGeometry(0.14, 8, 6), bulbMaterial); // 建立迷你燈柱上方的圓球燈泡。
  bulb.position.y = 1.65; // 將發光燈泡放在迷你燈柱頂端。
} // 結束礁石小燈建立函式。

function addMagicWaterWheel() { // 使用圓柱輪軸與方塊葉片建立潮汐試煉島魔法水車。
  var groundY = getIslandTopY(1); // 依潮汐試煉島平台的實際高度設定水車基準。
  var wheelX = islandPlatforms[1].x + 0.5; // 將水車放在潮汐島外側並避開主要行走路線。
  var wheelZ = islandPlatforms[1].z + 2.85; // 將水車靠近潮汐島另一側水邊並留在平台範圍內。
  var woodMaterial = new THREE.MeshStandardMaterial({ color: 0x80552f, roughness: 0.9 }); // 建立水車使用的深木色材質。
  var rimMaterial = new THREE.MeshStandardMaterial({ color: 0xd4a74e, roughness: 0.75 }); // 建立水車輪緣使用的金褐色材質。
  var supportMaterial = new THREE.MeshStandardMaterial({ color: 0x59402b, roughness: 0.95 }); // 建立水車支架使用的深棕色材質。
  var supportGroup = new THREE.Group(); // 建立固定不動的水車支架群組。
  for (var side = -1; side <= 1; side += 2) { // 在輪軸左右兩側建立直立木支架。
    var support = createShadowMesh(supportGroup, new THREE.BoxGeometry(0.18, 2, 0.2), supportMaterial); // 建立支撐輪軸的方形木柱。
    support.position.set(side * 1.05, 1, 0); // 將木柱底部放在平台表面並支撐輪軸。
  } // 結束水車兩側支架建立迴圈。
  var crossbar = createShadowMesh(supportGroup, new THREE.BoxGeometry(2.28, 0.16, 0.2), supportMaterial); // 建立連接兩側支架的上方橫木。
  crossbar.position.set(0, 1.9, 0); // 將橫木放在支架頂端並避開旋轉葉片。
  supportGroup.position.set(wheelX, groundY, wheelZ); // 將固定支架放到潮汐試煉島靠水邊的位置。
  scene.add(supportGroup); // 將固定水車支架加入場景。
  waterWheelRotor = new THREE.Group(); // 建立繞輪軸緩慢旋轉的水車轉子。
  waterWheelRotor.position.set(wheelX, groundY + 0.95, wheelZ); // 將轉子中心放在支架輪軸高度並讓葉片接近地面。
  var axle = createShadowMesh(waterWheelRotor, new THREE.CylinderGeometry(0.2, 0.2, 0.62, 12), rimMaterial); // 建立水車中央圓柱形輪軸。
  axle.rotation.x = Math.PI / 2; // 將圓柱輪軸轉為沿水車左右方向。
  createShadowMesh(waterWheelRotor, new THREE.TorusGeometry(0.78, 0.065, 6, 16), rimMaterial); // 建立水車外圍的圓形輪緣。
  for (var bladeIndex = 0; bladeIndex < 8; bladeIndex += 1) { // 沿著輪軸均勻配置八片方塊葉片。
    var angle = bladeIndex * Math.PI / 4; // 計算目前葉片在輪軸周圍的旋轉角度。
    var blade = createShadowMesh(waterWheelRotor, new THREE.BoxGeometry(0.2, 0.9, 0.14), woodMaterial); // 建立一片厚實的方塊形水車葉片。
    blade.position.set(Math.sin(angle) * 0.48, Math.cos(angle) * 0.48, 0); // 將葉片中心放在輪軸外圍。
    blade.rotation.z = angle; // 讓葉片沿輪軸半徑方向排列。
  } // 結束水車葉片配置迴圈。
  scene.add(waterWheelRotor); // 將可旋轉的水車轉子加入場景。
} // 結束潮汐試煉島魔法水車建立函式。

function addPlazaFlagpole() { // 使用圓柱旗桿與方塊布旗建立守衛試煉島廣場旗幟。
  var groundY = getIslandTopY(3); // 依守衛廣場平台的實際高度設定旗桿基準。
  var flagX = islandPlatforms[3].x + 0.3; // 將旗桿放在守衛廣場靠後側的位置。
  var flagZ = islandPlatforms[3].z + 2.1; // 將旗桿放在守衛島邊緣內側並避開中央通道。
  var stoneMaterial = new THREE.MeshStandardMaterial({ color: 0x777e7a, roughness: 0.95 }); // 建立旗桿底座的灰色石材。
  var poleMaterial = new THREE.MeshStandardMaterial({ color: 0x85817a, roughness: 0.7, metalness: 0.2 }); // 建立旗桿的淺灰金屬材質。
  var base = createShadowMesh(scene, new THREE.BoxGeometry(0.58, 0.28, 0.58), stoneMaterial); // 建立穩固的方形石製旗桿底座。
  base.position.set(flagX, groundY + 0.14, flagZ); // 將旗桿底座放在廣場地面。
  var pole = createShadowMesh(scene, new THREE.CylinderGeometry(0.075, 0.11, 3.1, 10), poleMaterial); // 建立高聳的圓柱形旗桿。
  pole.position.set(flagX, groundY + 1.55, flagZ); // 將旗桿立在石製底座中央。
  var poleFinial = createShadowMesh(scene, new THREE.ConeGeometry(0.14, 0.28, 8), poleMaterial); // 建立旗桿頂端的小型圓錐裝飾。
  poleFinial.position.set(flagX, groundY + 3.22, flagZ); // 將圓錐裝飾安裝在旗桿頂端。
  flagCloth = new THREE.Group(); // 建立可擺動的布旗群組。
  flagCloth.position.set(flagX, groundY + 2.65, flagZ); // 將布旗固定在旗桿上半部。
  var clothMaterial = new THREE.MeshStandardMaterial({ color: 0x9e3434, roughness: 0.9, side: THREE.DoubleSide }); // 建立赤紅色旗布材質。
  var trimMaterial = new THREE.MeshStandardMaterial({ color: 0xf0c66b, roughness: 0.75 }); // 建立旗面上的金色裝飾材質。
  var cloth = createShadowMesh(flagCloth, new THREE.BoxGeometry(1.08, 0.68, 0.08), clothMaterial); // 建立向旗桿外側伸展的方塊旗布。
  cloth.position.set(0.54, -0.02, 0); // 將旗布內側貼近旗桿。
  var clothStripe = createShadowMesh(flagCloth, new THREE.BoxGeometry(0.12, 0.54, 0.1), trimMaterial); // 建立旗布上的金色直向裝飾條。
  clothStripe.position.set(0.27, -0.02, 0); // 將金色裝飾條放在旗布內側。
  scene.add(flagCloth); // 將可擺動的旗幟群組加入場景。
} // 結束橋樑守衛廣場旗桿建立函式。

function addSageSpireTower() { // 使用方塊塔身與圓錐尖頂建立賢者試煉島石塔及懸浮晶體。
  var groundY = getIslandTopY(4); // 依賢者聖域平台的實際高度設定石塔基準。
  var towerX = islandPlatforms[4].x + 0.4; // 將石塔放在賢者島後側並避開中央道路。
  var towerZ = islandPlatforms[4].z + 2.1; // 將石塔放在賢者島靠後位置且與平台邊緣保留距離。
  var stoneMaterial = new THREE.MeshStandardMaterial({ color: 0x929b9d, roughness: 0.95 }); // 建立塔身使用的淺灰石材。
  var trimMaterial = new THREE.MeshStandardMaterial({ color: 0x626e74, roughness: 0.9 }); // 建立石塔裝飾使用的深灰石材。
  var foundation = createShadowMesh(scene, new THREE.BoxGeometry(1.12, 0.3, 1.12), trimMaterial); // 建立石塔底部的方形基座。
  foundation.position.set(towerX, groundY + 0.15, towerZ); // 將基座放在星辰賢者聖域地面。
  var towerBody = createShadowMesh(scene, new THREE.BoxGeometry(0.96, 1.42, 0.96), stoneMaterial); // 建立方塊形中世紀塔身。
  towerBody.position.set(towerX, groundY + 0.3 + 0.71, towerZ); // 將塔身堆疊在方形基座上。
  var towerCap = createShadowMesh(scene, new THREE.BoxGeometry(0.78, 0.2, 0.78), trimMaterial); // 建立塔身頂端的方形石製檐口。
  towerCap.position.set(towerX, groundY + 0.3 + 1.42 + 0.1, towerZ); // 將檐口放在方塊塔身上方。
  var spire = createShadowMesh(scene, new THREE.ConeGeometry(0.58, 1.05, 8), stoneMaterial); // 建立石塔最上方的圓錐尖頂。
  spire.position.set(towerX, groundY + 0.3 + 1.42 + 0.2 + 0.525, towerZ); // 將尖頂圓錐固定在方形檐口上。
  floatingCrystal = new THREE.Group(); // 建立會旋轉與上下浮動的星辰晶體群組。
  floatingCrystalBaseY = groundY + 3.55; // 設定晶體懸浮在尖頂上方的基準高度。
  floatingCrystal.position.set(towerX, floatingCrystalBaseY, towerZ); // 將晶體放在石塔尖頂正上方。
  var crystalMaterial = new THREE.MeshStandardMaterial({ color: 0x9a8cff, emissive: 0x5942dc, emissiveIntensity: 1.7, roughness: 0.25, metalness: 0.15, flatShading: true }); // 建立紫藍色自發光多面體晶體材質。
  var crystal = createShadowMesh(floatingCrystal, new THREE.IcosahedronGeometry(0.34, 0), crystalMaterial); // 建立星星般閃耀的低多邊體晶體。
  crystal.rotation.set(0.25, 0.35, 0.15); // 以微斜角呈現晶體多面折射造型。
  var crystalLight = new THREE.PointLight(0x9b83ff, 0.85, 3.2); // 建立照亮塔頂附近的紫色柔和光源。
  crystalLight.position.y = -0.08; // 將點光源放在發光晶體中央。
  floatingCrystal.add(crystalLight); // 將紫色光源加入晶體群組。
  scene.add(floatingCrystal); // 將懸浮晶體加入星辰賢者聖域。
} // 結束星辰賢者聖域尖頂石塔與星辰晶體建立函式。

function updateIslandLandmarkAnimations(deltaTime) { // 更新三座試煉島地標與休息站營火的動畫。
  if (windmillRotor) { // 確認潮汐試煉島的風車扇葉已經建立。
    windmillRotor.rotation.z -= deltaTime * 0.24; // 讓風車四片扇葉以穩定緩慢的速度持續旋轉。
  } // 結束風車扇葉動畫更新條件。
  if (waterWheelRotor) { // 確認潮汐試煉島水車轉子已經建立。
    waterWheelRotor.rotation.z += deltaTime * 0.34; // 讓水車葉片持續緩慢繞輪軸轉動。
  } // 結束水車動畫更新條件。
  if (flagCloth) { // 確認橋樑守衛廣場旗幟群組已經建立。
    flagCloth.rotation.y = Math.sin(actorClock.elapsedTime * 1.8) * 0.14; // 讓旗布輕微前後擺動，呈現微風效果。
    flagCloth.rotation.z = Math.sin(actorClock.elapsedTime * 1.25) * 0.025; // 為旗布加入細微上下搖曳。
  } // 結束旗幟動畫更新條件。
  if (floatingCrystal) { // 確認星辰賢者聖域發光晶體群組已經建立。
    floatingCrystal.position.y = floatingCrystalBaseY + Math.sin(actorClock.elapsedTime * 1.7) * 0.22; // 讓晶體在石塔尖頂上方平滑上下浮動。
    floatingCrystal.rotation.y += deltaTime * 0.65; // 讓多面體晶體緩慢旋轉並閃耀。
  } // 結束星辰晶體動畫更新條件。
  if (restCampfireFlame && restCampfireLight) { // 確認休息站營火的火焰群組與點光源皆已建立。
    var fireFlicker = Math.sin(actorClock.elapsedTime * 8) * 0.08 + Math.sin(actorClock.elapsedTime * 13.7) * 0.045; // 混合兩種頻率產生自然細微的火苗閃爍。
    restCampfireFlame.scale.y = 1 + fireFlicker; // 讓橘色與黃色火焰輕微伸縮跳動。
    restCampfireFlame.rotation.y = Math.sin(actorClock.elapsedTime * 4.2) * 0.08; // 讓火焰尖端稍微左右搖曳。
    restCampfireLight.intensity = 1.05 + fireFlicker * 2.4; // 讓營火暖光依火苗變化同步閃爍。
  } // 結束休息站營火動畫更新條件。
} // 結束三島特色地標動畫更新函式。

function addWaterAndClouds() { // 建立漂浮於水面的木桶與高空低多邊形白雲。
  var barrelSettings = [{ x: -5, z: 7, phase: 0.4, speed: 0.16 }, { x: 0, z: 7, phase: 2.1, speed: 0.13 }, { x: 5, z: 7, phase: 4.2, speed: 0.18 }]; // 設定三個木桶的初始水面位置與漂移速度。
  for (var index = 0; index < barrelSettings.length; index += 1) { // 逐一建立水面上的木桶。
    addFloatingBarrel(barrelSettings[index]); // 建立目前木桶並保存其漂浮動畫資料。
  } // 結束三個水面木桶建立迴圈。
  var cloudMaterial = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, emissive: 0x303a45, emissiveIntensity: 0.12, roughness: 1 }); // 建立柔和明亮的白雲方塊材質。
  var cloudSettings = [{ x: -10, y: 6, z: -5, phase: 0.3, speed: 0.22, scale: 1.05 }, { x: -5, y: 7, z: -5, phase: 1.8, speed: 0.18, scale: 1.2 }, { x: 4, y: 6, z: -5, phase: 3.4, speed: 0.24, scale: 0.95 }, { x: 9, y: 7, z: -8, phase: 4.9, speed: 0.2, scale: 1.1 }]; // 設定四朵雲的高度、位置、大小與飄移速度。
  for (var index = 0; index < cloudSettings.length; index += 1) { // 逐一建立高空中的白雲。
    addFloatingCloud(cloudSettings[index], cloudMaterial); // 建立目前雲朵並套用共用白色材質。
  } // 結束四朵高空白雲建立迴圈。
} // 結束水面與高空氛圍物件建立函式。

function addFloatingBarrel(settings) { // 使用圓柱桶身、桶蓋與圓環木箍建立漂浮木桶。
  var barrel = new THREE.Group(); // 建立可整體晃動漂移的木桶群組。
  var woodMaterial = new THREE.MeshStandardMaterial({ color: 0x80552f, roughness: 0.95 }); // 建立木桶使用的中深色木材質。
  var lidMaterial = new THREE.MeshStandardMaterial({ color: 0x9b7042, roughness: 0.95 }); // 建立木桶蓋使用的淺木色材質。
  var bandMaterial = new THREE.MeshStandardMaterial({ color: 0x4c5558, roughness: 0.65, metalness: 0.25 }); // 建立固定桶板的深色金屬箍材質。
  var barrelBody = createShadowMesh(barrel, new THREE.CylinderGeometry(0.31, 0.38, 0.72, 8), woodMaterial); // 建立略帶弧度的低多邊形圓柱桶身。
  barrelBody.position.y = 0.36; // 將桶身底部放在水面高度。
  var barrelTop = createShadowMesh(barrel, new THREE.CylinderGeometry(0.31, 0.31, 0.06, 8), lidMaterial); // 建立木桶頂端的圓形桶蓋。
  barrelTop.position.y = 0.73; // 將桶蓋放在桶身頂端。
  var upperBand = createShadowMesh(barrel, new THREE.TorusGeometry(0.32, 0.025, 5, 12), bandMaterial); // 建立靠近桶口的金屬固定箍。
  upperBand.position.y = 0.58; // 將上方金屬箍環繞桶身上段。
  var lowerBand = createShadowMesh(barrel, new THREE.TorusGeometry(0.365, 0.025, 5, 12), bandMaterial); // 建立靠近桶底的金屬固定箍。
  lowerBand.position.y = 0.16; // 將下方金屬箍環繞桶身下段。
  barrel.position.set(settings.x, -1.48, settings.z); // 將木桶放在淡藍色水面上方。
  scene.add(barrel); // 將漂浮木桶加入場景。
  floatingBarrels.push({ root: barrel, baseZ: settings.z, phase: settings.phase, speed: settings.speed, minX: -26, maxX: 26 }); // 保存木桶漂移邊界與波浪動畫狀態。
} // 結束漂浮木桶建立函式。

function addFloatingCloud(settings, material) { // 使用大小不同的白色方塊拼出低多邊形雲朵。
  var cloud = new THREE.Group(); // 建立可整體平移與輕微飄動的雲朵群組。
  var cloudBlocks = [{ position: [-0.78, 0, 0], size: [1.12, 0.56, 0.72] }, { position: [0, 0.2, 0], size: [1.36, 0.82, 0.88] }, { position: [0.82, 0.04, -0.02], size: [1.12, 0.6, 0.72] }, { position: [0.18, -0.12, 0.4], size: [0.82, 0.44, 0.62] }]; // 設定組成單朵白雲的方塊位置與不同尺寸。
  for (var index = 0; index < cloudBlocks.length; index += 1) { // 逐一建立雲朵中的不同大小方塊。
    var block = cloudBlocks[index]; // 取得目前雲塊的尺寸與位置設定。
    var cloudBlock = createShadowMesh(cloud, new THREE.BoxGeometry(block.size[0], block.size[1], block.size[2]), material); // 建立目前雲朵方塊並啟用柔和陰影。
    cloudBlock.position.set(block.position[0], block.position[1], block.position[2]); // 將雲塊放在群組內形成蓬鬆輪廓。
  } // 結束單朵雲的方塊建立迴圈。
  cloud.scale.setScalar(settings.scale); // 依各雲朵設定調整整體尺寸。
  cloud.position.set(settings.x, settings.y, settings.z); // 將雲朵放到場景高空的初始座標。
  scene.add(cloud); // 將雲朵群組加入場景。
  cloudPuffs.push({ root: cloud, baseY: settings.y, baseZ: settings.z, phase: settings.phase, speed: settings.speed, minX: -30, maxX: 30 }); // 保存雲朵的飄動高度、相位與循環範圍。
} // 結束低多邊形白雲建立函式。

function updateWaterAndCloudAnimations(deltaTime) { // 更新木桶的水面波動與白雲的高空飄移循環。
  for (var index = 0; index < floatingBarrels.length; index += 1) { // 逐一更新水面上的漂浮木桶。
    var barrel = floatingBarrels[index]; // 取得目前木桶與其漂移動畫設定。
    barrel.root.position.x += barrel.speed * deltaTime; // 讓木桶沿水平方向緩慢漂移。
    if (barrel.root.position.x > barrel.maxX) { // 木桶超過水面漂移範圍時回到另一側。
      barrel.root.position.x = barrel.minX; // 將木桶送回左側邊界以持續循環漂流。
    } // 結束木桶漂移範圍檢查。
    barrel.root.position.y = -1.48 + Math.sin(actorClock.elapsedTime * 1.7 + barrel.phase) * 0.075; // 依水面波浪讓木桶輕柔上下晃動。
    barrel.root.position.z = barrel.baseZ + Math.sin(actorClock.elapsedTime * 0.55 + barrel.phase) * 0.12; // 讓木桶隨波浪左右偏移。
    barrel.root.rotation.z = Math.sin(actorClock.elapsedTime * 1.25 + barrel.phase) * 0.035; // 讓木桶稍微側傾以呈現浮動感。
    barrel.root.rotation.x = Math.cos(actorClock.elapsedTime * 1.1 + barrel.phase) * 0.025; // 為木桶加入細微的前後搖晃。
  } // 結束漂浮木桶動畫更新迴圈。
  for (var index = 0; index < cloudPuffs.length; index += 1) { // 逐一更新高空中的低多邊形白雲。
    var cloud = cloudPuffs[index]; // 取得目前雲朵與其飄動動畫設定。
    cloud.root.position.x += cloud.speed * deltaTime; // 讓雲朵緩慢向右飄移。
    if (cloud.root.position.x > cloud.maxX) { // 雲朵超出場景範圍時回到另一側。
      cloud.root.position.x = cloud.minX; // 將雲朵送回左側邊界以形成無縫循環。
    } // 結束雲朵飄移範圍檢查。
    cloud.root.position.y = cloud.baseY + Math.sin(actorClock.elapsedTime * 0.42 + cloud.phase) * 0.12; // 讓雲朵伴隨微風緩慢上下浮動。
    cloud.root.position.z = cloud.baseZ + Math.cos(actorClock.elapsedTime * 0.3 + cloud.phase) * 0.08; // 為雲朵加入非常輕微的前後漂移。
  } // 結束高空白雲動畫更新迴圈。
} // 結束水面與雲朵動畫更新函式。

function addSeagulls() { // 使用扁平方塊身體與兩片可拍動翅膀建立五隻低多邊形海鷗。
  var bodyMaterial = new THREE.MeshStandardMaterial({ color: 0xf6fbff, roughness: 0.88, flatShading: true }); // 建立海鷗身體與翅膀共用的柔白色材質。
  var beakMaterial = new THREE.MeshStandardMaterial({ color: 0xffb84a, roughness: 0.72, flatShading: true }); // 建立海鷗短喙使用的暖橘色材質。
  var eyeMaterial = new THREE.MeshStandardMaterial({ color: 0x344452, roughness: 0.7 }); // 建立海鷗小眼睛使用的深灰藍材質。
  var gullSettings = [{ phase: 0, radius: 21, height: 9.1, speed: 0.12 }, { phase: 1.26, radius: 23, height: 10.2, speed: 0.115 }, { phase: 2.51, radius: 22, height: 9.7, speed: 0.125 }, { phase: 3.77, radius: 24, height: 10.8, speed: 0.11 }, { phase: 5.03, radius: 21.8, height: 9.4, speed: 0.118 }]; // 設定五隻海鷗的環繞半徑、高度、起始位置與飛行速度。
  for (var index = 0; index < gullSettings.length; index += 1) { // 依序建立五隻錯落飛行的海鷗。
    var settings = gullSettings[index]; // 取得目前海鷗的飛行參數。
    var root = new THREE.Group(); // 建立可整體沿圓形路徑移動與轉向的海鷗群組。
    var body = createShadowMesh(root, new THREE.BoxGeometry(0.78, 0.15, 0.3), bodyMaterial); // 建立扁平白色方塊海鷗身體。
    body.position.x = -0.02; // 將身體稍微後移以預留前方喙部空間。
    var tail = createShadowMesh(root, new THREE.BoxGeometry(0.24, 0.09, 0.34), bodyMaterial); // 建立扁平方塊海鷗尾部。
    tail.position.set(-0.43, 0.015, 0); // 將尾部固定在身體後端。
    var beak = createShadowMesh(root, new THREE.ConeGeometry(0.09, 0.22, 5), beakMaterial); // 建立朝前伸出的短圓錐海鷗喙。
    beak.rotation.z = -Math.PI / 2; // 將圓錐尖端轉向海鷗飛行前方。
    beak.position.set(0.48, 0, 0); // 將喙放在身體前端。
    for (var eyeSide = -1; eyeSide <= 1; eyeSide += 2) { // 在海鷗頭部左右各放一顆小眼睛。
      var eye = createShadowMesh(root, new THREE.SphereGeometry(0.035, 6, 5), eyeMaterial); // 建立一顆深色低多邊小眼睛。
      eye.position.set(0.25, 0.075, eyeSide * 0.13); // 將眼睛放在頭部兩側並稍微高於身體。
    } // 結束海鷗雙眼建立迴圈。
    var leftWing = new THREE.Group(); // 建立海鷗左側翅膀的獨立拍動軸心。
    leftWing.position.set(-0.03, 0.045, -0.12); // 將左翅膀軸心放在身體左側接合處。
    root.add(leftWing); // 將左翅膀軸心加入海鷗身體群組。
    var leftWingBlock = createShadowMesh(leftWing, new THREE.BoxGeometry(0.48, 0.075, 0.34), bodyMaterial); // 建立扁平白色方塊左翅膀。
    leftWingBlock.position.z = -0.19; // 將左翅膀沿身體側向伸展。
    var rightWing = new THREE.Group(); // 建立海鷗右側翅膀的獨立拍動軸心。
    rightWing.position.set(-0.03, 0.045, 0.12); // 將右翅膀軸心放在身體右側接合處。
    root.add(rightWing); // 將右翅膀軸心加入海鷗身體群組。
    var rightWingBlock = createShadowMesh(rightWing, new THREE.BoxGeometry(0.48, 0.075, 0.34), bodyMaterial); // 建立扁平白色方塊右翅膀。
    rightWingBlock.position.z = 0.19; // 將右翅膀沿身體另一側伸展。
    root.scale.setScalar(1.4); // 放大海鷗以便在群島全景中清楚看見方塊身體與拍動翅膀。
    root.position.set(Math.cos(settings.phase) * settings.radius, settings.height, Math.sin(settings.phase) * settings.radius); // 將海鷗放在環繞群島的初始高空位置。
    root.rotation.y = -settings.phase - Math.PI / 2; // 讓海鷗身體朝向圓形飛行路徑的切線方向。
    scene.add(root); // 將完成的低多邊形海鷗加入 Three.js 場景。
    seagullActors.push({ root: root, leftWing: leftWing, rightWing: rightWing, phase: settings.phase, radius: settings.radius, height: settings.height, speed: settings.speed }); // 保存海鷗位置、飛行參數與左右翅膀。
  } // 結束五隻海鷗建立迴圈。
} // 結束海鷗群建立函式。

function updateSeagulls(deltaTime) { // 讓五隻海鷗沿群島外圍緩慢盤旋並上下拍動翅膀。
  if (!seagullActors.length || !actorClock) { // 確認海鷗群與場景動畫時鐘都已建立。
    return; // 場景初始化完成前略過海鷗動畫。
  } // 結束海鷗動畫狀態檢查。
  for (var index = 0; index < seagullActors.length; index += 1) { // 逐一更新每隻海鷗的盤旋位置與拍翼姿態。
    var gull = seagullActors[index]; // 取得目前海鷗與其飛行設定。
    var angle = gull.phase + actorClock.elapsedTime * gull.speed; // 依經過時間推進海鷗沿環形路徑飛行的角度。
    gull.root.position.x = Math.cos(angle) * gull.radius; // 依圓周角度更新海鷗的水平位置。
    gull.root.position.z = Math.sin(angle) * gull.radius; // 依圓周角度更新海鷗的深度位置。
    gull.root.position.y = gull.height + Math.sin(actorClock.elapsedTime * 2.1 + gull.phase) * 0.22; // 讓海鷗在高空盤旋時輕柔上下滑翔。
    gull.root.rotation.y = -angle - Math.PI / 2; // 讓海鷗持續面向目前圓形飛行路徑的前進方向。
    var flap = Math.sin(actorClock.elapsedTime * 8.5 + gull.phase) * 0.58; // 計算海鷗左右翅膀同步上下拍動的角度。
    gull.leftWing.rotation.x = flap; // 依拍翼相位抬起或放下左側翅膀。
    gull.rightWing.rotation.x = -flap; // 以鏡像角度抬起或放下右側翅膀。
  } // 結束全部海鷗動畫更新迴圈。
} // 結束海鷗盤旋與拍翼動畫函式。

function addSmallFish() { // 在六座浮空島周邊的淺海下建立七條低多邊形小魚。
  var fishSettings = [{ islandIndex: 0, radius: 6.6, phase: 0.3, speed: 0.2, depth: -1.84 }, { islandIndex: 1, radius: 6.8, phase: 1.6, speed: 0.17, depth: -1.89 }, { islandIndex: 2, radius: 6.1, phase: 2.8, speed: 0.21, depth: -1.82 }, { islandIndex: 3, radius: 6.7, phase: 4.2, speed: 0.18, depth: -1.91 }, { islandIndex: 4, radius: 6.5, phase: 5.4, speed: 0.19, depth: -1.83 }, { islandIndex: 5, radius: 7, phase: 0.9, speed: 0.16, depth: -1.87 }, { islandIndex: 2, radius: 7.5, phase: 5.1, speed: 0.155, depth: -1.92 }]; // 設定七條魚繞不同島嶼游動的半徑、近水面深度、相位與速度。
  var fishMaterials = [new THREE.MeshStandardMaterial({ color: 0x1b4058, emissive: 0x0a2033, emissiveIntensity: 0.2, roughness: 0.66, flatShading: true }), new THREE.MeshStandardMaterial({ color: 0xd5e9f4, emissive: 0x263e48, emissiveIntensity: 0.18, roughness: 0.48, metalness: 0.18, flatShading: true })]; // 建立交錯使用且水下容易辨認的深藍與銀白魚身材質。
  var finMaterial = new THREE.MeshStandardMaterial({ color: 0x31536b, roughness: 0.75, flatShading: true }); // 建立小魚尾鰭與背鰭使用的深色材質。
  for (var index = 0; index < fishSettings.length; index += 1) { // 依序建立七條沿不同島嶼周邊游動的小魚。
    var settings = fishSettings[index]; // 取得目前小魚的所屬島嶼與游動參數。
    var island = islandPlatforms[settings.islandIndex]; // 取得目前小魚環繞的島嶼中心位置。
    var root = new THREE.Group(); // 建立可整體轉向與繞島游動的小魚群組。
    var fishMaterial = fishMaterials[index % fishMaterials.length]; // 交錯選用深藍或銀白色魚身。
    var body = createShadowMesh(root, new THREE.ConeGeometry(0.18, 0.96, 6), fishMaterial); // 以細長低多邊圓錐拼出小魚身體。
    body.rotation.z = -Math.PI / 2; // 將圓錐尖端轉向小魚前進方向。
    var tail = createShadowMesh(root, new THREE.BoxGeometry(0.22, 0.28, 0.08), finMaterial); // 以扁平方塊拼出小魚尾鰭。
    tail.position.x = -0.47; // 將方塊尾鰭放在魚身後端。
    var dorsalFin = createShadowMesh(root, new THREE.BoxGeometry(0.26, 0.1, 0.14), finMaterial); // 以細小方塊拼出魚背上方的背鰭。
    dorsalFin.position.set(-0.04, 0.13, 0); // 將背鰭放在魚身中央上緣。
    root.scale.setScalar(1.15); // 稍微放大小魚以便透過淺藍綠海面辨認牠們的游動輪廓。
    var angle = settings.phase; // 以各自相位設定小魚初始繞島角度。
    root.position.set(island.x + Math.cos(angle) * settings.radius, settings.depth, island.z + Math.sin(angle) * settings.radius); // 將小魚放在所屬島嶼外圍的水面下方。
    root.rotation.y = -angle - Math.PI / 2; // 讓小魚身體朝向目前繞島路徑的前進方向。
    scene.add(root); // 將目前低多邊形小魚加入 Three.js 場景。
    smallFishActors.push({ root: root, tail: tail, islandIndex: settings.islandIndex, radius: settings.radius, phase: settings.phase, speed: settings.speed, depth: settings.depth }); // 保存小魚環繞島嶼、深度與尾鰭擺動所需資料。
  } // 結束七條小魚建立迴圈。
} // 結束水下小魚建立函式。

function updateSmallFish(deltaTime) { // 讓七條小魚在淺藍綠海面下繞島緩游並擺動尾鰭。
  if (!smallFishActors.length || !actorClock) { // 確認小魚群與場景動畫時鐘都已建立。
    return; // 場景初始化完成前略過小魚動畫。
  } // 結束小魚動畫狀態檢查。
  for (var index = 0; index < smallFishActors.length; index += 1) { // 逐一更新每條小魚的游動位置與尾鰭。
    var fish = smallFishActors[index]; // 取得目前小魚與其繞島游動設定。
    var island = islandPlatforms[fish.islandIndex]; // 取得目前小魚所環繞的島嶼中心位置。
    var angle = fish.phase + actorClock.elapsedTime * fish.speed; // 依時間推進小魚沿環形游動的角度。
    fish.root.position.x = island.x + Math.cos(angle) * fish.radius; // 依圓周角度更新小魚的水平位置。
    fish.root.position.z = island.z + Math.sin(angle) * fish.radius; // 依圓周角度更新小魚的深度位置。
    fish.root.position.y = fish.depth + Math.sin(actorClock.elapsedTime * 1.8 + fish.phase) * 0.045; // 讓小魚在水面下方隨波輕微上下游動。
    fish.root.rotation.y = -angle - Math.PI / 2; // 讓小魚頭部持續朝向繞島路徑的前進方向。
    fish.tail.rotation.y = Math.sin(actorClock.elapsedTime * 5.2 + fish.phase) * 0.32; // 以左右擺動尾鰭呈現小魚持續游動。
  } // 結束全部水下小魚動畫更新迴圈。
} // 結束小魚繞島游動動畫函式。

var movementRaycaster; // 保存檢測滑鼠點擊地面的 Three.js 射線工具。
var movementPointer; // 保存轉換為標準裝置座標的滑鼠位置。
var questionBank = { // 建立三位提問者合計十道題目的繁體中文題庫。
  tideMage: { name: "潮汐法師", questions: [{ text: "太陽照在海面上，海面上的水受熱後會變成什麼升到空中？", options: ["水蒸氣", "冰塊", "小石頭"], answer: 0, hint: "水燒開或被太陽曬熱時，會變成看不見的氣體往上跑喔！" }, { text: "天空中的雲其實是由許多微小的什麼聚集在一起形成的？", options: ["白色的棉花", "小水滴或小冰晶", "白煙與灰塵"], answer: 1, hint: "水蒸氣升到比較冷的高空後，會重新變回小小的水或冰喔！" }, { text: "水蒸氣在高空遇冷後變成小水滴，這個過程叫什麼？", options: ["凝結", "融化", "燃燒"], answer: 0, hint: "水蒸氣變回小水滴時，就像浴室鏡子遇到水氣後出現霧霧的小水珠！" }] }, // 設定潮汐法師的三道水與天氣題目、正確答案與小精靈提示。
  bridgeGuard: { name: "橋樑守衛", questions: [{ text: "植物主要利用哪一個構造來吸收土壤裡的水分與養分？", options: ["花朵", "根", "葉子"], answer: 1, hint: "這個構造通常藏在泥土下面，也會幫大樹抓緊地面！" }, { text: "下列哪一種動物是胎生，而且小時候需要喝媽媽的奶長大？", options: ["青蛙", "兔子", "麻雀"], answer: 1, hint: "想想看，有毛茸茸長耳朵的哺乳動物是怎麼生寶寶的呢？" }, { text: "植物利用陽光、水和空氣製造養分，這個過程叫什麼？", options: ["蒸發", "光合作用", "凝固"], answer: 1, hint: "植物的葉子會利用陽光，自己製造生長需要的養分喔！" }] }, // 設定橋樑守衛的三道生物世界題目、正確答案與小精靈提示。
  starSage: { name: "星辰賢者", questions: [{ text: "磁鐵的哪兩個磁極互相靠近時，會彼此「吸引」在一起？", options: ["N 極和 S 極", "N 極和 N 極", "S 極和 S 極"], answer: 0, hint: "磁鐵是「同極相斥、異極相吸」，不一樣的兩個磁極會吸在一起！" }, { text: "中午太陽在頭頂正上方時，物體在地上形成的影子會是什麼樣子？", options: ["影子非常長", "影子非常短", "影子會變成彩色的"], answer: 1, hint: "陽光斜斜照時影子長；陽光從正上方直直照下來時，影子會縮在腳邊喔！" }, { text: "兩個物體互相推或拉時，這種作用稱為什麼？", options: ["力", "速度", "溫度"], answer: 0, hint: "推開或拉近東西時，都是在對物體施加一種作用喔！" }, { text: "光遇到不透明物體時，物體後方通常會形成什麼？", options: ["倒影", "影子", "聲音"], answer: 1, hint: "光被不透明的東西擋住，照不到的地方就會變暗並形成它的形狀！" }] } // 設定星辰賢者的四道力與光影題目、正確答案與小精靈提示。
}; // 結束題庫資料。
var totalQuestionCount = Object.keys(questionBank).reduce(function (total, npcId) { return total + questionBank[npcId].questions.length; }, 0); // 依題庫內容計算通關所需的總題數。
var questionProgress = { tideMage: 0, bridgeGuard: 0, starSage: 0 }; // 記錄各位提問者已答對的題數。
var freeExploreMode = false; // 記錄玩家是否已選擇在全通關後自由逛島。
function getCompletedQuestionCount() { // 計算三位提問者目前累計答對的題數。
  return questionProgress.tideMage + questionProgress.bridgeGuard + questionProgress.starSage; // 回傳所有提問者的答對題數總和。
} // 結束已答對題數統計函式。
function isAllQuestionsComplete() { // 判斷三位提問者的全部試煉是否答對。
  return getCompletedQuestionCount() >= totalQuestionCount; // 以題庫實際總題數判定是否通關。
} // 結束全部題目通關狀態查詢函式。
var activeQuestion = null; // 保存目前開啟的 NPC 問答狀態。
var answerFeedback = ""; // 保存答題結果或提示文字。
var hintExpanded = false; // 記錄小精靈提示區是否展開。
var awaitingQuestionContinue = false; // 記錄答對後是否等待玩家點擊繼續。
var questionTriggerCooldownUntil = 0; // 記錄關閉問答後允許再次觸發的時間。
var activeGuideDialog = 0; // 記錄規則引導對話目前頁碼，零代表對話已關閉。
var hideUI = false; // 記錄是否暫時隱藏所有 p5.js 介面以拍攝純場景畫面。
var adventureBadgeCatalog = [{ id: "wiseNova", name: "智者新星", description: "完成全部 " + totalQuestionCount + " 道提問試煉。" }, { id: "stardustHunter", name: "星屑獵人", description: "收集齊全 6 顆魔法星屑。" }, { id: "islandTraveler", name: "群島旅人", description: "拜訪完全部 6 座浮空島。" }, { id: "photoMaster", name: "攝影達人", description: "使用過一次拍照模式。" }]; // 設定四枚冒險徽章的名稱與依題庫更新的試煉條件。
var adventureBadgeFlags = { wiseNova: false, stardustHunter: false, islandTraveler: false, photoMaster: false }; // 記錄四枚冒險徽章目前是否已解鎖。
var achievementPanelOpen = false; // 記錄簡潔清楚的成就徽章清單是否展開。
var keepAchievementsOnRestart = true; // 預設再玩一次時保留已解鎖徽章並允許玩家自行切換。
var achievementToastText = ""; // 保存最新徽章解鎖提示文字。
var achievementToastUntil = 0; // 保存徽章解鎖提示可見至哪個時間點。
var achievementToastQueue = []; // 依序保存短時間內連續解鎖的徽章提示以避免互相覆蓋。
var guideDialogTitles = ["移動與視角", "提問試煉與星屑", "提示與通關"]; // 設定三頁新手說明各自清楚的主題標題。
var guideDialogPages = ["• 滑鼠左鍵點擊方形平台或黃色欄杆橋，角色就會走過去。\n• 轉動滑鼠滾輪可放大縮小；點上方「切換視角」按鈕可換角度。\n• 點「回中央休息站」按鈕即可返回休息站。", "• 靠近頭頂有金色「？」的提問者，題目就會自動跳出。\n• 第一、二位提問者各有 3 題，第三位有 4 題，共 " + totalQuestionCount + " 題。\n• 島上散落 6 顆發光魔法星屑，走近就能收集。\n• 答完題目也能繼續逛島，把星屑撿完！", "• 答題遇到困難時，點「呼叫小精靈提示」就能得到提示。\n• 完成全部 " + totalQuestionCount + " 題後，通往通關榮耀島的光牆會解鎖。\n• 隨時都能按「逛逛小島」自由探索。"]; // 以分點句子說明移動、十道試煉、星屑、提示與通關方式。
var visitedIslandFlags = [false, false, false, false, false, false]; // 記錄玩家是否曾踏上每座浮空島。
var visitedIslandCount = 0; // 記錄冒險日誌中已造訪的島嶼數量。
var collectedStarDustCount = 0; // 記錄玩家已收集的魔法星屑數量。
var musicContext = null; // 保存玩家點擊音樂按鈕後建立的 Web Audio 音訊環境。
var musicMasterGain = null; // 保存程序生成背景音樂的總音量控制器。
var sfxMasterGain = null; // 保存移動、答題與對話音效共用的柔和音量控制器。
var musicEnabled = false; // 記錄目前背景音樂是否正在播放。
var musicStarting = false; // 避免音訊環境啟動期間重複建立播放排程。
var musicStatus = ""; // 保存瀏覽器無法播放音樂時要顯示給玩家的狀態訊息。
var musicScheduler = null; // 保存定期補排背景音符的計時器識別碼。
var musicNextNoteTime = 0; // 保存下一個背景音符預定開始的音訊時間。
var musicStep = 0; // 保存程序生成旋律目前播放到的節拍索引。
var campfireMessage = ""; // 保存營火、答題或星屑收集後短暫顯示的即時回饋。
var campfireMessageUntil = 0; // 保存互動回饋訊息自動淡出前的時間。

function setup() { // 建立 p5.js 畫布並初始化 3D 場景。
  const overlay = createCanvas(windowWidth, windowHeight); // 建立符合視窗尺寸的 p5.js 畫布。
  overlay.id("p5-canvas"); // 設定畫布識別名稱以套用疊加樣式。
  clear(); // 清除畫布背景以保持透明。
  initializeScene(); // 初始化 Three.js 場景與 WebGL 畫布。
  movementRaycaster = new THREE.Raycaster(); // 建立用於滑鼠點擊選取場景表面的射線。
  movementPointer = new THREE.Vector2(); // 建立保存滑鼠標準化座標的二維向量。
} // 結束 p5.js 初始化函式。

function draw() { // 每個影格維持透明的 p5.js 疊加畫布。
  clear(); // 清空畫布而不繪製不透明背景。
  if (hideUI) { // 拍照模式只保留下方 Three.js 場景而不繪製任何介面。
    return; // 畫布保持透明並讓純淨的 3D 浮空島風景完整顯示。
  } // 結束拍照模式介面隱藏判斷。
  updateIslandVisitsAndStarDust(); // 記錄玩家踏上島嶼並自動收集靠近的魔法星屑。
  updateAdventureBadges(); // 依答題、收集與島嶼拜訪進度自動解鎖符合條件的徽章。
  updateQuestionTriggers(); // 檢查玩家是否走近尚未完成的提問者。
  drawQuestionProgress(); // 在左上角繪製總答題進度與 NPC 完成數。
  drawNextStationSuggestion(); // 在冒險日誌下方顯示依目前進度自動更新的下一站建議。
  if (activeGuideDialog > 0) { // 確認目前正在閱讀初始島的規則引導。
    drawGuideDialog(); // 顯示遮罩與目前頁面的新手規則對話。
  } else if (activeQuestion) { // 確認目前有正在進行的 NPC 問答。
    drawQuestionDialog(); // 繪製題目、三個選項與答題回饋。
  } // 結束問答對話框顯示條件。
  if (activeGuideDialog === 0) { // 規則對話開啟時隱藏背景按鈕並避免遮擋說明內容。
    drawDayNightToggle(); // 在畫面右上角繪製白天與黃昏切換按鈕。
    drawCameraPresetButton(); // 在日夜切換鈕下方繪製固定視角循環按鈕。
    drawMusicToggle(); // 在視角按鈕下方繪製程序生成音樂開關。
    drawReturnToStartButton(); // 在中央休息站返回鈕旁繪製回到冒險出生點的按鈕。
    drawReturnToRestButton(); // 在右上角控制列加入方便點擊的中央休息站返回按鈕。
    drawControlsHelp(); // 在畫面底部顯示清楚的操作說明標籤。
    drawCampfireMessage(); // 在操作說明上方顯示短暫的互動或成就回饋。
  } // 結束規則對話期間的背景 UI 顯示條件。
  if (activeGuideDialog === 0 && !activeQuestion) { // 避免小地圖覆蓋規則說明或提問者對話面板。
    drawMiniMap(); // 在畫面角落顯示群島位置、任務狀態與玩家位置。
  } // 結束小地圖的對話遮擋保護。
  if (isAllQuestionsComplete() && freeExploreMode) { // 全通關後選擇自由逛島時保留狀態提示與重玩按鈕。
    drawFreeExploreStatus(); // 顯示自由探索狀態並保留隨時再玩一次的按鈕。
  } else if (isAllQuestionsComplete()) { // 全部十題答對且尚未選擇自由探索時顯示慶祝選單。
    drawAllClearBanner(); // 顯示通關訊息並提供逛島或自行重玩的選擇。
  } // 結束全通關橫幅顯示條件。
  drawAchievementPanel(); // 在一般介面上方顯示目前展開的成就徽章清單。
  drawAdventureBadgeToast(); // 將最新解鎖徽章提示繪製在其他介面上層。
} // 結束 p5.js 繪圖函式。

function mouseWheel(event) { // 使用滑鼠滾輪調整攝影機縮放距離。
  viewSize = constrain(viewSize + event.delta * 0.02, 12, 55); // 將攝影機距離限制在可操作範圍內。
  updateCameraView(); // 依更新後的距離重新設定攝影機位置。
  return false; // 阻止瀏覽器隨滾輪上下捲動頁面。
} // 結束滑鼠滾輪事件函式。

function mousePressed() { // 使用滑鼠點擊可行走地面指定玩家目的地。
  if (hideUI) { // 拍照模式中任何點擊都只負責恢復介面而不觸發場景操作。
    hideUI = false; // 恢復任務欄、小地圖、按鈕與其他遊戲介面。
    return false; // 阻止恢復介面的同一次點擊誤觸角色移動。
  } // 結束拍照模式點擊恢復處理。
  if (achievementPanelOpen) { // 徽章清單展開時只處理清單內的關閉或重玩保留設定。
    handleAchievementPanelClick(mouseX, mouseY); // 將點擊交給徽章清單的保留切換或關閉按鈕。
    return false; // 徽章清單開啟期間禁止背景地面移動與其他按鈕操作。
  } // 結束徽章清單開啟時的輸入鎖定。
  if (activeGuideDialog === 0 && !activeQuestion && (!isAllQuestionsComplete() || freeExploreMode) && isPhotoModeButtonHit(mouseX, mouseY)) { // 僅在拍照按鈕實際顯示時接受點擊。
    hideUI = true; // 隱藏 p5.js 介面並進入純場景拍照模式。
    unlockAdventureBadge("photoMaster"); // 首次使用拍照模式時解鎖攝影達人徽章並延後顯示提示。
    return false; // 點擊拍照按鈕時不再觸發角色移動或其他 HUD 操作。
  } // 結束拍照模式按鈕點擊判斷。
  if (activeGuideDialog === 0 && !activeQuestion && (!isAllQuestionsComplete() || freeExploreMode) && isAchievementButtonHit(mouseX, mouseY)) { // 僅在徽章按鈕實際顯示時開啟成就清單。
    achievementPanelOpen = true; // 展開顯示已獲得與尚未解鎖徽章的面板。
    playSoundEffect("dialog"); // 開啟徽章清單時播放溫和的互動提示音。
    return false; // 點擊徽章按鈕時不再觸發角色移動。
  } // 結束徽章清單按鈕點擊判斷。
  if (activeGuideDialog === 0 && !activeQuestion && (!isAllQuestionsComplete() || freeExploreMode) && isWeatherButtonHit(mouseX, mouseY)) { // 僅在天氣按鈕實際顯示時接受點擊。
    cycleWeatherMode(); // 依晴天、微雨、飄雪的順序切換場景天氣。
    return false; // 點擊天氣按鈕時不再觸發背景角色移動。
  } // 結束天氣切換按鈕點擊判斷。
  if (activeGuideDialog === 0 && !activeQuestion && (!isAllQuestionsComplete() || freeExploreMode) && isOutfitButtonHit(mouseX, mouseY)) { // 僅在換裝按鈕實際顯示時接受點擊。
    var outfitName = cyclePlayerOutfit(); // 切換玩家衣服、手腳與尖帽的整套配色。
    campfireMessage = "換上新服裝：" + outfitName + "！"; // 顯示剛套用的服裝名稱作為即時回饋。
    campfireMessageUntil = millis() + 2200; // 讓換裝訊息短暫顯示後自動消失。
    playSoundEffect("dialog"); // 換裝時播放柔和的互動提示音。
    return false; // 點擊換裝按鈕時不再觸發角色移動。
  } // 結束換裝按鈕點擊判斷。
  if (activeGuideDialog === 0 && !activeQuestion && (!isAllQuestionsComplete() || freeExploreMode) && isPetButtonHit(mouseX, mouseY)) { // 僅在換寵物按鈕實際顯示時接受點擊。
    var petName = cycleFollowerPet(); // 切換跟隨小動物的兔兔、小狐狸或小貓咪造型。
    campfireMessage = "新夥伴加入冒險：" + petName + "！"; // 顯示新跟隨夥伴的名稱作為即時回饋。
    campfireMessageUntil = millis() + 2600; // 讓新夥伴訊息短暫顯示後自動消失。
    playSoundEffect("dialog"); // 切換寵物時播放柔和的互動提示音。
    return false; // 點擊換寵物按鈕時不再觸發角色移動。
  } // 結束換寵物按鈕點擊判斷。
  if (isAllQuestionsComplete() && freeExploreMode && isFreeExploreRestartButtonHit(mouseX, mouseY)) { // 自由逛島時優先處理保留在畫面上的重玩按鈕。
    restartAdventure(); // 玩家主動選擇後才重設進度並重新開始冒險。
    return false; // 點擊重玩按鈕時不再觸發其他介面或場景操作。
  } // 結束自由探索狀態的重玩按鈕優先處理。
  if (isAllQuestionsComplete() && freeExploreMode && isFreeExploreStatusPanelHit(mouseX, mouseY)) { // 避免點擊自由探索狀態文字時誤觸背景地面。
    return false; // 狀態列非按鈕區域不觸發移動或其他背景操作。
  } // 結束自由探索狀態列的點擊保護。
  if (isAllQuestionsComplete() && !freeExploreMode) { // 初次通關選單開啟時只接受逛島或重玩按鈕。
    if (isExploreIslandButtonHit(mouseX, mouseY)) { // 確認玩家是否選擇通關後繼續自由探索。
      enterFreeExploreMode(); // 關閉慶祝對話並讓玩家繼續移動與收集星屑。
    } else if (isRestartAdventureButtonHit(mouseX, mouseY)) { // 確認玩家是否主動點擊再玩一次按鈕。
      restartAdventure(); // 重置答題與場景狀態並重新開始冒險。
    } // 結束重新開始按鈕點擊判斷。
    return false; // 通關選單期間避免背景點擊誤觸場景移動。
  } // 結束全通關畫面的輸入鎖定。
  if (activeGuideDialog > 0) { // 規則對話開啟時只接受對話按鈕點擊。
    handleGuideDialogClick(mouseX, mouseY); // 將點擊交給下一頁或我知道了按鈕。
    return false; // 對話期間禁止切換背景按鈕或移動地面角色。
  } // 結束規則對話的點擊優先處理。
  if (isDayNightToggleHit(mouseX, mouseY)) { // 優先判斷點擊是否位於白天與黃昏切換按鈕內。
    toggleDayNightMode(); // 呼叫 Three.js 場景函式切換白天或暖橘黃昏。
    return false; // 切換時不觸發問答選項或場景移動。
  } // 結束日夜切換按鈕點擊判斷。
  if (isCameraPresetButtonHit(mouseX, mouseY)) { // 優先判斷點擊是否位於固定視角切換按鈕內。
    cycleCameraPreset(); // 循環切換至下一個固定觀看角度。
    return false; // 切換視角時不觸發平台或橋面移動。
  } // 結束固定視角按鈕點擊判斷。
  if (isMusicToggleHit(mouseX, mouseY)) { // 判斷點擊是否位於背景音樂開關按鈕內。
    toggleIslandMusic(); // 啟動或關閉自行合成的中世紀氛圍音樂。
    return false; // 切換音樂時不觸發問答或地面移動。
  } // 結束背景音樂按鈕點擊判斷。
  if (isReturnToRestButtonHit(mouseX, mouseY)) { // 判斷點擊是否位於回中央休息站按鈕內。
    if (activeQuestion) { // 回到休息站前確認是否有尚未關閉的 NPC 問答。
      closeQuestionDialog(); // 關閉問答並保留既有再次觸發冷卻時間。
    } // 結束回休息站前的問答處理。
    if (returnPlayerToRestStation()) { // 確認玩家已平順傳送至中央休息站安全位置。
      playerActor.root.position.set(islandPlatforms[2].x + 1.5, getIslandTopY(2), islandPlatforms[2].z + 1.3); // 將落點微調至遠離尚未收集星屑的位置以保留返回提示。
      campfireMessage = "已回到中央休息站，安心歇息一下吧！"; // 顯示返回休息站後的溫馨提示文字。
      campfireMessageUntil = millis() + 3800; // 設定返回提示約三點八秒後自動消失。
      playSoundEffect("dialog"); // 返回中央休息站時播放柔和的互動提示音。
    } // 結束玩家返回休息站成功處理。
    return false; // 點擊返回按鈕時不觸發地面移動或其他 HUD 操作。
  } // 結束回中央休息站按鈕點擊判斷。
  if (isReturnToStartButtonHit(mouseX, mouseY)) { // 判斷點擊是否位於回起始島按鈕內。
    if (activeQuestion) { // 返回起始島前確認是否有尚未關閉的 NPC 問答。
      closeQuestionDialog(); // 關閉問答並保留既有再次觸發冷卻時間。
    } // 結束返回起始島前的問答處理。
    if (returnPlayerToStartIsland()) { // 確認玩家已成功傳送回起始島出生點。
      campfireMessage = "已回到起始島！"; // 顯示返回起始島後的簡短提示氣泡。
      campfireMessageUntil = millis() + 3000; // 讓起始島提示顯示三秒後自動消失。
      playSoundEffect("dialog"); // 返回起始島時播放柔和的互動提示音。
    } else { // 玩家角色或起始島資料尚未準備完成時顯示明確提示。
      campfireMessage = "目前無法返回起始島，請稍後再試。"; // 告知玩家返回操作暫時無法完成。
      campfireMessageUntil = millis() + 3600; // 讓返回失敗提示短暫顯示。
    } // 結束起始島返回結果處理。
    return false; // 點擊起始島按鈕時不觸發背景 3D 地面移動。
  } // 結束回起始島按鈕點擊判斷。
  if (activeQuestion) { // 問答開啟時優先處理對話框按鈕。
    handleQuestionDialogClick(mouseX, mouseY); // 將滑鼠點擊交給選項或關閉按鈕。
    return false; // 問答期間不執行場景地面點擊移動。
  } // 結束問答介面點擊優先處理。
  if (!movementRaycaster || !movementPointer || !walkableMeshes.length) { // 確認射線工具與可行走表面都已準備完成。
    return false; // 尚未初始化時忽略此次點擊。
  } // 結束滑鼠點擊初始化檢查。
  movementPointer.set((mouseX / width) * 2 - 1, -((mouseY / height) * 2 - 1)); // 將畫布滑鼠座標換算成 Three.js 標準裝置座標。
  movementRaycaster.setFromCamera(movementPointer, camera); // 從攝影機穿過滑鼠點建立射線。
  if (guideActor && movementRaycaster.intersectObject(guideActor.root, true).length > 0) { // 優先偵測滑鼠射線是否命中任何引導員或資訊標記網格。
    openGuideDialog(); // 點擊引導員即可不受距離限制地開啟規則對話。
    return false; // 點擊引導員時不再把射線交給地面移動處理。
  } // 結束引導員直接點擊判斷。
  if (restCampfireRoot && movementRaycaster.intersectObject(restCampfireRoot, true).length > 0) { // 使用 Three.js 射線直接偵測玩家是否點中中央休息站營火。
    campfireMessage = "烤烤火休息一下，精神變好了！"; // 設定點擊營火後顯示的簡短鼓勵氣泡。
    campfireMessageUntil = millis() + 3800; // 設定營火鼓勵訊息約三點八秒後自動消失。
    playSoundEffect("dialog"); // 點擊營火時播放柔和的互動提示音。
    return false; // 點擊營火時不再觸發平台移動。
  } // 結束營火點擊互動判斷。
  var intersections = movementRaycaster.intersectObjects(walkableMeshes, false); // 僅檢測平台與橋面的交點。
  for (var index = 0; index < intersections.length; index += 1) { // 逐一檢查射線命中的可行走面。
    if (intersections[index].point.y >= 0.82) { // 排除平台側面，只接受平台或橋面上方。
      var destinationAccepted = setPlayerDestination(intersections[index].point, intersections[index].object); // 將點擊交點與平台或橋面資訊交給場景路徑處理。
      if (destinationAccepted === false) { // 確認玩家嘗試進入尚未解封的榮耀島。
        campfireMessage = "先完成 3 位提問者的 " + totalQuestionCount + " 道試煉，光牆就會打開囉！"; // 顯示完成全部題目後即可解鎖光牆的溫馨引導提示。
        campfireMessageUntil = millis() + 4800; // 讓封印提示在畫面上停留約四點八秒。
        playSoundEffect("dialog"); // 以溫和提示音回應玩家的封印入口點擊。
      } else if (destinationAccepted) { // 只有一般可通行目標才播放地面點擊回饋。
        triggerClickRing(intersections[index].point); // 在正常點擊的三維地面座標播放金色擴散光圈。
        playSoundEffect("move"); // 在正常可行走地面點擊時播放輕柔移動音效。
      } // 結束封印攔截或一般移動的回饋處理。
      break; // 命中可行走面後停止檢查其他交點。
    } // 結束有效地面高度檢查。
  } // 結束可行走面交點檢查迴圈。
  return false; // 阻止瀏覽器處理點擊預設行為。
} // 結束滑鼠點擊移動函式。

function keyPressed() { // 允許使用 Escape 鍵關閉目前的問答視窗。
  if (activeGuideDialog > 0 && keyCode === ESCAPE) { // 確認規則對話開啟且玩家按下 Escape。
    activeGuideDialog = 0; // 關閉規則對話並解除畫面輸入鎖定。
    return false; // 阻止瀏覽器執行 Escape 的預設行為。
  } // 結束規則對話 Escape 處理。
  if (activeQuestion && keyCode === ESCAPE) { // 確認有問答開啟且按下 Escape。
    closeQuestionDialog(); // 關閉問答並啟動再次觸發冷卻時間。
    return false; // 阻止瀏覽器執行 Escape 的預設行為。
  } // 結束 Escape 鍵條件。
} // 結束鍵盤事件函式。

function windowResized() { // 視窗尺寸改變時同步調整兩種畫布。
  resizeCanvas(windowWidth, windowHeight); // 更新 p5.js 疊加畫布尺寸。
  resizeThreeScene(); // 更新 Three.js 畫布與攝影機比例。
} // 結束視窗尺寸變更函式。

function getQuestionDialogLayout() { // 計算問答面板與選項按鈕的畫布座標。
  var panelWidth = Math.min(640, width - 32); // 依畫布寬度限制對話框面板寬度。
  var panelHeight = Math.min(hintExpanded ? 420 : 350, Math.max(300, height - 96)); // 依提示展開狀態調整面板高度並容納提示朗讀按鈕。
  var panelX = (width - panelWidth) / 2; // 將問答面板水平置中。
  var panelY = Math.max(16, Math.min(180, height - panelHeight - 72)); // 將問答面板放在畫面中央且避開底部操作標籤。
  var optionX = panelX + 22; // 設定選項按鈕左側內縮位置。
  var optionWidth = panelWidth - 44; // 設定選項按鈕可用寬度。
  var optionTop = panelY + 130; // 設定第一個選項按鈕的上方位置。
  var optionHeight = 38; // 設定方便點選的選項按鈕高度。
  var optionGap = 8; // 設定選項按鈕之間的垂直間距。
  var hintButtonTop = panelY + 270; // 設定小精靈提示或繼續按鈕的上方位置。
  var hintPanelTop = panelY + 318; // 設定展開後的小精靈提示文字面板位置。
  var questionSpeakWidth = width < 520 ? 88 : 132; // 窄螢幕縮小題目朗讀按鈕以保留提問者標題空間。
  var questionSpeakX = panelX + panelWidth - questionSpeakWidth - 60; // 將題目朗讀按鈕放在標題列右側並避開關閉鈕。
  var questionSpeakY = panelY + 14; // 將題目朗讀按鈕對齊問答面板標題列。
  var hintSpeakWidth = width < 520 ? 100 : 132; // 窄螢幕縮小提示朗讀按鈕並為提示文字保留空間。
  var hintSpeakX = optionX + optionWidth - hintSpeakWidth - 8; // 將提示朗讀按鈕放在展開提示區的右側。
  return { x: panelX, y: panelY, width: panelWidth, height: panelHeight, optionX: optionX, optionWidth: optionWidth, optionTop: optionTop, optionHeight: optionHeight, optionGap: optionGap, hintButtonTop: hintButtonTop, hintPanelTop: hintPanelTop, questionSpeakWidth: questionSpeakWidth, questionSpeakX: questionSpeakX, questionSpeakY: questionSpeakY, hintSpeakWidth: hintSpeakWidth, hintSpeakX: hintSpeakX }; // 回傳問答面板、選項、題目與提示朗讀按鈕版面。
} // 結束問答面板版面計算函式。

function updateQuestionTriggers() { // 玩家接近尚未完成的提問者時暫停移動並開啟問答。
  if (activeQuestion || activeGuideDialog > 0 || achievementPanelOpen || millis() < questionTriggerCooldownUntil || !playerActor) { // 任一對話或徽章清單開啟、處於冷卻或玩家未建立時不觸發。
    return; // 等待目前狀態解除後再檢查提問者距離。
  } // 結束觸發條件檢查。
  for (var index = 0; index < questionerActors.length; index += 1) { // 逐一檢查三位提問者與玩家的距離。
    var npc = questionerActors[index]; // 取得目前提問者資料。
    if (questionProgress[npc.id] >= questionBank[npc.id].questions.length) { // 跳過已答對全部題目的提問者。
      continue; // 繼續檢查其他尚未完成的提問者。
    } // 結束已完成提問者檢查。
    var dx = playerActor.root.position.x - npc.root.position.x; // 計算玩家與提問者的水平距離分量。
    var dz = playerActor.root.position.z - npc.root.position.z; // 計算玩家與提問者的深度距離分量。
    if (Math.sqrt(dx * dx + dz * dz) <= 1.75) { // 玩家進入互動距離時開啟該 NPC 的下一題。
      playerActor.waypoints = []; // 清除玩家移動路徑以便立刻停下。
      playerActor.waypointIndex = 0; // 重設路徑索引以停止後續移動。
      activeQuestion = { npcId: npc.id, questionIndex: questionProgress[npc.id] }; // 設定目前 NPC 與尚未回答的題目索引。
      answerFeedback = ""; // 清除上一題留下的答題提示。
      hintExpanded = false; // 開啟新對話時先收起小精靈提示區。
      awaitingQuestionContinue = false; // 將問答狀態設為等待選擇答案。
      playSoundEffect("dialog"); // 玩家走近提問者開啟問答時播放輕柔對話提示音。
      break; // 開啟一位 NPC 的對話後停止檢查其他角色。
    } // 結束提問者互動距離檢查。
  } // 結束提問者距離檢查迴圈。
} // 結束提問者自動觸發函式。

function updateIslandVisitsAndStarDust() { // 每影格追蹤玩家造訪島嶼並收集靠近的魔法星屑。
  if (!playerActor) { // 確認玩家角色已經建立。
    return; // 玩家尚未建立時不更新冒險日誌。
  } // 結束玩家角色有效性檢查。
  for (var islandIndex = 0; islandIndex < islandPlatforms.length; islandIndex += 1) { // 逐一判斷玩家是否踏上六座浮空島。
    if (visitedIslandFlags[islandIndex]) { // 已經造訪過的島嶼不重複增加計數。
      continue; // 繼續檢查其他尚未造訪的島嶼。
    } // 結束已造訪島嶼檢查。
    var island = islandPlatforms[islandIndex]; // 取得目前島嶼的平台中心座標。
    var onIsland = Math.abs(playerActor.root.position.x - island.x) <= islandHalfSize && Math.abs(playerActor.root.position.z - island.z) <= islandHalfSize; // 檢查玩家是否位於目前方形平台範圍內。
    var nearIslandTop = Math.abs(playerActor.root.position.y - getIslandTopY(islandIndex)) <= 0.65; // 確認玩家高度貼近平台頂面而非下方海域。
    if (onIsland && nearIslandTop) { // 玩家確實踏上平台時記錄首次造訪。
      visitedIslandFlags[islandIndex] = true; // 將目前島嶼標記為已造訪。
      visitedIslandCount += 1; // 增加冒險日誌已拜訪島嶼數量。
    } // 結束首次造訪島嶼記錄。
  } // 結束六座島嶼造訪檢查迴圈。
  for (var starIndex = 0; starIndex < starDustActors.length; starIndex += 1) { // 逐一檢查玩家是否靠近尚未收集的星屑。
    var star = starDustActors[starIndex]; // 取得目前星屑及其收集狀態。
    if (star.collected || !star.mesh.visible) { // 略過已收集或目前已隱藏的星屑。
      continue; // 繼續檢查其他魔法星屑。
    } // 結束星屑可收集狀態檢查。
    var distanceX = playerActor.root.position.x - star.mesh.position.x; // 計算玩家與星屑的水平距離分量。
    var distanceZ = playerActor.root.position.z - star.mesh.position.z; // 計算玩家與星屑的深度距離分量。
    if (Math.hypot(distanceX, distanceZ) <= 1.35) { // 玩家走近星屑時自動收集並播放清脆音效。
      star.collected = true; // 將目前星屑記錄為已收集以避免重複觸發。
      star.mesh.visible = false; // 隱藏已收集的星屑晶體與發光效果。
      collectedStarDustCount += 1; // 增加冒險日誌已收集星屑數量。
      playSoundEffect("collect"); // 使用既有 Web Audio 音效函式播放清脆的收集和弦。
      campfireMessage = "收集到魔法星屑！ " + collectedStarDustCount + " / 6"; // 收集星屑後立即顯示明確回饋與目前進度。
      campfireMessageUntil = millis() + 2800; // 讓星屑收集回饋清楚顯示約二點八秒。
    } // 結束星屑距離收集判斷。
  } // 結束六顆星屑收集檢查迴圈。
} // 結束島嶼造訪與星屑自動收集函式。

function updateAdventureBadges() { // 依三類冒險進度檢查是否達成徽章條件。
  if (isAllQuestionsComplete()) { // 全部提問試煉答對時檢查智者新星徽章。
    unlockAdventureBadge("wiseNova"); // 解鎖完成全部提問試煉的智者新星徽章。
  } // 結束提問試煉徽章檢查。
  if (collectedStarDustCount >= 6) { // 六顆魔法星屑全部收集時檢查星屑獵人徽章。
    unlockAdventureBadge("stardustHunter"); // 解鎖收集全部魔法星屑的星屑獵人徽章。
  } // 結束魔法星屑徽章檢查。
  if (visitedIslandCount >= 6) { // 六座浮空島全部拜訪時檢查群島旅人徽章。
    unlockAdventureBadge("islandTraveler"); // 解鎖拜訪完整群島的群島旅人徽章。
  } // 結束島嶼拜訪徽章檢查。
} // 結束冒險進度徽章檢查函式。

function getNextStationSuggestion() { // 依答題與星屑收集進度決定下一個清楚的冒險目標。
  var questionerStops = [{ id: "tideMage", name: "潮汐法師" }, { id: "bridgeGuard", name: "橋樑守衛" }, { id: "starSage", name: "星辰賢者" }]; // 依固定冒險順序列出三位提問者。
  for (var index = 0; index < questionerStops.length; index += 1) { // 依序尋找第一位尚未完成全部題目的提問者。
    var stop = questionerStops[index]; // 取得目前正在檢查的提問者資料。
    if (questionProgress[stop.id] < questionBank[stop.id].questions.length) { // 確認目前提問者仍有未完成的試煉題目。
      return "下一站：" + stop.name; // 顯示第一位尚未完成試煉的提問者名稱。
    } // 結束提問者試煉完成狀態判斷。
  } // 結束三位提問者進度搜尋。
  var remainingStarDust = Math.max(0, 6 - collectedStarDustCount); // 計算尚未收集的魔法星屑顆數。
  if (remainingStarDust > 0) { // 全部題目完成但仍有星屑尚未收集時引導玩家繼續探索。
    return "下一站：還有 " + remainingStarDust + " 顆魔法星屑等著你收集喔！"; // 顯示剩餘星屑數量與溫馨收集提示。
  } // 結束星屑收集狀態判斷。
  return "所有任務完成！盡情逛逛小島吧！"; // 題目與六顆星屑全數完成後鼓勵玩家自由探索。
} // 結束下一站建議文字查詢函式。

function drawNextStationSuggestion() { // 在冒險日誌下方繪製依遊戲進度更新的下一站提示卡片。
  var panelWidth = Math.min(280, width - 24); // 使用與左上冒險日誌相同的自適應面板寬度。
  var suggestionText = getNextStationSuggestion(); // 依目前答題與星屑狀態取得單行建議內容。
  var suggestionY = 200; // 將下一站提示放在提問者進度下方與天氣按鈕上方。
  var suggestionHeight = 20; // 以精簡單行卡片呈現提示並避開其他 HUD 控制。
  noStroke(); // 關閉下一站提示卡片外框線。
  fill(20, 49, 65, 238); // 使用深青藍色底板並與冒險日誌形成清楚區隔。
  rect(22, suggestionY, panelWidth - 20, suggestionHeight, 8); // 在冒險日誌內提問者列表下方繪製圓角建議卡片。
  fill(isAllQuestionsComplete() && collectedStarDustCount >= 6 ? color(177, 239, 190) : color(255, 224, 145)); // 依所有任務是否完成選擇柔和綠色或醒目暖金文字。
  textAlign(LEFT, CENTER); // 將單行建議文字靠左並在提示卡片內垂直置中。
  var baseTextSize = width < 440 ? 12 : 14; // 窄螢幕採用清楚易讀的十二像素基準字級。
  textSize(baseTextSize); // 先設定基準字級以測量建議文字的實際寬度。
  var availableTextWidth = panelWidth - 34; // 設定文字可用寬度並保留卡片內左右留白。
  var fittedTextSize = Math.min(baseTextSize, availableTextWidth / Math.max(textWidth(suggestionText), 1) * baseTextSize); // 僅在窄面板時微調字級以保持建議完整呈現為單行。
  textSize(fittedTextSize); // 套用符合目前任務欄寬度的易讀字級。
  text(suggestionText, 26, suggestionY + suggestionHeight / 2); // 顯示下一位提問者、剩餘星屑或全任務完成提示。
} // 結束下一站建議卡片繪製函式。

function unlockAdventureBadge(badgeId) { // 首次達成徽章條件時記錄解鎖狀態、提示與音效。
  var badge = null; // 預先保留目前要解鎖的徽章資料。
  for (var index = 0; index < adventureBadgeCatalog.length; index += 1) { // 從徽章目錄尋找指定識別碼。
    if (adventureBadgeCatalog[index].id === badgeId) { // 確認目錄項目與呼叫端識別碼相符。
      badge = adventureBadgeCatalog[index]; // 保存找到的徽章名稱與條件說明。
      break; // 找到徽章後停止目錄搜尋。
    } // 結束徽章識別碼比對。
  } // 結束徽章目錄搜尋迴圈。
  if (!badge) { // 確認呼叫端提供的是已定義的徽章識別碼。
    throw new Error("找不到冒險徽章：" + badgeId); // 對未知徽章名稱明確回報錯誤。
  } // 結束徽章識別碼有效性檢查。
  if (adventureBadgeFlags[badgeId]) { // 已解鎖的徽章不重複顯示提示或播放音效。
    return false; // 回報徽章先前已經解鎖。
  } // 結束徽章重複解鎖檢查。
  adventureBadgeFlags[badgeId] = true; // 記錄目前徽章已獲得。
  achievementToastQueue.push("解鎖徽章：" + badge.name + "！"); // 將新徽章提示加入隊列依序顯示。
  playSoundEffect("collect"); // 解鎖徽章時播放清脆而柔和的收集和弦。
  return true; // 回報目前呼叫成功解鎖一枚新徽章。
} // 結束冒險徽章解鎖函式。

function getUnlockedAdventureBadgeCount() { // 計算目前已獲得的冒險徽章總數。
  var unlockedCount = 0; // 初始化已解鎖徽章計數。
  for (var index = 0; index < adventureBadgeCatalog.length; index += 1) { // 逐一檢查目錄內四枚徽章的狀態。
    if (adventureBadgeFlags[adventureBadgeCatalog[index].id]) { // 確認目前徽章已被記錄為獲得。
      unlockedCount += 1; // 累加已解鎖徽章數量。
    } // 結束目前徽章狀態檢查。
  } // 結束徽章獲得數量統計迴圈。
  return unlockedCount; // 回傳目前徽章總數供 HUD 顯示。
} // 結束已解鎖徽章數量查詢函式。

function resetAdventureBadges() { // 清除四枚已解鎖徽章與尚未顯示的徽章提示。
  for (var index = 0; index < adventureBadgeCatalog.length; index += 1) { // 逐一將所有徽章狀態恢復為尚未解鎖。
    adventureBadgeFlags[adventureBadgeCatalog[index].id] = false; // 清除目前徽章的已獲得狀態。
  } // 結束四枚冒險徽章重置迴圈。
  achievementToastQueue = []; // 清除等待顯示的舊冒險徽章提示。
} // 結束冒險徽章重置函式。

function getAchievementPanelLayout() { // 計算徽章清單、四筆成就列與重玩保留設定的版面。
  var panelWidth = Math.min(560, width - 24); // 依畫面寬度限制徽章清單並保留兩側安全邊界。
  var panelHeight = Math.min(448, height - 24); // 依畫面高度限制面板以維持清楚的置中版面。
  var panelX = (width - panelWidth) / 2; // 將成就面板水平置中。
  var panelY = (height - panelHeight) / 2; // 將成就面板垂直置中。
  var rowHeight = Math.min(54, (panelHeight - 177) / 4); // 依面板高度分配四筆徽章列所需空間。
  var rowGap = 5; // 設定徽章列之間清楚但精簡的間距。
  var retentionY = panelY + panelHeight - 86; // 將重玩時保留徽章的切換按鈕放在面板底部。
  var closeY = panelY + panelHeight - 48; // 將容易點擊的關閉按鈕放在面板最下方。
  return { x: panelX, y: panelY, width: panelWidth, height: panelHeight, rowX: panelX + 20, rowTop: panelY + 82, rowWidth: panelWidth - 40, rowHeight: rowHeight, rowGap: rowGap, retentionY: retentionY, closeY: closeY }; // 回傳徽章清單內容與按鈕版面座標。
} // 結束成就徽章清單版面計算函式。

function drawAchievementPanel() { // 繪製四枚冒險徽章清單與重玩保留選項。
  if (!achievementPanelOpen) { // 確認玩家已透過徽章按鈕展開清單。
    return; // 清單關閉時不繪製額外介面。
  } // 結束徽章面板顯示狀態檢查。
  var layout = getAchievementPanelLayout(); // 取得徽章面板、列表與按鈕座標。
  noStroke(); // 關閉遮罩與卡片的外框線。
  fill(4, 12, 24, 190); // 設定覆蓋場景的深藍半透明背景遮罩。
  rect(0, 0, width, height); // 暫時柔化背景場景以突顯成就列表。
  fill(18, 35, 52, 248); // 設定易讀的深藍圓角徽章清單卡片底色。
  rect(layout.x, layout.y, layout.width, layout.height, 18); // 繪製置中的徽章清單主面板。
  fill(255, 222, 130); // 將清單標題設定為溫暖明亮的金色。
  textAlign(LEFT, CENTER); // 將標題與徽章文字設定為左側置中。
  textSize(22); // 設定清楚醒目的成就清單標題字級。
  text("冒險成就徽章", layout.x + 24, layout.y + 32); // 顯示成就清單標題。
  fill(225, 235, 244); // 將已解鎖數量說明設定為柔和淺色。
  textSize(13); // 使用簡潔易讀的副標題字級。
  text("已獲得 " + getUnlockedAdventureBadgeCount() + " / " + adventureBadgeCatalog.length + " 枚徽章", layout.x + 24, layout.y + 58); // 顯示目前已獲得與徽章總數。
  for (var index = 0; index < adventureBadgeCatalog.length; index += 1) { // 逐列繪製所有已解鎖與尚未解鎖的徽章。
    var badge = adventureBadgeCatalog[index]; // 取得目前徽章名稱與解鎖條件說明。
    var unlocked = adventureBadgeFlags[badge.id]; // 讀取目前徽章是否已由玩家獲得。
    var rowY = layout.rowTop + index * (layout.rowHeight + layout.rowGap); // 計算目前徽章列的垂直位置。
    fill(unlocked ? color(55, 81, 64, 245) : color(38, 51, 65, 238)); // 以柔和綠色與灰藍色區分已獲得及待解鎖徽章。
    rect(layout.rowX, rowY, layout.rowWidth, layout.rowHeight, 10); // 繪製目前徽章的圓角資訊列。
    fill(unlocked ? color(255, 230, 154) : color(215, 223, 230)); // 依解鎖狀態選擇徽章名稱的文字顏色。
    textSize(15); // 設定徽章名稱清楚易讀的字級。
    text(badge.name, layout.rowX + 14, rowY + layout.rowHeight * 0.36); // 顯示目前徽章的名稱。
    fill(225, 232, 238); // 將解鎖條件說明設定為淺灰白色。
    textSize(11); // 以簡潔但可辨識的字級呈現解鎖條件。
    text(badge.description, layout.rowX + 14, rowY + layout.rowHeight * 0.73); // 顯示目前徽章需要完成的冒險條件。
    fill(unlocked ? color(107, 190, 126) : color(125, 139, 151)); // 以綠色或灰色強調目前徽章狀態。
    textAlign(RIGHT, CENTER); // 將徽章狀態標籤靠齊資訊列右側。
    textSize(12); // 設定已獲得或尚未解鎖狀態字級。
    text(unlocked ? "已獲得" : "尚未解鎖", layout.rowX + layout.rowWidth - 12, rowY + layout.rowHeight / 2); // 顯示目前徽章的獲得狀態。
    textAlign(LEFT, CENTER); // 將下一筆徽章列的文字對齊還原為左側。
  } // 結束四枚徽章狀態列繪製迴圈。
  fill(78, 91, 108, 248); // 設定再玩一次徽章保留設定按鈕底色。
  rect(layout.rowX, layout.retentionY, layout.rowWidth, 34, 9); // 繪製可切換保留或重置徽章的設定按鈕。
  fill(255, 247, 225); // 將徽章保留設定文字設為清楚的淺色。
  textAlign(CENTER, CENTER); // 將重玩徽章策略標籤水平與垂直置中。
  textSize(layout.rowWidth < 360 ? 11 : 13); // 依面板寬度調整保留政策文字大小。
  text(keepAchievementsOnRestart ? "再玩一次：保留徽章（點擊切換）" : "再玩一次：重置徽章（點擊切換）", layout.rowX + layout.rowWidth / 2, layout.retentionY + 17); // 顯示重玩時將保留或重置徽章的目前選項。
  fill(126, 91, 52, 248); // 設定溫暖且醒目的徽章面板關閉按鈕底色。
  rect(layout.rowX, layout.closeY, layout.rowWidth, 36, 10); // 繪製清楚易點擊的徽章清單關閉按鈕。
  fill(255); // 將關閉按鈕文字設為白色以提升辨識度。
  textSize(14); // 以適合點擊按鈕的字級呈現關閉文字。
  text("關閉徽章清單", layout.rowX + layout.rowWidth / 2, layout.closeY + 18); // 顯示關閉成就徽章面板的操作文字。
} // 結束冒險徽章清單面板繪製函式。

function handleAchievementPanelClick(pointerX, pointerY) { // 處理徽章清單內的重玩保留設定與關閉操作。
  var layout = getAchievementPanelLayout(); // 取得徽章面板各個可點擊區域。
  if (pointerX >= layout.rowX && pointerX <= layout.rowX + layout.rowWidth && pointerY >= layout.retentionY && pointerY <= layout.retentionY + 34) { // 確認點擊位於重玩時的徽章保留選項。
    keepAchievementsOnRestart = !keepAchievementsOnRestart; // 在重玩時保留與重置徽章兩種策略間切換。
    playSoundEffect("click"); // 切換徽章保留策略時播放輕柔確認音。
    return; // 更新設定後保持清單開啟供玩家確認。
  } // 結束重玩徽章保留策略點擊判斷。
  if (pointerX >= layout.rowX && pointerX <= layout.rowX + layout.rowWidth && pointerY >= layout.closeY && pointerY <= layout.closeY + 36) { // 確認點擊位於徽章清單底部的關閉按鈕。
    achievementPanelOpen = false; // 關閉徽章清單並恢復一般遊戲介面。
    playSoundEffect("click"); // 關閉徽章清單時播放輕柔確認音。
  } // 結束徽章清單關閉點擊判斷。
} // 結束冒險徽章清單滑鼠操作函式。

function drawAdventureBadgeToast() { // 依序在畫面上方顯示新解鎖徽章的溫馨提示。
  if (achievementToastText && millis() >= achievementToastUntil) { // 確認目前徽章提示已經顯示完畢。
    achievementToastText = ""; // 清除已結束的徽章提示文字。
  } // 結束目前徽章提示時間檢查。
  if (!achievementToastText && achievementToastQueue.length > 0) { // 目前沒有提示時確認是否有新徽章等待通知。
    achievementToastText = achievementToastQueue.shift(); // 依解鎖先後順序取出下一則徽章提示。
    achievementToastUntil = millis() + 3400; // 讓目前徽章提示清楚顯示約三點四秒。
  } // 結束待顯示徽章提示取出處理。
  if (!achievementToastText) { // 確認目前沒有需要顯示的徽章提示。
    return; // 沒有待顯示文字時不繪製提示底板。
  } // 結束徽章提示內容有效性檢查。
  var toastWidth = Math.min(280, width - 24); // 將提示寬度限制在上方不遮擋主要按鈕的範圍內。
  var toastX = (width - toastWidth) / 2; // 將提示卡片水平置中於遊戲畫面。
  noStroke(); // 關閉徽章解鎖提示卡片的外框線。
  fill(24, 52, 56, 238); // 使用深青綠色半透明底板襯托金色徽章文字。
  rect(toastX, 12, toastWidth, 48, 12); // 在畫面上方繪製溫馨的徽章解鎖提示卡片。
  fill(255, 226, 145); // 將徽章解鎖文字設定為醒目的暖金色。
  textAlign(CENTER, CENTER); // 將徽章提示文字水平與垂直置中。
  textSize(15); // 使用清楚易讀的解鎖提示字級。
  text(achievementToastText, toastX + toastWidth / 2, 36); // 顯示新解鎖的冒險徽章名稱。
} // 結束上方冒險徽章解鎖提示繪製函式。

function drawQuestionProgress() { // 在左上角繪製題庫總進度與各 NPC 的答對題數。
  var panelWidth = Math.min(280, width - 24); // 依視窗寬度設定進度面板寬度。
  var panelHeight = 366; // 設定冒險日誌高度以容納任務進度、天氣、換裝、換寵物與徽章按鈕。
  var totalCompleted = getCompletedQuestionCount(); // 計算目前已答對的總題數。
  noStroke(); // 關閉進度面板外框線。
  fill(12, 24, 38, 220); // 設定深色半透明進度面板底色。
  rect(12, 12, panelWidth, panelHeight, 12); // 在左上角繪製圓角進度面板。
  fill(255, 222, 130); // 設定進度標題的暖金色。
  textAlign(LEFT, TOP); // 將進度文字設為左上對齊。
  textSize(18); // 設定進度標題文字大小。
  text("浮空島冒險日誌", 26, 24); // 顯示包含答題、星屑與島嶼探索的日誌標題。
  fill(255); // 將總進度文字設為白色。
  textSize(15); // 設定總進度文字大小。
  text("答題進度：" + totalCompleted + " / " + totalQuestionCount, 26, 54); // 顯示依照題庫總數計算的答對進度。
  text("魔法星屑：" + collectedStarDustCount + " / 6", 26, 82); // 顯示六顆魔法星屑的收集進度。
  text("已拜訪島嶼：" + visitedIslandCount + " / 6", 26, 110); // 顯示玩家首次踏上的島嶼數量。
  textSize(13); // 設定 NPC 個別進度文字大小。
  text("潮汐法師　" + questionProgress.tideMage + " / " + questionBank.tideMage.questions.length + " 題", 26, 140); // 顯示潮汐法師的三題答對進度並為下一站提示留出空間。
  text("橋樑守衛　" + questionProgress.bridgeGuard + " / " + questionBank.bridgeGuard.questions.length + " 題", 26, 160); // 顯示橋樑守衛的三題答對進度並保持清楚行距。
  text("星辰賢者　" + questionProgress.starSage + " / " + questionBank.starSage.questions.length + " 題", 26, 180); // 顯示星辰賢者的四題答對進度並為提示卡片保留位置。
  if (activeGuideDialog === 0 && !activeQuestion && (!isAllQuestionsComplete() || freeExploreMode)) { // 只在一般遊戲或自由逛島介面中顯示拍照入口。
    drawPhotoModeButton(); // 在冒險日誌標題列右側繪製拍照模式按鈕。
    drawWeatherButton(); // 在冒險日誌下方繪製循環切換天氣的按鈕。
    drawOutfitButton(); // 在天氣按鈕下方繪製玩家換裝按鈕。
    drawPetButton(); // 在天氣按鈕下方繪製跟隨小動物造型切換按鈕。
    drawAchievementButton(); // 在換裝與換寵按鈕下方繪製徽章清單入口。
  } // 結束拍照模式按鈕顯示條件。
} // 結束問答進度面板繪製函式。

function getPhotoModeButtonLayout() { // 計算冒險日誌標題列內拍照模式按鈕的位置。
  var panelWidth = Math.min(280, width - 24); // 使用與左上冒險日誌相同的自適應面板寬度。
  var buttonWidth = 62; // 設定可容納「拍照」標籤且容易點擊的按鈕寬度。
  var buttonHeight = 40; // 設定適合滑鼠點擊的小型按鈕高度。
  var buttonX = 12 + panelWidth - buttonWidth - 10; // 將按鈕靠齊冒險日誌右側並保留內縮空間。
  var buttonY = 18; // 將拍照按鈕放在面板標題列的垂直中央。
  return { x: buttonX, y: buttonY, width: buttonWidth, height: buttonHeight }; // 回傳拍照按鈕的畫面座標與尺寸。
} // 結束拍照模式按鈕版面計算函式。

function drawPhotoModeButton() { // 繪製嵌入左上冒險日誌且不遮住 3D 景色的拍照按鈕。
  var layout = getPhotoModeButtonLayout(); // 取得拍照模式按鈕的自適應位置與尺寸。
  noStroke(); // 關閉拍照按鈕外框線。
  fill(54, 91, 126, 245); // 使用清楚醒目的藍色底板表示拍照功能。
  rect(layout.x, layout.y, layout.width, layout.height, 10); // 繪製圓角拍照模式按鈕底板。
  fill(255); // 將拍照按鈕文字設為白色以提升辨識度。
  textAlign(CENTER, CENTER); // 將按鈕標籤水平與垂直置中。
  textSize(14); // 以清楚字級呈現短標籤並保留按鈕留白。
  text("拍照", layout.x + layout.width / 2, layout.y + layout.height / 2); // 顯示一鍵隱藏介面的拍照操作。
} // 結束拍照模式按鈕繪製函式。

function isPhotoModeButtonHit(pointerX, pointerY) { // 判斷滑鼠點擊是否位於拍照模式按鈕內。
  var layout = getPhotoModeButtonLayout(); // 取得拍照模式按鈕的目前畫面範圍。
  return pointerX >= layout.x && pointerX <= layout.x + layout.width && pointerY >= layout.y && pointerY <= layout.y + layout.height; // 回傳點擊座標是否落在拍照按鈕範圍內。
} // 結束拍照模式按鈕命中判斷函式。

function getWeatherButtonLayout() { // 計算冒險日誌下方天氣按鈕的位置與尺寸。
  var panelWidth = Math.min(280, width - 24); // 使用與冒險日誌一致的自適應面板寬度。
  var buttonWidth = Math.min(220, panelWidth - 28); // 保留面板左右留白並確保小螢幕按鈕不會溢出。
  var buttonHeight = 38; // 設定清楚易點擊且不過度佔用畫面的按鈕高度。
  return { x: 26, y: 222, width: buttonWidth, height: buttonHeight }; // 將按鈕放在 NPC 進度文字下方的面板內。
} // 結束天氣按鈕版面計算函式。

function getWeatherLabel() { // 取得目前天氣的繁體中文名稱。
  if (currentWeatherMode === "rain") { // 確認目前場景是否為微雨天氣。
    return "微雨"; // 回傳微雨按鈕標籤。
  } // 結束微雨名稱判斷。
  if (currentWeatherMode === "snow") { // 確認目前場景是否為飄雪天氣。
    return "飄雪"; // 回傳飄雪按鈕標籤。
  } // 結束飄雪名稱判斷。
  return "晴天"; // 天氣為 sunny 時回傳晴天按鈕標籤。
} // 結束天氣中文名稱查詢函式。

function drawWeatherButton() { // 繪製顯示目前天氣並可循環切換的清楚按鈕。
  var layout = getWeatherButtonLayout(); // 取得天氣按鈕的版面資料。
  noStroke(); // 關閉天氣按鈕外框線。
  fill(54, 91, 126, 245); // 使用與拍照按鈕一致的清楚藍色底板。
  rect(layout.x, layout.y, layout.width, layout.height, 10); // 繪製圓角天氣按鈕底板。
  fill(255); // 將天氣按鈕文字設為白色以提升辨識度。
  textAlign(CENTER, CENTER); // 將天氣按鈕文字水平與垂直置中。
  textSize(14); // 以清楚字級呈現天氣名稱與循環提示。
  text("天氣：" + getWeatherLabel() + "　點此切換", layout.x + layout.width / 2, layout.y + layout.height / 2); // 顯示目前天氣並提示點擊可切換。
} // 結束天氣按鈕繪製函式。

function isWeatherButtonHit(pointerX, pointerY) { // 判斷滑鼠點擊是否落在目前顯示的天氣按鈕內。
  var layout = getWeatherButtonLayout(); // 取得天氣按鈕的目前畫面範圍。
  return pointerX >= layout.x && pointerX <= layout.x + layout.width && pointerY >= layout.y && pointerY <= layout.y + layout.height; // 回傳點擊座標是否位於天氣按鈕矩形內。
} // 結束天氣按鈕命中判斷函式。

function cycleWeatherMode() { // 依晴天、微雨、飄雪的循環順序更新 Three.js 天氣。
  var weatherModes = ["sunny", "rain", "snow"]; // 設定介面按鈕要求的三種天氣切換順序。
  var currentIndex = weatherModes.indexOf(currentWeatherMode); // 查找目前場景天氣在循環清單中的位置。
  var nextIndex = (currentIndex + 1) % weatherModes.length; // 計算下一種天氣並在清單尾端回到晴天。
  setWeatherMode(weatherModes[nextIndex]); // 套用下一種天氣並同步更新天空、粒子與光線。
} // 結束天氣循環切換函式。

function getOutfitButtonLayout() { // 計算換裝按鈕在冒險日誌底部的位置與大小。
  var panelWidth = Math.min(280, width - 24); // 使用與冒險日誌一致的自適應面板寬度。
  var buttonWidth = (panelWidth - 40) / 2; // 將可用寬度平均分配給換裝與換寵物按鈕。
  return { x: 26, y: 268, width: buttonWidth, height: 38 }; // 將換裝按鈕放在天氣按鈕下方左側。
} // 結束換裝按鈕版面計算函式。

function getPetButtonLayout() { // 計算換寵物按鈕在冒險日誌底部的位置與大小。
  var outfitLayout = getOutfitButtonLayout(); // 取得換裝按鈕版面以安排並排按鈕。
  return { x: outfitLayout.x + outfitLayout.width + 8, y: outfitLayout.y, width: outfitLayout.width, height: outfitLayout.height }; // 將換寵物按鈕排列在換裝按鈕右側。
} // 結束換寵物按鈕版面計算函式。

function drawOutfitButton() { // 繪製顯示目前配色名稱的玩家換裝按鈕。
  var layout = getOutfitButtonLayout(); // 取得玩家換裝按鈕的版面資料。
  noStroke(); // 關閉換裝按鈕外框線。
  fill(83, 91, 145, 245); // 使用皇家藍紫色底板標示角色服裝操作。
  rect(layout.x, layout.y, layout.width, layout.height, 10); // 繪製圓角玩家換裝按鈕底板。
  fill(255); // 將換裝按鈕文字設為白色以提升辨識度。
  textAlign(CENTER, CENTER); // 將服裝名稱與按鈕文字水平垂直置中。
  textSize(layout.width < 105 ? 11 : 13); // 依按鈕實際寬度縮小字級以適應窄視窗。
  text("換裝｜" + getCurrentPlayerOutfitName(), layout.x + layout.width / 2, layout.y + layout.height / 2); // 顯示目前服裝並提示可點擊切換。
} // 結束玩家換裝按鈕繪製函式。

function isOutfitButtonHit(pointerX, pointerY) { // 判斷滑鼠點擊是否位於玩家換裝按鈕範圍內。
  var layout = getOutfitButtonLayout(); // 取得換裝按鈕的目前畫面範圍。
  return pointerX >= layout.x && pointerX <= layout.x + layout.width && pointerY >= layout.y && pointerY <= layout.y + layout.height; // 回傳點擊座標是否落在換裝按鈕內。
} // 結束換裝按鈕命中判斷函式。

function drawPetButton() { // 繪製顯示目前夥伴名稱的跟隨小動物切換按鈕。
  var layout = getPetButtonLayout(); // 取得跟隨小動物按鈕的版面資料。
  noStroke(); // 關閉換寵物按鈕外框線。
  fill(54, 117, 91, 245); // 使用柔和綠色底板標示動物夥伴操作。
  rect(layout.x, layout.y, layout.width, layout.height, 10); // 繪製圓角跟隨小動物切換按鈕底板。
  fill(255); // 將小動物名稱設為白色以提升辨識度。
  textAlign(CENTER, CENTER); // 將寵物名稱與按鈕文字水平垂直置中。
  textSize(layout.width < 105 ? 11 : 13); // 依按鈕實際寬度縮小字級以適應窄視窗。
  text("換寵｜" + getCurrentFollowerPetName(), layout.x + layout.width / 2, layout.y + layout.height / 2); // 顯示目前夥伴並提示可點擊切換。
} // 結束跟隨小動物切換按鈕繪製函式。

function isPetButtonHit(pointerX, pointerY) { // 判斷滑鼠點擊是否位於跟隨小動物切換按鈕範圍內。
  var layout = getPetButtonLayout(); // 取得寵物按鈕的目前畫面範圍。
  return pointerX >= layout.x && pointerX <= layout.x + layout.width && pointerY >= layout.y && pointerY <= layout.y + layout.height; // 回傳點擊座標是否落在換寵物按鈕內。
} // 結束換寵物按鈕命中判斷函式。

function getAchievementButtonLayout() { // 計算冒險日誌底部徽章入口按鈕的位置與尺寸。
  var panelWidth = Math.min(280, width - 24); // 使用與冒險日誌一致的自適應面板寬度。
  return { x: 26, y: 314, width: Math.min(220, panelWidth - 28), height: 38 }; // 將徽章按鈕放在換裝與換寵按鈕下方。
} // 結束徽章清單按鈕版面計算函式。

function drawAchievementButton() { // 繪製顯示已解鎖數量的冒險徽章按鈕。
  var layout = getAchievementButtonLayout(); // 取得徽章按鈕的版面資料。
  noStroke(); // 關閉徽章按鈕外框線。
  fill(145, 105, 46, 245); // 使用溫暖金棕色底板表現冒險成就徽章。
  rect(layout.x, layout.y, layout.width, layout.height, 10); // 繪製圓角徽章清單按鈕底板。
  fill(255, 246, 220); // 將徽章按鈕文字設為柔和的淺金色。
  textAlign(CENTER, CENTER); // 將徽章名稱與數量水平垂直置中。
  textSize(layout.width < 190 ? 12 : 14); // 依按鈕寬度調整字級並維持清楚辨識。
  text("徽章｜已解鎖 " + getUnlockedAdventureBadgeCount() + " / 4", layout.x + layout.width / 2, layout.y + layout.height / 2); // 顯示徽章入口及目前獲得數量。
} // 結束冒險徽章按鈕繪製函式。

function isAchievementButtonHit(pointerX, pointerY) { // 判斷滑鼠點擊是否位於徽章清單入口按鈕內。
  var layout = getAchievementButtonLayout(); // 取得徽章按鈕的目前畫面範圍。
  return pointerX >= layout.x && pointerX <= layout.x + layout.width && pointerY >= layout.y && pointerY <= layout.y + layout.height; // 回傳點擊座標是否落在徽章按鈕內。
} // 結束徽章清單按鈕命中判斷函式。

function getMiniMapLayout() { // 計算迷你圓形小地圖的尺寸與不遮擋 HUD 的位置。
  var panelWidth = Math.min(width < 440 ? 190 : 210, width - 24); // 窄螢幕縮小面板並保留左右安全邊界。
  var panelHeight = 150; // 為圓形地圖與四項簡短圖例預留固定高度。
  var useLeftCorner = width < 560 || height < 520; // 窄螢幕或矮視窗改放左下方以避開右側控制按鈕。
  var panelX = useLeftCorner ? 12 : width - panelWidth - 12; // 依控制按鈕排列方向選擇左下或右下位置。
  var panelY = 12; // 先設定安全的面板頂部位置，再依版面計算實際垂直座標。
  if (useLeftCorner) { // 左側版面避開左上冒險日誌並保留底部說明區。
    panelY = Math.max(12, Math.min(244, height - panelHeight - 72)); // 將面板放在日誌下方或底部操作標籤上方。
  } else { // 一般寬螢幕將小地圖放在右側控制列下方。
    var returnButtonLayout = getReturnToRestButtonLayout(); // 取得右側最下方按鈕的實際位置與高度。
    panelY = Math.max(12, Math.min(returnButtonLayout.y + returnButtonLayout.height + 12, height - panelHeight - 72)); // 避開控制按鈕並確保小地圖不碰到底部操作標籤。
  } // 結束小地圖右下角與左下角位置計算。
  return { x: panelX, y: panelY, width: panelWidth, height: panelHeight }; // 回傳小地圖背景面板的畫面座標與尺寸。
} // 結束小地圖版面計算函式。

function drawMiniMap() { // 繪製六座島嶼、連橋、提問狀態、玩家位置與簡易圖例。
  if (!islandPlatforms || islandPlatforms.length !== 6 || !playerActor) { // 確認六座島嶼資料與玩家角色均已初始化。
    return; // 場景初始化完成前不繪製不完整的小地圖。
  } // 結束小地圖資料有效性檢查。
  var layout = getMiniMapLayout(); // 取得小地圖目前的背景面板位置與尺寸。
  var centerIsland = islandPlatforms[2]; // 以中央休息站作為 X/Z 座標投射的原點。
  var mapCenterX = layout.x + 52; // 將圓形地圖放在半透明面板左側。
  var mapCenterY = layout.y + 82; // 將圓形地圖垂直置中並避開面板標題。
  var mapRadius = Math.min(43, (layout.height - 28) / 2); // 依面板高度設定圓形地圖半徑。
  var farthestIslandDistance = 0; // 保存外圈島嶼相對中心島的最大水平距離。
  for (var distanceIndex = 0; distanceIndex < islandPlatforms.length; distanceIndex += 1) { // 計算六座島嶼投射到小地圖所需的統一縮放比例。
    var distanceIsland = islandPlatforms[distanceIndex]; // 取得目前島嶼的世界座標。
    var islandDistance = Math.hypot(distanceIsland.x - centerIsland.x, distanceIsland.z - centerIsland.z); // 以 X/Z 平面距離計算島嶼與中央島的間隔。
    farthestIslandDistance = Math.max(farthestIslandDistance, islandDistance); // 保留最遠島嶼距離以容納完整群島。
  } // 結束群島最大投影距離計算迴圈。
  var mapScale = (mapRadius - 7) / Math.max(farthestIslandDistance, 1); // 等比例縮放所有島嶼並在圓框內保留標記邊距。
  var panelLegendX = layout.x + 105; // 將顏色圖例排列在圓形地圖右側。
  var legendStartY = layout.y + 45; // 將圖例起點放在面板標題下方。
  push(); // 隔離小地圖的繪圖樣式避免影響其他 HUD。
  rectMode(CORNER); // 確保面板圓角底框使用左上角座標模式。
  noStroke(); // 關閉半透明面板背景的輪廓線。
  fill(9, 22, 38, 218); // 設定容易辨識地圖內容的深色半透明底框。
  rect(layout.x, layout.y, layout.width, layout.height, 16); // 繪製圓角半透明小地圖底框。
  fill(245, 231, 195); // 將小地圖標題設定為柔和明亮的暖白色。
  textAlign(LEFT, CENTER); // 將地圖標題與圖例文字設定為左側置中。
  textSize(13); // 使用清晰易讀的迷你地圖標題字級。
  text("群島地圖", layout.x + 12, layout.y + 17); // 顯示小地圖用途標題。
  fill(21, 48, 69, 235); // 為地圖圓盤設定與外框對比的海洋藍底色。
  stroke(192, 220, 235, 190); // 為圓形地圖加上柔和明亮的外框。
  strokeWeight(1.5); // 設定清楚但不搶眼的圓形地圖邊線。
  ellipse(mapCenterX, mapCenterY, mapRadius * 2, mapRadius * 2); // 繪製圓形海域背景與地圖範圍。
  stroke(168, 193, 212, 150); // 將島嶼連接線設定為低干擾的淺藍灰色。
  strokeWeight(1.6); // 使用細線呈現島嶼間的黃色橋樑路網。
  for (var linkIndex = 0; linkIndex < islandLinks.length; linkIndex += 1) { // 依場景連橋資料繪製外圈與中心島的連線。
    var link = islandLinks[linkIndex]; // 取得目前連橋連接的兩座島嶼索引。
    var linkStart = islandPlatforms[link.from]; // 取得連橋起點島嶼的世界座標。
    var linkEnd = islandPlatforms[link.to]; // 取得連橋終點島嶼的世界座標。
    var startMapX = mapCenterX + (linkStart.x - centerIsland.x) * mapScale; // 將連橋起點 X 座標等比例投射至小地圖。
    var startMapY = mapCenterY + (linkStart.z - centerIsland.z) * mapScale; // 將連橋起點 Z 座標投射為畫面垂直位置。
    var endMapX = mapCenterX + (linkEnd.x - centerIsland.x) * mapScale; // 將連橋終點 X 座標等比例投射至小地圖。
    var endMapY = mapCenterY + (linkEnd.z - centerIsland.z) * mapScale; // 將連橋終點 Z 座標投射為畫面垂直位置。
    line(startMapX, startMapY, endMapX, endMapY); // 繪製兩座島嶼之間的迷你橋樑連接線。
  } // 結束所有島嶼連橋投射迴圈。
  noStroke(); // 關閉各座島嶼狀態圓點的輪廓線。
  for (var islandIndex = 0; islandIndex < islandPlatforms.length; islandIndex += 1) { // 逐一繪製六座島嶼與其任務狀態標記。
    var island = islandPlatforms[islandIndex]; // 取得目前島嶼的 X/Z 世界座標。
    var islandMapX = mapCenterX + (island.x - centerIsland.x) * mapScale; // 將島嶼 X 座標等比例投射到圓形地圖。
    var islandMapY = mapCenterY + (island.z - centerIsland.z) * mapScale; // 將島嶼 Z 座標轉換成圓形地圖的垂直位置。
    var islandDotColor = color(204, 218, 228, 235); // 將起點與通關島設定為中性淺藍灰色。
    if (islandIndex === 2) { // 確認目前繪製的是中央休息站島。
      islandDotColor = color(255, 157, 65, 255); // 以橘色標示中央休息站的位置。
    } else if (islandIndex === 1 || islandIndex === 3 || islandIndex === 4) { // 確認目前島嶼上有一位提問者。
      var islandQuestionProgress = islandIndex === 1 ? questionProgress.tideMage : islandIndex === 3 ? questionProgress.bridgeGuard : questionProgress.starSage; // 依島嶼索引取得對應提問者答對題數。
      islandDotColor = islandQuestionProgress >= 2 ? color(82, 205, 132, 255) : color(255, 204, 66, 255); // 已完成試煉以綠色顯示，尚有題目則以金色顯示。
    } // 結束提問者島嶼與中央休息站顏色判斷。
    fill(islandDotColor); // 套用目前島嶼依任務進度決定的圓點顏色。
    ellipse(islandMapX, islandMapY, islandIndex === 2 ? 11 : 10, islandIndex === 2 ? 11 : 10); // 繪製目前島嶼的清楚圓形位置標記。
  } // 結束六座島嶼位置與狀態圓點繪製迴圈。
  var playerPosition = playerActor.root.position; // 取得玩家角色當前的 Three.js 世界座標。
  var playerMapX = mapCenterX + (playerPosition.x - centerIsland.x) * mapScale; // 將玩家 X 座標使用與島嶼相同比例投射。
  var playerMapY = mapCenterY + (playerPosition.z - centerIsland.z) * mapScale; // 將玩家 Z 座標投射為小地圖上的垂直位置。
  var playerOffsetX = playerMapX - mapCenterX; // 計算玩家標記相對圓形地圖中心的水平位移。
  var playerOffsetY = playerMapY - mapCenterY; // 計算玩家標記相對圓形地圖中心的垂直位移。
  var playerMapDistance = Math.hypot(playerOffsetX, playerOffsetY); // 計算玩家標記是否仍位於圓形海域範圍內。
  var playerMapLimit = mapRadius - 5; // 為玩家標記與圓框保留清楚邊距。
  if (playerMapDistance > playerMapLimit) { // 玩家位於地圖範圍外時將標記限制在圓形邊界內。
    playerMapX = mapCenterX + playerOffsetX / playerMapDistance * playerMapLimit; // 沿玩家方向將水平標記位置夾回圓框內。
    playerMapY = mapCenterY + playerOffsetY / playerMapDistance * playerMapLimit; // 沿玩家方向將垂直標記位置夾回圓框內。
  } // 結束玩家位置圓形邊界限制。
  var playerPulse = 0.5 + Math.sin(frameCount * 0.14) * 0.5; // 以緩慢明暗脈動讓藍色玩家標記容易被找到。
  noFill(); // 使用空心圓繪製玩家位置的藍色閃爍外環。
  stroke(72, 194, 255, 100 + playerPulse * 135); // 依脈動相位改變玩家外環亮度。
  strokeWeight(2); // 讓玩家外環與其他島嶼標記清楚區隔。
  ellipse(playerMapX, playerMapY, 15 + playerPulse * 4, 15 + playerPulse * 4); // 繪製持續閃爍的玩家位置外環。
  noStroke(); // 關閉玩家藍色實心標記的輪廓線。
  fill(72, 194, 255, 255); // 使用明亮藍色表示玩家目前位置。
  ellipse(playerMapX, playerMapY, 9, 9); // 繪製容易辨識的玩家藍色圓點。
  textSize(11); // 將簡易圖例設為可閱讀且不擁擠的字級。
  var legendRows = [{ label: "藍＝你", shade: color(72, 194, 255, 255) }, { label: "金＝問答", shade: color(255, 204, 66, 255) }, { label: "綠＝完成", shade: color(82, 205, 132, 255) }, { label: "橘＝休息", shade: color(255, 157, 65, 255) }]; // 建立玩家、未完成試煉、已完成試煉與中央休息站的顏色圖例。
  for (var legendIndex = 0; legendIndex < legendRows.length; legendIndex += 1) { // 逐列繪製顏色圓點與簡短說明文字。
    var legendY = legendStartY + legendIndex * 22; // 計算目前圖例項目的垂直位置。
    noStroke(); // 關閉目前圖例色點的輪廓線。
    fill(legendRows[legendIndex].shade); // 套用目前圖例項目的辨識顏色。
    ellipse(panelLegendX + 4, legendY, 9, 9); // 繪製目前圖例項目的小型顏色圓點。
    fill(245, 247, 250); // 將圖例文字設為高對比淺色。
    textAlign(LEFT, CENTER); // 將圖例標籤對齊色點右側。
    text(legendRows[legendIndex].label, panelLegendX + 14, legendY); // 顯示目前顏色所代表的遊戲狀態。
  } // 結束小地圖四項顏色圖例繪製迴圈。
  pop(); // 還原小地圖繪製前的 p5.js 樣式狀態。
} // 結束迷你圓形小地圖繪製函式。

function getAllClearBannerLayout() { // 計算全通關慶祝橫幅與重新冒險按鈕的置中版面。
  var panelWidth = Math.min(620, width - 32); // 依畫面寬度限制慶祝面板並保留左右邊界。
  var panelHeight = Math.min(390, height - 32); // 為通關訊息與兩顆清楚好按的選擇按鈕保留空間。
  var panelX = (width - panelWidth) / 2; // 將慶祝面板水平置中。
  var panelY = (height - panelHeight) / 2; // 將慶祝面板垂直置中。
  var buttonWidth = Math.min(360, panelWidth - 48); // 讓兩顆大按鈕保留面板內側空間並適應窄螢幕。
  var buttonHeight = 60; // 設定全年齡都容易點擊的按鈕高度。
  var buttonX = panelX + (panelWidth - buttonWidth) / 2; // 將兩顆選擇按鈕水平置中。
  var exploreButtonY = panelY + panelHeight - buttonHeight * 2 - 42; // 將逛島按鈕放在再玩一次按鈕上方。
  var restartButtonY = exploreButtonY + buttonHeight + 12; // 將再玩一次按鈕放在逛島按鈕下方。
  return { panelX: panelX, panelY: panelY, panelWidth: panelWidth, panelHeight: panelHeight, buttonX: buttonX, buttonWidth: buttonWidth, buttonHeight: buttonHeight, exploreButtonY: exploreButtonY, restartButtonY: restartButtonY }; // 回傳慶祝面板與兩顆按鈕的完整畫面座標。
} // 結束全通關橫幅版面計算函式。

function drawAllClearBanner() { // 繪製通關遮罩、完整訊息與自由逛島或重玩選項。
  var layout = getAllClearBannerLayout(); // 取得全通關卡片與兩顆選擇按鈕的位置。
  noStroke(); // 關閉慶祝遮罩與卡片外框線。
  fill(5, 12, 24, 178); // 設定淡化遊戲背景的深藍半透明遮罩。
  rect(0, 0, width, height); // 覆蓋整個遊戲畫面以聚焦通關慶祝訊息。
  fill(255, 207, 100, 250); // 設定卡片外框為明亮的中世紀金色。
  rect(layout.panelX, layout.panelY, layout.panelWidth, layout.panelHeight, 24); // 繪製大尺寸金色圓角卡片外框。
  fill(16, 34, 52, 250); // 設定卡片內層為深藍色以襯托金色裝飾。
  rect(layout.panelX + 5, layout.panelY + 5, layout.panelWidth - 10, layout.panelHeight - 10, 20); // 繪製內縮的深色慶祝卡片。
  fill(255, 220, 126); // 將通關標題與裝飾星星設為柔和金色。
  textAlign(CENTER, CENTER); // 將慶祝卡片的標題與訊息置中。
  textSize(width < 520 ? 23 : 30); // 依畫面寬度調整大字級標題。
  text("試煉全部完成！", width / 2, layout.panelY + 66); // 顯示符合遊戲進度的全通關慶祝標題。
  textSize(width < 520 ? 16 : 21); // 設定適合全年齡閱讀的通關說明字級。
  text("通關榮耀島已解鎖，仍可自由移動\n與收集剩餘魔法星屑。", width / 2, layout.panelY + 126); // 明確告知玩家已解鎖榮耀島且可繼續收集星屑。
  fill(255, 232, 158); // 將卡片兩側裝飾星光設為明亮金黃色。
  ellipse(layout.panelX + 58, layout.panelY + 68, 10, 10); // 在卡片左上側加入小型慶祝星光。
  ellipse(layout.panelX + layout.panelWidth - 58, layout.panelY + 68, 10, 10); // 在卡片右上側加入對稱的慶祝星光。
  fill(47, 127, 174, 255); // 將自由探索按鈕設為清楚醒目的海洋藍色。
  rect(layout.buttonX, layout.exploreButtonY, layout.buttonWidth, layout.buttonHeight, 16); // 繪製大型圓角逛逛小島按鈕。
  fill(255); // 將按鈕文字設為白色以提高辨識度。
  textSize(width < 520 ? 19 : 23); // 為兩顆選擇按鈕設定醒目且容易閱讀的字級。
  text("逛逛小島", layout.buttonX + layout.buttonWidth / 2, layout.exploreButtonY + layout.buttonHeight / 2); // 顯示關閉遮罩並繼續探索的按鈕標籤。
  fill(71, 151, 105, 255); // 保留原本再玩一次按鈕清楚醒目的森林綠色。
  rect(layout.buttonX, layout.restartButtonY, layout.buttonWidth, layout.buttonHeight, 16); // 繪製大型圓角再玩一次按鈕。
  fill(255); // 將重玩按鈕文字設為白色以提高對比。
  text("再玩一次", layout.buttonX + layout.buttonWidth / 2, layout.restartButtonY + layout.buttonHeight / 2); // 顯示由玩家自行決定是否重新開始的按鈕標籤。
} // 結束全通關慶祝橫幅繪製函式。

function drawFreeExploreStatus() { // 在自由逛島時顯示狀態訊息與持續可用的重玩按鈕。
  var layout = getFreeExploreStatusLayout(); // 取得自由探索狀態列與重玩按鈕的畫面位置。
  noStroke(); // 關閉狀態列底框的輪廓線。
  fill(12, 31, 47, 232); // 使用深色半透明底框維持文字清楚易讀。
  rect(layout.x, layout.y, layout.width, layout.height, 14); // 繪製自由逛島狀態列圓角底框。
  fill(255, 235, 190); // 將自由探索狀態文字設為明亮暖色。
  textAlign(LEFT, CENTER); // 將狀態文字靠左並垂直置中。
  textSize(width < 360 ? 10 : width < 440 ? 11 : 14); // 依螢幕寬度調整狀態文字以避免擠壓按鈕。
  text("自由逛島中｜可繼續收集星屑", layout.x + 12, layout.y + layout.height / 2); // 提醒玩家仍可自由移動並收集未取得的星屑。
  fill(71, 151, 105, 255); // 將隨時重玩的按鈕設為清楚醒目的森林綠色。
  rect(layout.buttonX, layout.buttonY, layout.buttonWidth, layout.buttonHeight, 11); // 繪製自由探索狀態列內的再玩一次按鈕。
  fill(255); // 將按鈕文字設為白色以提高辨識度。
  textAlign(CENTER, CENTER); // 將重玩按鈕文字水平與垂直置中。
  textSize(width < 440 ? 13 : 15); // 為狀態列內的按鈕設定清晰可讀的字級。
  text("再玩一次", layout.buttonX + layout.buttonWidth / 2, layout.buttonY + layout.buttonHeight / 2); // 顯示自由探索期間仍可使用的重玩操作。
} // 結束自由探索狀態列繪製函式。

function getFreeExploreStatusLayout() { // 計算自由探索提示與重玩按鈕的底部版面。
  var widthLimit = Math.min(420, width - 24); // 依視窗寬度限制狀態列並保留左右邊界。
  var heightLimit = 56; // 設定狀態列高度以容納文字與易點擊按鈕。
  var buttonWidth = Math.min(150, widthLimit * 0.42); // 為重玩按鈕保留足夠寬度並適應窄螢幕。
  var buttonHeight = 40; // 設定適合滑鼠點擊的狀態列按鈕高度。
  var panelX = width - widthLimit - 12; // 將狀態列靠齊畫面右下方並保留安全邊界。
  var panelY = height - 60 - heightLimit - 12; // 將狀態列放在底部操作說明上方。
  var buttonX = panelX + widthLimit - buttonWidth - 8; // 將重玩按鈕放在狀態列右側。
  var buttonY = panelY + (heightLimit - buttonHeight) / 2; // 將按鈕垂直置中於自由探索狀態列。
  return { x: panelX, y: panelY, width: widthLimit, height: heightLimit, buttonX: buttonX, buttonY: buttonY, buttonWidth: buttonWidth, buttonHeight: buttonHeight }; // 回傳自由探索狀態列與重玩按鈕的位置。
} // 結束自由探索狀態列版面計算函式。

function isFreeExploreRestartButtonHit(pointerX, pointerY) { // 判斷自由逛島時是否點擊狀態列中的再玩一次按鈕。
  var layout = getFreeExploreStatusLayout(); // 取得自由探索狀態列內重玩按鈕的畫面範圍。
  return pointerX >= layout.buttonX && pointerX <= layout.buttonX + layout.buttonWidth && pointerY >= layout.buttonY && pointerY <= layout.buttonY + layout.buttonHeight; // 回傳點擊位置是否落在自由探索重玩按鈕內。
} // 結束自由探索重玩按鈕命中判斷函式。

function isFreeExploreStatusPanelHit(pointerX, pointerY) { // 判斷點擊是否位於自由探索提示列內。
  var layout = getFreeExploreStatusLayout(); // 取得自由探索提示列的完整面板範圍。
  return pointerX >= layout.x && pointerX <= layout.x + layout.width && pointerY >= layout.y && pointerY <= layout.y + layout.height; // 回傳點擊位置是否落在提示列面板內。
} // 結束自由探索提示列點擊範圍判斷函式。

function enterFreeExploreMode() { // 關閉通關問答遮罩並保留玩家自由移動與探索能力。
  freeExploreMode = true; // 記錄玩家已選擇自由逛島而非重新開始。
  activeQuestion = null; // 關閉最後一題答對後仍開啟的提問對話框。
  answerFeedback = ""; // 清除已完成問答的結果提示以免遮擋探索畫面。
  hintExpanded = false; // 收起最後一題的小精靈提示區。
  awaitingQuestionContinue = false; // 清除最後一題等待繼續的對話狀態。
  questionTriggerCooldownUntil = 0; // 解除提問互動冷卻且允許正常探索其他場景互動。
  playSoundEffect("dialog"); // 以柔和互動提示音回應玩家選擇自由探索。
} // 結束進入自由逛島狀態的處理函式。

function isRestartAdventureButtonHit(pointerX, pointerY) { // 判斷滑鼠點擊是否位於再冒險一次按鈕內。
  var layout = getAllClearBannerLayout(); // 取得目前重新開始按鈕的畫布座標。
  return pointerX >= layout.buttonX && pointerX <= layout.buttonX + layout.buttonWidth && pointerY >= layout.restartButtonY && pointerY <= layout.restartButtonY + layout.buttonHeight; // 回傳點擊位置是否落在通關選單的重玩按鈕範圍內。
} // 結束重新冒險按鈕點擊範圍判斷函式。

function isExploreIslandButtonHit(pointerX, pointerY) { // 判斷滑鼠點擊是否位於全通關選單的逛逛小島按鈕內。
  var layout = getAllClearBannerLayout(); // 取得全通關選單中逛島按鈕的位置。
  return pointerX >= layout.buttonX && pointerX <= layout.buttonX + layout.buttonWidth && pointerY >= layout.exploreButtonY && pointerY <= layout.exploreButtonY + layout.buttonHeight; // 回傳點擊位置是否落在逛逛小島按鈕範圍內。
} // 結束逛逛小島按鈕點擊範圍判斷函式。

function restartAdventure() { // 清除答題、收集、拜訪與對話狀態並重開浮空島冒險。
  if (!keepAchievementsOnRestart) { // 確認玩家是否選擇在重玩時清除已獲得的徽章。
    resetAdventureBadges(); // 依玩家選項將四枚冒險徽章全部恢復為尚未解鎖。
  } // 結束重玩時的徽章保留政策判斷。
  achievementPanelOpen = false; // 重玩時關閉可能仍開啟的成就清單面板。
  achievementToastQueue = []; // 清除上一輪冒險尚未顯示的徽章提示。
  achievementToastText = ""; // 清除上一輪冒險仍在顯示的徽章提示文字。
  achievementToastUntil = 0; // 重設上一輪冒險徽章提示的自動關閉時間。
  freeExploreMode = false; // 清除自由探索狀態以便重新顯示新冒險的初始介面。
  questionProgress.tideMage = 0; // 將潮汐法師的答對題數歸零。
  questionProgress.bridgeGuard = 0; // 將橋樑守衛的答對題數歸零。
  questionProgress.starSage = 0; // 將星辰賢者的答對題數歸零。
  collectedStarDustCount = 0; // 將魔法星屑收集數歸零。
  visitedIslandCount = 0; // 將已拜訪島嶼數量歸零。
  for (var islandIndex = 0; islandIndex < visitedIslandFlags.length; islandIndex += 1) { // 清除六座島嶼各自的拜訪紀錄。
    visitedIslandFlags[islandIndex] = false; // 將目前島嶼標記為尚未拜訪。
  } // 結束六座島嶼拜訪紀錄重設迴圈。
  activeQuestion = null; // 關閉可能仍開啟的提問者對話。
  answerFeedback = ""; // 清除答題結果與小精靈提示文字。
  hintExpanded = false; // 收起已展開的小精靈提示內容。
  awaitingQuestionContinue = false; // 清除等待繼續下一題的對話狀態。
  questionTriggerCooldownUntil = 0; // 清除提問者重新觸發冷卻時間。
  activeGuideDialog = 0; // 關閉新手規則對話。
  campfireMessage = ""; // 清除營火或封印提示氣泡。
  campfireMessageUntil = 0; // 清除短暫提示氣泡的自動關閉時間。
  resetSceneState(); // 呼叫 Three.js 場景函式還原玩家、NPC、星屑、封印與寶箱。
} // 結束再冒險一次的遊戲狀態重設函式。

function getDayNightToggleLayout() { // 計算白天與黃昏切換按鈕的位置與尺寸。
  var buttonWidth = Math.min(256, width - 24); // 依畫面寬度限制切換按鈕寬度。
  var buttonHeight = 56; // 設定足夠寬大的按鈕高度以方便點擊。
  var buttonX = width - buttonWidth - 12; // 將切換按鈕靠齊畫面右側並保留邊界。
  var buttonY = width < 560 ? 244 : 12; // 窄畫面時將按鈕移至加高後的冒險日誌下方避免重疊。
  return { x: buttonX, y: buttonY, width: buttonWidth, height: buttonHeight }; // 回傳切換按鈕的畫布座標與尺寸。
} // 結束日夜按鈕版面計算函式。

function drawDayNightToggle() { // 繪製清楚可辨識的白天與黃昏切換按鈕。
  var layout = getDayNightToggleLayout(); // 取得日夜切換按鈕的版面資料。
  noStroke(); // 關閉切換按鈕外框線。
  fill(isDusk ? color(102, 65, 92, 238) : color(31, 75, 96, 238)); // 依目前時段設定具有高對比的按鈕底色。
  rect(layout.x, layout.y, layout.width, layout.height, 14); // 繪製圓角日夜切換按鈕底板。
  fill(255, 244, 215); // 將按鈕文字設為柔和淺色以提高辨識度。
  textAlign(CENTER, CENTER); // 將切換文字水平與垂直置中。
  textSize(width < 420 ? 14 : 17); // 窄畫面採用較小字級，其他畫面保持清晰易讀。
  text(isDusk ? "黃昏模式｜切換白天" : "白天模式｜切換黃昏", layout.x + layout.width / 2, layout.y + layout.height / 2); // 顯示目前時段與可切換目標。
} // 結束日夜切換按鈕繪製函式。

function isDayNightToggleHit(pointerX, pointerY) { // 判斷滑鼠座標是否落在日夜切換按鈕內。
  var layout = getDayNightToggleLayout(); // 取得日夜切換按鈕的版面資料。
  return pointerX >= layout.x && pointerX <= layout.x + layout.width && pointerY >= layout.y && pointerY <= layout.y + layout.height; // 回傳滑鼠是否位於按鈕矩形範圍內。
} // 結束日夜切換按鈕點擊範圍判斷函式。

function getCameraPresetButtonLayout() { // 計算固定視角按鈕在日夜按鈕下方的位置與尺寸。
  var dayLayout = getDayNightToggleLayout(); // 取得日夜切換按鈕的位置以避免按鈕彼此重疊。
  var buttonWidth = Math.min(300, width - 24); // 依畫面寬度限制視角按鈕並保留大字標籤空間。
  var buttonHeight = 56; // 設定方便老人與小孩點選的按鈕高度。
  var buttonX = width - buttonWidth - 12; // 將視角按鈕靠齊畫面右側並保留邊界。
  var buttonY = dayLayout.y + dayLayout.height + 8; // 將視角按鈕放在日夜切換鈕下方。
  return { x: buttonX, y: buttonY, width: buttonWidth, height: buttonHeight }; // 回傳固定視角按鈕的畫布座標與尺寸。
} // 結束固定視角按鈕版面計算函式。

function drawCameraPresetButton() { // 繪製顯示目前視角名稱的大型循環切換按鈕。
  var layout = getCameraPresetButtonLayout(); // 取得固定視角按鈕的版面資料。
  noStroke(); // 關閉視角按鈕外框線。
  fill(54, 72, 112, 242); // 設定容易辨識的深藍紫色按鈕底色。
  rect(layout.x, layout.y, layout.width, layout.height, 14); // 繪製圓角固定視角按鈕底板。
  fill(245, 242, 255); // 將視角名稱文字設為高對比淺色。
  textAlign(CENTER, CENTER); // 將按鈕文字水平與垂直置中。
  textSize(width < 420 ? 14 : 17); // 窄畫面調整字級，其他畫面保持清楚好讀。
  text("切換視角｜" + cameraPresets[cameraPresetIndex].name, layout.x + layout.width / 2, layout.y + layout.height / 2); // 顯示按鈕功能與目前視角預設名稱。
} // 結束固定視角按鈕繪製函式。

function isCameraPresetButtonHit(pointerX, pointerY) { // 判斷滑鼠點擊是否位於固定視角按鈕範圍內。
  var layout = getCameraPresetButtonLayout(); // 取得固定視角按鈕的版面資料。
  return pointerX >= layout.x && pointerX <= layout.x + layout.width && pointerY >= layout.y && pointerY <= layout.y + layout.height; // 回傳滑鼠是否位於按鈕矩形範圍內。
} // 結束固定視角按鈕點擊範圍判斷函式。

function getMusicToggleLayout() { // 計算背景音樂開關在視角按鈕下方的位置與尺寸。
  var cameraLayout = getCameraPresetButtonLayout(); // 取得固定視角按鈕的位置以排列音樂按鈕。
  var buttonWidth = Math.min(300, width - 24); // 依畫面寬度限制音樂按鈕並保留易讀文字空間。
  var buttonHeight = 56; // 設定容易點擊的音樂按鈕高度。
  var buttonX = width - buttonWidth - 12; // 將音樂按鈕靠齊畫面右側並保留邊界。
  var buttonY = cameraLayout.y + cameraLayout.height + 8; // 將音樂按鈕排列在視角切換按鈕下方。
  return { x: buttonX, y: buttonY, width: buttonWidth, height: buttonHeight }; // 回傳音樂按鈕的畫布座標與尺寸。
} // 結束背景音樂按鈕版面計算函式。

function drawMusicToggle() { // 繪製顯示播放狀態的程序生成音樂開關。
  var layout = getMusicToggleLayout(); // 取得背景音樂按鈕的版面資料。
  noStroke(); // 關閉音樂按鈕外框線。
  fill(musicEnabled ? color(43, 105, 78, 242) : color(38, 67, 83, 238)); // 依音樂播放狀態設定容易辨識的綠色或深藍底色。
  rect(layout.x, layout.y, layout.width, layout.height, 14); // 繪製圓角背景音樂按鈕底板。
  fill(255); // 將音樂狀態文字設為白色以提高對比。
  textAlign(CENTER, CENTER); // 將音樂按鈕文字水平與垂直置中。
  textSize(width < 420 ? 14 : 16); // 窄畫面調整字級，其他畫面保持清晰易讀。
  var label = musicStatus || (musicStarting ? "音樂啟動中…" : musicEnabled ? "音樂：開（點此關閉）" : "音樂：關（點此開啟）"); // 依播放與錯誤狀態顯示清楚的開關按鈕文字。
  text(label, layout.x + layout.width / 2, layout.y + layout.height / 2); // 顯示目前音樂狀態與點擊操作方式。
} // 結束背景音樂按鈕繪製函式。

function isMusicToggleHit(pointerX, pointerY) { // 判斷滑鼠座標是否落在背景音樂開關內。
  var layout = getMusicToggleLayout(); // 取得背景音樂按鈕的版面資料。
  return pointerX >= layout.x && pointerX <= layout.x + layout.width && pointerY >= layout.y && pointerY <= layout.y + layout.height; // 回傳滑鼠是否位於音樂按鈕矩形範圍內。
} // 結束背景音樂按鈕點擊範圍判斷函式。

function getReturnShortcutLayouts() { // 計算回起始島與回休息站兩顆並排快捷按鈕的版面。
  var musicLayout = getMusicToggleLayout(); // 取得背景音樂按鈕位置以安排島嶼返回快捷鍵。
  var totalWidth = Math.min(300, width - 24); // 依畫面寬度限制兩顆並排按鈕的總寬度。
  var buttonGap = 8; // 在兩顆返回按鈕之間保留清楚的點擊間距。
  var buttonWidth = (totalWidth - buttonGap) / 2; // 將可用總寬度平均分配給起始島與休息站按鈕。
  var buttonHeight = 56; // 設定適合老人與小孩點擊的大按鈕高度。
  var startX = width - totalWidth - 12; // 將快捷按鈕組靠齊畫面右側並保留安全邊界。
  var buttonY = musicLayout.y + musicLayout.height + 8; // 將兩顆返回按鈕排列在音樂開關正下方。
  return { start: { x: startX, y: buttonY, width: buttonWidth, height: buttonHeight }, rest: { x: startX + buttonWidth + buttonGap, y: buttonY, width: buttonWidth, height: buttonHeight } }; // 回傳起始島與休息站按鈕各自的位置與尺寸。
} // 結束兩顆島嶼返回快捷按鈕版面計算函式。

function getReturnToStartButtonLayout() { // 取得回起始島快捷按鈕的畫面位置。
  return getReturnShortcutLayouts().start; // 回傳並排快捷按鈕中的起始島按鈕版面。
} // 結束回起始島按鈕版面查詢函式。

function getReturnToRestButtonLayout() { // 取得回中央休息站快捷按鈕的畫面位置。
  return getReturnShortcutLayouts().rest; // 回傳並排快捷按鈕中的休息站按鈕版面。
} // 結束回中央休息站按鈕版面查詢函式。

function drawReturnToStartButton() { // 繪製清楚醒目的起始島返回快捷按鈕。
  var layout = getReturnToStartButtonLayout(); // 取得起始島返回按鈕的版面資料。
  noStroke(); // 關閉起始島按鈕外框線。
  fill(54, 112, 82, 245); // 使用清楚的森林綠色底板標示起始島目的地。
  rect(layout.x, layout.y, layout.width, layout.height, 14); // 繪製大型圓角起始島返回按鈕底板。
  fill(244, 255, 232); // 將起始島按鈕文字設為柔和淺綠色以提高辨識度。
  textAlign(CENTER, CENTER); // 將起始島按鈕標籤水平與垂直置中。
  textSize(width < 420 ? 13 : 16); // 窄畫面調整字級以符合並排按鈕寬度。
  text("回起始島", layout.x + layout.width / 2, layout.y + layout.height / 2); // 顯示返回冒險出生點的操作標籤。
} // 結束起始島返回按鈕繪製函式。

function isReturnToStartButtonHit(pointerX, pointerY) { // 判斷滑鼠座標是否落在回起始島按鈕內。
  var layout = getReturnToStartButtonLayout(); // 取得起始島返回按鈕的目前畫面範圍。
  return pointerX >= layout.x && pointerX <= layout.x + layout.width && pointerY >= layout.y && pointerY <= layout.y + layout.height; // 回傳滑鼠是否位於起始島按鈕矩形範圍內。
} // 結束回起始島按鈕點擊範圍判斷函式。

function returnPlayerToStartIsland() { // 將玩家安全傳送至起始島出生點而不重設冒險進度。
  if (!playerActor || !islandPlatforms || islandPlatforms.length === 0) { // 確認玩家角色與起始島資料都已建立。
    return false; // 場景尚未準備完成時回報無法執行返回。
  } // 結束玩家與起始島資料檢查。
  var startIsland = islandPlatforms[0]; // 取得起始島平台中心座標。
  playerActor.waypoints = []; // 清除玩家尚未完成的跨島行走路徑。
  playerActor.waypointIndex = 0; // 重設玩家路徑節點索引。
  playerActor.root.position.set(startIsland.x, getIslandTopY(0), startIsland.z); // 將玩家送回初始島中央出生位置。
  playerActor.root.rotation.y = 0; // 讓玩家返回後面向起始島前方。
  animateCharacterLimbs(playerActor, playerActor.walkCycle, false); // 立即停止手腳擺動並恢復站立姿勢。
  return true; // 回報玩家已成功返回起始島。
} // 結束起始島快速返回函式。

function drawReturnToRestButton() { // 繪製溫暖醒目的中央休息站返回按鈕。
  var layout = getReturnToRestButtonLayout(); // 取得中央休息站返回按鈕的版面資料。
  noStroke(); // 關閉返回按鈕外框線。
  fill(116, 75, 43, 242); // 設定具有營火木質暖色氛圍的按鈕底色。
  rect(layout.x, layout.y, layout.width, layout.height, 14); // 繪製大型圓角中央休息站按鈕底板。
  fill(255, 242, 211); // 將按鈕文字設為溫暖淺色以提高辨識度。
  textAlign(CENTER, CENTER); // 將按鈕標籤水平與垂直置中。
  textSize(width < 420 ? 13 : 16); // 窄畫面調整字級以符合並排按鈕寬度。
  text("回休息站", layout.x + layout.width / 2, layout.y + layout.height / 2); // 顯示返回中央休息站的操作標籤。
} // 結束中央休息站返回按鈕繪製函式。

function isReturnToRestButtonHit(pointerX, pointerY) { // 判斷滑鼠座標是否落在回中央休息站按鈕內。
  var layout = getReturnToRestButtonLayout(); // 取得返回按鈕的畫布位置與尺寸。
  return pointerX >= layout.x && pointerX <= layout.x + layout.width && pointerY >= layout.y && pointerY <= layout.y + layout.height; // 回傳滑鼠是否位於返回按鈕矩形範圍內。
} // 結束中央休息站返回按鈕點擊範圍判斷函式。

function toggleIslandMusic() { // 以 Web Audio 合成並切換柔和的中世紀島嶼背景音樂。
  if (musicStarting) { // 音訊環境啟動期間忽略重複點擊。
    return; // 等待目前的音訊啟動結果後再接受操作。
  } // 結束音訊啟動狀態檢查。
  if (musicEnabled) { // 音樂正在播放時將其淡出並停止排程。
    musicEnabled = false; // 更新音樂按鈕狀態為已關閉。
    if (musicScheduler !== null) { // 確認音符排程計時器目前存在。
      window.clearInterval(musicScheduler); // 停止繼續排入新的背景音符。
      musicScheduler = null; // 清除計時器識別碼以便稍後重新啟動。
    } // 結束音符排程停止條件。
    if (musicContext && musicMasterGain) { // 確認背景音樂總音量控制器已建立。
      musicMasterGain.gain.cancelScheduledValues(musicContext.currentTime); // 取消先前尚未執行的音量排程。
      musicMasterGain.gain.setTargetAtTime(0, musicContext.currentTime, 0.12); // 在短時間內平順淡出已排程音符。
    } // 結束背景音樂淡出條件。
    musicStatus = ""; // 清除先前可能顯示的音訊錯誤訊息。
    return; // 完成關閉後不再初始化音訊環境。
  } // 結束音樂關閉處理。
  musicStarting = true; // 記錄音訊正在等待瀏覽器允許播放。
  var audioReady = ensureAudioContext(function () { // 由玩家點擊觸發並等待瀏覽器啟用音訊播放。
    musicStarting = false; // 記錄音訊環境已成功啟用。
    musicEnabled = true; // 更新音樂按鈕狀態為播放中。
    musicNextNoteTime = musicContext.currentTime + 0.08; // 將第一個音符安排在目前音訊時間之後。
    musicMasterGain.gain.cancelScheduledValues(musicContext.currentTime); // 清除先前淡出時留下的音量排程。
    musicMasterGain.gain.setTargetAtTime(0.48, musicContext.currentTime, 0.35); // 以柔和速度淡入程序生成的背景音樂。
    musicScheduler = window.setInterval(scheduleIslandMusic, 100); // 每一百毫秒補排未來短時間內的樂曲音符。
    scheduleIslandMusic(); // 立即安排第一批音符避免音樂啟動延遲。
  }); // 結束音訊環境啟用回呼設定。
  if (!audioReady) { // 音訊 API 不受支援時還原按鈕啟動狀態。
    musicStarting = false; // 允許玩家看到錯誤訊息後仍可重新操作按鈕。
  } // 結束音訊支援檢查的按鈕狀態處理。
} // 結束中世紀島嶼音樂開關函式。

function scheduleIslandMusic() { // 依固定節拍提前排入柔和的和弦、低音與旋律。
  if (!musicEnabled || !musicContext || !musicMasterGain) { // 確認音樂仍在播放且音訊節點都已建立。
    return; // 音樂關閉或音訊環境不存在時不排入音符。
  } // 結束音符排程狀態檢查。
  if (musicNextNoteTime < musicContext.currentTime) { // 瀏覽器分頁暫停後將過期音符排程重新對齊目前音訊時間。
    musicNextNoteTime = musicContext.currentTime + 0.08; // 避免向已過去的音訊時間排入音符。
  } // 結束音符排程時間校正。
  var stepDuration = 0.42; // 設定輕快但不急促的每拍時間以營造溫柔探索氛圍。
  var bassNotes = [50, 48, 46, 45]; // 設定 D、C、降 B、A 四個溫暖低音根音形成古典調式和聲。
  var chordNotes = [[62, 65, 69], [60, 64, 67], [58, 62, 65], [57, 60, 64]]; // 設定四組柔和的小調與古典和弦音。
  var melodyNotes = [74, 77, 81, 86, 84, 81, 77, 81, 79, 77, 74, 69, 72, 74, 77, 81]; // 設定以 D 小調音階編成的明亮循環旋律。
  var scheduleUntil = musicContext.currentTime + 0.65; // 設定音訊排程的短暫前瞻區間以保持節奏穩定。
  while (musicNextNoteTime < scheduleUntil) { // 逐拍補排到前瞻區間內所有尚未建立的音符。
    var stepInLoop = musicStep % melodyNotes.length; // 計算目前位於循環旋律中的節拍位置。
    var chordIndex = Math.floor(stepInLoop / 4); // 每四拍切換至下一組背景和弦。
    if (stepInLoop % 4 === 0) { // 每組和弦開始時安排低音與第一顆撥弦和弦音。
      playPluckedMusicNote(bassNotes[chordIndex], musicNextNoteTime, stepDuration * 2.1, 0.14); // 以低音量撥弦播放溫暖低音根音。
      playPluckedMusicNote(chordNotes[chordIndex][0], musicNextNoteTime, stepDuration * 1.5, 0.07); // 以柔和琶音開啟目前和弦。
    } // 結束和弦起始拍判斷。
    if (stepInLoop % 4 === 1) { // 在第二拍接續目前和弦的中音。
      playPluckedMusicNote(chordNotes[chordIndex][1], musicNextNoteTime, stepDuration * 1.45, 0.06); // 以低音量撥弦補上和弦中音。
    } // 結束和弦中音拍判斷。
    if (stepInLoop % 4 === 2) { // 在第三拍接續目前和弦的高音。
      playPluckedMusicNote(chordNotes[chordIndex][2], musicNextNoteTime, stepDuration * 1.45, 0.06); // 以低音量撥弦補上和弦高音。
    } // 結束和弦起始拍判斷。
    playPluckedMusicNote(melodyNotes[stepInLoop], musicNextNoteTime, stepDuration * 0.92, 0.12); // 以柔和撥弦主旋律讓樂曲帶有魯特琴與豎琴的短促音色。
    musicStep += 1; // 前進至循環旋律的下一拍。
    musicNextNoteTime += stepDuration; // 依固定拍長計算下一個音符的開始時間。
  } // 結束背景音樂前瞻排程迴圈。
} // 結束程序生成背景音樂排程函式。

function playPluckedMusicNote(midiNote, startTime, duration, volume) { // 以快速起音、泛音與衰減包絡合成魯特琴或豎琴撥弦。
  var filter = musicContext.createBiquadFilter(); // 建立柔和低通濾波器削弱刺耳的高頻泛音。
  var noteGain = musicContext.createGain(); // 建立目前撥弦音符專屬的快速衰減音量包絡。
  var frequency = 440 * Math.pow(2, (midiNote - 69) / 12); // 將 MIDI 音高轉換為振盪器使用的赫茲頻率。
  var partialRatios = [1, 2, 3]; // 設定基音與兩組較弱泛音以模擬撥弦樂器的自然音色。
  var partialLevels = [1, 0.26, 0.09]; // 降低高階泛音音量以維持柔和不刺耳的聽感。
  filter.type = "lowpass"; // 使用低通濾波器柔化撥弦音色。
  filter.frequency.setValueAtTime(3100, startTime); // 將濾波截止頻率設在溫暖清楚的高頻範圍。
  filter.Q.setValueAtTime(0.55, startTime); // 降低濾波共振以避免刺耳尖峰。
  noteGain.gain.setValueAtTime(0.0001, startTime); // 從近乎靜音開始以避免撥弦起音爆裂。
  noteGain.gain.linearRampToValueAtTime(volume, startTime + 0.012); // 以極短起音模擬琴弦被撥動的清脆瞬態。
  noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration); // 讓音符自然衰減形成木質撥弦的短尾音。
  filter.connect(noteGain); // 將柔化後的琴弦泛音接至音量包絡。
  noteGain.connect(musicMasterGain); // 將撥弦音符接至背景音樂總音量控制器。
  for (var partialIndex = 0; partialIndex < partialRatios.length; partialIndex += 1) { // 逐一建立基音與較弱的自然泛音。
    var oscillator = musicContext.createOscillator(); // 建立目前泛音使用的正弦波振盪器。
    var partialGain = musicContext.createGain(); // 建立目前泛音獨立的相對音量控制器。
    oscillator.type = "sine"; // 使用純正弦泛音組合出圓潤的琴弦音色。
    oscillator.frequency.setValueAtTime(frequency * partialRatios[partialIndex], startTime); // 將振盪器調至基音或其整數倍泛音。
    partialGain.gain.setValueAtTime(partialLevels[partialIndex], startTime); // 設定各階泛音柔和遞減的相對音量。
    oscillator.connect(partialGain); // 將目前泛音接至其相對音量控制器。
    partialGain.connect(filter); // 將目前泛音送入共用柔和低通濾波器。
    oscillator.start(startTime); // 在排定時間開始目前的琴弦泛音。
    oscillator.stop(startTime + duration + 0.02); // 在音符衰減結束後停止振盪器以釋放資源。
  } // 結束撥弦泛音建立迴圈。
} // 結束魯特琴與豎琴風格撥弦音符合成函式。

function ensureAudioContext(onReady) { // 建立並啟用共用音訊環境以支援背景音樂與互動音效。
  var AudioContextType = window.AudioContext || window.webkitAudioContext; // 取得瀏覽器支援的 Web Audio 音訊環境建構子。
  if (!AudioContextType) { // 檢查瀏覽器是否提供 Web Audio API。
    musicStatus = "瀏覽器不支援音訊"; // 在音樂按鈕明確告知玩家目前瀏覽器無法播放音訊。
    return false; // 不支援時回報音訊環境無法使用。
  } // 結束 Web Audio API 支援檢查。
  if (!musicContext) { // 首次使用音訊時才建立共用環境與兩組音量控制器。
    musicContext = new AudioContextType(); // 建立由瀏覽器管理的音訊播放環境。
    musicMasterGain = musicContext.createGain(); // 建立背景音樂專屬總音量控制器。
    musicMasterGain.gain.setValueAtTime(0, musicContext.currentTime); // 將背景音樂初始音量設為零以避免爆音。
    musicMasterGain.connect(musicContext.destination); // 將背景音樂總音量接至瀏覽器音訊輸出。
    sfxMasterGain = musicContext.createGain(); // 建立移動、答題與 UI 音效共用音量控制器。
    sfxMasterGain.gain.setValueAtTime(0.72, musicContext.currentTime); // 將互動音效音量限制在柔和範圍。
    sfxMasterGain.connect(musicContext.destination); // 將互動音效總音量接至瀏覽器音訊輸出。
  } // 結束音訊環境首次建立條件。
  if (musicContext.state === "running") { // 音訊環境已啟用時立即執行要求的播放回呼。
    musicStatus = ""; // 清除先前可能顯示的音訊錯誤訊息。
    if (onReady) { // 確認呼叫端提供了啟用後的播放動作。
      onReady(); // 立即開始音樂或播放互動音效。
    } // 結束音訊啟用回呼檢查。
  } else { // 音訊環境遭瀏覽器暫停時由使用者手勢觸發恢復。
    musicContext.resume().then(function () { // 等待瀏覽器允許音訊環境恢復播放。
      musicStatus = ""; // 成功恢復後清除音訊錯誤狀態。
      if (onReady) { // 確認呼叫端提供了啟用後的播放動作。
        onReady(); // 恢復成功後開始音樂或播放互動音效。
      } // 結束恢復後回呼檢查。
    }).catch(function (error) { // 接收瀏覽器拒絕恢復音訊環境時的錯誤。
      musicStarting = false; // 清除背景音樂啟動狀態以允許玩家再次嘗試。
      musicStatus = "音訊無法播放，請檢查瀏覽器聲音設定"; // 在音樂按鈕顯示明確的錯誤說明。
      console.error("無法啟用浮空島音訊：", error); // 將音訊恢復錯誤記錄至開發者主控台。
    }); // 結束音訊環境恢復結果處理。
  } // 結束音訊環境狀態判斷。
  return true; // 回報音訊環境可用或正在等待瀏覽器啟用。
} // 結束共用音訊環境建立與啟用函式。

function playSoundEffect(effectName) { // 依事件名稱播放柔和移動、答題或對話互動音效。
  var audioReady = ensureAudioContext(function () { // 確認音訊已啟用後再依事件合成音效。
    var startTime = musicContext.currentTime + 0.015; // 將音效安排在目前音訊時間稍後以避免過期排程。
    if (effectName === "move") { // 點擊可行走地面時播放短促低沉的移動提示音。
      playSfxTone(150, startTime, 0.12, 0.16, "sine", 82); // 以低音快速下滑合成輕柔的咚聲。
    } else if (effectName === "correct") { // 答對題目時播放清脆但不刺耳的上行和弦。
      playSfxTone(523.25, startTime, 0.42, 0.12, "sine"); // 播放 C5 作為答對和弦的柔和起音。
      playSfxTone(659.25, startTime + 0.11, 0.46, 0.11, "sine"); // 延遲播放 E5 增添清亮的和弦音。
      playSfxTone(783.99, startTime + 0.22, 0.5, 0.1, "sine"); // 再播放 G5 完成輕快的叮咚和弦。
    } else if (effectName === "collect") { // 收集魔法星屑時播放更短、更明亮的三級上行音。
      playSfxTone(659.25, startTime, 0.2, 0.09, "sine"); // 播放柔和 E5 作為星屑收集的清脆起音。
      playSfxTone(880, startTime + 0.075, 0.23, 0.085, "sine"); // 接續播放 A5 增添明亮的收集回饋。
      playSfxTone(1174.66, startTime + 0.15, 0.28, 0.075, "sine"); // 以 D6 輕快收尾完成星屑音效。
    } else if (effectName === "wrong") { // 答錯題目時播放音量柔和的下降提示音。
      playSfxTone(392, startTime, 0.26, 0.1, "sine", 329.63); // 以短促下滑音提醒答錯但不驚嚇玩家。
    } else if (effectName === "dialog") { // 開啟 NPC 對話時播放溫和的雙音點擊提示。
      playSfxTone(587.33, startTime, 0.14, 0.075, "sine"); // 播放柔和 D5 作為對話開啟提示。
      playSfxTone(783.99, startTime + 0.07, 0.18, 0.065, "sine"); // 接續播放 G5 模擬輕巧的翻頁音。
    } else if (effectName === "page") { // 翻動規則頁面時播放短促清楚的紙頁提示音。
      playSfxTone(659.25, startTime, 0.12, 0.07, "sine"); // 播放低音量 E5 表示頁面開始翻動。
      playSfxTone(880, startTime + 0.055, 0.15, 0.06, "sine"); // 接續播放 A5 完成翻頁提示。
    } else if (effectName === "click") { // 關閉 NPC 對話時播放輕柔確認點擊音。
      playSfxTone(523.25, startTime, 0.12, 0.065, "sine"); // 播放短促低音量 C5 作為對話關閉提示。
    } // 結束互動事件音效選擇。
  }); // 結束音訊環境啟用後的音效回呼。
  if (!audioReady) { // 音訊 API 不支援時保留文字錯誤狀態並略過音效。
    return; // 不支援音訊時不建立振盪器。
  } // 結束音訊支援檢查。
} // 結束互動音效播放函式。

function playSfxTone(frequency, startTime, duration, volume, waveform, endFrequency) { // 以短包絡合成指定音高與時長的互動音效。
  var oscillator = musicContext.createOscillator(); // 建立目前音效使用的振盪器。
  var soundGain = musicContext.createGain(); // 建立目前音效專屬音量包絡。
  oscillator.type = waveform; // 選擇圓潤的正弦波或其他指定波形。
  oscillator.frequency.setValueAtTime(frequency, startTime); // 設定音效起始頻率。
  if (endFrequency) { // 需要滑音時確認音效提供了目標頻率。
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency, startTime + duration * 0.88); // 以平滑指數曲線下滑或上滑音高。
  } // 結束音高滑動條件。
  soundGain.gain.setValueAtTime(0.0001, startTime); // 從近乎靜音開始以避免音效起音爆裂。
  soundGain.gain.linearRampToValueAtTime(volume, startTime + 0.008); // 在極短時間內平順淡入音效。
  soundGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration); // 在指定時長內自然淡出音效。
  oscillator.connect(soundGain); // 將振盪器輸出接至目前音效音量包絡。
  soundGain.connect(sfxMasterGain); // 將目前音效接至互動音效總音量控制器。
  oscillator.start(startTime); // 在排定時間開始播放目前音效。
  oscillator.stop(startTime + duration + 0.02); // 在淡出後停止振盪器以釋放音訊資源。
} // 結束單一互動音效合成函式。

function openGuideDialog() { // 點擊初始島引導員後開啟第一頁規則說明。
  if (playerActor) { // 確認玩家已建立以便在閱讀規則時停止移動。
    playerActor.waypoints = []; // 清除玩家尚未抵達的移動目標。
    playerActor.waypointIndex = 0; // 重設路徑索引以立即停止玩家。
  } // 結束玩家停止移動處理。
  activeGuideDialog = 1; // 顯示第一頁並啟用規則對話的輸入鎖定。
  playSoundEffect("dialog"); // 點擊引導員開啟規則對話時播放溫和提示音。
} // 結束規則引導對話開啟函式。

function speakTraditionalChinese(textToRead) { // 以瀏覽器內建語音合成安全朗讀繁體中文內容。
  try { // 捕捉瀏覽器不支援語音合成或啟動朗讀時可能發生的錯誤。
    if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== "function") { // 確認瀏覽器同時提供語音合成服務與朗讀文字物件。
      campfireMessage = "此瀏覽器不支援語音朗讀，請依畫面文字閱讀。"; // 在語音功能不可用時提供清楚的替代說明。
      campfireMessageUntil = millis() + 4200; // 讓不支援提示在可見介面恢復後仍保留一段時間。
      return false; // 不支援時安全結束並保留原本文字內容。
    } // 結束瀏覽器語音功能支援檢查。
    window.speechSynthesis.cancel(); // 開始新朗讀前先停止上一段語音以免互相重疊。
    var utterance = new window.SpeechSynthesisUtterance(textToRead); // 建立目前要朗讀的文字內容。
    utterance.lang = "zh-TW"; // 指定使用繁體中文語音。
    utterance.rate = 0.92; // 略微放慢語速以方便老人與小朋友聆聽。
    window.speechSynthesis.speak(utterance); // 將繁體中文內容交給瀏覽器語音引擎播放。
    return true; // 回報朗讀要求已成功交給瀏覽器。
  } catch (error) { // 處理瀏覽器語音服務不可用或拒絕啟動的情況。
    console.warn("瀏覽器語音朗讀無法啟動：", error); // 在開發者主控台保留明確錯誤以利診斷。
    campfireMessage = "語音朗讀暫時無法使用，請依畫面文字閱讀。"; // 以畫面訊息告知玩家語音操作失敗。
    campfireMessageUntil = millis() + 4200; // 讓語音失敗提示短暫顯示而不阻擋遊戲。
    return false; // 朗讀失敗時保留文字介面並安全返回。
  } // 結束語音合成錯誤處理。
} // 結束繁體中文語音朗讀函式。

function drawSpeechButton(x, y, buttonWidth, buttonHeight, label) { // 繪製一致清楚且方便點擊的語音朗讀按鈕。
  noStroke(); // 關閉朗讀按鈕外框以保持簡潔。
  fill(44, 104, 139, 250); // 使用明亮藍色底板清楚標示可朗讀操作。
  rect(x, y, buttonWidth, buttonHeight, 9); // 繪製圓角朗讀按鈕底板。
  fill(255); // 將朗讀按鈕標籤設為白色以提高對比。
  textAlign(CENTER, CENTER); // 將朗讀標籤置於按鈕正中央。
  textSize(buttonWidth < 112 ? 13 : 15); // 窄螢幕使用較小字級以避免標籤超出按鈕。
  text(label, x + buttonWidth / 2, y + buttonHeight / 2); // 顯示目前用途的繁體中文朗讀標籤。
} // 結束語音朗讀按鈕繪製函式。

function getGuideDialogLayout() { // 計算三頁新手說明面板與上一頁、下一頁、完成按鈕的位置。
  var panelWidth = Math.min(720, width - 24); // 依畫面寬度限制置中對話框寬度並保留安全邊界。
  var idealPanelHeight = width < 520 ? 450 : 390; // 窄螢幕預留更多中文換行空間，寬螢幕維持精簡版面。
  var panelHeight = Math.min(idealPanelHeight, Math.max(260, height - 24)); // 依畫面高度限制面板以容納分點文字與三顆操作按鈕。
  var panelX = (width - panelWidth) / 2; // 將規則面板水平置中。
  var panelY = (height - panelHeight) / 2; // 將規則面板垂直置中。
  var buttonHeight = 48; // 設定足夠大的按鈕高度以方便老人與小孩操作。
  var buttonGap = 8; // 保留上一頁、下一頁與完成按鈕之間的清楚間距。
  var compactButtons = width < 520; // 窄螢幕時將完成按鈕獨立放在第二列以保留文字空間。
  var buttonWidth = compactButtons ? (panelWidth - 48 - buttonGap) / 2 : (panelWidth - 48 - buttonGap * 2) / 3; // 依畫面寬度計算導覽按鈕與桌面版三按鈕寬度。
  var previousButtonX = panelX + 24; // 將上一頁按鈕放在面板左側內縮位置。
  var nextButtonX = previousButtonX + buttonWidth + buttonGap; // 將下一頁按鈕排列在上一頁按鈕右側。
  var doneButtonX = compactButtons ? panelX + 24 : nextButtonX + buttonWidth + buttonGap; // 窄螢幕完成按鈕滿版，寬螢幕則排列在第三欄。
  var buttonY = compactButtons ? panelY + panelHeight - buttonHeight * 2 - buttonGap - 20 : panelY + panelHeight - buttonHeight - 20; // 將導覽按鈕置於對話框底部並保留內側間距。
  var doneButtonY = compactButtons ? buttonY + buttonHeight + buttonGap : buttonY; // 窄螢幕完成按鈕放在導覽按鈕下方。
  var doneButtonWidth = compactButtons ? panelWidth - 48 : buttonWidth; // 窄螢幕完成按鈕延展為易讀易按的整列寬度。
  var speakButtonWidth = width < 520 ? 108 : 132; // 窄螢幕縮小規則朗讀按鈕以保留標題與頁碼空間。
  var speakButtonX = panelX + panelWidth - speakButtonWidth - 64; // 將規則朗讀按鈕放在頁碼下方並避開關閉鈕。
  var speakButtonY = panelY + 58; // 將規則朗讀按鈕放在面板標題列下方。
  return { x: panelX, y: panelY, width: panelWidth, height: panelHeight, previousButtonX: previousButtonX, nextButtonX: nextButtonX, doneButtonX: doneButtonX, buttonY: buttonY, doneButtonY: doneButtonY, buttonWidth: buttonWidth, doneButtonWidth: doneButtonWidth, buttonHeight: buttonHeight, buttonGap: buttonGap, speakButtonX: speakButtonX, speakButtonY: speakButtonY, speakButtonWidth: speakButtonWidth }; // 回傳面板、翻頁、完成與規則朗讀按鈕版面。
} // 結束規則對話版面計算函式。

function drawGuideDialog() { // 繪製遮罩、分點規則頁面與上一頁、下一頁及完成按鈕。
  var layout = getGuideDialogLayout(); // 取得規則對話面板與按鈕版面。
  noStroke(); // 關閉遮罩與對話框外框線。
  fill(3, 10, 18, 155); // 設定覆蓋場景的深色半透明遮罩。
  rect(0, 0, width, height); // 暫時淡化背景並將注意力集中在規則內容。
  fill(13, 30, 45, 248); // 設定清楚易讀的深藍色 RPG 對話框底板。
  rect(layout.x, layout.y, layout.width, layout.height, 18); // 在畫面中央繪製大尺寸圓角規則面板。
  fill(255, 220, 130); // 將對話標題與頁碼設為高對比暖金色。
  textAlign(LEFT, CENTER); // 將對話標題與頁碼垂直置中對齊。
  textSize(width < 520 ? 20 : 24); // 窄畫面使用較小標題字級，其他畫面保持醒目。
  text("【" + guideDialogTitles[activeGuideDialog - 1] + "】", layout.x + 28, layout.y + 42); // 顯示目前規則頁面主題。
  textAlign(RIGHT, CENTER); // 將頁碼放在面板標題列右側。
  textSize(width < 520 ? 15 : 17); // 設定容易辨識的規則頁碼字級。
  text("第 " + activeGuideDialog + " 頁 / 3", layout.x + layout.width - 72, layout.y + 42); // 顯示目前規則頁碼與總頁數。
  drawSpeechButton(layout.speakButtonX, layout.speakButtonY, layout.speakButtonWidth, 34, "🔊 唸說明"); // 在規則面板標題下方繪製目前頁面的語音朗讀按鈕。
  fill(255); // 將規則內容設為清晰白色。
  textAlign(LEFT, TOP); // 將多行規則文字設為左上對齊。
  textSize(width < 520 ? 16 : 20); // 以清楚不擁擠的字級顯示適合全年齡閱讀的規則。
  var paragraphs = guideDialogPages[activeGuideDialog - 1].split("\n"); // 依指定段落分行以保持規則內容容易閱讀。
  var wrappedLines = []; // 建立依照目前畫面寬度自動換行後的規則文字列。
  var textMaxWidth = layout.width - 48; // 設定文字可使用的面板內部寬度。
  for (var paragraphIndex = 0; paragraphIndex < paragraphs.length; paragraphIndex += 1) { // 逐段處理目前規則頁面的文字內容。
    var paragraph = paragraphs[paragraphIndex]; // 取得目前一段尚未換行的規則文字。
    var currentLine = ""; // 建立目前正在累積的可見文字行。
    for (var characterIndex = 0; characterIndex < paragraph.length; characterIndex += 1) { // 逐字測量繁體中文以避免長句超出面板。
      var nextCharacter = paragraph.charAt(characterIndex); // 取得目前段落中的下一個文字字元。
      if (currentLine && textWidth(currentLine + nextCharacter) > textMaxWidth) { // 確認加入字元後是否會超過可用面板寬度。
        wrappedLines.push(currentLine); // 將已填滿的文字行加入繪製清單。
        currentLine = nextCharacter; // 從目前字元開始建立下一行文字。
      } else { // 目前字元仍可放入同一行時繼續累積。
        currentLine += nextCharacter; // 將目前字元附加至正在建立的文字行。
      } // 結束目前字元的換行寬度判斷。
    } // 結束目前段落逐字換行迴圈。
    wrappedLines.push(currentLine); // 將目前段落最後一行加入繪製清單。
  } // 結束規則段落換行處理迴圈。
  var lineHeight = width < 520 ? 24 : 30; // 依文字大小設定清楚而不擁擠的規則行距。
  for (var lineIndex = 0; lineIndex < wrappedLines.length; lineIndex += 1) { // 逐行繪製自動換行後的規則內容。
    text(wrappedLines[lineIndex], layout.x + 24, layout.y + 104 + lineIndex * lineHeight); // 將每行分點文字畫在朗讀按鈕下方並保留足夠行距。
  } // 結束規則文字逐行繪製迴圈。
  fill(activeGuideDialog > 1 ? color(53, 99, 122, 250) : color(54, 67, 77, 230)); // 尚有上一頁時使用藍灰色，第一頁則將按鈕顯示為停用色。
  rect(layout.previousButtonX, layout.buttonY, layout.buttonWidth, layout.buttonHeight, 12); // 繪製上一頁按鈕並在第一頁保留可辨識的停用位置。
  fill(activeGuideDialog > 1 ? color(255) : color(170, 182, 190)); // 依上一頁是否可用設定文字對比。
  textAlign(CENTER, CENTER); // 將三顆按鈕的標籤水平與垂直置中。
  textSize(width < 520 ? 14 : 18); // 設定適合目前按鈕寬度的導覽字級。
  text("上一頁", layout.previousButtonX + layout.buttonWidth / 2, layout.buttonY + layout.buttonHeight / 2); // 顯示返回上一頁的操作標籤。
  fill(activeGuideDialog < guideDialogPages.length ? color(53, 127, 157, 250) : color(54, 67, 77, 230)); // 尚有下一頁時使用藍色，最後一頁則將按鈕顯示為停用色。
  rect(layout.nextButtonX, layout.buttonY, layout.buttonWidth, layout.buttonHeight, 12); // 繪製下一頁按鈕並在最後一頁保留可辨識的停用位置。
  fill(activeGuideDialog < guideDialogPages.length ? color(255) : color(170, 182, 190)); // 依下一頁是否可用設定文字對比。
  text("下一頁", layout.nextButtonX + layout.buttonWidth / 2, layout.buttonY + layout.buttonHeight / 2); // 顯示前往後續說明頁的操作標籤。
  fill(56, 136, 91, 250); // 將任何頁面都能使用的開始冒險按鈕設為清楚的綠色。
  rect(layout.doneButtonX, layout.doneButtonY, layout.doneButtonWidth, layout.buttonHeight, 12); // 繪製隨時可關閉對話並開始冒險的按鈕。
  fill(255); // 將完成按鈕文字設為白色以提高對比。
  textSize(width < 520 ? 14 : 17); // 依完成按鈕寬度調整標籤字級。
  text("我知道了，開始冒險", layout.doneButtonX + layout.doneButtonWidth / 2, layout.doneButtonY + layout.buttonHeight / 2); // 明確顯示關閉說明並開始遊戲的操作方式。
  fill(149, 178, 198); // 設定右上角關閉符號的淺藍底色。
  rect(layout.x + layout.width - 52, layout.y + 18, 32, 32, 8); // 繪製隨時可關閉規則對話的小按鈕。
  fill(20, 38, 52); // 將關閉符號設為深色以形成高對比。
  textAlign(CENTER, CENTER); // 將關閉符號置中。
  textSize(20); // 設定容易辨識的關閉符號大小。
  text("×", layout.x + layout.width - 36, layout.y + 34); // 顯示規則對話關閉符號。
} // 結束新手規則對話繪製函式。

function handleGuideDialogClick(pointerX, pointerY) { // 處理上一頁、下一頁、開始冒險與關閉點擊。
  var layout = getGuideDialogLayout(); // 取得目前規則對話三顆按鈕與關閉按鈕的範圍。
  if (pointerX >= layout.speakButtonX && pointerX <= layout.speakButtonX + layout.speakButtonWidth && pointerY >= layout.speakButtonY && pointerY <= layout.speakButtonY + 34) { // 判斷玩家是否點擊目前規則頁面的朗讀按鈕。
    speakTraditionalChinese(guideDialogTitles[activeGuideDialog - 1] + "。 " + guideDialogPages[activeGuideDialog - 1].replace(/•/g, "")); // 朗讀目前頁面標題與完整規則內容。
    return; // 處理朗讀操作後不再翻頁或關閉對話。
  } // 結束規則朗讀按鈕點擊判斷。
  if (pointerX >= layout.x + layout.width - 56 && pointerX <= layout.x + layout.width - 16 && pointerY >= layout.y + 14 && pointerY <= layout.y + 54) { // 判斷玩家是否點擊右上角關閉按鈕。
    activeGuideDialog = 0; // 關閉規則對話並解除地面輸入鎖定。
    playSoundEffect("click"); // 關閉規則對話時播放柔和確認音。
    return; // 關閉後不再檢查翻頁按鈕。
  } // 結束規則對話關閉按鈕判斷。
  if (pointerX >= layout.previousButtonX && pointerX <= layout.previousButtonX + layout.buttonWidth && pointerY >= layout.buttonY && pointerY <= layout.buttonY + layout.buttonHeight) { // 判斷玩家是否點擊上一頁按鈕。
    if (activeGuideDialog > 1) { // 第一頁沒有上一頁，其他頁面均可返回前一頁。
      activeGuideDialog -= 1; // 返回上一頁規則說明。
      playSoundEffect("page"); // 返回上一頁時播放柔和翻頁音。
    } // 結束上一頁可用狀態判斷。
    return; // 處理上一頁點擊後不再檢查其他按鈕。
  } // 結束上一頁按鈕點擊判斷。
  if (pointerX >= layout.nextButtonX && pointerX <= layout.nextButtonX + layout.buttonWidth && pointerY >= layout.buttonY && pointerY <= layout.buttonY + layout.buttonHeight) { // 判斷玩家是否點擊下一頁按鈕。
    if (activeGuideDialog < guideDialogPages.length) { // 最後一頁沒有下一頁，其餘頁面都能繼續閱讀。
      activeGuideDialog += 1; // 前進至下一頁規則說明。
      playSoundEffect("page"); // 前進下一頁時播放柔和翻頁音。
    } // 結束下一頁可用狀態判斷。
    return; // 處理下一頁點擊後不再檢查完成按鈕。
  } // 結束下一頁按鈕點擊判斷。
  if (pointerX >= layout.doneButtonX && pointerX <= layout.doneButtonX + layout.doneButtonWidth && pointerY >= layout.doneButtonY && pointerY <= layout.doneButtonY + layout.buttonHeight) { // 判斷玩家是否點擊我知道了並開始冒險按鈕。
    activeGuideDialog = 0; // 從任何一頁關閉規則對話並回到遊戲場景。
    playSoundEffect("click"); // 開始冒險時播放柔和確認音。
  } // 結束頁面操作按鈕判斷。
} // 結束新手規則對話點擊處理函式。

function drawQuestionDialog() { // 繪製目前提問者的問題、三個答案選項與提示回饋。
  var layout = getQuestionDialogLayout(); // 取得問答面板與選項按鈕版面。
  var npcData = questionBank[activeQuestion.npcId]; // 取得目前提問者的名稱與題目清單。
  var question = npcData.questions[activeQuestion.questionIndex]; // 取得目前尚未回答的題目資料。
  noStroke(); // 關閉問答面板外框線。
  fill(9, 19, 31, 235); // 設定問答面板深色半透明背景。
  rect(layout.x, layout.y, layout.width, layout.height, 16); // 在畫面中央繪製圓角問答面板。
  fill(255, 218, 112); // 設定提問者名稱與題號的金色文字。
  textAlign(LEFT, TOP); // 將對話框內容設為左上對齊。
  textSize(19); // 設定提問者名稱文字大小。
  text(npcData.name + "　" + (activeQuestion.questionIndex + 1) + " / " + npcData.questions.length, layout.x + 22, layout.y + 18); // 顯示提問者名稱、目前題號與該 NPC 題目總數。
  drawSpeechButton(layout.questionSpeakX, layout.questionSpeakY, layout.questionSpeakWidth, 34, "🔊 唸題目"); // 在問答標題旁繪製題目朗讀按鈕。
  fill(255); // 將問題文字設為白色。
  textSize(16); // 設定問題文字大小。
  text(question.text, layout.x + 22, layout.y + 58, layout.width - 44, 66); // 顯示目前題目內容並限制文字範圍。
  for (var index = 0; index < question.options.length; index += 1) { // 逐一繪製三個可點選答案選項。
    var optionY = layout.optionTop + index * (layout.optionHeight + layout.optionGap); // 計算目前選項按鈕的垂直位置。
    fill(awaitingQuestionContinue ? 67 : 39, awaitingQuestionContinue ? 76 : 64, awaitingQuestionContinue ? 85 : 88, 245); // 依答題狀態設定選項按鈕底色。
    rect(layout.optionX, optionY, layout.optionWidth, layout.optionHeight, 8); // 繪製目前答案的圓角按鈕。
    fill(255); // 將答案選項文字設為白色。
    textSize(16); // 設定答案選項文字大小以提升辨識度。
    text((index + 1) + ". " + question.options[index], layout.optionX + 14, optionY + 10); // 顯示答案編號與選項文字。
  } // 結束三個答案選項繪製迴圈。
  fill(awaitingQuestionContinue ? 71 : 105, awaitingQuestionContinue ? 150 : 113, awaitingQuestionContinue ? 100 : 61, 245); // 依答題狀態設定提示或繼續按鈕顏色。
  rect(layout.optionX, layout.hintButtonTop, layout.optionWidth, 40, 8); // 繪製小精靈提示或繼續按鈕。
  fill(255); // 將操作按鈕文字設為白色。
  textAlign(CENTER, CENTER); // 將操作按鈕文字置中。
  textSize(16); // 設定操作按鈕文字大小以方便閱讀。
  var actionLabel = awaitingQuestionContinue ? "繼續下一題／完成" : hintExpanded ? "收起小精靈提示" : "不知道？點我叫小精靈提示"; // 依問答狀態設定按鈕標籤。
  text(actionLabel, layout.x + layout.width / 2, layout.hintButtonTop + 20); // 顯示小精靈提示或繼續操作文字。
  if (hintExpanded) { // 玩家要求提示或答錯時展開小精靈提示內容。
    fill(48, 69, 75, 245); // 設定小精靈提示區的深青色底板。
    rect(layout.optionX, layout.hintPanelTop, layout.optionWidth, 58, 8); // 繪製能容納提示文字與朗讀按鈕的展開提示區。
    fill(255, 230, 160); // 設定提示文字的淺金色。
    textAlign(LEFT, CENTER); // 將提示內容設為左側置中。
    textSize(14); // 設定提示文字大小以方便閱讀。
    text("小精靈提示：" + question.hint, layout.optionX + 12, layout.hintPanelTop + 29, layout.optionWidth - layout.hintSpeakWidth - 28, 50); // 顯示引導思考的提示並預留右側朗讀按鈕位置。
    drawSpeechButton(layout.hintSpeakX, layout.hintPanelTop + 12, layout.hintSpeakWidth, 34, "🔊 唸提示"); // 在展開的小精靈提示旁繪製提示朗讀按鈕。
  } // 結束提示內容顯示條件。
  if (answerFeedback) { // 有答題回饋時在面板下方顯示提示或結果。
    fill(awaitingQuestionContinue ? 150 : 255, awaitingQuestionContinue ? 236 : 190, awaitingQuestionContinue ? 156 : 115); // 依答題正誤設定回饋文字顏色。
    textAlign(LEFT, CENTER); // 將答題回饋文字設為左側置中。
    textSize(14); // 設定答題回饋文字大小。
    text(answerFeedback, layout.x + 22, layout.y + layout.height - 32, layout.width - 44, 20); // 顯示答題結果並保留足夠文字範圍。
  } // 結束答題回饋顯示條件。
  fill(154, 183, 207); // 設定關閉按鈕的淺藍底色。
  rect(layout.x + layout.width - 48, layout.y + 14, 30, 30, 8); // 繪製右上角問答關閉按鈕。
  fill(20, 32, 45); // 設定關閉符號的深色。
  textAlign(CENTER, CENTER); // 將關閉符號置中。
  textSize(18); // 設定關閉符號大小。
  text("×", layout.x + layout.width - 33, layout.y + 29); // 顯示關閉符號。
} // 結束問答對話框繪製函式。

function handleQuestionDialogClick(pointerX, pointerY) { // 處理問答視窗的答案、繼續與關閉按鈕點擊。
  var layout = getQuestionDialogLayout(); // 取得目前問答面板的按鈕座標。
  if (pointerX >= layout.questionSpeakX && pointerX <= layout.questionSpeakX + layout.questionSpeakWidth && pointerY >= layout.questionSpeakY && pointerY <= layout.questionSpeakY + 34) { // 判斷玩家是否點擊目前題目的朗讀按鈕。
    var questionToRead = questionBank[activeQuestion.npcId].questions[activeQuestion.questionIndex]; // 取得目前題目與答案選項供語音朗讀。
    speakTraditionalChinese(questionToRead.text + "。選項一：" + questionToRead.options[0] + "。選項二：" + questionToRead.options[1] + "。選項三：" + questionToRead.options[2] + "。"); // 朗讀題目與三個答案選項以方便聆聽作答。
    return; // 朗讀題目後不觸發答案選項或繼續操作。
  } // 結束題目朗讀按鈕點擊判斷。
  if (pointerX >= layout.x + layout.width - 52 && pointerX <= layout.x + layout.width - 14 && pointerY >= layout.y + 10 && pointerY <= layout.y + 48) { // 判斷玩家是否點擊右上角關閉按鈕。
    closeQuestionDialog(); // 關閉問答並啟動冷卻時間。
    return; // 完成關閉後不再檢查其他按鈕。
  } // 結束關閉按鈕點擊判斷。
  if (awaitingQuestionContinue) { // 答對後僅接受繼續按鈕點擊。
    if (pointerX >= layout.optionX && pointerX <= layout.optionX + layout.optionWidth && pointerY >= layout.hintButtonTop && pointerY <= layout.hintButtonTop + 40) { // 判斷玩家是否點擊繼續下一題按鈕。
      continueQuestionDialog(); // 進入同一 NPC 的下一題或結束該 NPC 對話。
    } // 結束繼續按鈕點擊判斷。
    return; // 答對後不允許再次選擇已回答的選項。
  } // 結束答對後的介面操作判斷。
  if (pointerX >= layout.optionX && pointerX <= layout.optionX + layout.optionWidth && pointerY >= layout.hintButtonTop && pointerY <= layout.hintButtonTop + 40) { // 判斷玩家是否點擊小精靈提示按鈕。
    hintExpanded = !hintExpanded; // 點擊後展開提示內容或將提示區收起。
    return; // 顯示提示後不再檢查答案選項。
  } // 結束小精靈提示按鈕點擊判斷。
  if (hintExpanded && pointerX >= layout.hintSpeakX && pointerX <= layout.hintSpeakX + layout.hintSpeakWidth && pointerY >= layout.hintPanelTop + 12 && pointerY <= layout.hintPanelTop + 46) { // 判斷玩家是否點擊已展開提示中的語音朗讀按鈕。
    var hintToRead = questionBank[activeQuestion.npcId].questions[activeQuestion.questionIndex].hint; // 取得目前題目對應的小精靈提示內容。
    speakTraditionalChinese("小精靈提示：" + hintToRead); // 朗讀目前展開的小精靈提示文字。
    return; // 朗讀提示後不再觸發答案選項。
  } // 結束小精靈提示朗讀按鈕點擊判斷。
  var question = questionBank[activeQuestion.npcId].questions[activeQuestion.questionIndex]; // 取得目前題目的選項資料。
  for (var index = 0; index < question.options.length; index += 1) { // 逐一檢查三個答案按鈕的點擊範圍。
    var optionY = layout.optionTop + index * (layout.optionHeight + layout.optionGap); // 計算目前答案按鈕的垂直位置。
    if (pointerX >= layout.optionX && pointerX <= layout.optionX + layout.optionWidth && pointerY >= optionY && pointerY <= optionY + layout.optionHeight) { // 確認點擊位於目前答案按鈕內。
      submitQuestionAnswer(index); // 提交玩家選取的答案索引。
      return; // 提交答案後停止檢查其他按鈕。
    } // 結束答案按鈕點擊範圍判斷。
  } // 結束答案選項點擊檢查迴圈。
} // 結束問答介面點擊處理函式。

function submitQuestionAnswer(answerIndex) { // 檢查選擇答案並更新 NPC 題數、提示與標記狀態。
  if (!activeQuestion || awaitingQuestionContinue) { // 確認目前題目可接受答案。
    return; // 無有效題目或已答對等待繼續時忽略作答。
  } // 結束作答狀態檢查。
  var npcId = activeQuestion.npcId; // 取得目前提問者識別碼。
  var npcData = questionBank[npcId]; // 取得目前提問者題庫。
  var question = npcData.questions[activeQuestion.questionIndex]; // 取得目前題目的正確答案與提示。
  if (answerIndex === question.answer) { // 判斷玩家選擇是否與正確答案索引一致。
    playSoundEffect("correct"); // 答對時播放清脆而柔和的叮咚和弦。
    questionProgress[npcId] += 1; // 將目前提問者的答對題數增加一題。
    var totalCompleted = getCompletedQuestionCount(); // 計算累積答對的總題數以判斷是否全通關。
    triggerAnswerCelebration(npcId); // 在剛答對題目的提問者身邊播放彩色方塊慶祝特效。
    if (totalCompleted === totalQuestionCount) { // 確認題庫中的全部題目是否已答對。
      triggerAllClearReward(); // 呼叫 Three.js 場景升起右島中世紀寶箱獎勵。
      unlockGloryGate(); // 呼叫 Three.js 場景讓榮耀島光牆縮小消失並綻放煙火。
    } // 結束全通關寶箱觸發條件。
    var npcComplete = questionProgress[npcId] >= npcData.questions.length; // 判斷目前提問者的所有題目是否都已答對。
    updateQuestionerMarkerCompletion(npcId, npcComplete); // 完成該提問者全部題目時將頭頂標記更新為綠色。
    triggerQuestionerReaction(npcId, "correct"); // 答對時觸發該提問者的開心跳躍與頭頂標記短暫發亮。
    answerFeedback = totalCompleted === totalQuestionCount ? "全部試煉完成！通關榮耀島已解鎖！" : npcComplete ? "答對了！這位提問者的試煉已完成。" : "答對了，試煉前進一步！"; // 以清楚短句回饋一般答對、提問者完成與全通關狀態。
    campfireMessage = totalCompleted === totalQuestionCount ? "試煉全部完成！通關榮耀島已解鎖！" : "答對了，試煉前進一步！"; // 答對題目後在 HUD 顯示即時成就提示。
    campfireMessageUntil = millis() + 3200; // 讓答題成就回饋清楚顯示約三點二秒。
    hintExpanded = false; // 答對後收起提示區以顯示下一步操作。
    awaitingQuestionContinue = true; // 暫停選項輸入並等待玩家按下繼續。
  } else { // 玩家選錯答案時保留目前題目供再次作答。
    playSoundEffect("wrong"); // 答錯時播放不刺耳的短促下降提示音。
    triggerQuestionerReaction(npcId, "wrong"); // 答錯時觸發該提問者的輕微晃動與暖橘鼓勵標記。
    answerFeedback = "答案不正確，請參考提示後再試一次。"; // 提醒玩家查看小精靈提示並重新作答。
    hintExpanded = true; // 答錯時自動展開小精靈的題目提示。
  } // 結束答案正確性判斷。
} // 結束答案提交與題目進度更新函式。

function continueQuestionDialog() { // 答對後載入同一提問者的下一題或關閉已完成的對話。
  if (!activeQuestion) { // 確認目前仍有有效的提問者對話。
    return; // 沒有開啟對話時不進行狀態更新。
  } // 結束有效問答檢查。
  var npcId = activeQuestion.npcId; // 保存目前提問者識別碼。
  if (questionProgress[npcId] >= questionBank[npcId].questions.length) { // 判斷目前提問者是否已完成全部題目。
    closeQuestionDialog(); // 完成該 NPC 全部題目後關閉對話並啟動冷卻。
    return; // 完成後不再載入下一題。
  } // 結束提問者題目完成檢查。
  activeQuestion.questionIndex = questionProgress[npcId]; // 將題目索引更新為該 NPC 的下一題。
  playSoundEffect("page"); // 切換到同一提問者下一題時播放輕柔翻頁音。
  answerFeedback = ""; // 清除上一題正確作答的回饋文字。
  hintExpanded = false; // 載入下一題時將小精靈提示區收起。
  awaitingQuestionContinue = false; // 重新開放答案選項。
} // 結束下一題切換函式。

function closeQuestionDialog() { // 關閉問答並設定短暫冷卻以避免立即重複觸發。
  playSoundEffect("click"); // 關閉提問者對話時播放簡短柔和的確認點擊音。
  activeQuestion = null; // 清除目前問答資料以隱藏對話框。
  answerFeedback = ""; // 清除問答結果與提示文字。
  hintExpanded = false; // 關閉問答時重設小精靈提示展開狀態。
  awaitingQuestionContinue = false; // 重設繼續按鈕等待狀態。
  questionTriggerCooldownUntil = millis() + 1800; // 設定一點八秒冷卻時間避免 NPC 對話立即重開。
} // 結束問答關閉與冷卻函式。

function drawControlsHelp() { // 在畫面底部置中繪製可讀性良好的操作說明標籤。
  var helpWidth = Math.min(width - 24, 820); // 依畫面寬度限制底部標籤大小。
  var helpHeight = 48; // 設定底部操作標籤高度。
  var helpX = (width - helpWidth) / 2; // 將操作標籤水平置中。
  var helpY = height - helpHeight - 12; // 將操作標籤放在畫面底部並保留邊界。
  noStroke(); // 關閉操作標籤外框線。
  fill(12, 24, 38, 220); // 設定深色半透明標籤底色。
  rect(helpX, helpY, helpWidth, helpHeight, 14); // 繪製置中的圓角操作說明標籤。
  fill(255); // 將操作說明文字設為白色以提高對比。
  textAlign(CENTER, CENTER); // 將操作說明文字水平與垂直置中。
  textSize(width < 640 ? 16 : 18); // 依畫面寬度採用清楚易讀的字級。
  text("點擊平台或橋面移動｜滾輪縮放視角｜靠近 NPC 答題", width / 2, helpY + helpHeight / 2); // 顯示移動、縮放與答題方式。
} // 結束底部操作說明標籤繪製函式。

function drawCampfireMessage() { // 在底部操作標籤上方顯示短暫的互動或成就回饋。
  if (!campfireMessage || millis() >= campfireMessageUntil) { // 訊息未設定或到期時不繪製提示氣泡。
    campfireMessage = ""; // 清除已到期的訊息以便下一次互動重新顯示。
    return; // 略過目前影格的營火提示繪製。
  } // 結束營火訊息有效期間檢查。
  var bubbleWidth = Math.min(520, width - 24); // 依畫面寬度設定置中提示氣泡的最大寬度。
  var bubbleHeight = 50; // 設定清楚好讀且不遮擋場景的提示高度。
  var bubbleX = (width - bubbleWidth) / 2; // 將提示氣泡水平置中。
  var bubbleY = height - 122; // 將提示氣泡放在底部操作標籤上方。
  noStroke(); // 關閉提示氣泡外框線。
  fill(88, 55, 30, 238); // 設定呼應營火色彩的深棕半透明氣泡底色。
  rect(bubbleX, bubbleY, bubbleWidth, bubbleHeight, 15); // 繪製置中的圓角鼓勵提示氣泡。
  fill(255, 231, 173); // 將溫馨提示文字設為亮暖金色。
  textAlign(CENTER, CENTER); // 將鼓勵訊息水平與垂直置中。
  textSize(width < 420 ? 14 : 18); // 依畫面寬度選擇適合閱讀的提示字級。
  text(campfireMessage, width / 2, bubbleY + bubbleHeight / 2); // 顯示營火、答題或星屑收集後的即時提示。
} // 結束營火鼓勵訊息氣泡繪製函式。
// 國小全科 6 題題庫（3 位提問者，每位各 2 題，每題皆附小精靈提示） // 題庫陣列總說明註解
const legacyQuestionBank = [ // 保留未使用的舊題庫資料並避免與目前使用中的題庫重複宣告。
  { // 第 1 位提問者（偏重自然科學）的第 1 題開始
    npcIndex: 0, // 對應第 1 位提問者 NPC 的索引編號
    subject: "自然", // 標記本題所屬的國小科目為自然
    question: "太陽照在海面上，海面上的水受熱後會變成什麼升到空中？", // 題目敘述內容
    options: [ // 選項陣列
      "水蒸氣", // 選項 A：正確答案
      "冰塊", // 選項 B：干擾選項
      "小石頭" // 選項 C：干擾選項
    ], // 結束選項陣列
    answer: 0, // 正確答案的索引（0 代表第一個選項「水蒸氣」）
    hint: "小精靈提示：水燒開或被太陽曬熱時，會變成看不見的氣體往上跑喔！" // 小精靈給的引導線索
  }, // 結束第 1 題物件
  { // 第 1 位提問者（偏重自然科學）的第 2 題開始
    npcIndex: 0, // 對應第 1 位提問者 NPC 的索引編號
    subject: "自然", // 標記本題所屬的國小科目為自然
    question: "下列哪一種動物是胎生，而且小時候需要喝媽媽的奶長大？", // 題目敘述內容
    options: [ // 選項陣列
      "青蛙", // 選項 A：干擾選項
      "兔子", // 選項 B：正確答案
      "麻雀" // 選項 C：干擾選項
    ], // 結束選項陣列
    answer: 1, // 正確答案的索引（1 代表第二個選項「兔子」）
    hint: "小精靈提示：想想看，有毛茸茸長耳朵、像小兔子這類的哺乳動物是怎麼生寶寶的呢？" // 小精靈給的引導線索
  }, // 結束第 2 題物件
  { // 第 2 位提問者（偏重國語與生活）的第 1 題開始
    npcIndex: 1, // 對應第 2 位提問者 NPC 的索引編號
    subject: "國語", // 標記本題所屬的國小科目為國語
    question: "「他今天＿＿下雨，＿＿還是準時到學校。」空格最適合填入哪一組詞語？", // 題目敘述內容
    options: [ // 選項陣列
      "因為……所以……", // 選項 A：干擾選項
      "雖然……但是……", // 選項 B：正確答案
      "不但……而且……" // 選項 C：干擾選項
    ], // 結束選項陣列
    answer: 1, // 正確答案的索引（1 代表第二個選項「雖然……但是……」表示轉折）
    hint: "小精靈提示：下雨通常會讓人出門不方便，但卻準時到了，前後意思有「轉折」喔！" // 小精靈給的引導線索
  }, // 結束第 2 位提問者第 1 題
  { // 第 2 位提問者（偏重數學）的第 2 題開始
    npcIndex: 1, // 對應第 2 位提問者 NPC 的索引編號
    subject: "數學", // 標記本題所屬的國小科目為數學
    question: "小明的盒子裡有 3 顆蘋果，又放進 4 顆水蜜桃，現在一共有幾顆水果？", // 題目敘述內容
    options: [ // 選項陣列
      "6 顆", // 選項 A：干擾選項
      "7 顆", // 選項 B：正確答案
      "12 顆" // 選項 C：干擾選項
    ], // 結束選項陣列
    answer: 1, // 正確答案的索引（1 代表第二個選項「7 顆」）
    hint: "小精靈提示：把 3 跟 4 加在一起算算看，可以用手指頭數一數！" // 小精靈給的引導線索
  }, // 結束第 4 題物件
  { // 第 3 位提問者（偏重社會）的第 1 題開始
    npcIndex: 2, // 對應第 3 位提問者 NPC 的索引編號
    subject: "社會", // 標記本題所屬的國小科目為社會
    question: "在台灣四面環海的環境中，早期靠海的港口或漁村最容易發展哪一種產業？", // 題目敘述內容
    options: [ // 選項陣列
      "漁業與航運", // 選項 A：正確答案
      "高山滑雪場", // 選項 B：干擾選項
      "沙漠駱駝隊" // 選項 C：干擾選項
    ], // 結束選項陣列
    answer: 0, // 正確答案的索引（0 代表第一個選項「漁業與航運」）
    hint: "小精靈提示：靠近大海與港口的地方，人們常會出海捕魚，也會有船隻往來喔！" // 小精靈給的引導線索
  }, // 結束第 5 題物件
  { // 第 3 位提問者（偏重生活與安全）的第 2 題開始
    npcIndex: 2, // 對應第 3 位提問者 NPC 的索引編號
    subject: "生活", // 標記本題所屬的國小科目為生活
    question: "走在沒有人行道、只有黃色欄杆或路邊的道路時，哪一種做法最安全？", // 題目敘述內容
    options: [ // 選項陣列
      "在馬路中間追逐奔跑", // 選項 A：干擾選項
      "靠邊行走並注意來車", // 選項 B：正確答案
      "邊走路邊低頭滑手機" // 選項 C：干擾選項
    ], // 結束選項陣列
    answer: 1, // 正確答案的索引（1 代表第二個選項「靠邊行走並注意來車」）
    hint: "小精靈提示：出門在外，眼睛看路、不亂跑、靠邊走才最安全！" // 小精靈給的引導線索
  } // 結束第 6 題物件
]; // 結束 questionBank 陣列
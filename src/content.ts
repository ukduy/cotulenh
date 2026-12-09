import { makeState, type Kind, type Piece, type State } from "./game/engine";
export type Lang = "vi" | "en";
export type Pair = [string, string];
export const names: Record<Kind, Pair> = {
  commander: ["Tư lệnh", "Commander"],
  headquarters: ["Sở chỉ huy", "Headquarters"],
  infantry: ["Bộ binh", "Infantry"],
  militia: ["Dân quân", "Militia"],
  engineer: ["Công binh", "Engineer"],
  tank: ["Xe tăng", "Tank"],
  artillery: ["Pháo binh", "Artillery"],
  antiair: ["Cao xạ", "Anti-air"],
  missile: ["Tên lửa", "Missile"],
  aircraft: ["Không quân", "Aircraft"],
  navy: ["Hải quân", "Navy"],
};
export const codes: Record<Kind, string> = {
  commander: "TL",
  headquarters: "SCH",
  infantry: "BB",
  militia: "DQ",
  engineer: "CB",
  tank: "XT",
  artillery: "PB",
  antiair: "CX",
  missile: "TLửa",
  aircraft: "KQ",
  navy: "HQ",
};
export const descriptions: Record<Kind, Pair> = {
  commander: [
    "Đi ngang/dọc trên đường trống; chỉ bắt quân sát bên. Không được để Tư lệnh bị đe dọa hoặc đối mặt trực tiếp với Tư lệnh địch.",
    "Move any distance horizontally or vertically on a clear line; capture only adjacent pieces. Keep your commander safe and out of direct line of sight of the enemy commander.",
  ],
  headquarters: [
    "Đứng yên, không tấn công. Tư lệnh được vào/rời Sở chỉ huy cùng phe. Bị phá sẽ mất cả Tư lệnh bên trong; không được vào nơi đang bị đe dọa.",
    "Stationary; cannot attack. Your commander may enter and leave. Capturing HQ also removes the commander inside; entry into danger is illegal.",
  ],
  infantry: [
    "Đi và bắt quân 1 bước ngang/dọc. Qua sông ở mọi vị trí.",
    "Move and capture one step horizontally or vertically. Cross the river anywhere.",
  ],
  militia: [
    "Đi và bắt quân 1 bước theo cả 8 hướng, kể cả chéo. Qua sông tự do.",
    "Move and capture one step in all eight directions. Cross the river anywhere.",
  ],
  engineer: [
    "Đi và bắt quân 1 bước ngang/dọc. Đứng cạnh quân nặng để giúp quân đó vượt sông.",
    "Move and capture one step horizontally or vertically. An adjacent engineer lets a heavy unit cross the river.",
  ],
  tank: [
    "Đi và bắt quân 1–2 bước ngang/dọc, không nhảy qua quân. Có thể tự vượt sông.",
    "Move and capture one or two orthogonal steps. Cannot jump over pieces. Can cross the river.",
  ],
  artillery: [
    "Đi 1–3 bước theo 8 hướng trên đường trống. Khi bắt quân được vượt vật cản. Qua sông bằng bến cạn hoặc nhờ Công binh; bắt quân qua sông không bị hạn chế này.",
    "Move up to three steps in eight directions on a clear line. Captures can jump blockers. Cross at a ford or with an engineer; river restrictions do not apply to captures.",
  ],
  antiair: [
    "Đi/bắt 1 bước ngang/dọc. Tạo vùng phòng không 1 bước cả 8 hướng. Là quân nặng khi vượt sông.",
    "Move/capture one orthogonal step. Air defence covers one step in all directions. Heavy-unit river restrictions apply.",
  ],
  missile: [
    "Đi/bắt tối đa 2 bước ngang/dọc hoặc 1 bước chéo. Phòng không cùng tầm đó. Là quân nặng khi vượt sông.",
    "Move/capture up to two orthogonal steps or one diagonal step. Air defence has the same reach. Heavy-unit river restrictions apply.",
  ],
  aircraft: [
    "Bay tối đa 4 bước theo 8 hướng, vượt quân chắn. Không bay xuyên vùng phòng không địch; đánh vào mục tiêu ở rìa vùng đó sẽ mất cả hai quân.",
    "Fly up to four steps in eight directions over pieces. Cannot cross enemy air defence; attacking a defended destination sacrifices the aircraft and captures its target.",
  ],
  navy: [
    "Đi tối đa 4 bước trên biển/bờ biển. Bắn quân trên đất liền trong tầm 3 theo 8 hướng và giữ nguyên vị trí. Có vùng phòng không 1 bước.",
    "Move up to four steps along sea/coast. Fire at land units up to three steps away in eight directions without moving. Has one-step air defence.",
  ],
};
export const ui = {
  title: ["Cờ tư lệnh", "Commander chess"],
  tagline: ["Học qua từng nước đi.", "Learn with every move."],
  play: ["Phòng luyện tập", "Practice room"],
  learn: ["Học chơi", "Learn to play"],
  rules: ["Luật luyện tập", "Training rules"],
  newGame: ["Ván mới", "New game"],
  yourTurn: ["Đến lượt bạn", "Your turn"],
  aiTurn: ["Máy đang suy nghĩ…", "Computer is thinking…"],
  you: ["Bạn · Quân đỏ", "You · Red"],
  computer: ["Máy · Quân xanh", "Computer · Blue"],
  easy: ["Dễ", "Easy"],
  medium: ["Vừa", "Medium"],
  difficulty: ["Độ khó", "Difficulty"],
  hint: ["Gợi ý", "Hint"],
  undo: ["Đi lại", "Undo"],
  guide: ["Trợ giúp", "Guidance"],
  history: ["Diễn biến ván", "Move history"],
  emptyHistory: [
    "Nước đi đầu tiên đang chờ bạn.",
    "Your first move starts the story.",
  ],
  select: ["Chọn một quân đỏ để bắt đầu.", "Select a red piece to begin."],
  guideTitle: ["Hiểu quân, hiểu nước đi", "Know your pieces"],
  guideBody: [
    "Kéo quân hoặc bấm chọn rồi bấm đích. Đưa Tư lệnh vào sở hoặc quân lên phương tiện cùng phe; chọn thành viên ở thanh dưới bàn để tách quân. Chấm tròn là nước hợp lệ; vòng viền là mục tiêu. Khi kéo, cảnh báo xuất hiện trước khi thả nếu quân có nguy cơ bị bắt.",
    "Drag a piece, or select it and click a destination. Move onto friendly HQ/carriers to board; select a member below the board to disembark. Dots mark legal moves; rings mark targets. While dragging, warnings appear before you release if a piece could be captured.",
  ],
  pieces: ["Sổ tay quân cờ", "Piece handbook"],
  training: ["Bản luyện tập 0.2", "Training edition 0.2"],
  trainingNote: [
    "Đã có vào Sở chỉ huy và chở quân; chưa phong anh hùng.",
    "HQ entry and transport included; no hero promotion.",
  ],
  saved: ["Đã lưu trên thiết bị", "Saved on this device"],
  saveError: [
    "Không thể lưu trên trình duyệt này. Ván vẫn chơi được.",
    "This browser cannot save. You can still play.",
  ],
  storageBad: [
    "Ván lưu không tương thích hoặc bị lỗi. Đã mở ván mới.",
    "Saved game is incompatible or damaged. A new game was opened.",
  ],
  light: ["Giao diện sáng", "Light theme"],
  dark: ["Giao diện tối", "Dark theme"],
  move: ["Di chuyển", "Move"],
  strike: ["Bắn tại chỗ", "Stationary strike"],
  sacrifice: ["Đổi quân", "Trade pieces"],
  legal: ["Nước hợp lệ", "Legal move"],
  capture: ["Có thể bắt", "Capture"],
  last: ["Nước vừa đi", "Last move"],
  sea: ["BIỂN", "SEA"],
  river: ["SÔNG", "RIVER"],
  ford: ["BẾN CẠN", "FORD"],
  close: ["Đóng", "Close"],
  back: ["Về ván đang chơi", "Back to your game"],
  review: ["Đang xem lại", "Reviewing"],
  live: ["Về hiện tại", "Return to live"],
  won: ["Bạn thắng!", "You won!"],
  lost: ["Máy thắng ván này", "Computer wins"],
  draw: ["Ván cờ hòa", "A draw"],
  again: ["Chơi ván khác", "Play again"],
  resetTitle: ["Bắt đầu ván mới?", "Start a new game?"],
  resetBody: [
    "Ván hiện tại sẽ được thay bằng ván mới.",
    "The current game will be replaced.",
  ],
  cancel: ["Giữ ván này", "Keep this game"],
  resetConfirm: ["Bắt đầu", "Start"],
  workerError: [
    "Máy chưa tính được nước. Bấm thử lại hoặc đi lại.",
    "The computer could not finish. Retry or undo.",
  ],
  retry: ["Thử lại", "Retry"],
  thinkingHint: ["Đang tìm gợi ý…", "Finding a hint…"],
  hintExplain: [
    "Gợi ý từ tìm kiếm có giới hạn; chưa chắc là nước tốt nhất.",
    "Suggested by a limited search; not guaranteed to be best.",
  ],
  danger: [
    "Tư lệnh đang bị đe dọa. Hãy chạy, chặn hoặc bắt quân tấn công.",
    "Your commander is threatened. Escape, block or capture the attacker.",
  ],
  noMoves: [
    "Quân này chưa có nước đi hợp lệ.",
    "This piece has no legal moves.",
  ],
  friendly: [
    "Vị trí đã có quân cùng bên.",
    "A friendly piece occupies this position.",
  ],
  headquarters: [
    "Sở chỉ huy đứng yên trong bản luyện tập.",
    "Headquarters cannot move in this variant.",
  ],
  safety: [
    "Nước này để Tư lệnh gặp nguy hiểm.",
    "This move leaves your commander exposed.",
  ],
  movement: [
    "Không đúng tầm đi, đường đi hoặc quy tắc địa hình/phòng không. Xem hướng dẫn của quân đang chọn.",
    "Outside this piece’s range, or blocked by terrain, pieces or air defence. Read the selected piece’s guide.",
  ],
  lessonCorrect: [
    "Đúng rồi! Bạn đã hoàn thành bài này.",
    "Well done! You completed this exercise.",
  ],
  lessonTry: [
    "Nước đi hợp lệ, nhưng chưa đúng mục tiêu. Thử lại nhé.",
    "Legal move, but not the objective. Try again.",
  ],
  restartLesson: ["Làm lại bài", "Restart exercise"],
  nextLesson: ["Bài tiếp theo", "Next exercise"],
  lessonLabel: ["Thế cờ luyện tập", "Exercise position"],
  lessonsIntro: [
    "Từng bước nhỏ, một ván cờ tự tin hơn.",
    "Small steps toward a more confident game.",
  ],
  lessonHelp: [
    "Bài tập dùng ít quân để làm rõ một quy tắc. Ván đang chơi của bạn được giữ nguyên.",
    "Exercises use fewer pieces to teach one rule. Your current game is preserved.",
  ],
  completed: ["Đã hoàn thành", "Completed"],
  expand: ["Bàn cờ lớn", "Large board"],
  compact: ["Vừa màn hình", "Fit board"],
  confirmWarning: ["Xem nguy cơ trước khi đi", "Review risks before moving"],
  continueMove: ["Vẫn đi nước này", "Play this move"],
  reconsider: ["Chọn lại", "Choose again"],
  summary: [
    "Xem lại ván hoặc bắt đầu ván mới để luyện tiếp.",
    "Review the game or start another to keep learning.",
  ],
  airZone: ["Vùng phòng không địch", "Enemy air defence"],
  keyboard: [
    "Phím mũi tên để chọn ô; Enter để chọn quân/đi; Esc để bỏ chọn.",
    "Arrow keys navigate; Enter selects/moves; Escape clears selection.",
  ],
  rulesIntro: [
    "Đây là phiên bản luyện tập có quy tắc công khai, không phải bộ luật thi đấu đầy đủ.",
    "This is an explicitly defined training variant, not a complete tournament ruleset.",
  ],
  rulesTerrain: [
    "Bàn có 11 × 12 giao điểm. Cột a–b là biển; c là bờ biển. Sông giữa hàng 6–7, bến cạn ở f và h. Quân bộ không xuống biển; khi bắt tàu ngoài biển thì đứng tại chỗ.",
    "The board has 11 × 12 intersections. Files a–b are sea; c is coast. The river lies between ranks 6–7, with fords at f and h. Land units cannot enter the sea; they strike ships there without moving.",
  ],
  rulesEnd: [
    "Mỗi lượt một hành động. Phải bảo vệ Tư lệnh và tránh hai Tư lệnh nhìn thẳng nhau. Hết nước hợp lệ là thua. Hòa khi lặp thế 3 lần, 120 lượt liên tiếp không bắt quân hoặc đạt 400 lượt.",
    "One action per turn. Protect your commander and avoid direct commander line of sight. No legal moves means a loss. A draw occurs on threefold repetition, 120 plies without a capture, or 400 plies total.",
  ],
  rulesLimits: [
    "Đội hình đối xứng được chọn riêng cho bài luyện. Có vào Sở chỉ huy và chở quân: Xe tăng/Máy bay chở 1 Tư lệnh, Bộ binh hoặc Dân quân; Tàu chở tối đa 2 quân (kể cả Xe tăng/Máy bay và quân trên lưng). Mỗi lượt lên, đón, di chuyển cả nhóm hoặc xuống một quân; bắt phương tiện mất cả nhóm. Chưa có tổ hợp nhiều hành động, phong anh hùng, bố trí bí mật hay thi đấu tính điểm/thời gian. Máy bay không tự mất khi vùng phòng không di chuyển tới; giới hạn được kiểm tra khi máy bay hành động.",
    "A symmetric teaching formation is used. HQ entry and transport: tanks/aircraft carry one commander, infantry or militia; ships carry at most two units including tanks/aircraft and their passengers. Boarding, pickup, moving a group or disembarking each takes one turn. Capturing a carrier removes its passengers. No multi-action stacks, hero promotion, hidden setup or scored/timed competitions. Aircraft are not automatically removed when air defence moves nearby; restrictions are checked on flight.",
  ],
  sources: ["Nguồn đối chiếu", "Reference sources"],
  notSavedLesson: [
    "Tiến độ bài học lưu riêng với ván đấu.",
    "Lesson progress is saved separately from your game.",
  ],
} satisfies Record<string, Pair>;
export type TextKey = keyof typeof ui;
export function tr(pair: Pair, lang: Lang) {
  return pair[lang === "vi" ? 0 : 1];
}
export type Lesson = {
  title: Pair;
  body: Pair;
  state: State;
  piece: string;
  target: { x: number; y: number };
};
const pc = (
  id: string,
  kind: Kind,
  side: "red" | "blue",
  x: number,
  y: number,
): Piece => ({ id, kind, side, x, y });
const kings = [
  pc("r-king", "commander", "red", 10, 11),
  pc("b-king", "commander", "blue", 3, 0),
];
export const lessons: Lesson[] = [
  {
    title: ["Bước đầu của Bộ binh", "An infantry step"],
    body: [
      "Chọn Bộ binh ở f4 và đưa tới f5. Quân này đi một bước ngang hoặc dọc.",
      "Select the infantry on f4 and move it to f5. It moves one orthogonal step.",
    ],
    state: makeState([...kings, pc("student", "infantry", "red", 5, 8)]),
    piece: "student",
    target: { x: 5, y: 7 },
  },
  {
    title: ["Xe tăng và vật cản", "Tanks and blockers"],
    body: [
      "Đưa Xe tăng từ e4 đến g4. Bộ binh chặn hướng tiến, nhưng hướng ngang vẫn trống.",
      "Move the tank from e4 to g4. Infantry blocks the forward line, but the horizontal path is clear.",
    ],
    state: makeState([
      ...kings,
      pc("student", "tank", "red", 4, 8),
      pc("block", "infantry", "red", 4, 7),
    ]),
    piece: "student",
    target: { x: 6, y: 8 },
  },
  {
    title: ["Pháo bắn vượt quân", "Artillery over a blocker"],
    body: [
      "Dùng Pháo ở f4 bắt Xe tăng ở f7. Khi tấn công, Pháo được vượt vật cản.",
      "Use the artillery on f4 to capture the tank on f7. Artillery can fire over blockers.",
    ],
    state: makeState([
      ...kings,
      pc("student", "artillery", "red", 5, 8),
      pc("block", "infantry", "red", 5, 7),
      pc("target", "tank", "blue", 5, 5),
    ]),
    piece: "student",
    target: { x: 5, y: 5 },
  },
  {
    title: ["Vượt sông ở bến cạn", "Cross at a ford"],
    body: [
      "Đưa Cao xạ từ h6 đến h7, qua bến cạn. Quân nặng không tùy ý vượt sông.",
      "Move the anti-air unit from h6 to h7 via the ford. Heavy units need a crossing.",
    ],
    state: makeState([...kings, pc("student", "antiair", "red", 7, 6)]),
    piece: "student",
    target: { x: 7, y: 5 },
  },
  {
    title: ["Đường bay an toàn", "A safe flight path"],
    body: [
      "Cao xạ địch kiểm soát vùng tô đỏ. Đưa máy bay từ g4 tới i4 để tránh vùng phòng không.",
      "Enemy anti-air covers the shaded area. Fly from g4 to i4 to avoid its defence.",
    ],
    state: makeState([
      ...kings,
      pc("student", "aircraft", "red", 6, 8),
      pc("defence", "antiair", "blue", 6, 5),
    ]),
    piece: "student",
    target: { x: 8, y: 8 },
  },
  {
    title: ["Hải quân yểm trợ", "Naval support"],
    body: [
      "Dùng tàu tại b4 bắn Xe tăng ở e4. Tàu giữ nguyên vị trí sau khi bắn lên bờ.",
      "Use the ship on b4 to strike the tank on e4. The ship stays in place when firing ashore.",
    ],
    state: makeState([
      ...kings,
      pc("student", "navy", "red", 1, 8),
      pc("target", "tank", "blue", 4, 8),
    ]),
    piece: "student",
    target: { x: 4, y: 8 },
  },
];

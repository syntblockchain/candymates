(() => {
  const translations = {
    'Online multiplayer for up to 4 mates': 'Chơi trực tuyến cùng tối đa 4 người',
    'Create Room': 'Tạo phòng', '- OR -': '- HOẶC -', 'Join Room': 'Vào phòng',
    'Connecting...': 'Đang kết nối...', 'Choose how to play': 'Chọn cách chơi',
    'Free for all': 'Chơi tự do', 'Everyone swaps at once': 'Mọi người cùng đổi kẹo',
    'Take turns': 'Chơi theo lượt', '10 turns each, 10s a turn': 'Mỗi người 10 lượt, 10 giây mỗi lượt',
    'Start Game': 'Bắt đầu chơi', 'Create or join a new room': 'Tạo hoặc vào phòng mới',
    'Room Code': 'Mã phòng', 'Copy': 'Sao chép', 'Copied!': 'Đã sao chép!',
    'Send this link to your mates. They join straight away, no code needed.': 'Gửi liên kết này cho bạn bè để vào phòng ngay, không cần mã.',
    'Leave Room': 'Rời phòng', 'TIME UP!': 'HẾT GIỜ!', 'Play Again': 'Chơi lại', 'Back to Lobby': 'Về phòng chờ',
    'Enter a 4-letter room code.': 'Nhập mã phòng gồm 4 chữ cái.',
    'Looking for the room...': 'Đang tìm phòng...', 'Joining...': 'Đang vào phòng...',
    'Connecting to the matchmaking server...': 'Đang kết nối máy chủ ghép phòng...',
    'Opening the room...': 'Đang mở phòng...', 'The host left. Reconnecting...': 'Chủ phòng đã rời đi. Đang kết nối lại...',
    'Room is full (max 4 players)!': 'Phòng đã đầy (tối đa 4 người)!',
    'Room not found!': 'Không tìm thấy phòng!', 'Disconnected.': 'Đã ngắt kết nối.',
    'Invite link': 'Liên kết mời', 'Back to the lobby': 'Về phòng chờ', 'Music': 'Nhạc', 'Sound effects': 'Hiệu ứng âm thanh',
    'CODE': 'MÃ PHÒNG', 'EMPTY': 'TRỐNG', 'YOU': 'BẠN', 'YOU WIN!': 'BẠN THẮNG!',
    "IT'S A DRAW!": 'HÒA!', 'Join a room first.': 'Hãy vào phòng trước.',
    'Camera/microphone unavailable or permission denied.': 'Không thể dùng camera/micrô hoặc quyền truy cập bị từ chối.',
    'Tap the video to enable playback.': 'Chạm vào video để phát.',
    'Your camera': 'Camera của bạn', 'QR code unavailable': 'Không tạo được mã QR',
    'Room names are 2-16 letters, numbers or dashes.': 'Tên phòng gồm 2–16 chữ cái, chữ số hoặc dấu gạch ngang.',
    'Everyone plays one board at once. Swap neighbouring candies to match 3+. 4 makes a striped candy, an L or T a wrapped one, 5 a colour bomb. Top score after 3 minutes wins.': 'Mọi người cùng chơi trên một bàn. Đổi kẹo liền kề để ghép từ 3 viên. Ghép 4 tạo kẹo sọc, hình L hoặc T tạo kẹo bọc, ghép 5 tạo bom màu. Điểm cao nhất sau 3 phút thắng.',
    'Take turns: one swap, 10s each, 10 turns. Swap neighbouring candies to match 3+. 4 makes a striped candy, an L or T a wrapped one, 5 a colour bomb. Top score wins.': 'Chơi theo lượt: mỗi lượt đổi một lần trong 10 giây, mỗi người 10 lượt. Đổi kẹo liền kề để ghép từ 3 viên. Ghép 4 tạo kẹo sọc, hình L hoặc T tạo kẹo bọc, ghép 5 tạo bom màu. Điểm cao nhất thắng.',
  };
  let lang = 'vi';
  try { lang = localStorage.getItem('game9k-language') || 'vi'; } catch (_) {}
  const originals = new WeakMap();
  function translated(text) {
    if (lang !== 'vi') return text;
    if (translations[text]) return translations[text];
    const start = /^Start game with (\d+) players?$/.exec(text);
    if (start) return `Bắt đầu với ${start[1]} người chơi`;
    const winner = /^(.*) WINS!$/.exec(text);
    return winner ? `${winner[1]} THẮNG!` : text;
  }
  function visit(root) {
    if (root.nodeType === Node.TEXT_NODE) {
      const current = root.nodeValue;
      const stored = originals.get(root);
      const source = stored && current === stored.rendered ? stored.source : current;
      const rendered = translated(source);
      originals.set(root, { source, rendered });
      if (current !== rendered) root.nodeValue = rendered;
    } else if (root.nodeType === Node.ELEMENT_NODE) {
      if (['SCRIPT', 'STYLE', 'SELECT', 'OPTION'].includes(root.tagName)) return;
      if (root.dataset.en && root.dataset.vi) {
        root.textContent = root.dataset[lang];
        return;
      }
      for (const attr of ['placeholder', 'aria-label', 'title']) {
        const key = `i18n${attr.replace(/(^|-)([a-z])/g, (_, __, c) => c.toUpperCase())}`;
        if (root.hasAttribute(attr)) {
          if (!root.dataset[key]) root.dataset[key] = root.getAttribute(attr);
          const value = translated(root.dataset[key]);
          if (root.getAttribute(attr) !== value) root.setAttribute(attr, value);
        }
      }
      Array.from(root.childNodes).forEach(visit);
    }
  }
  const select = document.getElementById('language');
  select.value = lang;
  const observer = new MutationObserver((mutations) => mutations.forEach((m) => {
    if (m.type === 'characterData') visit(m.target);
    else m.addedNodes.forEach(visit);
  }));
  select.addEventListener('change', () => {
    lang = select.value;
    document.documentElement.lang = lang;
    try { localStorage.setItem('game9k-language', lang); } catch (_) {}
    visit(document.body);
  });
  document.documentElement.lang = lang;
  visit(document.body);
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });
})();

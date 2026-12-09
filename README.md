# Cờ tư lệnh — phòng luyện tập

Website React + TypeScript dành cho người mới: chơi với máy ngay trong trình duyệt, không cần backend hay API AI.

**Bản luyện tập `training-2`, chưa phải luật thi đấu đầy đủ.** Có 11 loại quân, sông/biển, phòng không, bắn tại chỗ; đã có Tư lệnh vào Sở chỉ huy, chở quân, cảnh báo cả tổ hợp và AI tương ứng; chưa có nhiều đòn trong một lượt hoặc phong anh hùng. Xem [RULES.md](RULES.md) và màn hình **Luật luyện tập** trong ứng dụng.

## Chạy local

Cài Node.js 24 và pnpm 11, rồi chạy trong thư mục repo:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Mở `http://127.0.0.1:5173/cotulenh/` (hoặc cổng Vite thông báo). Chọn quân đỏ rồi chọn giao điểm đích. Có thể dùng phím mũi tên, Enter/Space và Escape.

Trên máy Windows với repo nằm trên ổ Mac chia sẻ, sau khi có dependencies có thể chạy `./Start-Local.ps1` (hoặc `./Start-Local.ps1 -Port 5174`). Script gọi Node trực tiếp để tránh package manager quét lại ổ mạng trước khi chạy. Dừng bằng Ctrl+C.

```sh
pnpm test        # Kiểm thử luật, máy, bài tập, lưu ván
pnpm build       # Kiểm tra TypeScript và đóng gói dist/
pnpm preview     # Xem bản build tại /cotulenh/
pnpm test:e2e    # Playwright: đấu máy, lưu ván, bài học, mobile, theme, ngôn ngữ
pnpm test:production # Sau build: kiểm tra CSS, font, worker và lượt người/máy trong dist
```

E2E local dùng Microsoft Edge đã cài. Trên CI dùng Chromium (`pnpm exec playwright install --with-deps chromium`). Máy khác có thể đổi `channel` trong `playwright.config.ts`. Repo trên thư mục Mac chia sẻ của Windows dùng `.npmrc` với `node-linker=hoisted`; lệnh dev/test/build giữ symlink để tránh lỗi UNC của Vite/Vitest. Nếu chạy trực tiếp CLI thay vì scripts, cần cùng cờ `--preserve-symlinks --preserve-symlinks-main` cho Node.

## Chức năng

- Bàn cờ SVG có tọa độ, ký hiệu quân, nước hợp lệ và vùng phòng không khi chọn máy bay.
- Bộ 11 huy hiệu SVG tự vẽ theo quân cờ thật: nền đỏ/xanh, viền vàng, hình binh chủng trắng. Tên quân vẫn có trong sổ tay, tooltip và nhãn trợ năng.
- Kéo thả bằng chuột/cảm ứng, cảnh báo ngay khi rê tới đích; Esc, hủy thao tác hoặc thả ngoài bàn giữ nguyên ván.
- Hộp thoại nguy hiểm chỉ rõ quân địch, tọa độ, quân có thể bị bắt, luật di chuyển và các đích hợp lệ sau nước dự kiến. Click và kéo dùng chung phân tích, gồm cả đồng đội mới bị mở đường tấn công và máy bay hy sinh trong phòng không.
- Máy dễ/vừa, tìm kiếm giới hạn thời gian trong Web Worker.
- 6 bài tập tương tác: Bộ binh, Xe tăng, Pháo, vượt sông, Không quân, Hải quân.
- Gợi ý có đường chỉ trên bàn; cảnh báo nguy cơ bị bắt khi bật trợ giúp.
- Đi lại trước lượt người chơi, xem lại lịch sử, xác nhận trước khi thay ván đang chơi.
- Tự lưu ván, cài đặt và tiến độ học trên thiết bị; xác thực ván lưu bằng cách phát lại nước hợp lệ.
- Việt–Anh, mặc định Việt; sáng/tối; bàn cờ lớn có cuộn ngang trên điện thoại.

Máy dễ chọn trong nhóm nước đánh giá gần nhau. Máy vừa tìm sâu dần tối đa 3 ply trong khoảng 1,4 giây; hiệu quả phụ thuộc thiết bị. Gợi ý không đảm bảo tối ưu. Chuyển sang học/luật hoặc xem lại sẽ tạm ngừng máy; quay về ván sẽ tiếp tục. Không dùng mạng để tính nước.

## GitHub Pages

`.github/workflows/pages.yml` kiểm thử, build, chạy E2E rồi deploy khi push `main`; pull request chỉ kiểm tra/build. Trong GitHub **Settings → Pages → Source**, chọn **GitHub Actions**. Địa chỉ dự kiến sau triển khai thành công: `https://ukduy.github.io/cotulenh/`.

`vite.config.ts` đặt `base: '/cotulenh/'` để CSS, font và worker tải đúng. Nếu đổi repo hoặc dùng domain riêng, đổi `base`. Có workflow không đồng nghĩa website đã publish.

## Cấu trúc

| Đường dẫn                                      | Vai trò                                   |
| ---------------------------------------------- | ----------------------------------------- |
| `src/game/engine.ts`                           | Luật, hành động, an toàn Tư lệnh, kết quả |
| `src/game/search.ts`, `ai.worker.ts`           | Tìm kiếm máy và worker                    |
| `src/game/storage.ts`                          | Phiên bản lưu, xác thực, phát lại         |
| `src/content.ts`                               | Việt–Anh, sổ tay và bài tập               |
| `src/components/Board.tsx`                     | Bàn SVG và thao tác bàn phím              |
| `src/App.tsx`, `src/styles.css`                | Luồng chơi/học/luật và giao diện          |
| `src/game/engine.test.ts`, `tests/app.spec.ts` | Kiểm thử luật và trình duyệt              |
| `.codex/context.md`                            | Context và kết quả xác minh               |

## Dữ liệu và giới hạn

`localStorage` lưu trên đúng trình duyệt/origin; chưa đồng bộ thiết bị, xuất/nhập ván hay chơi online. Xóa dữ liệu trình duyệt sẽ mất ván và tiến độ. Nếu lưu bị chặn, ứng dụng báo và vẫn cho chơi. Font đóng gói local, không gọi Google Fonts hay dịch vụ theo dõi. Chưa có service worker để đảm bảo mở trang hoàn toàn offline.

Mã nguồn theo [MIT](LICENSE). Không sao chép mã nguồn hoặc hình ảnh các trang tham khảo. Font Be Vietnam Pro và thư viện icon giữ giấy phép riêng trong package.

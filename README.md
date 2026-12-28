# Phòng chơi RLC

80 game web nhỏ, mỗi game lấy ý từ một bài vật lí, từ lò xo lớp 6 tới mạch cộng hưởng RLC lớp 12. Bấm vào là chơi, chưa học bài vẫn chơi được.

**Hướng dẫn đầy đủ của mọi game:** https://cuhpvn.github.io/game-vat-ly/huong-dan.html (trong game: bấm Hướng dẫn đầy đủ ở màn đầu, hoặc Dừng rồi Hướng dẫn). Ván đầu của mỗi game có bàn tay chỉ từng bước, muốn xem lại thì bấm "Chỉ tay cho tôi" ở màn đầu hoặc lúc tạm dừng

**Bài học (mục tiêu, nội dung, thí nghiệm, tự kiểm tra):** https://cuhpvn.github.io/game-vat-ly/bai-hoc.html

**Chơi ngay:** https://cuhpvn.github.io/game-vat-ly/

**Chơi không cần mạng:** chạy `npm run build` rồi bấm đúp `choi-ngay/index.html`. Mỗi game là một tệp HTML riêng, tải về khoảng 110 KB, gửi lẻ từng tệp cũng chạy. Trang chọn game cần thêm thư mục `anh/` nằm cạnh.

**Ý tưởng và thị trường (game lấy ý từ đâu, hợp với ai, số liệu có nguồn):** https://cuhpvn.github.io/game-vat-ly/thi-truong.html

**Chế độ dài (giải đố, roguelike, roguelite, idle, mô phỏng):** https://cuhpvn.github.io/game-vat-ly/mo-rong.html

**Hai game nhiều level (20 level mỗi game, có cốt truyện):** [Vệt Sáng](https://cuhpvn.github.io/game-vat-ly/vet-sang.html), uốn đường chạy của đốm sáng trên dao động kí, và [Ba Giọng](https://cuhpvn.github.io/game-vat-ly/ba-giong.html), đẩy tụ và cuộn dây để lọc tiếng loa phường. Mã nằm ở `src/big/`, chương trình tìm màn và đo độ khó ở `tools/`.

**Lịch sử chơi, lưu tiến trình ra tệp:** https://cuhpvn.github.io/game-vat-ly/lich-su.html (cất trong trình duyệt; chỉ gửi số liệu ẩn danh khi người chơi đồng ý)

**Bảng xếp hạng ba game hôm nay:** https://cuhpvn.github.io/game-vat-ly/xep-hang.html. Phần máy chủ nhận số liệu ẩn danh nằm ở [server/](server/README.md)

**Bản chữ:** [bài học và game](docs/bai-hoc-va-game.md), [ý tưởng và thị trường](docs/nghien-cuu-thi-truong.md), [chế độ dài](docs/che-do-dai.md)

## Sửa code

```bash
npm install
npm run dev       # mở http://localhost:5173, sửa là thấy ngay
npm run build     # gộp lại vào choi-ngay/
npm run verify    # kiểm tra kiểu, kiểm thử, build, rồi cho bot chơi trong trình duyệt
```

| Muốn sửa | Mở |
|---|---|
| Tên, ba dòng hướng dẫn ở màn đầu, màu, lời giải thích | `src/games/registry.ts` |
| Hướng dẫn đầy đủ của từng game | `src/games/<tên>/guide.ts`, hai game nhiều level ở `src/big/<tên>/guide.ts`. Khung hiển thị ở `src/guide/`. Kiểm thử giữ cho phím, tên nút và con số trên thanh khớp với game |
| Bàn tay chỉ cách chơi ở ván đầu | `src/games/<tên>/tour.ts`, hai game nhiều level ở `src/big/<tên>/tour.ts`. Mỗi bước gồm lời nhắc, chỗ tay chỉ và lúc nào là làm được. Khung chung ở `src/tour/`. Kiểm thử có một người máy chỉ biết làm theo bàn tay, bước nào nó không qua được là hỏng |
| Luật chơi, độ khó | `src/games/<tên>/sim.ts` |
| Hình vẽ | `src/games/<tên>/view.ts` |
| Menu, HUD, hộp nâng cấp | `src/shell/` |
| Âm thanh | `src/core/audio.ts` |
| Mức "người mới" dùng để đo độ khó | `tests/human.ts` (độ trễ, tốc độ tay, độ run), ngưỡng ở `tests/unit/feel.test.ts` |
| Nội dung, mục tiêu từng bài | `src/lessons/`, rồi `npm run docs` |
| Mỗi game lấy ý từ đâu, điểm riêng gì | `src/games/profiles.ts`, rồi `npm run docs` |
| Số liệu thị trường, nguồn, nhận định | `src/market/data.ts`, rồi `npm run docs` |
| Mốc huy chương đồng, bạc, vàng | `sh scripts/lab-all.sh` đo lại rồi ghi `src/games/medals.ts` |
| Chế độ dài: màn, nâng cấp, sao | `src/games/<tên>/campaign.ts`, khung chung ở `src/core/campaign.ts` và `src/shell/campaign.ts` |
| Giá nâng cấp và màn do máy kiểm | `npx vitest run --config tools/vitest.levels.ts --root . tools/<tên>.lab.ts` |
| Đo một chế độ dài kéo bao lâu | `GAME=giu-nhip HOURS=4 SKILL=0 npx vitest run --config vitest.career.ts tests/career.lab.ts` |
| Phân tích từng hướng, nguồn | `src/longmode/`, rồi `npm run docs` |
| Lịch sử chơi, chấm Hay / Không hợp, lưu ra tệp | `src/games/history.ts`, trang ở `src/history/` |
| Cách chọn game gợi ý, danh sách nên thử trước (`TOP`) | `src/games/recommend.ts`, lối chơi từng game ở `src/games/kind.ts` |
| Tên các trang và thanh đầu trang | `src/shell/bar.ts`. Tiêu đề, thẻ `title` và liên kết đều theo `PAGES`, có kiểm thử giữ cho khớp |
| Bề ngang, cỡ chữ, nút, bảng dùng chung cho các trang | `src/shell/page.css`; trang chữ dài có mục lục thì thêm `src/shell/doc.css` |
| Nền tối và nền sáng: bộ màu, nút đổi, màu bảng chọn trong game | `src/shell/page.css`, `src/shell/look.ts` |
| Gửi số liệu ẩn danh, câu hỏi xin phép, địa chỉ máy chủ | `src/net/`. Lời kể những gì được gửi nằm một chỗ ở `told.ts`; thêm mục thì người đã đồng ý được hỏi lại |
| Bảng xếp hạng, trang xem số liệu | `src/board/`, `src/stats/` |
| Hai game nhiều level: danh sách, khung trang, gửi level nào qua hay bỏ dở | `src/big/list.ts`, `src/big/mount.ts` |
| Máy chủ | `server/`, thử bằng `npm run verify:online` |
| Ba game hôm nay, chuỗi ngày | `src/games/progress.ts` |
| Ảnh ở trang chọn game (`public/anh`) và ảnh hiện ra khi gửi liên kết (`public/xem-truoc`) | `node scripts/thumbs.mjs`, rồi build lại. Thẻ cho Zalo, Facebook ở `scripts/build-standalone.mjs` |
| Điện thoại: tự chuyển sang ngang khi bấm Chơi | `src/shell/turn.ts` |
| Điện thoại: lời hướng dẫn đổi "chuột", "phím" thành "tay", "nút" | `src/shell/words.ts` |
| Điện thoại: chữ nhỏ tự phóng to | `legible` trong `src/shell/view.ts` |

Mỗi game tách làm hai: `sim.ts` là luật chơi thuần, chạy được không cần trình duyệt nên kiểm thử được. `view.ts` chỉ đọc trạng thái rồi vẽ. Thêm `?test=1&seed=42` vào địa chỉ để chạy lại y hệt một ván.

### Thêm một game

1. Viết `src/games/<tên>/sim.ts` và `view.ts`, thêm mục vào `registry.ts`, `profiles.ts` và `src/lessons/`.
2. `npm run pages` để sinh trang HTML và `main.ts`.
3. Viết người chơi giả trong `tests/bots.js`, thêm một dòng vào `tests/cases.ts`, rồi đo độ khó: `sh scripts/lab.sh <tên> [<tên> ...]` (các game đo song song).
4. Thêm khoảnh khắc chụp ảnh vào `scripts/thumbs.mjs`, build, chạy `node scripts/thumbs.mjs <tên>`, build lại.

Kiểm thử `complete.test.ts` sẽ báo nếu game nào còn thiếu bài học, hồ sơ, ảnh hay người chơi giả.

Đẩy lên nhánh `main` thì GitHub Actions tự kiểm thử, build và cập nhật trang chơi.

Cấu trúc và vài tệp nền (vòng lặp 60 Hz, RNG có seed, EventBus, SafeStorage, âm thanh ZzFX) lấy và chỉnh từ [vibe-webgame-template](https://github.com/CUHPVN/vibe-webgame-template), giấy phép MIT.

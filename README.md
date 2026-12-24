# Phòng chơi RLC

9 prototype game web, mỗi game lấy ý từ một bài thực hành liên quan đến dao động điện từ trong mạch RLC, từ lớp 7 tới tài liệu Bài 4.

**Chơi ngay:** https://cuhpvn.github.io/game-vat-ly/

**Chơi không cần mạng:** chạy `npm run build` rồi bấm đúp `choi-ngay/index.html`. Mỗi game là một tệp HTML riêng khoảng 100 KB, gửi lẻ từng tệp cũng chạy.

**Danh sách bài và ý tưởng từng game:** [docs/bai-hoc-va-game.md](docs/bai-hoc-va-game.md)

## Sửa code

```bash
npm install
npm run dev       # mở http://localhost:5173, sửa là thấy ngay
npm run build     # gộp lại vào choi-ngay/
npm run verify    # kiểm tra kiểu, kiểm thử, build, rồi cho bot chơi trong trình duyệt
```

| Muốn sửa | Mở |
|---|---|
| Tên, hướng dẫn, màu, lời giải thích | `src/games/registry.ts` |
| Luật chơi, độ khó | `src/games/<tên>/sim.ts` |
| Hình vẽ | `src/games/<tên>/view.ts` |
| Menu, HUD, hộp nâng cấp | `src/shell/` |
| Âm thanh | `src/core/audio.ts` |
| Mức "người mới" dùng để đo độ khó | `tests/human.ts` (độ trễ, tốc độ tay, độ run), ngưỡng ở `tests/unit/feel.test.ts` |
| Ảnh ở trang chọn game | `node scripts/thumbs.mjs`, rồi build lại |

Mỗi game tách làm hai: `sim.ts` là luật chơi thuần, chạy được không cần trình duyệt nên kiểm thử được. `view.ts` chỉ đọc trạng thái rồi vẽ. Thêm `?test=1&seed=42` vào địa chỉ để chạy lại y hệt một ván.

Đẩy lên nhánh `main` thì GitHub Actions tự kiểm thử, build và cập nhật trang chơi.

Cấu trúc và vài tệp nền (vòng lặp 60 Hz, RNG có seed, EventBus, SafeStorage, âm thanh ZzFX) lấy và chỉnh từ [vibe-webgame-template](https://github.com/CUHPVN/vibe-webgame-template), giấy phép MIT.

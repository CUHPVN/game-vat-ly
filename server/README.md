# Máy chủ số liệu và xếp hạng

Chạy trên Cloudflare Workers, lưu vào D1 (SQLite của Cloudflare). Trang game chỉ gửi khi người chơi đã bấm Đồng ý.

## Lưu gì

| Bảng | Có gì | Giữ bao lâu |
|---|---|---|
| `players` | mã băm của một số ngẫu nhiên, biệt danh máy bốc (ba con số), mã nhóm | 180 ngày từ lần chơi cuối |
| `plays` | game, màn hoặc level, lúc chơi, số giây, điểm, huy chương, vào từ đâu | 180 ngày |
| `votes` | Hay hoặc Không hợp | theo người chơi |
| `scores` | điểm cao nhất của ba game mỗi ngày | 60 ngày |

Không có tên thật, email, trường lớp, địa chỉ mạng. Người chơi tự xoá được ở trang Lịch sử chơi.

## Chạy thử trên máy

Tạo tệp `server/.dev.vars` (không đưa lên git) với hai dòng: `STATS_KEY="..."` và `ORIGINS="*"`.

```bash
cd server
npm install
npm run db:local
npm run dev            # http://127.0.0.1:8787
cd .. && npm run build && npm run verify:online
```

Mở một trang với `?server=http://127.0.0.1:8787` để trang đó nói chuyện với máy chủ trên máy.

## Đưa lên Cloudflare

```bash
cd server
npx wrangler login                     # chủ tài khoản tự bấm cho phép
npx wrangler d1 create rlc-so-lieu     # chép database_id vào wrangler.jsonc
npm run db:remote
npm run deploy                         # in ra địa chỉ https://rlc-so-lieu.<tên>.workers.dev
npx wrangler secret put STATS_KEY      # tự đặt khoá để xem trang so-lieu.html
```

Rồi điền địa chỉ đó vào `SERVER` trong `src/net/net.ts` và đẩy lên `main`.

## Việc hay cần

- Xoá một điểm gian: `npx wrangler d1 execute rlc-so-lieu --remote --command "DELETE FROM scores WHERE day='2027-01-01' AND p=999999"`
- Đổi khoá xem số liệu: chạy lại `npx wrangler secret put STATS_KEY`.
- Bảng xếp hạng chỉ chặn điểm vô lí (quá 12 lần mốc vàng, ván dưới 5 giây). Người rành kĩ thuật vẫn gửi điểm giả được.

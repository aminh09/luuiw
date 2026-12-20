# Kiểm tra tương đồng trả phí

Ứng dụng web hiển thị trạng thái tạm đóng cho đến khi chức năng được bật trên Vercel. GitHub Pages tiếp tục phục vụ trang tĩnh. Phần thanh toán và đối chiếu dùng chức năng máy chủ ở `/api/similarity`.

## Cấu hình vận hành

1. Kết nối kênh thanh toán payOS với tài khoản nhận tiền của chủ Luuiw. Cài `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY` trong môi trường máy chủ.
2. Cấu hình tài khoản Copyleaks và kiểm tra thử bằng tài liệu tiếng Việt có nguồn đối chiếu đã biết. Dùng `COPYLEAKS_EMAIL` và `COPYLEAKS_API_KEY`. Các kết quả do Copyleaks sandbox trả về là dữ liệu mô phỏng.
3. Tạo kho Upstash Redis và cài `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`. Kho lưu đơn, mã giao dịch và kết quả tóm tắt trong 30 ngày. Mã nguồn Luuiw chỉ chuyển văn bản tới Copyleaks trong lượt đã thanh toán và đã có sự đồng ý của người dùng.
4. Cài `SIMILARITY_ORIGIN` bằng origin Vercel đã đăng ký. Đặt `SIMILARITY_PRICE_VND` theo chi phí đã xác nhận. Giá 29.000đ là mức dự kiến trong cấu hình mẫu.
5. Khi tài khoản nhận tiền, dữ liệu tham chiếu, giá và quyền xử lý tài liệu đã xác nhận, đặt `COPYLEAKS_SANDBOX=false` và `SIMILARITY_ENABLED=true`. Cài khóa trên môi trường máy chủ. Chỉ biến cấu hình Google Apps Script của form đăng ký dùng tiền tố `VITE_`.

## Luồng người dùng và xử lý sự cố

- Dùng tệp văn bản UTF-8 (.txt), từ 30 đến 3.000 từ và tối đa 48 KB. Máy chủ kiểm tra thanh toán trực tiếp với payOS rồi mới nhận văn bản.
- Copyleaks nhận một mã quét cố định cho mỗi lượt. Khi gửi gián đoạn, khách có thể chọn lại cùng văn bản để thử tiếp bằng mã đơn hiện tại.
- Với lỗi xử lý đã được Copyleaks xác nhận, khách nêu mã đơn cho Luuiw. Đối chiếu giao dịch trong payOS và xử lý hoàn tiền qua kênh thanh toán đã thống nhất. Website hiện tạo yêu cầu hỗ trợ, còn chủ Luuiw thực hiện khoản hoàn tiền.
- Kết quả hiển thị tỷ lệ tương đồng và tối đa 20 liên kết công khai. URL riêng của đơn cho phép mở lại trong 30 ngày.
- Khi phát hành, kiểm tra trạng thái không có tín hiệu mở bán nếu thiếu cấu hình. Bộ kiểm thử có nhà cung cấp mô phỏng cho luồng thanh toán, callback thành công, thử lại, và lỗi xử lý.

Tham khảo [payOS API](https://payos.vn/docs/api/), [Copyleaks Submit File](https://docs.copyleaks.com/reference/actions/authenticity/submit-file) và [Upstash Redis REST](https://upstash.com/docs/redis/features/restapi).

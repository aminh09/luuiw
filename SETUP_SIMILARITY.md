# Kiểm tra tương đồng trả phí

Ứng dụng web hiển thị trạng thái tạm đóng cho đến khi chức năng được bật trên Vercel. GitHub Pages tiếp tục phục vụ trang tĩnh. Phần thanh toán và đối chiếu dùng chức năng máy chủ ở `/api/similarity`.

## Cấu hình vận hành

1. Kết nối kênh thanh toán payOS với tài khoản nhận tiền của chủ Luuiw. Cài `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY` trong môi trường máy chủ.
2. Cấu hình tài khoản Copyleaks bằng `COPYLEAKS_EMAIL` và `COPYLEAKS_API_KEY`. Chạy các ca kiểm tra tiếng Việt bên dưới trước khi mở bán. Copyleaks sandbox trả dữ liệu mô phỏng, dùng để kiểm tra tích hợp.
3. Tạo kho Upstash Redis và cài `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`. Kho lưu đơn, mã giao dịch và kết quả tóm tắt trong 30 ngày. Mã nguồn Luuiw chỉ chuyển văn bản tới Copyleaks trong lượt đã thanh toán và đã có sự đồng ý của người dùng.
4. Cài `SIMILARITY_ORIGIN` bằng origin Vercel đã đăng ký. Đặt `SIMILARITY_PRICE_VND` theo chi phí đã xác nhận. Giá 29.000đ là mức dự kiến trong cấu hình mẫu.
5. Khi tài khoản nhận tiền, dữ liệu tham chiếu, giá và quyền xử lý tài liệu đã xác nhận, đặt `COPYLEAKS_SANDBOX=false` và `SIMILARITY_ENABLED=true`. Cài khóa trên môi trường máy chủ. Chỉ biến cấu hình Google Apps Script của form đăng ký dùng tiền tố `VITE_`.

## Luồng người dùng và xử lý sự cố

- Dùng DOCX, PDF có thể chọn chữ, TXT UTF-8 hoặc dán văn bản. Trình duyệt đọc tệp tối đa 5 MB và hiển thị nội dung trước khi khách trả phí. Phần văn bản gửi đi từ 30 đến 3.000 từ tính theo khoảng trắng và tối đa 48 KB. PDF scan ảnh cần bản đã nhận dạng chữ để kiểm tra đầy đủ nội dung.
- Khi tạo đơn, Luuiw nhận dấu vân tay của văn bản xem trước và số từ. Máy chủ xác minh thanh toán trực tiếp với payOS trước khi nhận đúng văn bản đó để chuyển cho Copyleaks.
- Copyleaks nhận một mã quét cố định cho mỗi lượt. Khi gửi gián đoạn, khách có thể chọn lại cùng văn bản để thử tiếp bằng mã đơn hiện tại.
- Với lỗi xử lý đã được Copyleaks xác nhận, khách nêu mã đơn cho Luuiw. Đối chiếu giao dịch trong payOS và xử lý hoàn tiền qua kênh thanh toán đã thống nhất. Website hiện tạo yêu cầu hỗ trợ, còn chủ Luuiw thực hiện khoản hoàn tiền.
- Kết quả hiển thị tỷ lệ do Copyleaks trả về, số từ đã đọc, các nhóm trùng khớp và tối đa 20 liên kết công khai. Số từ và các nhóm khớp xuất hiện khi nhà cung cấp trả đủ dữ liệu. URL riêng của đơn cho phép mở lại trong 30 ngày.
- Khi phát hành, kiểm tra trạng thái không có tín hiệu mở bán nếu thiếu cấu hình. Bộ kiểm thử có nhà cung cấp mô phỏng cho luồng thanh toán, callback thành công, thử lại, và lỗi xử lý.

## Nghiệm thu kết quả tiếng Việt

Dùng văn bản mẫu hoặc tài liệu có quyền xử lý. Giữ tác giả và liên kết gốc trong phiếu kiểm tra. Lưu báo cáo tổng hợp và mã scan để có thể so sánh lại kết quả của nhà cung cấp.

| Ca thử | Điều kiện kiểm tra |
| --- | --- |
| **Có đoạn chép nguyên văn** | Chọn hai nguồn tiếng Việt công khai đã được lập chỉ mục. Chèn một đoạn nguyên văn từ mỗi nguồn vào bài mẫu. Báo cáo phải có liên kết nguồn gốc hoặc bản sao công khai có đúng đoạn đang thử. |
| **Có trích dẫn đúng** | Giữ một đoạn trích cùng tên tác giả và nguồn. Giao diện phải hiển thị phần tương đồng với hướng dẫn xem lại ngữ cảnh trích dẫn. |
| **Bài tự viết** | Dùng một bài chưa công bố do người kiểm thử tự viết. Mở từng liên kết nếu có kết quả và ghi nhận những nguồn có thực sự chứa câu được đối chiếu. |
| **Cùng bài ở ba định dạng** | Dùng cùng nội dung ở DOCX, PDF có chữ và TXT. So phần xem trước, dấu tiếng Việt và các đoạn có nguồn. Nếu bản xem trước lệch, sửa văn bản trước khi tạo đơn. |
| **PDF scan ảnh** | Tệp không có lớp chữ phải được báo rõ. Giao diện không tạo đơn khi phần xem trước không có văn bản hợp lệ. |

Tỷ lệ tương đồng phụ thuộc vào kho nguồn, phạm vi quét và cách nhà cung cấp phân loại. Dùng kết quả cùng nguồn gốc và cách trích dẫn để đánh giá bài.

Tham khảo [payOS API](https://payos.vn/docs/api/), [Copyleaks Submit File](https://docs.copyleaks.com/reference/actions/authenticity/submit-file) và [Upstash Redis REST](https://upstash.com/docs/redis/features/restapi).

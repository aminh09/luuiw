export const sampleContent: Record<string, { heading: string; text: string }[]> = {
  'word-report': [
    { heading: 'Đề tài', text: 'Không gian tự học của sinh viên. Câu hỏi chính là sinh viên chọn học ở đâu và vì sao họ chọn nơi đó?' },
    { heading: 'Bố cục báo cáo', text: 'Trang bìa → Tóm tắt → Giới thiệu → Phương pháp → Kết quả → Thảo luận → Tài liệu tham khảo → Phụ lục.' },
    { heading: 'Đoạn kết quả mẫu', text: 'Trong bộ dữ liệu giả lập gồm 40 lượt trả lời, 18 lượt chọn thư viện (45%), 14 lượt chọn học tại nhà (35%) và 8 lượt chọn nơi khác (20%). Thư viện là lựa chọn phổ biến nhất trong nhóm khảo sát minh họa.' },
    { heading: 'Trước khi nộp', text: 'Thay số liệu giả lập bằng dữ liệu đã thu thập. Đặt tên và nguồn dưới từng hình. Giải thích giới hạn của mẫu khảo sát và kiểm tra xem mọi nguồn trích dẫn đều có trong danh mục.' },
  ],
  'research-slides': [
    { heading: 'Slide 1 · Nêu câu hỏi', text: 'Sinh viên chọn nơi tự học dựa trên tiêu chí nào? Mở đầu bằng một câu hỏi rồi giới thiệu phạm vi khảo sát.' },
    { heading: 'Slide 2 · Mô tả phương pháp', text: 'Nêu nhóm người trả lời, khoảng thời gian lấy mẫu và câu hỏi khảo sát. Đưa chi tiết bảng hỏi vào phụ lục.' },
    { heading: 'Slide 3 · Trình bày một kết quả', text: 'Dùng biểu đồ cột ngang gồm ba nhóm: thư viện 45%, ở nhà 35%, nơi khác 20%. Ghi trên slide rằng số liệu là minh họa.' },
    { heading: 'Slide 4 · Kết luận', text: 'Nhắc lại một phát hiện chính, nêu giới hạn về cỡ mẫu và đề xuất nội dung có thể kiểm chứng ở lần khảo sát tiếp theo.' },
  ],
  'uml-erd': [
    { heading: 'Bài toán thư viện', text: 'Thư viện cần lưu sinh viên, từng cuốn sách và lịch sử mượn trả. Mỗi phiếu ghi lại một lượt mượn của một người đối với một cuốn.' },
    { heading: 'Thực thể', text: 'SinhVien(maSinhVien, hoTen), CuonSach(maCuon, tuaSach), PhieuMuon(maPhieu, maSinhVien, maCuon, ngayMuon, hanTra, ngayTra).' },
    { heading: 'Quan hệ', text: 'Sinh viên có thể có nhiều phiếu mượn. Một cuốn sách xuất hiện trong nhiều phiếu theo thời gian, với tối đa một phiếu đang mở tại một thời điểm.' },
    { heading: 'Kịch bản kiểm thử', text: 'Tạo phiếu khi cuốn sách có sẵn. Từ chối tạo thêm phiếu cùng cuốn khi phiếu cũ chưa trả. Ghi ngày trả và kiểm tra cuốn xuất hiện lại trong danh sách có sẵn.' },
  ],
  'student-website': [
    { heading: 'Mục tiêu', text: 'Một website nhỏ để sinh viên xem danh sách đầu việc theo môn và đánh dấu khi hoàn thành.' },
    { heading: 'Dữ liệu đầu việc', text: 'Mỗi đầu việc gồm tên, môn học, hạn hoàn thành và trạng thái. Khi danh sách rỗng, hiển thị nút thêm việc đầu tiên ngay trong vùng nội dung.' },
    { heading: 'Luồng cơ bản', text: 'Tạo đầu việc → Lọc theo môn → Đánh dấu hoàn thành. Trên điện thoại, mỗi đầu việc là một hàng có thể chạm được; trên màn hình rộng, có thể dùng bảng.' },
    { heading: 'Tiêu chí hoàn thành', text: 'Bàn phím dùng được mọi nút; dữ liệu vẫn hiển thị sau khi tải lại; tiêu đề dài tự xuống dòng; trạng thái rỗng giải thích cách thêm đầu việc.' },
  ],
  'student-cv': [
    { heading: 'Nguyễn An · Hồ sơ mẫu', text: 'Sinh viên năm ba quan tâm thực tập phân tích dữ liệu. Thêm email và liên kết hồ sơ thực của bạn khi chỉnh mẫu.' },
    { heading: 'Dự án học tập', text: 'Phân tích dữ liệu mượn sách. Chuẩn hóa ngày tháng của dữ liệu nguồn, tạo truy vấn SQL theo tháng và dùng Excel trình bày nhóm sách được mượn nhiều nhất.' },
    { heading: 'Học vấn và kỹ năng', text: 'Ghi ngành học, thời gian dự kiến tốt nghiệp và các kỹ năng liên quan tới vị trí. Có thể ghi Excel, SQL và trực quan hóa nếu bạn có dự án minh họa.' },
    { heading: 'Khi gửi hồ sơ', text: 'Gắn liên kết bản trình bày, kho mã hoặc tệp được phép chia sẻ. Kiểm tra liên kết bằng cửa sổ ẩn danh và xuất CV một trang thành PDF.' },
  ],
  'excel-analysis': [
    { heading: 'Cấu trúc tệp', text: 'Sheet DuLieu gồm MaPhanHoi, DiaDiem và ThoiLuongPhut. Sheet TongHop có số lượt theo địa điểm, tỷ lệ và biểu đồ cột.' },
    { heading: 'Dữ liệu giả lập', text: 'Thư viện: 18 lượt (45%). Ở nhà: 14 lượt (35%). Nơi khác: 8 lượt (20%). Tổng: 40 lượt (100%).' },
    { heading: 'Công thức mẫu', text: 'Nếu cột B ở sheet DuLieu là địa điểm, đếm từ khóa trong ô A2 bằng =COUNTIF(DuLieu!B:B,A2). Chia lượt ở ô B2 cho tổng các lượt bằng =B2/SUM($B$2:$B$4).' },
    { heading: 'Kiểm tra kết quả', text: 'Đối chiếu tổng với số phản hồi hợp lệ, bỏ khoảng trắng cuối chữ và thống nhất cách nhập tên địa điểm trước khi lập bảng.' },
  ],
  'research-outline': [
    { heading: 'Tên đề tài dự kiến', text: 'Mối liên hệ giữa thời lượng di chuyển và mức độ tham gia học nhóm của sinh viên.' },
    { heading: 'Câu hỏi và giả thuyết', text: 'Sinh viên mất nhiều thời gian di chuyển hơn có tham gia ít buổi học nhóm trực tiếp hơn không? Ghi giả thuyết trước khi thu thập dữ liệu.' },
    { heading: 'Biến đo lường', text: 'Thời lượng di chuyển một chiều tính bằng phút. Mức độ tham gia tính bằng số buổi học nhóm trực tiếp trong bốn tuần gần nhất.' },
    { heading: 'Phạm vi và đạo đức nghiên cứu', text: 'Nêu cách mời người tham gia, thông báo việc tham gia tự nguyện và tránh thu địa chỉ cụ thể nếu mục tiêu chỉ cần thời gian di chuyển.' },
  ],
  'study-notes': [
    { heading: 'Mục tiêu ôn tập', text: 'Sau buổi ôn, giải thích được khóa chính, khóa ngoại và cách dùng chúng để bảo đảm một phiếu mượn tham chiếu tới sinh viên hợp lệ.' },
    { heading: 'Ghi chú theo câu hỏi', text: 'Khóa chính phân biệt các dòng trong bảng bằng cách nào? Khi nào cần khóa ngoại? Điều gì xảy ra khi xóa dòng đang được tham chiếu?' },
    { heading: 'Bài tập tự trả lời', text: 'Vẽ hai bảng SinhVien và PhieuMuon, đánh dấu khóa chính, sau đó thêm khóa ngoại để biểu diễn quan hệ một-nhiều.' },
    { heading: 'Tự kiểm tra', text: 'Thử giải thích bằng ví dụ trong một phút. Nếu còn vướng, xác định chỗ chưa hiểu và viết thêm một câu hỏi cụ thể để hỏi lại.' },
  ],
}

export const processSteps = [
  {
    title: 'Gửi yêu cầu',
    description: 'Bạn gửi đề bài, mục tiêu và đường dẫn tài liệu đang có.',
  },
  {
    title: 'Kiểm tra và làm rõ',
    description: 'Luuiw đọc yêu cầu và liên hệ để hỏi những điểm còn thiếu.',
  },
  {
    title: 'Thống nhất phạm vi',
    description: 'Hai bên chốt đầu việc, thời gian, giá và số lần chỉnh sửa.',
  },
  {
    title: 'Thực hiện',
    description: 'Công việc được triển khai theo phạm vi và mốc thời gian đã chốt.',
  },
  {
    title: 'Xem trước và phản hồi',
    description: 'Bạn nhận bản xem trước và phản hồi trong phạm vi đã thống nhất.',
  },
  {
    title: 'Bàn giao',
    description: 'Luuiw hoàn thiện và gửi đủ sản phẩm cùng hướng dẫn cần thiết.',
  },
]

export const faqs: { question: string; answer: string; action?: { label: string; path: string } }[] = [
  {
    question: 'Thời gian phản hồi là bao lâu?',
    answer:
      'Luuiw tiếp nhận liên hệ trong khoảng 8:00–24:00. Thời gian trả lời thực tế phụ thuộc thời điểm và khối lượng yêu cầu, nhưng các yêu cầu mới sẽ được kiểm tra sớm nhất có thể.',
  },
  {
    question: 'Làm sao gửi đề bài?',
    answer:
      'Chọn dịch vụ, ghi phần bạn cần hỗ trợ và hạn nộp. Nếu có đề bài hoặc bản nháp trên Google Drive hay Figma, bạn có thể thêm liên kết vào form. Luuiw xem thông tin rồi phản hồi qua kênh bạn chọn.',
    action: { label: 'Mở form đăng ký', path: '#gui-yeu-cau' },
  },
  {
    question: 'Luuiw báo giá như thế nào?',
    answer:
      'Luuiw báo giá sau khi xem đề bài, phần bạn đã có và thời hạn. Bạn có thể dùng công cụ dự toán để lấy một khoảng tham khảo trước khi gửi yêu cầu.',
    action: { label: 'Dùng công cụ dự toán', path: 'cong-cu/du-toan/' },
  },
  {
    question: 'Có nhận yêu cầu gấp không?',
    answer:
      'Có thể, tùy lịch và phạm vi công việc. Hãy ghi rõ thời hạn trong form; Luuiw chỉ nhận khi có thể bảo đảm phạm vi đã thống nhất.',
  },
  {
    question: 'Có được chỉnh sửa không?',
    answer:
      'Có. Số lần và phạm vi chỉnh sửa được thống nhất trước khi bắt đầu để hai bên có kỳ vọng rõ ràng.',
  },
  {
    question: 'Thông tin và tài liệu có được bảo mật không?',
    answer:
      'Luuiw chỉ dùng thông tin để tiếp nhận và thực hiện yêu cầu, không bán dữ liệu. Link tài liệu và nội dung yêu cầu được xem là thông tin riêng tư.',
  },
  {
    question: 'Website có làm hộ bài thi không?',
    answer:
      'Không. Luuiw không làm hộ bài thi, không giả mạo danh tính và có thể từ chối yêu cầu vi phạm quy định học thuật.',
  },
  {
    question: 'Thanh toán dịch vụ hỗ trợ học tập như thế nào?',
    answer:
      'Sau khi thống nhất phạm vi, thời hạn và báo giá, Luuiw sẽ trao đổi với bạn về cách thanh toán và các mốc thanh toán.',
  },
  {
    question: 'Rà soát cách viết có mất phí không?',
    answer:
      'Công cụ rà soát cách viết, tính GPA, tạo trích dẫn, ước tính thời lượng và dự toán đều miễn phí. Rà soát cách viết tìm các chỗ cần xem lại ngay trên thiết bị. Dịch vụ đối chiếu với nguồn trực tuyến có trang riêng để xem trạng thái nhận đơn.',
    action: { label: 'Thử rà soát cách viết', path: 'cong-cu/ra-soat-van-ban/' },
  },
]

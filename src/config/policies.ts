export type PolicyType = 'privacy' | 'terms'

type Policy = {
  title: string
  description: string
  sections: { heading: string; text: string }[]
}

export const contactEmail = 'le1420445@gmail.com'

export const policies: Record<PolicyType, Policy> = {
  privacy: {
    title: 'Chính sách quyền riêng tư',
    description: 'Cách Luuiw sử dụng thông tin bạn gửi khi đăng ký dịch vụ hoặc sử dụng các công cụ trên website.',
    sections: [
      {
        heading: 'Thông tin khi gửi yêu cầu',
        text: 'Form nhận họ tên, email hoặc số điện thoại, dịch vụ bạn quan tâm, mô tả, thời hạn, ngân sách, cách liên hệ và liên kết tài liệu bạn cung cấp. Form gửi thêm thông tin cơ bản về trình duyệt để hỗ trợ tiếp nhận.',
      },
      {
        heading: 'Tiếp nhận và xử lý yêu cầu',
        text: 'Luuiw dùng thông tin để trao đổi, báo giá, thực hiện yêu cầu và gửi thông báo liên quan. Khi bạn gửi form, Google Apps Script lưu yêu cầu vào Google Sheets và gửi email thông báo. Nếu bạn chọn liên hệ qua Zalo hoặc Messenger, nền tảng đó xử lý nội dung trao đổi theo chính sách của họ.',
      },
      {
        heading: 'Tài liệu bạn chia sẻ',
        text: 'Chỉ gửi tài liệu bạn có quyền chia sẻ. Với liên kết riêng tư, hãy cấp quyền xem cho người cần xử lý và tránh đưa mật khẩu, thông tin định danh hoặc dữ liệu nhạy cảm vào nội dung form.',
      },
      {
        heading: 'Rà soát và kiểm tra tương đồng',
        text: 'Công cụ rà soát cách viết miễn phí xử lý văn bản ngay trong trình duyệt. Khi dịch vụ đối chiếu nguồn trực tuyến mở nhận đơn, payOS xử lý giao dịch và Copyleaks nhận văn bản sau khi bạn đồng ý gửi. Liên kết báo cáo có thể dùng để xem lại kết quả trong 30 ngày, vì vậy hãy giữ liên kết riêng.',
      },
      {
        heading: 'Xem, sửa hoặc xóa thông tin',
        text: 'Gửi yêu cầu qua email bên dưới và đính kèm mã yêu cầu nếu có. Luuiw có thể cần xác minh bạn là người đã gửi thông tin trước khi xử lý.',
      },
    ],
  },
  terms: {
    title: 'Điều khoản dịch vụ',
    description: 'Phạm vi hỗ trợ học tập và cách Luuiw thống nhất báo giá, thời hạn, bàn giao và chỉnh sửa.',
    sections: [
      {
        heading: 'Phạm vi dịch vụ',
        text: 'Luuiw hỗ trợ hướng dẫn học tập, trình bày tài liệu và hoàn thiện kỹ thuật theo phạm vi thống nhất. Luuiw không làm hộ bài thi, giả mạo danh tính hoặc cam kết điểm số.',
      },
      {
        heading: 'Báo giá và thời hạn',
        text: 'Mức dự toán trên website dùng để tham khảo. Sau khi xem đề bài và tài liệu, hai bên thống nhất phạm vi, sản phẩm bàn giao, giá, thời hạn, cách thanh toán và số lần chỉnh sửa trước khi bắt đầu.',
      },
      {
        heading: 'Bàn giao và chỉnh sửa',
        text: 'Bạn có thể phản hồi về bản bàn giao trong phạm vi đã thống nhất. Nếu phát sinh hạng mục mới, hai bên trao đổi lại về thời gian và chi phí trước khi thực hiện.',
      },
      {
        heading: 'Trách nhiệm về tài liệu',
        text: 'Bạn cần có quyền sử dụng và chia sẻ các tài liệu gửi cho Luuiw. Hãy xem lại sản phẩm trước khi sử dụng và tuân thủ quy định của trường hoặc đơn vị tiếp nhận.',
      },
      {
        heading: 'Yêu cầu Luuiw có thể từ chối',
        text: 'Luuiw có thể từ chối yêu cầu vi phạm pháp luật hoặc quy định học thuật, có dấu hiệu gian lận hay vượt quá thời gian và khả năng đáp ứng.',
      },
    ],
  },
}

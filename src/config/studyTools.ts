export const studyTools = [
  { tab: 'plagiarism', slug: 'ra-soat-van-ban', title: 'Rà soát cách viết', description: 'Xem lại câu dài, mẫu diễn đạt chung và số liệu có thể cần dẫn nguồn. Văn bản được xử lý ngay trong trình duyệt.' },
  { tab: 'gpa', slug: 'gpa', title: 'Tính điểm GPA', description: 'Tính trung bình theo tín chỉ với điểm chữ hệ 4, điểm hệ 10 đã nhập và dự báo điểm cần đạt.' },
  { tab: 'citation', slug: 'trich-dan', title: 'Tạo trích dẫn', description: 'Tạo bản nháp trích dẫn APA 7, IEEE hoặc Harvard từ thông tin tác giả, năm, tạp chí và DOI.' },
  { tab: 'speech', slug: 'thuyet-trinh', title: 'Ước tính thời lượng thuyết trình', description: 'Nhập kịch bản để ước tính thời gian đọc, thời gian nói và số slide tham khảo.' },
  { tab: 'estimator', slug: 'du-toan', title: 'Dự toán chi phí hỗ trợ học tập', description: 'Xem khoảng giá và thời gian tham khảo theo dịch vụ, mức độ phức tạp và mức độ gấp.' },
] as const

export type StudyToolTab = typeof studyTools[number]['tab']

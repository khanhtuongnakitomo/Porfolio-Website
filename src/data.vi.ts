/**
 * Vietnamese text for everything in data.ts. Same order and ids as the English; only text lives here
 * (images, links, numbers and kinds come from data.ts). Technical terms and event names stay in English,
 * as they are usually written in Vietnamese tech writing.
 */
export const VI_CONTENT = {
  profile: {
    name: 'Huỳnh Khánh Tường',
    firstName: 'Tường',
    role: 'Lập trình viên AI và backend',
    city: 'TP. Hồ Chí Minh',
    location: 'TP. Hồ Chí Minh, Việt Nam',
    availability: 'Đang tìm vị trí thực tập',
    languages: ['tiếng Việt', 'tiếng Anh'],
    intro:
      'Mình thích tạo ra mọi thứ, và mình muốn những gì mình làm giúp ngày của ai đó tốt hơn một chút. Mình tò mò bẩm sinh: khi có gì đó không chạy, mình muốn biết vì sao, và mình làm tới khi nó chạy được. Ước mơ của mình là làm ra công nghệ đến được với những người thường bị bỏ lại phía sau, và dành cả sự nghiệp để làm những thứ có ích.',
    bio: [
      'Mình đang học năm hai ngành Khoa học Máy tính ở TP. Hồ Chí Minh. Gần hết năm nhất, mình học theo cách mà phần lớn sinh viên vẫn học: lên lớp, làm bài tập và đi thi.',
      'Rồi năm 2026 mình tham gia hackathon đầu tiên. Mình biết rất ít về những gì cả nhóm cần, nên vừa làm vừa học, và đến cuối tuần thì nhóm có một sản phẩm chạy được. Mình muốn có lại cảm giác đó.',
      'Hackathon này dẫn đến hackathon khác, và mỗi lần lại đẩy mình vào một thứ chưa từng làm: backend bằng FastAPI và Express, mô hình YOLO chạy trên Jetson, các AI agent nối với nhau bằng LangGraph, và một server vLLM được tinh chỉnh để trả lời nhanh hơn trên GPU.',
      'Hackathon dạy mình nhanh hơn bất cứ thứ gì khác. Có hạn chót gấp, có bài toán thật và có một đội cần phần việc của mình chạy được. Giữa các cuộc thi, mình vẫn tự học thêm, như tìm kiếm kết hợp trên văn bản pháp luật tiếng Việt và làm cho một mô hình ngôn ngữ nhỏ chạy rẻ hơn.',
    ],
  },

  skills: [
    { title: 'Ngôn ngữ', note: 'Những gì mình viết hằng ngày' },
    { title: 'Backend và dữ liệu', note: 'API và nơi dữ liệu nằm' },
    { title: 'AI và học máy', note: 'Mô hình, agent và triển khai' },
    { title: 'Frontend và công cụ', note: 'Giao diện và phát hành' },
  ],

  projects: {
    alodi: {
      tagline: 'Cứu các đơn giao hàng thất bại',
      when: '31/10/2026',
      role: 'Kỹ sư AI ứng dụng, nhóm bốn người',
      prize: { result: 'Giải Ba', event: 'Sea × OpenAI Regional Codex Hackathon Vietnam' },
      summary:
        'Khi một đơn giao thất bại, shipper chỉ cần chạm một lần để mở cuộc trò chuyện, rồi đến cuộc gọi thoại AI tới người mua sau khi họ đồng ý. Câu trả lời được chuyển thành khung giờ giao, điểm nhận và người nhận cho lần giao tiếp theo.',
      outcome: '255 bài kiểm thử tự động chạy qua trên 4.000 đơn hàng mô phỏng.',
      blocks: [
        { label: 'Shipper chạm', sub: 'Báo giao hàng thất bại' },
        { label: 'Chat và gọi thoại', sub: 'Người mua đồng ý trước' },
        { label: 'Câu trả lời có cấu trúc', sub: 'Giờ, nơi, người nhận' },
        { label: 'Quy tắc backend', sub: 'Trường hợp chưa rõ chuyển cho người' },
        { label: 'Lần giao tiếp theo', sub: 'Shipper thấy kế hoạch mới' },
      ],
      spec: [
        ['Backend', 'FastAPI với các quy tắc giới hạn những gì mô hình được thay đổi'],
        ['AI', 'OpenAI cho giọng nói, chuyển giọng nói thành chữ và structured outputs'],
        ['Kiểm thử', '255 bài tự động, chạy trên 4.000 đơn hàng mô phỏng'],
        ['Thực hiện', 'Một ngày, 31/10/2026, tại Shopee Việt Nam'],
      ],
      note: 'Mô hình đề xuất thay đổi. Quy tắc quyết định có thực hiện hay không.',
    },
    enablecode: {
      tagline: 'Học lập trình không cần dùng tay',
      when: 'Tháng 4 đến tháng 8/2026',
      role: 'Lập trình viên backend, nhóm năm người',
      prize: { result: 'Giải Nhất', event: 'Fessior DevCamp 2026: Prometheus' },
      summary:
        'Nền tảng học lập trình bằng khối lệnh cho người khuyết tật tay. Người học di chuyển con trỏ bằng đầu, nhấp chuột bằng miệng, và đăng nhập bằng khuôn mặt thay vì gõ mật khẩu.',
      outcome: 'Đã thử nghiệm với người khuyết tật tay; dự án cũng được gửi đến UNESCO Youth Hackathon 2026.',
      blocks: [
        { label: 'Webcam', sub: 'Điểm mốc khuôn mặt, hiệu chỉnh 9 điểm' },
        { label: 'Không gian Blockly', sub: 'Bài học ghép từ khối lệnh' },
        { label: 'Đăng nhập bằng khuôn mặt', sub: 'InsightFace trên ONNX' },
        { label: 'Express API', sub: 'Quyền cho học viên, giáo viên, quản trị' },
        { label: 'MongoDB Atlas', sub: 'Vector search để khớp khuôn mặt' },
      ],
      spec: [
        ['Phần của mình', 'Schema cơ sở dữ liệu, bài học, email, đăng nhập bằng khuôn mặt, chuỗi ngày học'],
        ['Backend', 'Node.js, Express 5, TypeScript, MongoDB Atlas'],
        ['Đăng nhập', 'SCRFD và MobileFaceNet trong onnxruntime-node, khớp cosine ở ngưỡng 0,8'],
        ['Chạy code', 'Trong một sandbox Python riêng, không chạy trong API'],
      ],
      note: 'Mình chuyển phần tạo embedding khuôn mặt từ Gemini sang InsightFace để server không bị hết bộ nhớ.',
    },
    greenguard: {
      tagline: 'Máy thu gom tái chế có tích điểm',
      when: 'Tháng 5/2026 đến nay',
      role: 'Thị giác máy tính và backend',
      prize: { result: 'Giải Tư', event: 'Bach Khoa Innovation' },
      summary:
        'Sinh viên bỏ chai hoặc lon vào máy. Camera kiểm tra chất liệu và xem chai nhựa còn nắp, nhãn hay vòng nắp không, rồi hiện một mã QR có chữ ký để sinh viên quét nhận điểm thưởng.',
      outcome: 'Sửa bộ giải mã ONNX giúp thời gian xử lý một khung hình trống giảm từ hơn 1 giây xuống khoảng 20 ms.',
      blocks: [
        { label: 'Camera của máy', sub: 'PC hoặc Jetson Nano' },
        { label: 'Kiểm tra chất liệu', sub: 'YOLO: PET, nhôm, loại khác' },
        { label: 'Kiểm tra chai', sub: 'Nắp, nhãn, vòng; 4 trên 7 khung hình' },
        { label: 'QR có chữ ký', sub: 'HMAC, chỉ nhận một lần' },
        { label: 'Điểm và voucher', sub: 'MongoDB, ứng dụng di động' },
      ],
      spec: [
        ['Thị giác', 'YOLOv8 với khung xoay, xuất sang ONNX và TensorRT'],
        ['Dữ liệu', '7.486 ảnh, mAP50 khoảng 0,79 với mô hình chất liệu'],
        ['Backend', 'Express, TypeScript, MongoDB, JWT, Zod'],
        ['Ứng dụng', 'App di động Expo và trang quản lý cho nhân viên'],
      ],
      note: 'Mã QR hiện ngay. Dữ liệu từ máy có thể đến chậm một chút, và việc nhận điểm sẽ chờ dữ liệu đó.',
    },
    weatherrise: {
      tagline: 'Lên kế hoạch theo thời tiết cho Đà Nẵng',
      when: 'Tháng 6 đến tháng 7/2026',
      role: 'Quản lý dự án và thiết kế hệ thống, nhóm bốn người',
      prize: { result: 'Top 10 chung kết', event: 'Vietnam AI Open Hackathon' },
      summary:
        'Công cụ nhiều agent biến dự báo thời tiết thành kế hoạch cho du lịch, xây dựng và nông nghiệp ở Đà Nẵng. Một bộ quy tắc đưa ra quyết định về thời tiết, và một mô hình ngôn ngữ giải thích quyết định đó bằng tiếng Anh hoặc tiếng Việt.',
      outcome: 'Tự triển khai các mô hình NVIDIA trên tám GPU H200 trong suốt cuộc thi.',
      blocks: [
        { label: 'Yêu cầu', sub: 'Qwen phân tích thành JSON' },
        { label: 'Điều phối', sub: 'Các agent LangGraph' },
        { label: 'Gộp dữ liệu thời tiết', sub: 'Nhiều nguồn, đối chiếu với nhau' },
        { label: 'Kiến thức', sub: 'Qdrant, PostgreSQL' },
        { label: 'Câu trả lời', sub: 'Quy tắc trước, rồi Nemotron giải thích' },
      ],
      spec: [
        ['Phần của mình', 'Bộ phân tích yêu cầu, gộp dữ liệu thời tiết, câu trả lời tiếng Việt, cài đặt GPU'],
        ['Mô hình', 'Nemotron 120B và Qwen 27B dạng NVIDIA NIM trên 8 × H200'],
        ['Dịch vụ', 'FastAPI, MCP gateway, Next.js, Redis, Docker Compose'],
        ['An toàn', 'NeMo Guardrails cho đầu vào và đầu ra'],
      ],
      note: 'Một lập trình viên cấp cao của NVIDIA đã hướng dẫn nhóm trong suốt cuộc thi.',
    },
    develarper: {
      tagline: 'Agent tiêu ít token',
      when: '6 đến 13/7/2026',
      event: 'AMD Developer Hackathon: ACT II',
      role: 'Nhóm Develarper',
      summary:
        'Một agent đa năng cho AMD Developer Hackathon. Agent trả lời câu hỏi thuộc tám lĩnh vực mà tốn càng ít token API trả phí càng tốt, bằng cách tự giải ở máy những gì có thể trước.',
      outcome: 'Độ chính xác 93% trên bộ 200 bài; bộ định tuyến chọn đúng hướng cho cả 3.235 câu lệnh thử.',
      blocks: [
        { label: 'Tác vụ', sub: 'Một trong tám loại' },
        { label: 'Cache và tính toán', sub: 'Câu lặp lại và phép tính tốn 0 token' },
        { label: 'Bộ định tuyến cục bộ', sub: 'Qwen 2.5 3B, giới hạn bằng grammar' },
        { label: 'Trả lời cục bộ', sub: 'Cảm xúc, tên riêng, dữ kiện ngắn' },
        { label: 'Mô hình từ xa', sub: 'Chỉ cho toán khó, code, logic' },
      ],
      spec: [
        ['Mô hình cục bộ', 'Qwen 2.5 3B dạng 4-bit qua llama.cpp, chạy trên CPU'],
        ['Từ xa', 'Fireworks API với câu lệnh ngắn cho từng loại'],
        ['Lưới an toàn', 'Watchdog lưu kết quả dở dang trước khi hết giờ'],
        ['Chất lượng', 'mypy strict, pytest, GitHub Actions'],
      ],
      note: 'Token rẻ nhất là token mà máy tính cầm tay giúp bạn tiết kiệm.',
    },
  },

  side: {
    roomie: {
      desc: 'Ứng dụng tìm phòng và tìm bạn ở ghép cho sinh viên. Mình dẫn dắt nhóm; tin đăng lấy từ ba trang qua n8n, và bạn ở ghép được ghép theo độ tương đồng.',
      prize: { result: 'Top 30', event: 'GDGoC Hackathon Vietnam' },
    },
    lantern: {
      desc: 'Dịch vụ giọng nói cho nhà hàng, nhận món bằng nhiều ngôn ngữ và gửi thẳng xuống bếp. Làm cho AssemblyAI Voice Agent Hackathon.',
      tags: ['Voice AI', 'Dự án nhóm'],
    },
    architecturelab: {
      desc: 'Một AI agent chỉ thấy phần sơ đồ hệ thống mà bạn chọn, chạy thử một lỗi rồi đề xuất cách sửa. Chỉ con người mới được áp dụng bản sửa.',
    },
    'legal-search': {
      name: 'Tìm kiếm văn bản pháp luật',
      desc: 'Tìm các điều luật trả lời một câu hỏi bằng cách kết hợp tìm theo từ khóa và theo ý nghĩa, rồi xếp hạng lại kết quả. Làm cho UIT Data Science Challenge.',
      tags: ['Truy xuất', 'Python'],
    },
    airace: {
      name: 'Tối ưu suy luận AI Race',
      desc: 'Tinh chỉnh một server vLLM cho Viettel AI Race với ngân sách GPU cố định. Điểm số tăng từ 49,81 lên khoảng 62.',
    },
    scheduleai: {
      desc: 'Hai bản thử nghiệm của một công cụ lập kế hoạch, nơi lịch, danh sách việc, đồng hồ và tiến độ dùng chung một dữ liệu. Bạn nối các khối với nhau bằng sợi dây.',
      tags: ['JavaScript', 'Bản thử nghiệm'],
    },
  },

  academics: {
    school: 'University of Technology Sydney',
    degree: 'Cử nhân CNTT, chuyên ngành Khoa học Máy tính',
    campus: 'Học tại TP. Hồ Chí Minh cùng HCMUT',
    period: 'Tháng 8/2025 đến tháng 5/2028',
  },

  /** Same order as JOURNEY in data.ts. */
  journey: [
    {
      when: 'Tháng 10/2026',
      title: 'Kỹ sư AI ứng dụng của Alodi, Giải Ba',
      where: 'Sea × OpenAI Regional Codex Hackathon Vietnam',
      detail: 'Một ngày tại văn phòng Shopee cùng nhóm bốn người. Nhóm làm một agent cứu các đơn giao hàng thất bại, và đặt AI phía sau các quy tắc của backend.',
      learned: 'Viết quy tắc trước giúp phần AI đáng tin hơn rất nhiều.',
    },
    {
      when: 'Tháng 7 đến tháng 10/2026',
      title: 'Thi hackathon online cùng nhóm Develarper',
      where: 'AMD Developer Hackathon ACT II và III, AssemblyAI Voice Agent Hackathon',
      detail: 'Ba hackathon online trong bốn tháng: một AI agent tiết kiệm token, một dịch vụ giọng nói cho nhà hàng và một dự án trên cloud của AMD.',
      learned: 'Cách chạy một mô hình nhỏ ngay trên máy và chỉ trả tiền cho những câu hỏi khó.',
    },
    {
      when: 'Tháng 6 đến tháng 7/2026',
      title: 'Quản lý dự án và thiết kế hệ thống, WeatherRise',
      where: 'Vietnam AI Open Hackathon, top 10 chung kết',
      detail: 'Lần đầu mình điều hành cả một nhóm thay vì chỉ một phần code. Mình lên kế hoạch hệ thống, chia việc cho bốn người và chạy các mô hình trên tám GPU NVIDIA H200.',
      learned: 'Một lập trình viên cấp cao của NVIDIA hướng dẫn nhóm; mình học được cách thiết kế hệ thống theo bộ nhớ GPU chứ không chỉ theo code.',
    },
    {
      when: 'Tháng 5/2026 đến nay',
      title: 'Thị giác máy tính và backend, GreenGuard và GreenPoint',
      where: 'Bach Khoa Innovation 2026',
      detail: 'Huấn luyện các mô hình YOLO để kiểm tra chai và lon, xuất mô hình cho máy chạy Jetson và kết nối với dịch vụ tích điểm bằng mã QR có chữ ký.',
      learned: 'Mô hình có điểm cao khi huấn luyện vẫn có thể chạy chậm trên thiết bị. Sửa bộ giải mã giúp thời gian giảm từ hơn một giây xuống khoảng 20 ms.',
    },
    {
      when: 'Tháng 4 đến tháng 5/2026',
      title: 'Trưởng nhóm, RooMie',
      where: 'GDGoC Hackathon Vietnam, top 30',
      detail: 'Nhóm đầu tiên mình dẫn dắt. Nhóm làm ứng dụng tìm phòng và tìm bạn ở ghép cho sinh viên bằng FastAPI, Firebase và React.',
      learned: 'Dẫn dắt nghĩa là quyết định cái gì không làm để cả nhóm kịp hoàn thành.',
    },
    {
      when: 'Tháng 4 đến tháng 8/2026',
      title: 'Lập trình viên backend, EnableCode',
      where: 'Fessior DevCamp 2026, Giải Nhất',
      detail: 'Dự án nhóm dài hơi đầu tiên của mình: khoảng 30 commit vào một backend TypeScript chung, có pull request và review code. Mình làm schema cơ sở dữ liệu, dịch vụ email, đăng nhập bằng khuôn mặt và chuỗi ngày học.',
      learned: 'Thử nghiệm với người khuyết tật tay đã thay đổi những gì nhóm nghĩ là quan trọng.',
    },
    {
      when: 'Giữa năm 2026',
      title: 'Hoàn thành năm nhất: WAM 86,25',
      where: 'UTS, Khoa học Máy tính',
      detail: 'Tám môn, tất cả đạt Distinction hoặc High Distinction. GPA 3,71 trên 4 (quy đổi).',
    },
    {
      when: 'Tháng 8/2025 đến tháng 5/2028',
      title: 'Bắt đầu học Cử nhân CNTT, chuyên ngành Khoa học Máy tính',
      where: 'University of Technology Sydney, học tại TP. Hồ Chí Minh cùng HCMUT',
      detail: 'Chương trình liên kết quốc tế: bằng của UTS, học tại Việt Nam. Dự kiến tốt nghiệp tháng 5/2028.',
    },
    {
      when: '2024',
      title: 'IELTS 7.0',
      where: 'British Council',
      detail: 'Sẵn sàng học bằng tiếng Anh.',
    },
  ],

  /** Same order as CREDENTIALS in data.ts. */
  credentials: [
    { title: 'Giải Ba, Regional Codex Hackathon Vietnam', badge: 'Giải 3', where: 'Sea và OpenAI', detail: 'Alodi, làm trong một ngày cùng nhóm bốn người. Giải thưởng là 5.000 USD tín dụng OpenAI API.' },
    { title: 'AMD Developer Hackathon: ACT III', where: 'lablab.ai', detail: 'Hoàn thành và nộp dự án, 12 đến 18/10/2026.' },
    { title: 'AssemblyAI Voice Agent Hackathon', where: 'lablab.ai', detail: 'Hoàn thành và nộp The Lantern, tháng 9/2026.' },
    { title: 'AMD Developer Hackathon: ACT II', where: 'lablab.ai', detail: 'Hoàn thành và nộp Develarper agent, hạng mục 1, 6 đến 13/7/2026.' },
    { title: 'Giải Nhất, Fessior DevCamp 2026: Prometheus', badge: 'Giải 1', where: 'Fessior, HCMUT', detail: 'EnableCode, học lập trình không cần dùng tay cho người khuyết tật tay.' },
    { title: 'UNESCO Youth Hackathon 2026', where: 'UNESCO', detail: 'Chứng nhận tham gia cho EnableCode, 24/10/2026.' },
    { title: 'Top 10 chung kết, Vietnam AI Open Hackathon', badge: 'Top 10', where: 'OpenACC và NVIDIA', detail: 'WeatherRise, tháng 6/2026. Mình quản lý nhóm và thiết kế hệ thống.' },
    { title: 'Giải Tư, Bach Khoa Innovation', badge: 'Giải 4', where: 'HCMUT', detail: 'GreenGuard và GreenPoint, bảng U-I DOW. Chung kết ngày 12/9/2026.' },
    { title: 'Top 30, GDGoC Hackathon Vietnam', badge: 'Top 30', where: 'Google Developer Groups on Campus', detail: 'RooMie, cùng nhóm Hackaphobia. Mình là trưởng nhóm.' },
    { title: 'IELTS 7.0', where: 'British Council', detail: 'Tiếng Anh học thuật.' },
  ],

  life: {
    intro: 'Ngoài giờ học, phần lớn cuối tuần năm 2026 của mình dành cho hackathon. Rất nhiều điều mình biết bắt đầu từ đó.',
    items: [
      {
        title: 'Những cuối tuần hackathon',
        text: 'Mình dành gần hết các cuối tuần năm 2026 cho hackathon, thường là cùng những người bạn trong nhóm Develarper. Ngày đáng nhớ nhất là 31/10 tại văn phòng Shopee, khi nhóm đạt Giải Ba Regional Codex Hackathon.',
        caption: 'Regional Codex Hackathon Vietnam, 31/10/2026',
      },
      {
        title: 'Làm sản phẩm cùng người dùng',
        text: 'Với EnableCode, nhóm đã thử nền tảng cùng người khuyết tật tay. Nhìn một người viết code chỉ bằng chuyển động của đầu dạy mình về thiết kế nhiều hơn bất kỳ bài giảng nào.',
        caption: 'Thử nghiệm EnableCode với người dùng',
      },
    ],
  },
}

/*
 * Dữ liệu gia phả họ Nguyễn — Quang Lộc, Can Lộc, Hà Tĩnh.
 * Chỉ đưa lên những thông tin đã chắc chắn (theo hồi ký hoặc do gia đình xác nhận).
 * Các chi tiết còn "cần xác nhận" được giữ trong MEMORY.md, chưa đăng ở đây.
 *
 * Cách sửa: mỗi người là một mục trong PEOPLE. "children" là danh sách id của con,
 * theo thứ tự hiển thị. "spouses" là vợ/chồng. Để trống ("") những gì chưa biết.
 */

const SITE = {
  title: "Gia phả họ Nguyễn",
  subtitle: "Quang Lộc · Can Lộc · Hà Tĩnh",
  updated: "15/12/2026",
  rootId: "than-sinh",
  // Biểu mẫu Google Form để con cháu góp thông tin. Để trống thì không hiện nút.
  // formUrl: đường dẫn .../viewform ; formNameEntry: mã ô "Thông tin về ai", dạng "entry.123456789".
  formUrl: "https://docs.google.com/forms/d/e/1FAIpQLScSlfQ3PtGQBgLtaRJtf_P4m0f4IZ_qRam3AUAYhWFv2xK_NQ/viewform",
  formNameEntry: "entry.1574461525",
  formLoaiEntry: "entry.1849037106",     // ô "Bạn muốn"
  formConCuaEntry: "entry.2042511203",   // ô "Là con của ai trong gia phả?"
  // Ứng dụng web Apps Script trả về những thông tin con cháu góp đã được duyệt. Để trống thì không tải.
  gopUrl: "https://script.google.com/macros/s/AKfycbzPgIomYCybWD3vyfIV7MgGw6bl43w-n5n8OS97flt3lGeredw1RcZAvD5wB2TYIvVN/exec",
};

const PEOPLE = {
  "than-sinh": {
    name: "Thân sinh ông Nguyễn Trường Năm",
    label: "Cụ ông · Cụ bà",
    gender: "",
    unknownName: true,
    born: "",
    died: "",
    summary: "Chưa rõ tên. Quê Quang Lộc, Can Lộc, Hà Tĩnh.",
    details: [
      "Cụ ông mất khi cụ bà đang mang thai ông Năm được sáu tháng; hồi ký ghi năm 1924.",
      "Cụ bà một mình nuôi các con trong cảnh nghèo, mất khi ông Năm còn trẻ.",
      "Ông Năm kể mình có bốn anh trai và một chị gái. Hiện mới biết tên hai người anh dưới đây.",
    ],
    sources: "Hồi ký, tr. 1–3",
    children: ["nhuong", "nhuong-ba", "nam"],
  },

  nhuong: {
    name: "Nguyễn Trần Nhượng",
    gender: "nam",
    born: "",
    died: "1/6/1952",
    summary: "Anh trai ông Năm.",
    details: [
      "Ông bà đau ốm, không đủ tiền chạy chữa; bà mất sớm, ông mất năm 1952.",
      "Hai con là Niệm và Quí được chú Năm, thím Nhật đón về Nông Cống, Thanh Hoá nuôi dưỡng.",
    ],
    sources: "Hồi ký, tr. 32–34; mục “Ngày về thế giới bên kia”",
    spouses: [
      { name: "Phan Thị Thanh", died: "15/1/1948", note: "" },
    ],
    children: ["niem", "qui"],
  },

  niem: {
    name: "Nguyễn Thị Niệm",
    gender: "nu",
    born: "",
    died: "",
    summary: "Con gái ông Nhượng, bà Thanh. Chị của Quí, hơn em hai tuổi.",
    details: [
      "Mồ côi cha mẹ từ nhỏ, được chú Năm, thím Nhật đón từ Quang Lộc ra Nông Cống, Thanh Hoá nuôi dưỡng.",
      "Lập gia đình với ông An, một người trai làng. Hai ông bà có bốn người con trai.",
    ],
    sources: "Hồi ký, tr. 32–33",
    spouses: [{ name: "An", note: "chưa rõ họ" }],
    childrenNote: "Bốn người con trai (chưa có tên trong tư liệu).",
    children: [],
  },

  qui: {
    name: "Nguyễn Đình Quí",
    gender: "nam",
    born: "",
    died: "",
    summary: "Con trai ông Nhượng, bà Thanh. Em của Niệm.",
    details: [
      "Được chú Năm, thím Nhật đón ra Nông Cống, cho đi học văn hoá, rồi xin vào làm công nhân mỏ crômit Cổ Định, Triệu Sơn, Thanh Hoá.",
      "Được mỏ cử đi bộ đội, chiến đấu ở miền Nam và bị thương; sau điều trị trở về tiếp tục làm công nhân.",
      "Kết hôn với bà Lê Thị Bướm, cùng làm ở mỏ. Hai ông bà có năm người con. Thím Nhật lo xin đất ở xã Vạn Thiện để gia đình cất nhà.",
    ],
    sources: "Hồi ký, tr. 32–34",
    spouses: [{ name: "Lê Thị Bướm", note: "" }],
    childrenNote: "Năm người con (chưa có tên trong tư liệu).",
    children: [],
  },

  "nhuong-ba": {
    name: "Nguyễn Trần Nhường",
    gender: "nam",
    born: "",
    died: "30/4/1975",
    summary: "Anh trai ông Năm (ông Năm gọi là anh “ba Nhường”).",
    details: ["Đi bộ đội năm 1945."],
    sources: "Hồi ký, tr. 32; mục “Ngày về thế giới bên kia”",
    children: [],
  },

  nam: {
    name: "Nguyễn Trường Năm",
    gender: "nam",
    born: "1925",
    died: "",
    featured: true,
    summary: "Người viết hồi ký. Đảng viên gần 60 tuổi Đảng, 30 năm trong quân đội.",
    details: [
      "Sinh năm 1925 ở Quang Lộc, Can Lộc, Hà Tĩnh. Cha mất trước khi ông chào đời; học thầy Phú, thầy Duyên, đỗ Yếu lược ở Can Lộc.",
      "Nhập ngũ ngày 1/1/1946; chiến đấu ở Huế, bảo vệ Liên khu uỷ IV, tham gia chiến dịch Hoà Bình và Điện Biên Phủ.",
      "Công tác ở Sư đoàn 324; từ năm 1965 làm chủ nhiệm giao thông Tỉnh đội Hà Tĩnh. Nghỉ hưu cuối năm 1970 rồi về quê vợ ở Nông Cống, Thanh Hoá.",
    ],
    sources: "Hồi ký, tr. 1–26",
    spouses: [
      {
        name: "Trần Thị Nhật",
        born: "1930",
        note: "Cưới năm 1950. Con gái bà Lê Thị Bảo (Nông Cống, Thanh Hoá).",
        id: "nhat",
      },
    ],
    children: ["hai-thanh", "hung", "ha", "luong", "dung", "phuong", "long"],
  },

  nhat: {
    name: "Trần Thị Nhật",
    gender: "nu",
    born: "1930",
    died: "",
    hidden: true, // hiển thị cùng ô với ông Năm
    summary: "Vợ ông Nguyễn Trường Năm. Đảng viên từ năm 1948.",
    details: [
      "Sinh năm 1930, con gái đầu lòng của bà Lê Thị Bảo; bà Bảo sinh thêm ba người con sau bà Nhật.",
      "Sau Cách mạng tháng Tám dạy bình dân học vụ, tham gia Ban chấp hành phụ nữ xã Vạn Thiện; vào Đảng năm 1948.",
      "Cán bộ ngành thương nghiệp, nghỉ hưu năm 1976. Nuôi sáu người con và hai cháu Niệm, Quí; lo xây lăng mộ tổ tiên ở quê chồng.",
    ],
    sources: "Hồi ký, tr. 29–37",
    children: [],
  },

  "hai-thanh": {
    name: "Nguyễn Hải Thanh",
    gender: "",
    born: "",
    died: "20/5/1954",
    summary: "Con đầu lòng của ông Năm, bà Nhật. Mất khi còn nhỏ.",
    details: ["Mất năm 1954 sau một cơn sốt cao, đúng lúc chiến thắng Điện Biên Phủ."],
    sources: "Hồi ký, tr. 31; mục “Ngày về thế giới bên kia”",
    children: [],
  },

  hung: {
    name: "Nguyễn Phi Hùng",
    gender: "nam",
    born: "1957",
    died: "",
    summary: "Con trai ông Năm, bà Nhật.",
    spouses: [{ id: "hoa", name: "Lê Thị Hoa" }],
    sources: "Hồi ký, tr. 22, 24 và 33. Gia đình bổ sung ngày 15/12/2026.",
    children: ["van-khanh"],
  },

  hoa: {
    name: "Lê Thị Hoa",
    gender: "nu",
    born: "",
    died: "",
    summary: "Mẹ của Nguyễn Hoàng Vân Khánh.",
    sources: "Gia đình xác nhận ngày 15/12/2026. Hồi ký, tr. 22 và 24.",
    children: [],
  },

  "van-khanh": {
    name: "Nguyễn Hoàng Vân Khánh",
    gender: "nu",
    born: "",
    died: "",
    summary: "Con gái của ông Nguyễn Phi Hùng và bà Lê Thị Hoa, cháu nội của ông Nguyễn Trường Năm và bà Trần Thị Nhật.",
    sources: "Gia đình xác nhận ngày 15/12/2026",
    children: [],
  },

  ha: {
    name: "Nguyễn Thị Hà",
    gender: "nu",
    born: "1960",
    died: "",
    summary: "Con gái ông Năm, bà Nhật.",
    details: ["Sinh năm 1960, lập gia đình năm 1980."],
    sources: "Hồi ký, tr. 22 (ghi “Nguyễn Hà”); gia đình xác nhận 15/12/2026",
    children: [],
  },

  luong: {
    name: "Nguyễn Thị Lương",
    gender: "nu",
    born: "",
    died: "",
    summary: "Con gái ông Năm, bà Nhật.",
    details: ["Lập gia đình năm 1982."],
    sources: "Hồi ký, tr. 22; gia đình xác nhận 15/12/2026",
    children: [],
  },

  dung: {
    name: "Nguyễn Văn Dũng",
    gender: "nam",
    born: "",
    died: "",
    summary: "Con trai ông Năm, bà Nhật.",
    details: ["Đã lập gia đình."],
    sources: "Hồi ký, tr. 23–24 (ghi “Dũng”); gia đình xác nhận 15/12/2026",
    children: [],
  },

  phuong: {
    name: "Nguyễn Thị Phương",
    gender: "nu",
    born: "",
    died: "",
    summary: "Con gái ông Năm, bà Nhật.",
    details: [],
    sources: "Gia đình cung cấp 15/12/2026",
    children: [],
  },

  long: {
    name: "Nguyễn Hoàng Long",
    gender: "nam",
    born: "1972",
    died: "",
    summary: "Con trai út của ông Năm, bà Nhật.",
    details: [
      "Sinh năm 1972. Hoàn thành nghĩa vụ quân sự năm 1999, sau đó vào Sài Gòn làm việc tại xí nghiệp may quân đội.",
      "Năm 2000 kết hôn với bà Nguyễn Thị Linh, cùng làm ở xí nghiệp.",
    ],
    sources: "Hồi ký, tr. 20–21, 23",
    spouses: [{ name: "Nguyễn Thị Linh", note: "Cưới năm 2000." }],
    children: [],
  },
};

/* Danh sách ngày mất, chép nguyên theo mục “Ngày về thế giới bên kia” trong sổ của ông Năm. */
const DEATH_DAYS = [
  { role: "Cố nội", date: "Tháng 3 năm 1902" },
  { role: "Ông nội", date: "1/2/1925" },
  { role: "Bà nội", date: "6/5/1943" },
  { role: "Nguyễn Trần Nhượng", date: "1/6/1952" },
  { role: "Nguyễn Trần Kính", date: "Chưa rõ" },
  { role: "Nguyễn Trần Nhường", date: "30/4/1975" },
  { role: "Phan Thị Thanh", date: "15/1/1948" },
  { role: "Nguyễn Hải Thanh", date: "20/5/1954" },
  { role: "Nguyễn Trần Quyền", date: "Chưa rõ" },
];

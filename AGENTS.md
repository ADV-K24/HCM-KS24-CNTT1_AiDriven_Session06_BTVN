# Quy ước dự án đặt phòng họp

1. Màu thương hiệu `#b3121b` dùng cho tên ứng dụng, nút chính (`Đặt phòng này`, `Đặt phòng`) và mục điều hướng đang chọn (chữ đỏ kèm gạch chân `#b3121b`).
2. Mọi danh sách (màn "Phòng họp" và "Lịch của tôi") trình bày bằng lưới thẻ (card) bo góc nền trắng viền nhạt, không dùng bảng `<table>`.
3. Ngày hiển thị cho người dùng dạng `DD/MM/YYYY` (ví dụ `14/12/2026`), giờ dạng `HH:MM–HH:MM` (dấu `–`, không khoảng trắng); trong dữ liệu và API vẫn giữ `YYYY-MM-DD`.
4. Màn "Phòng họp" có ô chọn ngày (`Ngày: 14/12/2026`), mỗi thẻ phòng hiện sức chứa, các khung giờ chưa hủy đã đặt trong ngày đó (`09:00–10:00 đã đặt`) hoặc `Còn trống cả ngày`, và nút `Đặt phòng này` chuyển sang "Đặt phòng" điền sẵn phòng và ngày.
5. Màn "Lịch của tôi" hiện lịch của `Nam` với huy hiệu trạng thái `Đã đặt` (xanh lá nhạt) hoặc `Đã hủy` (xám nhạt); chỉ lịch `Đã đặt` có nút viền đỏ `Hủy lịch`, lịch `Đã hủy` không còn nút hủy.
6. Hủy lịch chỉ đổi trạng thái sang `cancelled` trong bảng `bookings`, không xóa dòng (`DELETE`); kiểm tra trùng giờ và khung giờ đã đặt trên màn "Phòng họp" bỏ qua các lịch đã hủy.
7. Trước khi hủy lịch phải hỏi xác nhận ngay trên thẻ (nút `Chắc chắn hủy` và `Giữ lại`), không hủy ngay ở lần bấm đầu tiên.
8. Toàn bộ giao diện và thông báo cho người dùng bằng tiếng Việt; không thêm chức năng thêm, sửa, xóa phòng họp.
9. Chỉ có một người dùng thử là `Nam`, không làm màn đăng nhập và không chép dữ liệu giả từ ảnh thiết kế (như `"Ôn tập sprint"`) vào dữ liệu thật.
10. Giữ nguyên hoạt động của màn "Đặt phòng" đã có (đặt lịch mới, báo lỗi tiếng Việt khi thiếu thông tin hoặc trùng giờ).
